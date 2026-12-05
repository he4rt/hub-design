import { afterEach, expect, test } from 'bun:test'

// Run the public action handlers against an in-memory store only, never the API/database.
Object.assign(globalThis, { __HUB_SERVER__: true, window: { matchMedia: () => ({ matches: false }) } })
const { db, seedState } = await import('@/mocks/db')
const { dayOf } = await import('@/mocks/squads')
const { createProject } = await import('@/modules/panel-admin/features/squads/squads/actions')
const { acceptCaptainInvitation } = await import('@/modules/panel-app/features/squads/squads/actions')

afterEach(() => db.reset())

const DAY = 24 * 60 * 60 * 1000

// Bot (s3) has no captain and no active project: the staff (u1) creates it and picks Lucas (u7) as captain.
test("the staff creates a project with the captain's model, at most 8 people and a window of at most 30 days", async () => {
  db.set(() => structuredClone(seedState))
  const input = (patch: object = {}) => ({
    name: 'Bot de avisos',
    goal: 'Bot que avisa no Discord quando sai validação, entrega ou projeto novo no Hub.',
    acceptanceCriteria: ['Aviso chega em até 1 minuto'],
    audience: 'Quem modera a comunidade e precisa saber das validações.',
    scope: 'Avisos de validação, entrega e projeto novo; fica de fora o comando por chat.',
    definitionOfDone: ['PR revisado por outra pessoa do squad'],
    stack: 'TypeScript, discord.js',
    expectedLevel: ['junior' as const],
  durationWeeks: 8,
    repositoryMode: 'create' as const,
    repository: 'he4rt/hub-bot',
    roles: [
      { id: 'back-end' as const, seats: 2, criteria: [{ text: 'Integra a API do Discord com tratamento de falha', topic: 'APIs e integrações', essential: true }] },
      { id: 'front-end' as const, seats: 1, criteria: [{ text: 'Monta a tela de preferências de aviso', topic: 'Layout e hierarquia', essential: true }] },
    ],
    closesOn: dayOf(Date.now() + 30 * DAY),
    criteriaConfirmed: true,
    questions: ['Quantas horas por semana você consegue dedicar?'],
    captainId: 'u7',
    ...patch,
  })
  await expect(createProject('u1', 's3', input({ closesOn: dayOf(Date.now() + 31 * DAY) }))).rejects.toThrow('As candidaturas ficam abertas por no máximo 30 dias.')
  await expect(createProject('u1', 's3', input({ roles: [{ id: 'back-end', seats: 8, criteria: [{ text: 'Integra a API do Discord', topic: 'Testes', essential: true }] }] }))).rejects.toThrow('até 8 pessoas com o capitão')
  await expect(createProject('u1', 's3', input({ roles: [{ id: 'back-end', seats: 2, criteria: [] }] }))).rejects.toThrow('Inclua ao menos um critério de Back-end')
  await expect(createProject('u1', 's3', input({ criteriaConfirmed: false }))).rejects.toThrow('Confira os critérios')

  await createProject('u1', 's3', input())
  const created = db.get().projects.find((p) => p.squadId === 's3' && p.slug === 'bot-de-avisos')!
  // A project the staff creates skips the review: it never waits as a draft.
  expect(created.status).not.toBe('draft')
  expect(db.get().projectReviews).toEqual([])
  expect(created.seats).toBe(4)
  expect(created.roles.map((r) => [r.id, r.seats, r.criteria[0].topic])).toEqual([['back-end', 2, 'APIs e integrações'], ['front-end', 1, 'Layout e hierarquia']])
  expect(created.applicationQuestions.map((q) => [q.text, q.required])).toEqual([['Quantas horas por semana você consegue dedicar?', false]])
  expect(created.applicationWindow).not.toBeNull()
  // The captain is invited and takes over when they accept.
  const invitation = db.get().captainInvitations.find((i) => i.squadId === 's3' && i.status === 'pending')!
  expect(invitation.userId).toBe('u7')
  await acceptCaptainInvitation('u7', invitation.id)
  expect(db.get().squads.find((s) => s.id === 's3')!.captainId).toBe('u7')
  // Projects no longer have evaluation criteria (Dandan, 03/12).
  expect(created.evaluationCriteria).toEqual([])
})
