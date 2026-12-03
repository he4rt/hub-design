import { beforeEach, expect, test } from 'bun:test'

// Run the public action handlers against an in-memory store only, never the API/database.
Object.assign(globalThis, { __HUB_SERVER__: true, window: { matchMedia: () => ({ matches: false }) } })
const { db, seedState } = await import('@/mocks/db')
const { applyBlocker, dayOf, settleCaptainExits, settleMemberExits } = await import('@/mocks/squads')
const { inviteAccepted } = await import('@/mocks/github')
const { announceCaptainExit, cancelLeaveSquad, leaveSquad } = await import('@/modules/panel-app/features/squads/squads/members/actions')
const { changeCaptain } = await import('@/modules/panel-admin/features/squads/squads/actions')

// Ana (u2) is in Loja Comunitária (s1), led by Rafael (u6). Agenda (s2) and Bot (s3) get an open project.
beforeEach(() =>
  db.set(() => {
    const s = structuredClone(seedState)
    const p2 = s.projects.find((p) => p.id === 'p2')!
    const open = { ...p2, status: 'active' as const, seats: 6 }
    return {
      ...s,
      squads: s.squads.map((q) => (q.id === 's3' ? { ...q, captainId: 'u1' } : q)),
      projects: [...s.projects.filter((p) => p.id !== 'p2'), open, { ...open, id: 'p3', slug: 'bot', squadId: 's3' }],
      memberships: s.memberships.map((m) => (m.projectId === 'p2' ? { ...m, leftAt: m.leftAt ?? '2026-01-01T00:00:00Z' } : m)),
    }
  }),
)

const project = (id: string) => db.get().projects.find((p) => p.id === id)!
const application = (id: string, projectId: string, status: 'pending' | 'accepted', githubInvite: 'not-needed' | 'pending') => ({
  id, projectId, userId: 'u2', answers: [], roleId: null, secondRoleId: null, evidence: [], status, decision: null, githubInvite, createdAt: '2026-12-01T00:00:00Z',
})

test('a member of another squad applies as a transfer, one at a time; a captain does not apply elsewhere', () => {
  expect(applyBlocker(db.get(), 'u2', project('p2'))).toBeNull()
  db.set((s) => ({ ...s, applications: [...s.applications, application('t1', 'p2', 'pending', 'not-needed')] }))
  expect(applyBlocker(db.get(), 'u2', project('p3'))).toBe('Você já tem uma transferência em andamento. Espere a resposta ou desista dela.')
  expect(applyBlocker(db.get(), 'u6', project('p2'))).toBe('Capitão só vai para um squad sem capitão, pela staff.')
})

test('entering the new squad takes the member out of the old one, and both logs say so', async () => {
  db.set((s) => ({ ...s, applications: [...s.applications, application('t2', 'p2', 'accepted', 'pending')] }))
  await inviteAccepted('t2')
  const ana = db.get().memberships.filter((m) => m.userId === 'u2' && m.leftAt === null)
  expect(ana.map((m) => m.squadId)).toEqual(['s2'])
  const old = db.get().memberships.find((m) => m.userId === 'u2' && m.squadId === 's1')!
  expect(old.leftReason).toBe('Transferência para ' + db.get().squads.find((q) => q.id === 's2')!.name)
  expect(db.get().squadLog.some((e) => e.squadId === 's1' && e.kind === 'member-left' && e.subjectId === 'u2')).toBe(true)
})

test('the captain leaves on the day they chose; with nobody in their place the project stalls until the staff allocates one', async () => {
  const DAY = 24 * 60 * 60 * 1000
  await expect(announceCaptainExit('u6', 's1', dayOf(Date.now()))).rejects.toThrow('Escolha um dia a partir de amanhã.')
  const tomorrow = dayOf(Date.now() + DAY)
  await announceCaptainExit('u6', 's1', tomorrow)
  // The notice is the captain's: not even the super admin puts someone in the place before the day.
  await expect(changeCaptain('u1', 's1', 'u2', 'Sucessão antecipada')).rejects.toThrow('Aloque o novo capitão a partir desse dia.')
  // The day before, nothing moves; on the day, Rafael leaves.
  expect(settleCaptainExits(db.get(), Date.now())).toBeNull()
  db.set((s) => settleCaptainExits(s, Date.now() + DAY)!)
  const squad = db.get().squads.find((q) => q.id === 's1')!
  expect([squad.captainId, squad.status]).toEqual([null, 'inactive'])
  expect(db.get().memberships.some((m) => m.squadId === 's1' && m.userId === 'u6' && m.leftAt === null)).toBe(false)
  expect(project('p1').status).toBe('active')
  expect(applyBlocker(db.get(), 'u3', project('p1'))).toBe('O projeto está parado até um capitão novo assumir.')
  await changeCaptain('u1', 's1', 'u2', '')
  expect(db.get().squads.find((q) => q.id === 's1')!.status).toBe('active')
})

