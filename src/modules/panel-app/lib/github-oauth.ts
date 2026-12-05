/** Starts the real sign-in or linking with Discord or Google (server/social-oauth.ts). */
export function socialOAuthUrl(provider: 'discord' | 'google', mode: 'login' | 'link', redirect: string): string {
  return `/api/oauth/${provider}/start?mode=${mode}&redirect=${encodeURIComponent(redirect)}`
}

/** Starts the real GitHub sign-in (server/github.ts): GitHub asks the member, then sends them back to `redirect`. */
export function githubOAuthUrl(mode: 'login' | 'link', redirect: string): string {
  return `/api/github/oauth/start?mode=${mode}&redirect=${encodeURIComponent(redirect)}`
}
