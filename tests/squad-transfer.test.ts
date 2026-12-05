import { beforeEach, expect, test } from 'bun:test'

// Run the public action handlers against an in-memory store only, never the API/database.
Object.assign(globalThis, { __HUB_SERVER__: true, window: { matchMedia: () => ({ matches: false }) } })
const { db, seedState } = await import('@/mocks/db')
const { applyBlocker, settleMemberExits } = await import('@/mocks/squads')
const { inviteAccepted } = await import('@/mocks/github')
const { cancelLeaveSquad, leaveCaptaincy, leaveSquad } = await import('@/modules/panel-app/features/squads/squads/members/actions')
const { changeCaptain } = await import('@/modules/panel-admin/features/squads/squads/actions')
const { acceptCaptainInvitation } = await import('@/modules/panel-app/features/squads/squads/actions')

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

/** Whoever applies has the GitHub linked: without it the application is refused (decided 04/12). */
const linkGithub = (...ids: string[]) =>
  db.set((s) => ({ ...s, users: s.users.map((u) => (ids.includes(u.id) && !u.linkedAccounts.some((a) => a.provider === 'github') ? { ...u, linkedAccounts: [...u.linkedAccounts, { provider: 'github' as const, handle: u.username, linkedAt: '2026-01-01T00:00:00Z' }] } : u)) }))

