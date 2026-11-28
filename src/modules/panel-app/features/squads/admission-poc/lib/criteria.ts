export type Verdict = 'meets' | 'not-yet'
export type Check = { criterion: string; verdict: Verdict | null }

export const blankChecks = (criteria: string[]): Check[] => criteria.map((criterion) => ({ criterion, verdict: null }))
export const metCount = (checks: Check[]) => checks.filter((c) => c.verdict === 'meets').length
export const needed = (checks: Check[]) => Math.ceil(checks.length / 2)
/** Apt with at least half of the captain's criteria. The staff floor was already checked by the Hub. */
export const isApt = (checks: Check[]) => checks.every((c) => c.verdict) && metCount(checks) >= needed(checks)
