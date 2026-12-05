import { installLoginThrottle, LOGIN_LOCK_MINUTES, LOGIN_MAX_ATTEMPTS, type LoginGuard } from '@/mocks/login-throttle'
import { first, now, sql } from './database/connection'

type Row = { attempts: number; locked_until: string | null }

const key = (guard: LoginGuard, email: string) => ({ guard, email: email.trim().toLowerCase() })

/** Installs the counter of wrong passwords in `login_attempts`; called when the auth module loads. */
export function initializeLoginThrottle() {
  installLoginThrottle({
    blockedFor(guard, email) {
      const row = first<Row>('SELECT attempts, locked_until FROM login_attempts WHERE guard = $guard AND email = $email', key(guard, email))
      if (!row?.locked_until) return null
      const left = Date.parse(row.locked_until) - Date.now()
      if (left > 0) return left
      // The wait is over: the count starts again.
      sql.query('DELETE FROM login_attempts WHERE guard = $guard AND email = $email').run(key(guard, email))
      return null
    },
    failed(guard, email) {
      const row = first<Row>('SELECT attempts, locked_until FROM login_attempts WHERE guard = $guard AND email = $email', key(guard, email))
      const attempts = (row?.attempts ?? 0) + 1
      const lockedUntil = attempts >= LOGIN_MAX_ATTEMPTS ? new Date(Date.now() + LOGIN_LOCK_MINUTES * 60_000).toISOString() : null
      sql.query(`INSERT INTO login_attempts (guard, email, attempts, locked_until, last_attempt_at) VALUES ($guard, $email, $attempts, $lockedUntil, $at)
        ON CONFLICT (guard, email) DO UPDATE SET attempts = excluded.attempts, locked_until = excluded.locked_until, last_attempt_at = excluded.last_attempt_at`)
        .run({ ...key(guard, email), attempts, lockedUntil, at: now() })
      return lockedUntil ? LOGIN_LOCK_MINUTES * 60_000 : null
    },
    cleared(guard, email) {
      sql.query('DELETE FROM login_attempts WHERE guard = $guard AND email = $email').run(key(guard, email))
    },
  })
}
