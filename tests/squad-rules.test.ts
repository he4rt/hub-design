import { afterEach, beforeEach, expect, test } from 'bun:test'

// Run the public action handlers against an in-memory store only, never the API/database.
Object.assign(globalThis, { __HUB_SERVER__: true, window: { matchMedia: () => ({ matches: false }) } })
const { db, seedState } = await import('@/mocks/db')
const { dayOf, offerEndsAt, pendingStaffRequests, ruleValue, settleOffers, staffRequests } = await import('@/mocks/squads')
const { updateSquadRule } = await import('@/modules/panel-admin/features/squads/rules/actions')
const { createProject } = await import('@/modules/panel-admin/features/squads/squads/actions')
const { requestProjectEnd } = await import('@/modules/panel-app/features/squads/squads/projects/actions')

const DAY = 24 * 60 * 60 * 1000
const reason = 'Membros pediram mais tempo para confirmar o lugar.'

// Daniel (u1) is the super admin; Marina (u8) is staff; Rafael (u6) captains Loja Comunitária (s1).
beforeEach(() => db.set(() => structuredClone(seedState)))
afterEach(() => db.reset())

test('only the super admin changes a rule, with a reason and a value in range; the change is recorded', async () => {
  await expect(updateSquadRule('u8', 'offer_days', 5, reason)).rejects.toThrow('Só o super admin')
  await expect(updateSquadRule('u1', 'offer_days', 5, 'Curto')).rejects.toThrow('10 caracteres')
  await expect(updateSquadRule('u1', 'offer_days', 0, reason)).rejects.toThrow('de 1 a 14')
  await expect(updateSquadRule('u1', 'offer_days', 2.5, reason)).rejects.toThrow('inteiro')
  await expect(updateSquadRule('u1', 'offer_days', 3, reason)).rejects.toThrow('já tem este valor')
  // Rules whose process does not exist yet are read only.
  await expect(updateSquadRule('u1', 'contestation_days', 5, reason)).rejects.toThrow('ainda não tem efeito')
  expect(db.get().squadRuleChanges).toEqual([])

  await updateSquadRule('u1', 'offer_days', 5, reason)
  expect(ruleValue(db.get(), 'offer_days')).toBe(5)
  expect(db.get().squadRules).toMatchObject([{ key: 'offer_days', value: 5, updatedBy: 'u1', reason }])
  expect(db.get().squadRuleChanges).toMatchObject([{ key: 'offer_days', from: 3, to: 5, actorId: 'u1', reason }])
  expect(db.get().events.filter((e) => e.event === 'squad_rule_updated')).toHaveLength(1)
})

test('a change reaches only new processes: an offer made before keeps its 3 days, one made after gets 5', async () => {
  const before = new Date(Date.now() - DAY).toISOString()
  await updateSquadRule('u1', 'offer_days', 5, reason)
  const after = new Date(Date.now() + 1000).toISOString()
  expect(offerEndsAt(before, db.get())).toBe(new Date(Date.parse(before) + 3 * DAY).toISOString())
  expect(offerEndsAt(after, db.get())).toBe(new Date(Date.parse(after) + 5 * DAY).toISOString())

  // On day 4, the old offer expired and the new one still holds the seat.
  const base = { projectId: 'p1', answers: [], roleId: null, evidence: [], decision: null, githubInvite: 'not-needed' as const, createdAt: before }
  db.set((s) => ({
    ...s,
    applications: [{ ...base, id: 'old', userId: 'u5', status: 'offered' as const, offeredAt: before }, { ...base, id: 'new', userId: 'u10', status: 'offered' as const, offeredAt: after }],
  }))
  const settled = settleOffers(db.get(), Date.parse(after) + 3 * DAY)!
  expect(settled.applications.map((a) => [a.id, a.status])).toEqual([['old', 'waitlisted'], ['new', 'offered']])
})

test('a new project uses the size in force: with 10 people allowed, the staff opens 9 seats', async () => {
  const input = {
    name: 'Bot de avisos',
    goal: 'Bot que avisa no Discord quando sai validação, entrega ou projeto novo no Hub.',
    acceptanceCriteria: ['Aviso chega em até 1 minuto'],
    audience: 'Quem modera a comunidade e precisa saber das validações.',
    scope: 'Avisos de validação, entrega e projeto novo; fica de fora o comando por chat.',
    definitionOfDone: ['PR revisado por outra pessoa do squad'],
    stack: 'TypeScript',
    expectedLevel: ['junior' as const],
  durationWeeks: 8,
    repositoryMode: 'create' as const,
    repository: 'he4rt/hub-bot',
    roles: [{ id: 'back-end' as const, seats: 9, criteria: [{ text: 'Integra a API do Discord com tratamento de falha', topic: 'APIs e integrações', essential: true }] }],
    closesOn: dayOf(Date.now() + 7 * DAY),
    criteriaConfirmed: true,
    questions: [],
    captainId: 'u7',
  }
  await expect(createProject('u1', 's3', input)).rejects.toThrow('até 8 pessoas')
  await updateSquadRule('u1', 'squad_max_people', 10, 'Projetos grandes da comunidade precisam de mais gente.')
  await createProject('u1', 's3', input)
  expect(db.get().projects.find((p) => p.squadId === 's3' && p.slug === 'bot-de-avisos')!.seats).toBe(10)
})

test('Pedidos lists the end requests, pending and oldest first, with the deadline of the rule', async () => {
  await requestProjectEnd('u6', 'p1', { reason: 'O checkout está pronto e entregue.', criteriaMet: db.get().projects.find((p) => p.id === 'p1')!.acceptanceCriteria.map((c) => c.id), archiveRepository: false })
  const [row] = staffRequests(db.get())
  expect(row).toMatchObject({ kind: 'project-end', squadId: 's1', projectId: 'p1', requestedBy: 'u6', status: 'pending' })
  expect(Date.parse(row.deadline) - Date.parse(row.createdAt)).toBe(3 * DAY)
  expect(pendingStaffRequests(db.get())).toBe(1)
})
