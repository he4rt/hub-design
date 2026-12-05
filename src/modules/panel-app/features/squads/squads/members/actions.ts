import { track } from '@/mocks/analytics'
import { db, type InactivityAnswer } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { notify } from '@/mocks/notifications'
import {
  activeProject,
  appendLog,
  awaitsInactivityAnswer,
  canManageSquad,
  captainExitState,
  captainLeaveBlocker,
  captainLeaveState,
  captainPauseBlocker,
  leaveReturnState,
  openLeave,
  formatDateTime,
  freeSeatBlocker,
  INACTIVITY_MESSAGE_MIN,
  INACTIVITY_REASON,
  isCaptain,
  isInactivityRepeat,
  inactivityWarningDays,
  needsInactivityMessage,
  openVote,
  openVoteState,
  requireText,
  ruleValue,
  squadVoters,
  subcaptainOf,
  voteBlocker,
  votePhase,
} from '@/mocks/squads'

export function canLeave(captainId: string | null, userId: string): boolean {
  return captainId !== userId
}

/**
 * The member says they leave and has the rule `member_exit_undo_hours` to undo it (docs/squads.md). Until then they
 * stay, with access to the repository; when the time passes `settleMemberExits` takes them out and frees the seat.
 */
export function leaveSquad(userId: string, squadId: string) {
  return mockAction('panel-app.squads.member-exit.store', { squadId }, () => {
    const state = db.get()
    const squad = state.squads.find((s) => s.id === squadId)
    const active = state.memberships.filter((m) => m.squadId === squadId && m.userId === userId && m.leftAt === null)
    if (!squad || active.length === 0) throw new MockError('Você não está neste squad.')
    if (!canLeave(squad.captainId, userId)) throw new MockError('O capitão sai da capitania em Sair da capitania.')
    if (active[0].leavesAt) throw new MockError(`Você já avisou que sai em ${formatDateTime(active[0].leavesAt)}.`)
    const leavesAt = new Date(Date.now() + ruleValue(state, 'member_exit_undo_hours') * 60 * 60 * 1000).toISOString()
    db.set((s) => ({ ...s, memberships: s.memberships.map((m) => (active.includes(m) ? { ...m, leavesAt } : m)) }))
    appendLog({ squadId, projectId: active[0].projectId, kind: 'member-leaving', actorId: userId, subjectId: userId, detail: `sai em ${formatDateTime(leavesAt)}` })
    track('squad_leave_announced', { squadId, projectId: active[0].projectId, userId, role: 'member' })
  })
}

/** Within the notice, the member changes their mind and stays. */
export function cancelLeaveSquad(userId: string, squadId: string) {
  return mockAction('panel-app.squads.member-exit.destroy', { squadId }, () => {
    const active = db.get().memberships.filter((m) => m.squadId === squadId && m.userId === userId && m.leftAt === null)
    if (!active.some((m) => m.leavesAt)) throw new MockError('Você não avisou que sai deste squad.')
    db.set((s) => ({ ...s, memberships: s.memberships.map((m) => (active.includes(m) ? { ...m, leavesAt: null } : m)) }))
  })
}

/**
 * The captain leaves at once, with no transition (docs/squads.md, 04/12). The reason is mandatory and only the staff reads it;
 * the whole squad hears of the exit and of who takes over. Who takes over, in order: the subcaptain, at once; without one,
 * whoever of the squad the captain invites now (`inviteeId`, optional), who accepts or declines in `captain_succession_days`;
 * last, the staff allocates a captain. The staff answers the captain; it never approves or refuses the exit.
 */
export function leaveCaptaincy(userId: string, squadId: string, input: { reason: string; inviteeId?: string | null }) {
  return mockAction('panel-app.squads.captain-exit.store', { squadId, ...input }, () => {
    const state = db.get()
    const squad = state.squads.find((s) => s.id === squadId)
    if (!squad || !isCaptain(squad, userId)) throw new MockError('Só o capitão sai da capitania.')
    if (openLeave(state, squadId)) throw new MockError('Há um afastamento em andamento. Volte do afastamento antes de sair.')
    const reason = requireText(input.reason ?? '', 10, 'Diga à staff o motivo, com ao menos 10 caracteres. Só a staff lê.', 'reason')
    const inviteeId = input.inviteeId || null
    if (inviteeId && !subcaptainOf(state, squad)) {
      if (inviteeId === userId || !squadVoters(state, squadId).includes(inviteeId)) throw new MockError('Convide alguém do squad.', 'inviteeId')
      const blocker = captainPauseBlocker(state, inviteeId, squadId, Date.now())
      if (blocker) throw new MockError(blocker, 'inviteeId')
    }
    db.set((s) => captainExitState(s, squadId, userId, reason, inviteeId, Date.now()))
    track('squad_leave_announced', { squadId, userId, role: 'captain' })
    return { successor: subcaptainOf(state, squad) ? 'subcaptain' : inviteeId ? 'invitee' : 'staff' }
  })
}

