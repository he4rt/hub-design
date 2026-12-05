import type { MockDb, ObjectiveCheckInProgress } from './db'

/** The four answers of the monthly poll, in order. A label, never a score; there is no "nada" (04/12). */
export const CHECK_IN_SCALE: { value: ObjectiveCheckInProgress; label: string }[] = [
  { value: 'starting', label: 'Começando' },
  { value: 'advancing', label: 'Avançando' },
  { value: 'close', label: 'Perto' },
  { value: 'arrived', label: 'Cheguei' },
]

export const CHECK_IN_NOTE_MAX = 280

/** "2026-12", the month an answer or a dismissal counts for. */
export function monthOf(at: number | string): string {
  return (typeof at === 'string' ? at : new Date(at).toISOString()).slice(0, 7)
}

/** The month before `month`, going back `count` months: "2026-12" and 1 is "2026-11". */
export function monthsBefore(month: string, count: number): string {
  const [year, m] = month.split('-').map(Number)
  const index = year * 12 + (m - 1) - count
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`
}

/** Whether the card shows on the Início now: an objective is set, and the month is neither answered nor dismissed. */
export function checkInDue(state: MockDb, userId: string, now: number): boolean {
  const month = monthOf(now)
  const user = state.users.find((u) => u.id === userId)
  if (!user?.objective) return false
  return !state.objectiveCheckIns.some((c) => c.userId === userId && monthOf(c.answeredAt) === month) &&
    !state.objectiveCheckInDismissals.some((d) => d.userId === userId && d.month === month)
}

/** For the staff: how many answered each way in each month. No name, no row. */
export function objectiveCheckInTotals(state: MockDb): NonNullable<MockDb['objectiveCheckInTotals']> {
  const counts = new Map<string, number>()
  for (const c of state.objectiveCheckIns ?? []) {
    const key = `${monthOf(c.answeredAt)}|${c.progress}`
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return [...counts].map(([key, count]) => {
    const [month, progress] = key.split('|')
    return { month, progress: progress as ObjectiveCheckInProgress, count }
  }).toSorted((a, b) => b.month.localeCompare(a.month))
}