const project = (id: string) => db.get().projects.find((p) => p.id === id)!
const application = (id: string, projectId: string, status: 'pending' | 'accepted', githubInvite: 'not-needed' | 'pending') => ({
  id, projectId, userId: 'u2', answers: [], roleId: null, evidence: [], status, decision: null, githubInvite, createdAt: '2026-12-01T00:00:00Z',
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

test('the captain leaves at once: the project goes on while the squad awaits a captain, and the staff allocates one', async () => {
  await expect(leaveCaptaincy('u6', 's1', { reason: 'curto' })).rejects.toThrow('10 caracteres')
  await leaveCaptaincy('u6', 's1', { reason: 'Mudei de emprego e não tenho mais tempo.' })
  const squad = db.get().squads.find((q) => q.id === 's1')!
  // Nothing is left for a date: the squad is active, without a captain, and the project is not stopped.
  expect([squad.captainId, squad.status]).toEqual([null, 'active'])
  expect(db.get().memberships.some((m) => m.squadId === 's1' && m.userId === 'u6' && m.leftAt === null)).toBe(false)
  expect(project('p1').status).toBe('active')
  // The window and applications stay open: the super admin covers the decisions.
  expect(applyBlocker(db.get(), 'u5', project('p1'))).not.toContain('parado')
  const { invitationId } = await changeCaptain('u1', 's1', 'u2', '')
  await acceptCaptainInvitation('u2', invitationId)
  expect(db.get().squads.find((q) => q.id === 's1')!.status).toBe('active')
})

test('a member who says they leave keeps the seat for 24 hours, can undo, and after the 24 hours the seat is free', async () => {
  const HOUR = 60 * 60 * 1000
  const active = () => db.get().memberships.some((m) => m.squadId === 's1' && m.userId === 'u2' && m.leftAt === null)
  await leaveSquad('u2', 's1')
  await cancelLeaveSquad('u2', 's1')
  expect(settleMemberExits(db.get(), Date.now() + 48 * HOUR)).toBeNull()
  await leaveSquad('u2', 's1')
  // 23 hours later nothing moves; after 24 hours Ana leaves.
  expect(settleMemberExits(db.get(), Date.now() + 23 * HOUR)).toBeNull()
  expect(active()).toBe(true)
  db.set((s) => settleMemberExits(s, Date.now() + 25 * HOUR)!)
  expect(active()).toBe(false)
  expect(db.get().squadLog.some((e) => e.squadId === 's1' && e.kind === 'member-left' && e.subjectId === 'u2')).toBe(true)
})

test('the waiting list: a free seat goes to the first in line, who confirms it in 3 days or goes back to the end', async () => {
  const { waitlistApplication, offerSeat, acceptApplication } = await import('@/modules/panel-app/features/squads/squads/applications/actions')
  const { confirmOffer } = await import('@/modules/panel-app/features/squads/applications/actions')
  const { freeSeats, settleOffers } = await import('@/mocks/squads')
  linkGithub('u3', 'u4')
  const DAY = 24 * 60 * 60 * 1000
  const app = (id: string, userId: string, createdAt: string) => ({ id, userId, projectId: 'p1', status: 'pending' as const, answers: [], roleId: null, evidence: [], decision: null, githubInvite: 'not-needed' as const, createdAt })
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
  const inLine = { id: 'w1', userId: 'u3', projectId: 'p1', status: 'waitlisted' as const, waitlistedAt: new Date().toISOString(), answers: [], roleId: null, evidence: [], decision: null, githubInvite: 'not-needed' as const, createdAt: new Date().toISOString() }
  db.set((s) => ({ ...s, applications: [inLine], projects: s.projects.map((x) => (x.id === 'p1' ? { ...x, applicationWindow: { opensAt: '2026-01-01T00:00:00Z', closesAt: '2026-01-10T00:00:00Z' } } : x)) }))
  const nextWeek = dayOf(Date.now() + 7 * DAY)
  await expect(reopenApplications('u6', 'p1', nextWeek)).rejects.toThrow('lista de espera')
  db.set((s) => ({ ...s, applications: [] }))
  await reopenApplications('u6', 'p1', nextWeek)
  expect(applicationWindow(db.get(), p(), Date.now())?.status).toBe('open')
})

test('the captain checks each criterion: apt needs every essential and half of the desirable ones, rounded up', async () => {
  const { acceptApplication, declineApplication } = await import('@/modules/panel-app/features/squads/squads/applications/actions')
  const feedback = 'Atende aos critérios de front-end e explica bem as escolhas no PR.'
  const evidence = ['fe1', 'fe2', 'fe3'].map((criterionId) => ({ roleId: 'front-end' as const, criterionId, met: true, text: 'Telas do catálogo com testes.', url: 'https://github.com/he4rt/loja/pull/41' }))
  const app = { id: 'c1', userId: 'u5', projectId: 'p1', status: 'pending' as const, answers: [], roleId: 'front-end' as const,
    evidence: [...evidence, { roleId: 'front-end' as const, criterionId: 'fe4', met: false, text: '' }], decision: null, githubInvite: 'not-needed' as const, createdAt: new Date().toISOString() }
  db.set((s) => ({ ...s, applications: [app] }))
  const checks = (...yes: string[]) => ['fe1', 'fe2', 'fe3', 'fe4'].map((criterionId) => ({ roleId: 'front-end' as const, criterionId, confirmed: yes.includes(criterionId) }))
  // A criterion left unchecked blocks the decision.
  await expect(acceptApplication('u6', 'c1', { feedback, checks: checks('fe1', 'fe2').slice(0, 2) })).rejects.toThrow('Confira cada critério')
  // Without evidence, the captain cannot confirm it.
  await expect(acceptApplication('u6', 'c1', { feedback, checks: checks('fe1', 'fe4') })).rejects.toThrow('evidência')
  // fe1 is essential; fe2, fe3 and fe4 are desirable, so apt is fe1 and 2 of the 3.
  // Both desirable ones without the essential one is not apt: the captain only accepts who meets every essential.
  await expect(acceptApplication('u6', 'c1', { feedback, checks: checks('fe2', 'fe3') })).rejects.toThrow('ainda não atende')
  // The essential one with only 1 of 3 desirable is below half rounded up.
  await expect(acceptApplication('u6', 'c1', { feedback, checks: checks('fe1', 'fe2') })).rejects.toThrow('ainda não atende')
  // fe1 and 2 desirable is apt: a decline is refused.
  await expect(declineApplication('u6', 'c1', { feedback, checks: checks('fe1', 'fe2', 'fe3') })).rejects.toThrow('ela atende')
  await acceptApplication('u6', 'c1', { feedback, checks: checks('fe1', 'fe2', 'fe3') })
  const saved = db.get().applications.find((a) => a.id === 'c1')!
  expect(saved.status).toBe('accepted')
  expect(saved.evidence.map((e) => [e.criterionId, e.confirmed])).toEqual([['fe1', true], ['fe2', true], ['fe3', true], ['fe4', false]])
})

test('evidence of a criterion needs a link the captain can open', async () => {
  const { applyToProject, evidenceLinkLabel } = await import('@/modules/panel-app/features/squads/squads/applications/actions')
  const project = db.get().projects.find((p) => p.id === 'p1')!
  db.set((s) => ({
    ...s,
    applications: [],
    projects: s.projects.map((p) => (p.id === 'p1' ? { ...p, applicationWindow: { opensAt: new Date(Date.now() - 86_400_000).toISOString(), closesAt: new Date(Date.now() + 7 * 86_400_000).toISOString() } } : p)),
  }))
  const role = project.roles.find((r) => r.id === 'front-end')!
  const input = (url: string) => ({
    roleId: 'front-end' as const,
    acceptConduct: true,
    answers: project.applicationQuestions.map((q) => ({ questionId: q.id, answer: 'Quero praticar com revisão de código.' })),
    evidence: role.criteria.map((c, i) => ({ roleId: 'front-end' as const, criterionId: c.id, met: i === 0, text: i === 0 ? 'Fiz as telas do catálogo.' : '', url: i === 0 ? url : null })),
  })
  await expect(applyToProject('u5', 'p1', input('he4rt/loja-catalogo#18'))).rejects.toThrow('Coloque o link')
  await applyToProject('u5', 'p1', input('https://github.com/he4rt/loja-catalogo/pull/18'))
  const saved = db.get().applications.find((a) => a.userId === 'u5')!
  expect(saved.evidence[0].url).toBe('https://github.com/he4rt/loja-catalogo/pull/18')
  expect(saved.evidence[1].url).toBeNull()
  expect(evidenceLinkLabel(saved.evidence[0].url!)).toEqual({ text: 'he4rt/loja-catalogo#18', github: true })
})

test('an unaccepted GitHub invite holds the seat 7 days, can be sent again once, then frees the seat; "Não vou entrar" frees it at once', async () => {
  const { acceptApplication, offerSeat, resendInvite, canOffer } = await import('@/modules/panel-app/features/squads/squads/applications/actions')
  const { confirmOffer, withdrawApplication } = await import('@/modules/panel-app/features/squads/applications/actions')
  const { freeSeats, settleInvites } = await import('@/mocks/squads')
  linkGithub('u3', 'u4')
  const DAY = 24 * 60 * 60 * 1000
  const feedback = 'Atende aos critérios de back-end e tem testes no PR de entrada.'
  const p1 = () => db.get().projects.find((x) => x.id === 'p1')!
  const app = (id: string) => db.get().applications.find((a) => a.id === id)!
  // Sent 8 days ago: past the 7 days of the invite.
  const age = (id: string) => db.set((s) => ({ ...s, applications: s.applications.map((a) => (a.id === id ? { ...a, invitedAt: new Date(Date.now() - 8 * DAY).toISOString() } : a)) }))
  db.set((s) => {
    const taken = s.memberships.filter((m) => m.projectId === 'p1' && m.leftAt === null).length
    const pending = { id: 'i1', userId: 'u5', projectId: 'p1', status: 'pending' as const, answers: [], roleId: null, evidence: [], decision: null, githubInvite: 'not-needed' as const, createdAt: '2026-11-01T00:00:00Z' }
    return { ...s, projects: s.projects.map((x) => (x.id === 'p1' ? { ...x, seats: taken + 1 } : x)), applications: [pending] }
  })
  await acceptApplication('u6', 'i1', { feedback })
  // The last seat is reserved by the invite; someone waits in line for it.
  db.set((s) => ({ ...s, applications: [...s.applications, { id: 'w1', userId: 'u4', projectId: 'p1', status: 'waitlisted' as const, waitlistedAt: new Date().toISOString(), answers: [], roleId: null, evidence: [], decision: null, githubInvite: 'not-needed' as const, createdAt: '2026-11-02T00:00:00Z' }] }))
  expect(freeSeats(db.get(), p1())).toBe(0)
  // Within the 7 days nothing moves and there is nothing to resend.
  expect(settleInvites(db.get(), Date.now() + 6 * DAY)).toBeNull()
  await expect(resendInvite('u6', 'i1')).rejects.toThrow()

  // First expiry: the seat stays reserved until the captain decides; they resend it once.
  age('i1')
  expect(settleInvites(db.get(), Date.now())).toBeNull()
  expect(freeSeats(db.get(), p1())).toBe(0)
  expect(canOffer(db.get(), 'w1')).toBe(false)
  await resendInvite('u6', 'i1')
  expect(app('i1')).toMatchObject({ status: 'accepted', githubInvite: 'pending' })
  await expect(resendInvite('u6', 'i1')).rejects.toThrow()

  // The resent invite expires too: no second resend, and the seat frees itself.
  age('i1')
  await expect(resendInvite('u6', 'i1')).rejects.toThrow()
  db.set((s) => settleInvites(s, Date.now())!)
  expect(app('i1').status).toBe('invite-expired')
  expect(freeSeats(db.get(), p1())).toBe(1)
  // The freed seat goes to the first in line, and the expired invitee may apply again.
  expect(applyBlocker(db.get(), 'u5', p1())).toBeNull()
  await offerSeat('u6', 'w1')
  await confirmOffer('u4', 'w1')
  expect(app('w1')).toMatchObject({ status: 'accepted', githubInvite: 'pending' })
  expect(freeSeats(db.get(), p1())).toBe(0)

  // "Não vou entrar": the member gives up the reserved seat, which is free at once.
  await expect(withdrawApplication('u5', 'w1')).rejects.toThrow()
  await withdrawApplication('u4', 'w1')
  expect(app('w1').status).toBe('withdrawn')
  expect(freeSeats(db.get(), p1())).toBe(1)
})

test('ending a project ends its open applications without a decision: nobody refused them, and they apply to the next project', async () => {
  const { endProject } = await import('@/modules/panel-app/features/squads/squads/projects/actions')
  const open = { projectId: 'p1', answers: [], roleId: null, evidence: [], decision: null, githubInvite: 'not-needed' as const, createdAt: '2026-11-01T00:00:00Z' }
  db.set((s) => ({
    ...s,
    applications: [
      { ...open, id: 'e1', userId: 'u5', status: 'pending' as const },
      { ...open, id: 'e2', userId: 'u10', status: 'waitlisted' as const, waitlistedAt: '2026-11-02T00:00:00Z' },
    ],
  }))
  await endProject('u1', 'p1', { archiveRepository: false })
  for (const id of ['e1', 'e2']) expect(db.get().applications.find((a) => a.id === id)).toMatchObject({ status: 'ended', decision: null })
  // The squad's next project: the ended application does not hold the person back.
  db.set((s) => ({ ...s, projects: [...s.projects, { ...project('p1'), id: 'p9', slug: 'proximo', status: 'active' as const, endedAt: null }] }))
  for (const userId of ['u5', 'u10']) expect(applyBlocker(db.get(), userId, project('p9'))).toBeNull()
})

test('accepting checks the seat of the application\'s role, not the project total', async () => {
  const { acceptApplication, canAccept, canWaitlist } = await import('@/modules/panel-app/features/squads/squads/applications/actions')
  const { freeSeats, roleFreeSeats } = await import('@/mocks/squads')
  const feedback = 'Atende aos critérios da função e explica bem as escolhas no PR.'
  const met = (roleId: 'front-end' | 'back-end', ids: string[]) => ids.map((criterionId) => ({ roleId, criterionId, met: true, text: 'Feito no PR de entrada.', url: 'https://github.com/he4rt/loja/pull/41' }))
  const checks = (roleId: 'front-end' | 'back-end', ids: string[]) => ids.map((criterionId) => ({ roleId, criterionId, confirmed: true }))
  const base = { projectId: 'p1', answers: [], status: 'pending' as const, decision: null, githubInvite: 'not-needed' as const, createdAt: new Date().toISOString() }
  db.set((s) => {
    const held = (roleId: string) => s.memberships.filter((m) => m.projectId === 'p1' && m.leftAt === null && m.roleId === roleId).length
    const taken = s.memberships.filter((m) => m.projectId === 'p1' && m.leftAt === null).length
    return {
      ...s,
      // Back-end full, one Front-end seat free, and the project total still has room for more than one.
      projects: s.projects.map((p) =>
        p.id === 'p1' ? { ...p, seats: taken + 3, roles: p.roles.map((r) => ({ ...r, seats: r.id === 'back-end' ? held('back-end') : held('front-end') + 1 })) } : p,
      ),
      applications: [
        { ...base, id: 'be', userId: 'u3', roleId: 'back-end' as const, evidence: met('back-end', ['be1', 'be2', 'be3']) },
        { ...base, id: 'fe', userId: 'u4', roleId: 'front-end' as const, evidence: met('front-end', ['fe1', 'fe2', 'fe3', 'fe4']) },
      ],
    }
  })
  expect(roleFreeSeats(db.get(), project('p1'), 'back-end')).toBe(0)
  expect(roleFreeSeats(db.get(), project('p1'), 'front-end')).toBe(1)
  expect(freeSeats(db.get(), project('p1'))).toBeGreaterThan(1)
  // The review panel reads the same rule: no Accept for Back-end, which goes to the waiting list instead.
  expect(canAccept(db.get(), 'be')).toBe(false)
  expect(canWaitlist(db.get(), 'be')).toBe(true)
  expect(canAccept(db.get(), 'fe')).toBe(true)
  await expect(acceptApplication('u6', 'be', { feedback, checks: checks('back-end', ['be1', 'be2', 'be3']) })).rejects.toThrow('Back-end está sem lugar livre')
  expect(db.get().applications.find((a) => a.id === 'be')!.status).toBe('pending')
  await acceptApplication('u6', 'fe', { feedback, checks: checks('front-end', ['fe1', 'fe2', 'fe3', 'fe4']) })
  expect(db.get().applications.find((a) => a.id === 'fe')).toMatchObject({ status: 'accepted', githubInvite: 'pending' })
})

test('reassigning takes a free seat of the function chosen, which may differ from the current one, and tells the person', async () => {
  const { reassignMember } = await import('@/modules/panel-admin/features/squads/squads/actions')
  const reason = 'Mudança combinada com a pessoa e os dois capitães.'
  const roles = [
    { id: 'front-end' as const, seats: 3, criteria: [] },
    { id: 'back-end' as const, seats: 1, criteria: [] },
  ]
  // Agenda (p2): Back-end full with one person, three Front-end seats free.
  db.set((s) => ({
    ...s,
    projects: s.projects.map((p) => (p.id === 'p2' ? { ...p, roles } : p)),
    memberships: [...s.memberships, { id: 'mx', squadId: 's2', projectId: 'p2', userId: 'u4', roleId: 'back-end' as const, joinedAt: '2026-11-01T00:00:00Z', leftAt: null, leftReason: null, leavesAt: null, shownOnProfile: true }],
    notifications: [],
  }))
  // Ana (m2) does Back-end in Loja Comunitária: room in the total is not enough, and a function is required.
  await expect(reassignMember('u1', 'm2', 's2', 'back-end', reason)).rejects.toThrow('Back-end está sem lugar livre no projeto de destino.')
  await expect(reassignMember('u1', 'm2', 's2', null, reason)).rejects.toThrow('Escolha a função no projeto de destino.')
  expect(db.get().memberships.find((m) => m.id === 'm2')!.leftAt).toBeNull()

  await reassignMember('u1', 'm2', 's2', 'front-end', reason)
  expect(db.get().memberships.find((m) => m.userId === 'u2' && m.projectId === 'p2' && !m.leftAt)?.roleId).toBe('front-end')
  const notice = db.get().notifications.find((n) => n.notifiableId === 'u2' && n.type === 'member-reassigned')
  expect(notice?.data.title).toContain('agora em Front-end. Antes você era Back-end.')
})
