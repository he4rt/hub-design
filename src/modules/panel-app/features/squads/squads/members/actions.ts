import { track } from '@/mocks/analytics'
import { db } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { activeProject, appendLog, dayOf, formatDate, hasInactivityNotice, isCaptain, openVote, openVoteState, ruleValue, squadVoters, subcaptainOf, voteBlocker, votePhase } from '@/mocks/squads'

export function canLeave(captainId: string | null, userId: string): boolean {
  return captainId !== userId
}

/**
 * The member says they leave and has the rule `member_exit_notice_days` to rethink (docs/squads.md). Until then they
 * stay, with access to the repository; on that day `settleMemberExits` takes them out and frees the seat.
 */
export function leaveSquad(userId: string, squadId: string) {
  return mockAction('panel-app.squads.member-exit.store', { squadId }, () => {
    const state = db.get()
    const squad = state.squads.find((s) => s.id === squadId)
    const active = state.memberships.filter((m) => m.squadId === squadId && m.userId === userId && m.leftAt === null)
    if (!squad || active.length === 0) throw new MockError('Você não está neste squad.')
    if (!canLeave(squad.captainId, userId)) throw new MockError('O capitão avisa a saída com a data em que sai.')
    if (active[0].leavesAt) throw new MockError(`Você já avisou que sai em ${formatDate(active[0].leavesAt)}.`)
    const leavesAt = dayOf(Date.now() + ruleValue(state, 'member_exit_notice_days') * 24 * 60 * 60 * 1000)
    db.set((s) => ({ ...s, memberships: s.memberships.map((m) => (active.includes(m) ? { ...m, leavesAt } : m)) }))
    appendLog({ squadId, projectId: active[0].projectId, kind: 'member-leaving', actorId: userId, subjectId: userId, detail: `sai em ${formatDate(leavesAt)}` })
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
 * Nobody holds the captain: they say the day they leave, from tomorrow on, and the day does not change
 * (docs/squads.md). Until then nobody takes their place; on that day `settleCaptainExits` takes them out.
 */
export function announceCaptainExit(userId: string, squadId: string, leavesAt: string) {
  return mockAction('panel-app.squads.captain-exit.store', { squadId, leavesAt }, () => {
    const squad = db.get().squads.find((s) => s.id === squadId)
    if (!squad || !isCaptain(squad, userId)) throw new MockError('Só o capitão avisa a saída.')
    if (squad.captainLeavesAt) throw new MockError(`Você já avisou que sai em ${formatDate(squad.captainLeavesAt)}.`)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(leavesAt)) throw new MockError('Escolha o dia em que você sai.', 'leavesAt')
    if (leavesAt <= dayOf(Date.now())) throw new MockError('Escolha um dia a partir de amanhã.', 'leavesAt')
    db.set((s) => ({ ...s, squads: s.squads.map((x) => (x.id === squadId ? { ...x, captainLeavesAt: leavesAt } : x)) }))
    appendLog({ squadId, projectId: activeProject(db.get(), squadId)?.id ?? null, kind: 'captain-leaving', actorId: userId, subjectId: userId, detail: `sai em ${formatDate(leavesAt)}` })
    track('squad_leave_announced', { squadId, userId, role: 'captain' })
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
    db.set((s) => ({ ...s, squads: s.squads.map((x) => (x.id === squadId ? { ...x, subcaptainId: null } : x)) }))
    appendLog({ squadId, projectId: activeProject(db.get(), squadId)?.id ?? null, kind: 'subcaptain-changed', actorId: userId, subjectId: userId, detail: 'deixou o papel' })
  })
}

/** \"Vou continuar\": after days without activity, the person says they stay; the count starts again. */
export function confirmActivity(userId: string, squadId: string) {
  return mockAction('panel-app.squads.activity.store', { squadId }, () => {
    const state = db.get()
    const m = state.memberships.find((x) => x.squadId === squadId && x.userId === userId && x.leftAt === null)
    if (!m || !hasInactivityNotice(state, m)) throw new MockError('Não há aviso de atividade para responder.')
    db.set((s) => ({ ...s, memberships: s.memberships.map((x) => (x.id === m.id ? { ...x, lastActiveAt: new Date().toISOString(), inactivityNoticeAt: null } : x)) }))
  })
}
