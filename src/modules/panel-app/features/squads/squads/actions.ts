import { track } from '@/mocks/analytics'
import { db } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { notify } from '@/mocks/notifications'
import { activeProject, appendLog, canManageSquad, captainElsewhereBlocker, captainExitState, captainPauseBlocker, captainTakeover, interimBlocker, interimStartState, isStaff, leaveReplacedState, requireCrest, staffIds, userName } from '@/mocks/squads'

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
 * The person invited accepts (04/12). A captain invited by the staff takes over now. A captain of another squad leaves it by the
 * captain's exit rule first (the reason the staff wrote is the reason of the exit; their subcaptain takes over there), instead of
 * an immediate transfer. The captain who left invited someone of the squad: accepting fills the succession. An interim covers the
 * captain's leave; at the end of the leave, the interim invited as captain replaces the one who was away.
 */
export function acceptCaptainInvitation(userId: string, invitationId: string) {
  return mockAction('panel-app.squads.captain-invitations.update', { invitationId, decision: 'accepted' }, () => {
    const state = db.get()
    const invitation = state.captainInvitations.find((i) => i.id === invitationId)
    if (!invitation || invitation.userId !== userId || invitation.status !== 'pending') throw new MockError('Este convite não está mais aberto.')
    const now = Date.now()
    const at = new Date(now).toISOString()
    if (invitation.expiresAt && invitation.expiresAt <= at) throw new MockError('O prazo deste convite acabou. A staff decide o próximo passo.')
    const answered = (s: typeof state) => s.captainInvitations.map((i) => (i.id === invitationId ? { ...i, status: 'accepted' as const, decidedAt: at } : i))
    if (invitation.kind === 'interim') {
      const blocker = interimBlocker(state, userId, invitation.squadId)
      if (blocker) throw new MockError(blocker)
      db.set((s) => ({ ...interimStartState(s, invitation.leaveId ?? '', userId, now), captainInvitations: answered(s) }))
      track('squad_captain_invitation_answered', { squadId: invitation.squadId, decision: 'accepted', kind: 'interim' })
      return
    }
    const pauseBlocker = captainPauseBlocker(state, userId, invitation.squadId, now)
    if (pauseBlocker) throw new MockError(pauseBlocker)
    const elsewhere = state.squads.find((q) => q.id !== invitation.squadId && q.captainId === userId)
    if (elsewhere) {
      const blocker = captainElsewhereBlocker(state, userId, invitation.squadId)
      if (blocker) throw new MockError(blocker)
    }
    const via = invitation.exitId ? 'invitee' : 'staff'
    db.set((s) => {
      // The captain of another squad leaves it first, by the exit rule: the subcaptain takes over there.
      let next = elsewhere ? captainExitState(s, elsewhere.id, userId, invitation.reason ?? 'Mudança para outro squad, a convite da staff.', null, now) : s
      next = captainTakeover(next, invitation.squadId, userId, invitation.invitedBy, invitation.reason, now, via)
      const leave = (next.captainLeaves ?? []).find((l) => l.squadId === invitation.squadId && l.status === 'open' && l.id === invitation.leaveId)
      if (leave) next = leaveReplacedState(next, leave.id, now)
      return { ...next, captainInvitations: answered(next) }
    })
    track('squad_captain_invitation_answered', { squadId: invitation.squadId, decision: 'accepted', kind: invitation.leaveId ? 'interim-to-captain' : invitation.exitId ? 'invitee' : 'staff' })
  })
}

/** The person declines: the allocation goes back to the staff, in Pedidos. */
export function declineCaptainInvitation(userId: string, invitationId: string) {
  return mockAction('panel-app.squads.captain-invitations.update', { invitationId, decision: 'declined' }, () => {
    const invitation = db.get().captainInvitations.find((i) => i.id === invitationId)
    if (!invitation || invitation.userId !== userId || invitation.status !== 'pending') throw new MockError('Este convite não está mais aberto.')
    db.set((s) => ({ ...s, captainInvitations: s.captainInvitations.map((i) => (i.id === invitationId ? { ...i, status: 'declined' as const, decidedAt: new Date().toISOString() } : i)) }))
    appendLog({ squadId: invitation.squadId, projectId: activeProject(db.get(), invitation.squadId)?.id ?? null, kind: 'captain-declined', actorId: userId, subjectId: userId })
    // A step of the succession that fell through is the staff's to solve (Pedidos and the bell).
    const squad = db.get().squads.find((q) => q.id === invitation.squadId)
    if (invitation.exitId || invitation.leaveId) {
      for (const id of staffIds(db.get())) {
        notify(id, 'squad-follow-up', { title: `${userName(db.get(), userId)} recusou o convite do ${squad?.name ?? 'squad'}. A staff decide o próximo passo.`, url: `/admin/squads/${squad?.slug ?? ''}` })
      }
    }
    track('squad_captain_invitation_answered', { squadId: invitation.squadId, decision: 'declined' })
  })
}
