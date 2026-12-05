import { MockError } from '@/mocks/mock-action'
import { execute, withContext } from './actions'
import { escape, page, publicUrl } from './github'

/*
 * Sign in and linking with Discord and Google, through each provider's OAuth. Like the GitHub flow
 * (server/github.ts), the callback runs the same actions the simulated dialog ran (socialLogin,
 * connectAccount) with the identity the provider returned, so the rules stay in the actions.
 * Credentials come from DISCORD_OAUTH_CLIENT_ID/SECRET and GOOGLE_OAUTH_CLIENT_ID/SECRET.
 */

type Provider = 'discord' | 'google'

type Identity = { name: string; email: string | null; emailVerified: boolean; handle: string }

const PROVIDERS: Record<
  Provider,
  { label: string; env: string; authorize: string; token: string; scope: string; identity: (token: string) => Promise<Identity> }
> = {
  discord: {
    label: 'Discord',
    env: 'DISCORD_OAUTH',
    authorize: 'https://discord.com/oauth2/authorize',
    token: 'https://discord.com/api/oauth2/token',
    scope: 'identify email',
    async identity(token) {
      const user = (await fetch('https://discord.com/api/users/@me', { headers: { authorization: `Bearer ${token}` } }).then((r) => r.json())) as {
        id?: string
        username?: string
        global_name?: string | null
        email?: string | null
        verified?: boolean
      }
      if (!user.id || !user.username) throw new Error('O Discord não confirmou a identidade.')
      return { name: user.global_name ?? user.username, email: user.email ?? null, emailVerified: !!user.verified, handle: user.username }
    },
  },
  google: {
    label: 'Google',
    env: 'GOOGLE_OAUTH',
    authorize: 'https://accounts.google.com/o/oauth2/v2/auth',
    token: 'https://oauth2.googleapis.com/token',
    scope: 'openid email profile',
    async identity(token) {
      const user = (await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { authorization: `Bearer ${token}` } }).then((r) => r.json())) as {
        sub?: string
        name?: string
        email?: string
        email_verified?: boolean
      }
      if (!user.sub || !user.email) throw new Error('O Google não confirmou a identidade.')
      return { name: user.name ?? user.email, email: user.email, emailVerified: !!user.email_verified, handle: user.email }
    },
  },
}

type Flow = { provider: Provider; mode: 'login' | 'link'; redirect: string; at: number }
const flows = new Map<string, Flow>()
const COOKIE = 'hub_social_oauth'
const TTL_MS = 10 * 60 * 1000

function providerOf(name: string): Provider | null {
  return name === 'discord' || name === 'google' ? name : null
}

function credentials(provider: Provider) {
  const id = process.env[`${PROVIDERS[provider].env}_CLIENT_ID`]
  const secret = process.env[`${PROVIDERS[provider].env}_CLIENT_SECRET`]
  return id && secret ? { clientId: id, clientSecret: secret } : null
}

const callbackUrl = (provider: Provider) => `${publicUrl()}/api/oauth/${provider}/callback`

function redirectTo(location: string, cookies: string[] = []): Response {
  const headers = new Headers({ location })
  for (const cookie of cookies) headers.append('set-cookie', cookie)
  headers.append('set-cookie', `${COOKIE}=; Max-Age=0; Path=/api/oauth; HttpOnly; SameSite=Lax`)
  return new Response(null, { status: 302, headers })
}

/** GET /api/oauth/:provider/start?mode=login|link&redirect=/app/...: sends the browser to the provider. */
export function socialOauthStart(request: Request, name: string): Response {
  const provider = providerOf(name)
  if (!provider) return page('Provedor desconhecido', '<h1>Esse provedor de login não existe.</h1><p><a href="/app/login">Voltar</a>.</p>')
  const { label, env } = PROVIDERS[provider]
  const app = credentials(provider)
  if (!app) {
    return page(
      `${label} não configurado`,
      `<h1>O login com ${label} ainda não foi configurado.</h1><p>A staff precisa definir ${env}_CLIENT_ID e ${env}_CLIENT_SECRET na API.</p><p><a href="/app/login">Voltar para o login</a>.</p>`,
    )
  }
  const params = new URL(request.url).searchParams
  const target = params.get('redirect') ?? '/app'
  const state = Buffer.from(crypto.getRandomValues(new Uint8Array(24))).toString('base64url')
  flows.set(state, {
    provider,
    mode: params.get('mode') === 'link' ? 'link' : 'login',
    // Only paths of the member area: never an open redirect.
    redirect: /^\/app(\/|$|\?)/.test(target) ? target : '/app',
    at: Date.now(),
  })
  const url = new URL(PROVIDERS[provider].authorize)
  url.searchParams.set('client_id', app.clientId)
  url.searchParams.set('redirect_uri', callbackUrl(provider))
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('scope', PROVIDERS[provider].scope)
  url.searchParams.set('state', state)
  // The state is bound to this browser, so a link someone else started cannot sign this browser in.
  return new Response(null, {
    status: 302,
    headers: { location: url.toString(), 'set-cookie': `${COOKIE}=${state}; Max-Age=600; Path=/api/oauth; HttpOnly; SameSite=Lax` },
  })
}

