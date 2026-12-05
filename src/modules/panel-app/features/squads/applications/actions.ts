import { track } from '@/mocks/analytics'
import { db, type SquadApplication } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { GITHUB_REQUIRED, requireGithub } from '@/mocks/squads'

/** The member gives up while waiting for the captain, in the waiting list or with a seat offered. */
export function canWithdraw(status: string): boolean {
  return status === 'pending' || status === 'waitlisted' || status === 'offered'
}

/** "Não vou entrar": accepted, with the GitHub invite still unaccepted, the member gives up the reserved seat. */
export function canDeclineInvite(app: Pick<SquadApplication, 'status' | 'githubInvite'>): boolean {
  return app.status === 'accepted' && app.githubInvite === 'pending'
}

/**
 * The member gives up the application; a seat offered or reserved for them goes to the next in line.
 * Also "Não vou entrar" on a pending GitHub invite, which frees the seat at once.
 */
export function withdrawApplication(userId: string, applicationId: string) {
  return mockAction('panel-app.squads.applications.destroy', { applicationId }, () => {
    const app = db.get().applications.find((a) => a.id === applicationId)
    if (!app || app.userId !== userId) throw new MockError('Candidatura não encontrada.')
    if (!canWithdraw(app.status) && !canDeclineInvite(app)) throw new MockError('Você já está no squad: para sair, avise a saída em Meu squad.')
    db.set((s) => ({
      ...s,
      applications: s.applications.map((a) => (a.id === applicationId ? { ...a, status: 'withdrawn' as const, offeredAt: null } : a)),
    }))
    track('squad_application_withdrawn', { applicationId, projectId: app.projectId, from: app.status })
  })
}

/** The member confirms the seat offered to them; then the GitHub invite goes, as for any accepted application. */
export function confirmOffer(userId: string, applicationId: string) {
  return mockAction('panel-app.squads.applications.offer.update', { applicationId }, () => {
    const app = db.get().applications.find((a) => a.id === applicationId)
    if (!app || app.userId !== userId) throw new MockError('Candidatura não encontrada.')
    if (app.status !== 'offered') throw new MockError('Não há lugar oferecido para confirmar. O prazo pode ter acabado.')
    // The GitHub invite that follows needs the account.
    requireGithub(db.get(), userId, 'squad_seat_confirmation', GITHUB_REQUIRED.squad, 'github')
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      applications: s.applications.map((a) =>
        a.id === applicationId ? { ...a, status: 'accepted' as const, githubInvite: 'pending' as const, invitedAt: now, inviteResends: 0 } : a,
      ),
    }))
  })
}
