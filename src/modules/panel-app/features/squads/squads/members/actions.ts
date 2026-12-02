import { db } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { activeProject, appendLog, canManageSquad, dayOf, formatDate, isCaptain, MEMBER_EXIT_NOTICE_DAYS, moderate } from '@/mocks/squads'

export function updateResponsibilities(actorId: string, membershipId: string, responsibilities: string) {
  return mockAction('panel-app.squads.members.update', { membershipId, responsibilities }, () => {
    const state = db.get()
    const m = state.memberships.find((x) => x.id === membershipId && x.leftAt === null)
    if (!m) throw new MockError('Participação não encontrada.')
    if (!canManageSquad(state, m.squadId, actorId)) throw new MockError('Só o capitão edita as responsabilidades.')
    const text = responsibilities.trim()
    moderate(text)
    db.set((s) => ({
      ...s,
      memberships: s.memberships.map((x) => (x.id === membershipId ? { ...x, responsibilities: text } : x)),
    }))
  })
}

export function canLeave(captainId: string | null, userId: string): boolean {
  return captainId !== userId
}

/**
 * The member says they leave and has MEMBER_EXIT_NOTICE_DAYS to rethink (docs/squads.md). Until then they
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
    const leavesAt = dayOf(Date.now() + MEMBER_EXIT_NOTICE_DAYS * 24 * 60 * 60 * 1000)
    db.set((s) => ({ ...s, memberships: s.memberships.map((m) => (active.includes(m) ? { ...m, leavesAt } : m)) }))
    appendLog({ squadId, projectId: active[0].projectId, kind: 'member-leaving', actorId: userId, subjectId: userId, detail: `sai em ${formatDate(leavesAt)}` })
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
  })
}
