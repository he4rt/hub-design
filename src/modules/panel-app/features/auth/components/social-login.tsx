import { Button } from '@/components/ui/button'
import { PROVIDERS } from '@/lib/member-profile'
import { githubOAuthUrl, socialOAuthUrl } from '@/modules/panel-app/lib/github-oauth'
import { ProviderIcon } from '@/modules/panel-app/components/provider-icon'
import './social-login.css'

/**
 * Discord, GitHub and Google buttons. Each goes to the provider for real (server/github.ts and
 * server/social-oauth.ts): the provider asks the member and sends them back to `redirectTo`.
 */
export function SocialLogin({ verb, redirectTo }: { verb: 'Entrar' | 'Cadastrar'; redirectTo: string }) {
  return (
    <div className="social-login">
      {PROVIDERS.map(({ value, label }) => (
        <Button key={value} asChild variant="secondary" className="social-login__button">
          <a href={value === 'github' ? githubOAuthUrl('login', redirectTo) : socialOAuthUrl(value, 'login', redirectTo)}>
            <ProviderIcon provider={value} />
            {verb} com {label}
          </a>
        </Button>
      ))}
    </div>
  )
}
