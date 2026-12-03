import { track } from '@/mocks/analytics'
import { db } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { activeProject, appendLog, canManageSquad, captainTakeover, dayOf, isStaff, requireCrest } from '@/mocks/squads'

/** The captain (or the staff) changes the squad's crest: shape, symbol and color. */
export function updateSquadCrest(actorId: string, squadId: string, crest: unknown) {
  return mockAction('panel-app.squads.crest.update', { squadId, crest }, () => {
    const state = db.get()
    const squad = state.squads.find((s) => s.id === squadId)
    if (!squad) throw new MockError('Squad não encontrado.')
    if (!canManageSquad(state, squadId, actorId) && !isStaff(state.users.find((u) => u.id === actorId))) throw new MockError('Só o capitão muda o brasão.')
    const next = requireCrest(crest)
    db.set((s) => ({ ...s, squads: s.squads.map((x) => (x.id === squadId ? { ...x, crest: next } : x)) }))
    appendLog({ squadId, projectId: activeProject(state, squadId)?.id ?? null, kind: 'crest-changed', actorId })
  })
}

/**
 * The person invited as captain accepts: they take over now and leave the squad they were in. A successor
 * picked during a captain's exit notice is scheduled and takes over on the exit day.
 */
export function acceptCaptainInvitation(userId: string, invitationId: string) {
  return mockAction('panel-app.squads.captain-invitations.update', { invitationId, decision: 'accepted' }, () => {
    const state = db.get()
    const invitation = state.captainInvitations.find((i) => i.id === invitationId)
    if (!invitation || invitation.userId !== userId || invitation.status !== 'pending') throw new MockError('Este convite não está mais aberto.')
    const now = Date.now()
    const at = new Date(now).toISOString()
    if (invitation.startsOn && invitation.startsOn > dayOf(now)) {
      db.set((s) => ({ ...s, captainInvitations: s.captainInvitations.map((i) => (i.id === invitationId ? { ...i, status: 'scheduled' as const, decidedAt: at } : i)) }))
    } else {
      db.set((s) => ({
        ...captainTakeover(s, invitation.squadId, userId, invitation.invitedBy, invitation.reason, now),
        captainInvitations: s.captainInvitations.map((i) => (i.id === invitationId ? { ...i, status: 'accepted' as const, decidedAt: at } : i)),
      }))
    }
    track('squad_captain_invitation_answered', { squadId: invitation.squadId, decision: 'accepted' })
  })
}

/** The person declines: the allocation goes back to the staff, in Pedidos. */
export function declineCaptainInvitation(userId: string, invitationId: string) {
  return mockAction('panel-app.squads.captain-invitations.update', { invitationId, decision: 'declined' }, () => {
    const invitation = db.get().captainInvitations.find((i) => i.id === invitationId)
    if (!invitation || invitation.userId !== userId || invitation.status !== 'pending') throw new MockError('Este convite não está mais aberto.')
    db.set((s) => ({ ...s, captainInvitations: s.captainInvitations.map((i) => (i.id === invitationId ? { ...i, status: 'declined' as const, decidedAt: new Date().toISOString() } : i)) }))
    appendLog({ squadId: invitation.squadId, projectId: activeProject(db.get(), invitation.squadId)?.id ?? null, kind: 'captain-declined', actorId: userId, subjectId: userId })
    track('squad_captain_invitation_answered', { squadId: invitation.squadId, decision: 'declined' })
  })
}