test('a member who says they leave keeps the seat for 3 days, can cancel, and on the day the seat is free', async () => {
  const DAY = 24 * 60 * 60 * 1000
  const active = () => db.get().memberships.some((m) => m.squadId === 's1' && m.userId === 'u2' && m.leftAt === null)
  await leaveSquad('u2', 's1')
  await cancelLeaveSquad('u2', 's1')
  expect(settleMemberExits(db.get(), Date.now() + 3 * DAY)).toBeNull()
  await leaveSquad('u2', 's1')
  // Two days later nothing moves; on the third day Ana leaves.
  expect(settleMemberExits(db.get(), Date.now() + 2 * DAY)).toBeNull()
  expect(active()).toBe(true)
  db.set((s) => settleMemberExits(s, Date.now() + 3 * DAY)!)
  expect(active()).toBe(false)
  expect(db.get().squadLog.some((e) => e.squadId === 's1' && e.kind === 'member-left' && e.subjectId === 'u2')).toBe(true)
})

test('the waiting list: a free seat goes to the first in line, who confirms it in 3 days or goes back to the end', async () => {
  const { waitlistApplication, offerSeat, acceptApplication } = await import('@/modules/panel-app/features/squads/squads/applications/actions')
  const { confirmOffer } = await import('@/modules/panel-app/features/squads/applications/actions')
  const { freeSeats, settleOffers } = await import('@/mocks/squads')
  const DAY = 24 * 60 * 60 * 1000
  const app = (id: string, userId: string, createdAt: string) => ({ id, userId, projectId: 'p1', status: 'pending' as const, answers: [], roleId: null, secondRoleId: null, evidence: [], decision: null, githubInvite: 'not-needed' as const, createdAt })
  db.set((s) => {
    const taken = s.memberships.filter((m) => m.projectId === 'p1' && m.leftAt === null).length
    return { ...s, projects: s.projects.map((x) => (x.id === 'p1' ? { ...x, seats: taken } : x)), applications: [app('w1', 'u3', '2026-11-01T00:00:00Z'), app('w2', 'u4', '2026-11-02T00:00:00Z')] }
  })
  // Full: neither can be accepted; both wait in line, first come first.
  await expect(acceptApplication('u6', 'w1', { feedback: 'Atende aos critérios de back-end e tem testes no PR de entrada.' })).rejects.toThrow('lugares')
  await waitlistApplication('u6', 'w2', { feedback: 'Atende aos critérios de back-end e tem testes no PR de entrada.' })
  // w2 went in line a day before w1.
  db.set((s) => ({ ...s, applications: s.applications.map((a) => (a.id === 'w2' ? { ...a, waitlistedAt: new Date(Date.now() - DAY).toISOString() } : a)) }))
  await waitlistApplication('u6', 'w1', { feedback: 'Atende aos critérios de back-end e tem testes no PR de entrada.' })
  // A seat opens: only the first in line (w2, waitlisted first) can get it.
  db.set((s) => ({ ...s, projects: s.projects.map((x) => (x.id === 'p1' ? { ...x, seats: x.seats + 1 } : x)) }))
  await expect(offerSeat('u6', 'w1')).rejects.toThrow('antes na lista')
  await offerSeat('u6', 'w2')
  const project = () => db.get().projects.find((x) => x.id === 'p1')!
  expect(freeSeats(db.get(), project())).toBe(0)
  // Missed the 3 days: back to the end of the line, and the seat is free for w1.
  expect(settleOffers(db.get(), Date.now() + 2 * DAY)).toBeNull()
  db.set((s) => settleOffers(s, Date.now() + 3 * DAY + 1000)!)
  expect(db.get().applications.find((a) => a.id === 'w2')!.status).toBe('waitlisted')
  await offerSeat('u6', 'w1')
  await confirmOffer('u3', 'w1')
  expect(db.get().applications.find((a) => a.id === 'w1')).toMatchObject({ status: 'accepted', githubInvite: 'pending' })
})

test('applications reopen only with a free seat and nobody in the waiting list', async () => {
  const { reopenApplications } = await import('@/modules/panel-app/features/squads/squads/projects/actions')
  const { applicationWindow, dayOf } = await import('@/mocks/squads')
  const DAY = 24 * 60 * 60 * 1000
  const p = () => db.get().projects.find((x) => x.id === 'p1')!
  const inLine = { id: 'w1', userId: 'u3', projectId: 'p1', status: 'waitlisted' as const, waitlistedAt: new Date().toISOString(), answers: [], roleId: null, secondRoleId: null, evidence: [], decision: null, githubInvite: 'not-needed' as const, createdAt: new Date().toISOString() }
  db.set((s) => ({ ...s, applications: [inLine], projects: s.projects.map((x) => (x.id === 'p1' ? { ...x, applicationWindow: { opensAt: '2026-01-01T00:00:00Z', closesAt: '2026-01-10T00:00:00Z' } } : x)) }))
  const nextWeek = dayOf(Date.now() + 7 * DAY)
  await expect(reopenApplications('u6', 'p1', nextWeek)).rejects.toThrow('lista de espera')
  db.set((s) => ({ ...s, applications: [] }))
  await reopenApplications('u6', 'p1', nextWeek)
  expect(applicationWindow(db.get(), p(), Date.now())?.status).toBe('open')
})
