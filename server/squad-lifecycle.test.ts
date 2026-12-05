import './runtime'
import { afterEach, beforeEach, expect, test } from 'bun:test'
import { db, seedState } from '@/mocks/db'
import { inviteAccepted, entryTestOpened, entryTestClosed, boardItemSynced, boardItemMoved, pullRequestMerged, sweep } from '@/mocks/github'
import { acceptApplication } from '@/modules/panel-app/features/squads/squads/applications/actions'
import { acceptDelivery, returnDelivery } from '@/modules/panel-app/features/squads/squads/deliveries/actions'
import { createSquadProject, endProject, updateProjectSettings } from '@/modules/panel-app/features/squads/squads/projects/actions'
import { freeSeats } from '@/mocks/squads'

beforeEach(() => {
  const state = structuredClone(seedState)
  state.applications = []
  state.memberships = state.memberships.filter((m) => m.projectId !== 'p1' || m.userId === 'u6')
  const project = state.projects.find((p) => p.id === 'p1')!
  // A project from before roles: one number of seats.
  project.seats = 2
  project.roles = []
  for (const userId of ['u2', 'u3']) {
    state.applications.push({ id: `app-${userId}`, userId, projectId: 'p1', status: 'pending', answers: [], roleId: null, evidence: [], decision: null, githubInvite: 'not-needed', createdAt: new Date().toISOString() })
  }
  db.set(() => state)
})
afterEach(() => db.reset())

test('accepting reserves the last seat until the invite is confirmed exactly once', async () => {
  // Every decision carries the written feedback, an acceptance included.
  await expect(acceptApplication('u6', 'app-u2', { feedback: 'Pode entrar.' })).rejects.toThrow('retorno')
  expect(db.get().applications.find((a) => a.id === 'app-u2')!.status).toBe('pending')
  await acceptApplication('u6', 'app-u2', { feedback: 'Atende aos critérios de back-end e tem testes no PR de entrada.' })
  expect(freeSeats(db.get(), db.get().projects.find((p) => p.id === 'p1')!)).toBe(0)
  await expect(acceptApplication('u6', 'app-u3', { feedback: 'Atende aos critérios de back-end e tem testes no PR de entrada.' })).rejects.toThrow('lugares')
  await expect(updateProjectSettings('u6', 'p1', { seats: 1, questions: db.get().projects[0].applicationQuestions })).rejects.toThrow('lugares')
  await inviteAccepted('app-u2')
  await inviteAccepted('app-u2')
  expect(db.get().memberships.filter((m) => m.projectId === 'p1' && m.userId === 'u2' && !m.leftAt)).toHaveLength(1)
  expect(db.get().events.filter((e) => e.event === 'squad_joined' && e.props.userId === 'u2')).toHaveLength(1)
})

test('a late invitation cannot reactivate an ended project', async () => {
  await acceptApplication('u6', 'app-u2', { feedback: 'Atende aos critérios de back-end e tem testes no PR de entrada.' })
  // The staff ends it; the captain only asks (requestProjectEnd).
  await endProject('u1', 'p1')
  await expect(inviteAccepted('app-u2')).rejects.toThrow()
  expect(db.get().memberships.some((m) => m.projectId === 'p1' && m.userId === 'u2' && !m.leftAt)).toBe(false)
})

test('closing a different PR or a non-staff merge cannot approve an entry test', async () => {
  db.set((s) => ({ ...s, entryTests: [] }))
  const pr = { repository: 'he4rt-stuff/primeiro-commit', number: 70, title: 'Minha contribuição', url: 'https://github.com/he4rt-stuff/primeiro-commit/pull/70' }
  await entryTestOpened('u2', pr)
  await expect(entryTestClosed('u2', true, 'u3', undefined, pr)).rejects.toThrow('staff')
  await expect(entryTestClosed('u2', true, 'u8', undefined, { ...pr, number: 71 })).rejects.toThrow('PR')
  expect(db.get().entryTests[0].status).toBe('open')
  await entryTestClosed('u2', true, 'u8', undefined, pr)
  expect(db.get().entryTests[0].status).toBe('approved')
})

