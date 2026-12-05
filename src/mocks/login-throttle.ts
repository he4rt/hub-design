import { MockError } from './mock-action'

/**
 * Limit of password attempts at login (member and admin), like Laravel's `RateLimiter` on the login route.
 * The numbers are a suggestion: the team has not decided them (docs/identidade-e-perfil.md, Em aberto).
 */
export const LOGIN_MAX_ATTEMPTS = 5
export const LOGIN_LOCK_MINUTES = 15

export type LoginGuard = 'web' | 'admin'

/**
 * The counter lives in the API's database (table `login_attempts`), which the actions cannot reach, so the API installs
 * it, like the mail gateway. Keyed by guard and e-mail, whether or not the e-mail has an account: the answer never says.
 */
export type LoginThrottle = {
  /** Milliseconds left of the wait, or null when this e-mail may try. An expired wait is forgotten here. */
  blockedFor: (guard: LoginGuard, email: string) => number | null
  /** Counts a wrong password. Returns the wait it started (the attempt that reaches the limit), or null. */
  failed: (guard: LoginGuard, email: string) => number | null
  /** A correct login starts the count again. */
  cleared: (guard: LoginGuard, email: string) => void
}

let throttle: LoginThrottle | undefined

export function installLoginThrottle(next: LoginThrottle) {
  throttle = next
}

/** Without the API there is nothing to count (the browser never runs a login handler itself). */
export function loginThrottle(): LoginThrottle {
  return throttle ?? { blockedFor: () => null, failed: () => null, cleared: () => undefined }
}

/** "Muitas tentativas. Tente de novo em N minutos.", the same for every e-mail. */
export function tooManyAttempts(remainingMs: number): MockError {
  const minutes = Math.max(1, Math.ceil(remainingMs / 60_000))
  return new MockError(`Muitas tentativas. Tente de novo em ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}.`)
}