/**
 * The captain steps away for a while (04/12): the subcaptain takes over as interim at once; without one the staff invites an
 * interim, and only if nobody takes the project the staff pauses it. It lasts the rule `captain_leave_days`. The reason is for the staff.
 */
export function startCaptainLeave(userId: string, squadId: string, reason: string) {
  return mockAction('panel-app.squads.captain-leave.store', { squadId, reason }, () => {
    const state = db.get()
    const blocker = captainLeaveBlocker(state, squadId, userId)
    if (blocker) throw new MockError(blocker)
    const text = requireText(reason ?? '', 10, 'Diga à staff o motivo, com ao menos 10 caracteres. Só a staff lê.', 'reason')
    db.set((s) => captainLeaveState(s, squadId, userId, text, Date.now()))
    track('squad_captain_leave_started', { squadId, userId })
  })
}

/** The captain comes back from the leave: the interim steps down, and a project paused for the leave resumes. */
export function returnFromCaptainLeave(userId: string, squadId: string) {
  return mockAction('panel-app.squads.captain-leave.destroy', { squadId }, () => {
    const leave = openLeave(db.get(), squadId)
    if (!leave || leave.captainId !== userId) throw new MockError('Você não está afastado deste squad.')
    db.set((s) => leaveReturnState(s, leave.id, Date.now()))
    track('squad_captain_leave_ended', { squadId, outcome: 'returned' })
  })
}

/** The captain opens the squad's vote for subcaptain; if they don't, it opens by itself after the rule's days. */
export function openSubcaptainVote(userId: string, squadId: string) {
  return mockAction('panel-app.squads.subcaptain-votes.store', { squadId }, () => {
    const state = db.get()
    const squad = state.squads.find((s) => s.id === squadId)
    if (!squad || !isCaptain(squad, userId)) throw new MockError('Só o capitão abre a votação.')
    const blocker = voteBlocker(state, squad)
    if (blocker) throw new MockError(blocker)
    db.set((s) => openVoteState(s, squadId, userId, Date.now()))
    track('squad_subcaptain_vote_opened', { squadId, by: 'captain' })
  })
}

/** A member of the squad (not the captain) signs up as candidate while the sign-up is open. */
export function signUpForSubcaptain(userId: string, squadId: string) {
  return mockAction('panel-app.squads.subcaptain-votes.candidates.store', { squadId }, () => {
    const state = db.get()
    const vote = openVote(state, squadId)
    if (!vote || votePhase(vote, Date.now()) !== 'signup') throw new MockError('A inscrição não está aberta.')
    const squad = state.squads.find((s) => s.id === squadId)
    if (!squadVoters(state, squadId).includes(userId) || squad?.captainId === userId) throw new MockError('Só quem está no squad se inscreve, menos o capitão.')
    if (vote.candidates.some((c) => c.userId === userId)) throw new MockError('Você já se inscreveu.')
    const at = new Date().toISOString()
    db.set((s) => ({ ...s, subcaptainVotes: s.subcaptainVotes.map((v) => (v.id === vote.id ? { ...v, candidates: [...v.candidates, { userId, signedAt: at }] } : v)) }))
  })
}