async function exchange(provider: Provider, code: string): Promise<Identity> {
  const app = credentials(provider)!
  const token = (await fetch(PROVIDERS[provider].token, {
    method: 'POST',
    headers: { accept: 'application/json', 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: app.clientId,
      client_secret: app.clientSecret,
      grant_type: 'authorization_code',
      code,
      redirect_uri: callbackUrl(provider),
    }),
  }).then((r) => r.json())) as { access_token?: string; error_description?: string }
  if (!token.access_token) throw new Error(token.error_description ?? 'O provedor não devolveu o token.')
  return PROVIDERS[provider].identity(token.access_token)
}

/** GET /api/oauth/:provider/callback?code=&state=: the provider sends the member back here. */
export async function socialOauthCallback(request: Request, name: string): Promise<Response> {
  const provider = providerOf(name)
  const params = new URL(request.url).searchParams
  const state = params.get('state') ?? ''
  const flow = flows.get(state)
  flows.delete(state)
  const cookie = new Bun.CookieMap(request.headers.get('cookie') ?? '').get(COOKIE)
  const code = params.get('code')
  if (!provider || !flow || flow.provider !== provider || cookie !== state || Date.now() - flow.at > TTL_MS || !credentials(provider)) {
    return page('Link inválido', '<h1>Este login expirou.</h1><p><a href="/app/login">Tente de novo</a>.</p>')
  }
  if (!code) return redirectTo(flow.mode === 'link' ? flow.redirect : '/app/login')
  const { label } = PROVIDERS[provider]

  let identity: Identity
  try {
    identity = await exchange(provider, code)
  } catch {
    console.error(`[oauth] ${label} não confirmou a identidade.`)
    return page('Falhou', `<h1>O ${label} não confirmou o login.</h1><p><a href="/app/login">Tente de novo</a>.</p>`)
  }

  return withContext(request, async (context) => {
    const back = (message: string) => page('Não deu certo', `<h1>${escape(message)}</h1><p><a href="${escape(flow.redirect)}">Voltar para o Hub</a>.</p>`)

    if (flow.mode === 'link') {
      if (!context.web?.user_id) return redirectTo('/app/login')
      const { failure } = await execute(
        context,
        { module: 'modules/panel-app/features/account/settings/actions', export: 'connectAccount', args: [context.web.user_id, provider, identity.handle] },
        true,
      )
      // Linking it twice is not a failure.
      if (failure instanceof MockError && !failure.message.includes('já está vinculado.')) return back(failure.message)
      if (failure && !(failure instanceof MockError)) throw failure
      return redirectTo(flow.redirect, context.cookies)
    }

    if (!identity.email) return back(`Seu ${label} não mostra um e-mail. Crie a conta com e-mail e senha e vincule o ${label} depois, em Configurações.`)
    const { output, failure } = await execute(
      context,
      {
        module: 'modules/panel-app/features/auth/actions',
        export: 'socialLogin',
        args: [provider, { name: identity.name, email: identity.email, emailVerified: identity.emailVerified, handle: identity.handle }],
      },
      true,
    )
    if (failure instanceof MockError) return back(failure.message)
    if (failure) throw failure
    const result = output as { status: string; email?: string; needsOnboarding?: boolean }
    if (result.status === 'needs-sign-up') return redirectTo('/app/register', context.cookies)
    if (result.status === 'needs-password') return redirectTo(`/app/login?email=${encodeURIComponent(result.email ?? '')}`, context.cookies)
    return redirectTo(result.needsOnboarding ? '/app/onboarding' : flow.redirect, context.cookies)
  })
}
