import { track } from '@/mocks/analytics'
import { db, newId, type ObjectiveCheckInProgress } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { CHECK_IN_NOTE_MAX, CHECK_IN_SCALE, monthOf } from '@/mocks/objective-check-ins'
import { moderate } from '@/mocks/squads'

/**
 * The member answers the monthly poll of the objective ("Como você está em relação ao seu objetivo?"). The answer
 * is theirs alone; the objective is saved with it, as it was that day. One answer per month.
 */
export function answerObjectiveCheckIn(userId: string, input: { progress: ObjectiveCheckInProgress | null; note?: string }) {
  return mockAction('panel-app.skill-matrix.objective-check-ins.store', { userId, progress: input.progress }, () => {
    const state = db.get()
    const user = state.users.find((u) => u.id === userId)
    if (!user?.objective) throw new MockError('Defina seu objetivo no perfil antes de responder.')
    if (!input.progress || !CHECK_IN_SCALE.some((o) => o.value === input.progress)) throw new MockError('Escolha onde você está.', 'progress')
    const note = (input.note ?? '').trim()
    if (note.length > CHECK_IN_NOTE_MAX) throw new MockError(`Use até ${CHECK_IN_NOTE_MAX} caracteres.`, 'note')
    if (note) moderate(note, 'note')
    const answeredAt = new Date().toISOString()
    const month = monthOf(answeredAt)
    if (state.objectiveCheckIns.some((c) => c.userId === userId && monthOf(c.answeredAt) === month)) throw new MockError('Você já respondeu neste mês.')
    const checkIn = { id: newId(), userId, objective: user.objective, progress: input.progress, note: note || null, answeredAt }
    db.set((s) => ({ ...s, objectiveCheckIns: [...s.objectiveCheckIns, checkIn] }))
    track('objective_check_in_answered', { objective: checkIn.objective, progress: checkIn.progress, hasNote: !!note })
    return { id: checkIn.id }
  })
}

/** "Agora não": the card leaves for the rest of the month and comes back the next one. */
export function dismissObjectiveCheckIn(userId: string) {
  return mockAction('panel-app.skill-matrix.objective-check-ins.dismissals.store', { userId }, () => {
    const month = monthOf(Date.now())
    const state = db.get()
    if (state.objectiveCheckInDismissals.some((d) => d.userId === userId && d.month === month)) return
    db.set((s) => ({ ...s, objectiveCheckInDismissals: [...s.objectiveCheckInDismissals, { userId, month }] }))
    track('objective_check_in_dismissed', {})
  })
}