/** Each member votes yes or no on each candidate, once, while the voting is open. Nobody sees a count. */
export function voteForSubcaptain(userId: string, squadId: string, candidateId: string, yes: boolean) {
  return mockAction('panel-app.squads.subcaptain-votes.ballots.store', { squadId, candidateId, yes }, () => {
    const state = db.get()
    const vote = openVote(state, squadId)
    if (!vote || votePhase(vote, Date.now()) !== 'voting') throw new MockError('A votação não está aberta.')
    if (!squadVoters(state, squadId).includes(userId)) throw new MockError('Só quem está no squad vota.')
    if (!vote.candidates.some((c) => c.userId === candidateId)) throw new MockError('Esta pessoa não se inscreveu.')
    if (candidateId === userId) throw new MockError('Você não vota em si.')
    if (typeof yes !== 'boolean') throw new MockError('Vote sim ou não.')
    if (vote.ballots.some((b) => b.voterId === userId && b.candidateId === candidateId)) throw new MockError('Você já votou nesta pessoa.')
    db.set((s) => ({ ...s, subcaptainVotes: s.subcaptainVotes.map((v) => (v.id === vote.id ? { ...v, ballots: [...v.ballots, { voterId: userId, candidateId, yes }] } : v)) }))
  })
}

/** Nobody was elected: the captain invites someone of the squad, who accepts or declines. */
export function inviteSubcaptain(userId: string, squadId: string, inviteeId: string) {
  return mockAction('panel-app.squads.subcaptain-invitations.store', { squadId, inviteeId }, () => {
    const state = db.get()
    const squad = state.squads.find((s) => s.id === squadId)
    if (!squad || !isCaptain(squad, userId)) throw new MockError('Só o capitão convida.')
    if (subcaptainOf(state, squad) || openVote(state, squadId)) throw new MockError('O squad tem subcapitão ou votação aberta.')
    if (inviteeId === userId || !squadVoters(state, squadId).includes(inviteeId)) throw new MockError('Convide alguém do squad.', 'invitee')
    db.set((s) => ({ ...s, squads: s.squads.map((x) => (x.id === squadId ? { ...x, subcaptainInviteeId: inviteeId } : x)) }))
  })
}

export function answerSubcaptainInvitation(userId: string, squadId: string, accept: boolean) {
  return mockAction('panel-app.squads.subcaptain-invitations.update', { squadId, accept }, () => {
    const squad = db.get().squads.find((s) => s.id === squadId)
    if (!squad || squad.subcaptainInviteeId !== userId) throw new MockError('Não há convite para você.')
    db.set((s) => ({ ...s, squads: s.squads.map((x) => (x.id === squadId ? { ...x, subcaptainInviteeId: null, subcaptainId: accept ? userId : x.subcaptainId } : x)) }))
    if (accept) appendLog({ squadId, projectId: activeProject(db.get(), squadId)?.id ?? null, kind: 'subcaptain-changed', actorId: squad.captainId ?? userId, subjectId: userId, detail: 'convidado pelo capitão' })
  })
}

/** The subcaptain leaves the role whenever they want, without leaving the squad or the seat. */
export function leaveSubcaptainRole(userId: string, squadId: string) {
  return mockAction('panel-app.squads.subcaptain.destroy', { squadId }, () => {
    const squad = db.get().squads.find((s) => s.id === squadId)
    if (!squad || squad.subcaptainId !== userId) throw new MockError('Você não é o subcapitão deste squad.')
    // Leaving the role opens another vote by itself (04/12).
    db.set((s) => ({ ...s, squads: s.squads.map((x) => (x.id === squadId ? { ...x, subcaptainId: null, subcaptainVacatedAt: new Date().toISOString() } : x)) }))
    appendLog({ squadId, projectId: activeProject(db.get(), squadId)?.id ?? null, kind: 'subcaptain-changed', actorId: userId, subjectId: userId, detail: 'deixou o papel' })
  })
}

/**
 * Days without activity: the captain (or the super admin, who follows every squad) writes to the person in the
 * Hub, with a suggested text they can edit. The Hub sends nothing by itself. A new message clears the answer to
 * the previous one. It does not go to the squad's history.
 */
export function sendInactivityMessage(userId: string, membershipId: string, message: string) {
  return mockAction('panel-app.squads.members.inactivity-messages.store', { membershipId, message }, () => {
    const state = db.get()
    const m = state.memberships.find((x) => x.id === membershipId)
    const squad = state.squads.find((s) => s.id === m?.squadId)
    if (!m || !squad || !canManageSquad(state, squad.id, userId)) throw new MockError('Só o capitão manda esta mensagem.')
    if (!needsInactivityMessage(state, m, Date.now())) {
      throw new MockError(`A mensagem é para quem está há ${inactivityWarningDays(state, m)} dias sem atividade e sem mensagem esperando resposta.`)
    }
    const text = requireText(message, INACTIVITY_MESSAGE_MIN, `Escreva a mensagem com pelo menos ${INACTIVITY_MESSAGE_MIN} caracteres.`, 'message')
    const at = new Date().toISOString()
    db.set((s) => ({
      ...s,
      memberships: s.memberships.map((x) =>
        x.id === m.id ? { ...x, inactivityMessage: text, inactivityMessageAt: at, inactivityMessageBy: userId, inactivityAnswer: null, inactivityAnsweredAt: null } : x,
      ),
    }))
    notify(m.userId, 'inactivity-message', { title: `Mensagem do capitão do ${squad.name}`, url: `/app/squads/${squad.slug}` })
    track('squad_inactivity_message_sent', { squadId: squad.id, projectId: m.projectId, repeat: isInactivityRepeat(m), by: userId === squad.captainId ? 'captain' : 'super-admin' })
  })
}

