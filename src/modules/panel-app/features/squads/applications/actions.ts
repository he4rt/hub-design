import { db } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'

/** The member gives up while waiting for the captain, in the waiting list or with a seat offered. */
export function canWithdraw(status: string): boolean {
  return status === 'pending' || status === 'waitlisted' || status === 'offered'
}

/** The member gives up the application; a seat offered to them goes to the next in line. */
export function withdrawApplication(userId: string, applicationId: string) {
  return mockAction('panel-app.squads.applications.destroy', { applicationId }, () => {
    const app = db.get().applications.find((a) => a.id === applicationId)
    if (!app || app.userId !== userId) throw new MockError('Candidatura não encontrada.')
    if (!canWithdraw(app.status)) throw new MockError('Só dá para desistir antes de confirmar o lugar.')
    db.set((s) => ({
      ...s,
      applications: s.applications.map((a) => (a.id === applicationId ? { ...a, status: 'withdrawn' as const, offeredAt: null } : a)),
    }))
  })
}

/** The member confirms the seat offered to them; then the GitHub invite goes, as for any accepted application. */
export function confirmOffer(userId: string, applicationId: string) {
  return mockAction('panel-app.squads.applications.offer.update', { applicationId }, () => {
    const app = db.get().applications.find((a) => a.id === applicationId)
    if (!app || app.userId !== userId) throw new MockError('Candidatura não encontrada.')
    if (app.status !== 'offered') throw new MockError('Não há lugar oferecido para confirmar. O prazo pode ter acabado.')
    db.set((s) => ({
      ...s,
      applications: s.applications.map((a) => (a.id === applicationId ? { ...a, status: 'accepted' as const, githubInvite: 'pending' as const } : a)),
    }))
  })
}
