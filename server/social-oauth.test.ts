import './runtime'
import { afterAll, beforeAll, expect, test } from 'bun:test'

const saved = { DB_PATH: process.env.DB_PATH, HUB_PUBLIC_URL: process.env.HUB_PUBLIC_URL, id: process.env.GOOGLE_OAUTH_CLIENT_ID, secret: process.env.GOOGLE_OAUTH_CLIENT_SECRET }
let oauth: typeof import('./social-oauth')

beforeAll(async () => {
  process.env.DB_PATH = ':memory:'
  process.env.HUB_PUBLIC_URL = 'https://hub.example.test'
  delete process.env.GOOGLE_OAUTH_CLIENT_ID
  delete process.env.GOOGLE_OAUTH_CLIENT_SECRET
  oauth = await import('./social-oauth')
})

afterAll(() => {
  for (const [key, value] of Object.entries({ DB_PATH: saved.DB_PATH, HUB_PUBLIC_URL: saved.HUB_PUBLIC_URL, GOOGLE_OAUTH_CLIENT_ID: saved.id, GOOGLE_OAUTH_CLIENT_SECRET: saved.secret })) {
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }
})

const start = (provider: string, query = '') => oauth.socialOauthStart(new Request(`https://hub.example.test/api/oauth/${provider}/start${query}`), provider)

test('without credentials the provider says it is not configured, and an unknown provider never redirects', async () => {
  const unconfigured = start('google')
  expect(unconfigured.status).toBe(200)
  expect(await unconfigured.text()).toContain('GOOGLE_OAUTH_CLIENT_ID')
  const unknown = start('facebook')
  expect(unknown.headers.get('location')).toBeNull()
  expect(await unknown.text()).toContain('não existe')
})

test('with credentials it sends the browser to the provider with a state bound to a cookie,', () => {
  process.env.GOOGLE_OAUTH_CLIENT_ID = 'client'
  process.env.GOOGLE_OAUTH_CLIENT_SECRET = 'secret'
  const response = start('google', '?mode=login&redirect=https://evil.example/app')
  expect(response.status).toBe(302)
  const location = new URL(response.headers.get('location')!)
  expect(location.origin + location.pathname).toBe('https://accounts.google.com/o/oauth2/v2/auth')
  expect(location.searchParams.get('redirect_uri')).toBe('https://hub.example.test/api/oauth/google/callback')
  const state = location.searchParams.get('state')!
  expect(response.headers.get('set-cookie')).toContain(`hub_social_oauth=${state}`)
})

test('the callback refuses a state that this browser did not start', async () => {
  const response = await oauth.socialOauthCallback(new Request('https://hub.example.test/api/oauth/google/callback?code=x&state=forged', { headers: { cookie: 'hub_social_oauth=forged' } }), 'google')
  expect(await response.text()).toContain('expirou')
})
