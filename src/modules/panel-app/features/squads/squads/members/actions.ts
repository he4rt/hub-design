import { track } from '@/mocks/analytics'
import { db } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { activeProject, appendLog, dayOf, formatDate, isCaptain, ruleValue } from '@/mocks/squads'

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