/**
 * The person answers the captain's message. "Vou continuar" starts the count again, and the next notice comes
 * after the rule `inactivity_repeat_days`; "Quero sair" starts the member exit notice, the same as "Sair do squad".
 */
export function answerInactivityMessage(userId: string, squadId: string, answer: InactivityAnswer) {
  return mockAction('panel-app.squads.members.inactivity-messages.update', { squadId, answer }, () => {
    const state = db.get()
    const m = state.memberships.find((x) => x.squadId === squadId && x.userId === userId && x.leftAt === null)
    if (!m || !awaitsInactivityAnswer(state, m)) throw new MockError('Não há mensagem do capitão para responder.')
    if (answer !== 'continue' && answer !== 'leave') throw new MockError('Responda "Vou continuar" ou "Quero sair".')
    const at = new Date().toISOString()
    const leavesAt = answer === 'leave' ? new Date(Date.now() + ruleValue(state, 'member_exit_undo_hours') * 60 * 60 * 1000).toISOString() : null
    db.set((s) => ({
      ...s,
      memberships: s.memberships.map((x) =>
        x.squadId === squadId && x.userId === userId && x.leftAt === null
          ? { ...x, inactivityAnswer: answer, inactivityAnsweredAt: at, ...(answer === 'continue' ? { lastActiveAt: at, inactivityRepeats: (x.inactivityRepeats ?? 0) + 1 } : { leavesAt }) }
          : x,
      ),
    }))
    track('squad_inactivity_answered', { squadId, projectId: m.projectId, answer })
    if (leavesAt) {
      appendLog({ squadId, projectId: m.projectId, kind: 'member-leaving', actorId: userId, subjectId: userId, detail: `sai em ${formatDateTime(leavesAt)}` })
      track('squad_leave_announced', { squadId, projectId: m.projectId, userId, role: 'member' })
    }
  })
}

/**
 * The captain (or the super admin) frees the seat of someone without activity for the free days who did not
 * answer the message within the answer days. The participation closes with the inactivity reason, the history
 * stays and the seat goes to the waiting list.
 */
export function freeInactiveSeat(userId: string, membershipId: string, feedback: string) {
  return mockAction('panel-app.squads.members.destroy', { membershipId, reason: 'inactivity', feedback }, () => {
    const state = db.get()
    const m = state.memberships.find((x) => x.id === membershipId)
    const squad = state.squads.find((s) => s.id === m?.squadId)
    if (!m || !squad || !canManageSquad(state, squad.id, userId)) throw new MockError('Só o capitão libera o lugar.')
    const blocker = freeSeatBlocker(state, m, Date.now())
    if (blocker) throw new MockError(blocker)
    // The person always hears from the captain why the seat was freed: a private feedback, like any other.
    const text = requireText(feedback ?? '', 30, 'Escreva um retorno de ao menos 30 caracteres para a pessoa.', 'feedback')
    const at = new Date().toISOString()
    db.set((s) => ({ ...s, memberships: s.memberships.map((x) => (x.id === m.id ? { ...x, leftAt: at, leftReason: INACTIVITY_REASON, exitFeedback: text } : x)) }))
    notify(m.userId, 'inactivity-message', { title: `Seu lugar no ${squad.name} ficou livre. Leia o retorno do capitão.`, url: '/app/squads' })
    appendLog({ squadId: m.squadId, projectId: m.projectId, kind: 'member-left', actorId: userId, subjectId: m.userId, detail: 'lugar livre por inatividade' })
    track('squad_left', { squadId: m.squadId, projectId: m.projectId, userId: m.userId, role: 'member', reason: 'inactivity' })
  })
}