test('sweeps and replay do not resubmit returned work, and accepting keeps the earlier return', async () => {
  const { itemId } = await boardItemSynced('p1', {
    issue: { number: 999, title: 'Recuperar o serviço depois de uma falha', url: 'https://github.com/he4rt-stuff/agenda-real/issues/999' },
    kind: 'technical', status: 'in-progress', assigneeIds: ['u2'],
  })
  // No "Quem fez o quê": the merge does not accept, and the delivery waits for the captain.
  const { delivery } = await pullRequestMerged(itemId, 'u2', [], { number: 1999, url: 'https://github.com/he4rt-stuff/agenda-real/pull/1999' })
  const reason = 'Falta explicar como recuperar o serviço depois de uma falha.'
  await returnDelivery('u6', delivery!, reason)
  await sweep()
  await boardItemMoved(itemId, 'done')
  expect(db.get().deliveries.find((d) => d.id === delivery)!.status).toBe('returned')
  await boardItemMoved(itemId, 'in-progress')
  await boardItemMoved(itemId, 'done')
  await acceptDelivery('u6', delivery!, { credits: [{ userId: 'u2', part: 'Escreveu e executou o roteiro de recuperação.' }] })
  expect(db.get().deliveries.find((d) => d.id === delivery)!.decisions).toMatchObject([
    { decision: 'returned', actorId: 'u6', reason },
    { decision: 'accepted', actorId: 'u6' },
  ])
})

test('on a project with roles, the captain sets seats by role, never below who holds one nor over 8 people', async () => {
  const state = structuredClone(seedState)
  state.applications = []
  state.memberships = state.memberships.filter((m) => m.projectId !== 'p1' || m.userId === 'u6')
  state.memberships.push({ ...state.memberships.find((m) => m.userId === 'u6' && m.projectId === 'p1')!, id: 'm-fe', userId: 'u2', roleId: 'front-end' })
  db.set(() => state)
  const settings = (frontEnd: number, backEnd: number) => ({
    seats: 0,
    roles: [{ id: 'front-end' as const, seats: frontEnd }, { id: 'back-end' as const, seats: backEnd }],
    questions: [],
  })
  await expect(updateProjectSettings('u6', 'p1', settings(0, 2))).rejects.toThrow('Front-end precisa de ao menos 1 lugar')
  state.memberships.push({ ...state.memberships.find((m) => m.userId === 'u2')!, id: 'm-fe2', userId: 'u3' })
  db.set(() => state)
  await expect(updateProjectSettings('u6', 'p1', settings(1, 2))).rejects.toThrow('Front-end não pode ficar abaixo de 2')
  await expect(updateProjectSettings('u6', 'p1', settings(4, 4))).rejects.toThrow('até 8 pessoas')
  await updateProjectSettings('u6', 'p1', settings(3, 4))
  const saved = db.get().projects.find((p) => p.id === 'p1')!
  expect(saved.roles.map((r) => [r.id, r.seats])).toEqual([['front-end', 3], ['back-end', 4]])
  // The captain plus the seats of each role; the questions became optional with roles.
  expect(saved.seats).toBe(8)
  expect(saved.applicationQuestions).toEqual([])
})

test('each role criterion of a new project carries a validation focus of its own area', async () => {
  const state = structuredClone(seedState)
  state.projects = state.projects.map((p) => (p.id === 'p1' ? { ...p, status: 'ended' as const } : p))
  db.set(() => state)
  const closesOn = new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10)
  const project = (topic: string, criteriaConfirmed = true) => ({
    name: 'Carrinho',
    goal: 'Carrinho que guarda os itens entre sessões e mostra o total.',
    acceptanceCriteria: ['Itens continuam no carrinho depois de sair'],
    audience: 'Quem compra na loja e quer guardar itens para depois.',
    scope: 'Guardar itens e mostrar o total; fica de fora o pagamento.',
    definitionOfDone: ['PR revisado por outra pessoa do squad'],
    stack: 'Laravel',
    expectedLevel: ['junior' as const],
    durationWeeks: 8,
    repositoryMode: 'create' as const,
    repository: 'he4rt/loja-carrinho',
    roles: [{ id: 'front-end' as const, seats: 1, criteria: [{ text: 'Escreve teste de componente', topic, essential: true }] }],
    closesOn,
    criteriaConfirmed,
  })
  await expect(createSquadProject('u6', 's1', project(''))).rejects.toThrow('Escolha o foco')
  // The criteria stay fixed for the whole project, so the captain confirms them first.
  await expect(createSquadProject('u6', 's1', project('Testes', false))).rejects.toThrow('Confira os critérios')
  // A back-end focus does not fit a front-end criterion.
  await expect(createSquadProject('u6', 's1', project('Regras de negócio'))).rejects.toThrow('Escolha o foco')
  await createSquadProject('u6', 's1', project('Testes'))
  const created = db.get().projects.find((p) => p.slug === 'carrinho')!
  expect(created.roles[0].criteria.map((c) => c.topic)).toEqual(['Testes'])
})
