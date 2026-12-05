import { afterEach, beforeEach, expect, test } from 'bun:test'

// Run the public action handlers against an in-memory store only, never the API/database.
Object.assign(globalThis, { __HUB_SERVER__: true, window: { matchMedia: () => ({ matches: false }) } })
const { db, seedState } = await import('@/mocks/db')
const { activeProjectAreas, carryCandidates, dayOf, desirableNeeded, meetsCriteria, projectValidationAreas, staffRequests } = await import('@/mocks/squads')
const { entryTestIssueLabeled } = await import('@/mocks/github')
const { approveProjectDraft, closeProject, decideProjectEnd } = await import('@/modules/panel-admin/features/squads/squads/actions')
const { updateProjectArea } = await import('@/modules/panel-admin/features/squads/areas/actions')
const { decideEntryTestIssueSuggestion } = await import('@/modules/panel-admin/features/squads/entry-tests/actions')
const { suggestEntryTestIssue } = await import('@/modules/panel-app/features/squads/entry-test/actions')
const { createSquadProject, requestProjectEnd } = await import('@/modules/panel-app/features/squads/squads/projects/actions')

const DAY = 24 * 60 * 60 * 1000

// Loja Comunitária (s1): Rafael (u6) captains Checkout (p1); Marina (u8) is staff; Daniel (u1) is the super admin.
beforeEach(() => db.set(() => structuredClone(seedState)))
afterEach(() => db.reset())

const events = (name: string) => db.get().events.filter((e) => e.event === name)
const project = (id: string) => db.get().projects.find((p) => p.id === id)!
const checked = { what: true, audience: true, scope: true, stack: true, roles: true }

// Everyone from the closed project is told they do not continue, so these tests stay about the project itself.
const carryNone = () => carryCandidates(db.get(), 's1').map((m) => ({ membershipId: m.id, continues: false, feedback: 'Boas entregas; este projeto precisa de outra função.' }))

const draftInput = (roles = [{ id: 'front-end' as const, seats: 1, criteria: [{ text: 'Escreve teste de componente', topic: 'Testes', essential: true }] }]) => ({
  name: 'Avaliações',
  goal: 'Avaliações de produto com nota, comentário e moderação antes de publicar.',
  acceptanceCriteria: ['Avaliação só de quem comprou o produto'],
  audience: 'Quem compra na loja e quer ler a opinião de outros clientes.',
  scope: 'Nota, comentário e moderação; fica de fora a resposta da loja.',
  definitionOfDone: ['PR revisado por outra pessoa do squad'],
  stack: 'Laravel',
  expectedLevel: ['junior' as const],
  durationWeeks: 8,
  repositoryMode: 'create' as const,
  repository: 'he4rt/loja-avaliacoes',
  roles,
  closesOn: dayOf(Date.now() + 7 * DAY),
  criteriaConfirmed: true,
  note: 'Quero começar pelo front-end.',
  carry: carryNone(),
})

test('the captain\'s project waits as a draft in Pedidos; an overdue one stays and stands out, and nothing approves it by itself', async () => {
  await closeProject('u8', 'p1', { archiveRepository: false })
  const { projectId, draft } = await createSquadProject('u6', 's1', draftInput())
  expect(draft).toBe(true)
  expect(project(projectId).status).toBe('draft')
  expect(db.get().projectReviews).toMatchObject([{ projectId, requestedBy: 'u6', note: 'Quero começar pelo front-end.', status: 'pending' }])
  expect(events('squad_project_review_requested')).toHaveLength(1)

  const row = () => staffRequests(db.get()).find((r) => r.kind === 'project-review')!
  expect(row()).toMatchObject({ squadId: 's1', projectId, requestedBy: 'u6', status: 'pending' })
  expect(Date.parse(row().deadline) - Date.parse(row().createdAt)).toBe(3 * DAY)

  // Ten days without an answer: still pending, still a draft, the deadline just passed.
  db.set((s) => ({ ...s, projectReviews: s.projectReviews.map((r) => ({ ...r, createdAt: new Date(Date.now() - 10 * DAY).toISOString() })) }))
  expect(row().status).toBe('pending')
  expect(Date.parse(row().deadline)).toBeLessThan(Date.now())
  expect(project(projectId).status).toBe('draft')

  // Only the staff approves, with the whole checklist; the project then moves on to be created in GitHub.
  await expect(approveProjectDraft('u6', projectId, { checklist: checked })).rejects.toThrow('staff')
  await expect(approveProjectDraft('u8', projectId, { checklist: { ...checked, stack: false } })).rejects.toThrow('checklist')
  await approveProjectDraft('u8', projectId, { checklist: checked })
  expect(project(projectId).status).toBe('provisioning')
  expect(row()).toMatchObject({ status: 'approved', decidedBy: 'u8' })
  expect(events('squad_project_review_approved')).toHaveLength(1)
  await expect(approveProjectDraft('u8', projectId, { checklist: checked })).rejects.toThrow('não espera')
})

test('the project brief is required and the captain\'s observation is limited', async () => {
  await closeProject('u8', 'p1', { archiveRepository: false })
  await expect(createSquadProject('u6', 's1', { ...draftInput(), note: 'x'.repeat(501) })).rejects.toThrow('500 caracteres')
  // The brief is required: what it is for, the scope and at least one item of the definition of done.
  await expect(createSquadProject('u6', 's1', { ...draftInput(), audience: '' })).rejects.toThrow('para quem o projeto serve')
  await expect(createSquadProject('u6', 's1', { ...draftInput(), scope: '' })).rejects.toThrow('escopo')
  await expect(createSquadProject('u6', 's1', { ...draftInput(), definitionOfDone: [] })).rejects.toThrow('definição de pronto')
  const { projectId } = await createSquadProject('u6', 's1', { ...draftInput(), note: '' })
  expect(db.get().projectReviews.find((r) => r.projectId === projectId)!.note).toBe('')
})

test('Essencial and Desejável: one or two essential, up to five per function; apt is every essential and half of the rest, rounded up', async () => {
  await closeProject('u8', 'p1', { archiveRepository: false })
  const criterion = (n: number, essential: boolean) => ({ text: `Critério número ${n} do front-end`, topic: 'Testes', essential })
  const role = (criteria: ReturnType<typeof criterion>[]) => [{ id: 'front-end' as const, seats: 1, criteria }]
  await expect(createSquadProject('u6', 's1', draftInput(role([criterion(1, false), criterion(2, false)])))).rejects.toThrow('ao menos 1 critério de Front-end como essencial')
  await expect(createSquadProject('u6', 's1', draftInput(role([criterion(1, true), criterion(2, true), criterion(3, true)])))).rejects.toThrow('Até 2 critérios essenciais')
  await expect(createSquadProject('u6', 's1', draftInput(role([1, 2, 3, 4, 5, 6].map((n) => criterion(n, n === 1)))))).rejects.toThrow('Até 5 critérios')

  // The seed role has one essential and three desirable criteria: apt needs the essential and 2 of the 3.
  const front = project('p1').roles.find((r) => r.id === 'front-end')!
  const [essential, ...desirable] = [front.criteria.find((c) => c.essential)!, ...front.criteria.filter((c) => !c.essential)]
  expect(desirableNeeded(front)).toBe(2)
  const apt = (...met: string[]) => meetsCriteria(front, (id) => met.includes(id))
  expect(apt(essential.id, desirable[0].id, desirable[1].id)).toBe(true)
  expect(apt(essential.id, desirable[0].id)).toBe(false)
  // Every desirable one without the essential does not count.
  expect(apt(...desirable.map((c) => c.id))).toBe(false)
})

test('the catalog of functions: the staff adds and deactivates; a function out of it is not offered to new projects and validation follows the project', async () => {
  expect(activeProjectAreas(db.get())).toEqual(['front-end', 'back-end', 'mobile'])
  await expect(updateProjectArea('u2', 'mobile', false)).rejects.toThrow('Só a staff')
  await updateProjectArea('u8', 'mobile', false)
  expect(activeProjectAreas(db.get())).toEqual(['front-end', 'back-end'])
  await expect(updateProjectArea('u8', 'mobile', false)).rejects.toThrow('já está fora')
  expect(events('squad_project_area_updated')).toHaveLength(1)

  await closeProject('u8', 'p1', { archiveRepository: false })
  const mobile = [{ id: 'mobile' as const, seats: 1, criteria: [{ text: 'Publica o app nas lojas de teste', topic: 'Layout e hierarquia', essential: true }] }]
  await expect(createSquadProject('u6', 's1', draftInput(mobile))).rejects.toThrow('não está no catálogo')
  await updateProjectArea('u8', 'mobile', true)
  expect(activeProjectAreas(db.get())).toContain('mobile')

  // A project with front-end and back-end only validates in those two areas; the others stay hidden.
  // A project from before functions takes any area the validation has open.
  expect(projectValidationAreas(db.get(), 'p2')).toEqual(['front-end', 'back-end', 'mobile'])
  expect(projectValidationAreas(db.get(), 'p1')).toEqual(['front-end', 'back-end'])

  // The catalog never ends up empty.
  await updateProjectArea('u8', 'mobile', false)
  await updateProjectArea('u8', 'back-end', false)
  await expect(updateProjectArea('u8', 'front-end', false)).rejects.toThrow('ao menos uma função')
})

test('ending needs every acceptance criterion met and no waiting period after a return', async () => {
  const met = project('p1').acceptanceCriteria.map((c) => c.id)
  await expect(requestProjectEnd('u6', 'p1', { reason: 'O checkout está pronto e entregue.', criteriaMet: [], archiveRepository: false })).rejects.toThrow('critérios de aceite')
  const { requestId } = await requestProjectEnd('u6', 'p1', { reason: 'O checkout está pronto e entregue.', criteriaMet: met, archiveRepository: false })
  await decideProjectEnd('u8', requestId, { decision: 'refused', reason: 'Falta o teste do cupom com desconto.' })
  await requestProjectEnd('u6', 'p1', { reason: 'Agora o cupom tem teste e foi entregue.', criteriaMet: met, archiveRepository: false })
})

test('a member suggests an issue of the He4rt; the staff approves it into the list or refuses with a reason, and the member hears it', async () => {
  const valid = { url: 'https://github.com/he4rt/hub/issues/77', title: 'Ajustar o contraste do chip', note: 'Boa para quem começa em CSS e quer treinar acessibilidade.' }
  await expect(suggestEntryTestIssue('u5', { ...valid, url: 'https://github.com/outra-org/repo/issues/1' })).rejects.toThrow('da He4rt')
  await expect(suggestEntryTestIssue('u5', { ...valid, note: 'Curta' })).rejects.toThrow('20 caracteres')
  const { suggestionId } = await suggestEntryTestIssue('u5', valid)
  await expect(suggestEntryTestIssue('u9', valid)).rejects.toThrow('já está na lista ou esperando')
  expect(staffRequests(db.get()).find((r) => r.id === suggestionId)).toMatchObject({ kind: 'entry-test-issue', squadId: null, requestedBy: 'u5', status: 'pending' })
  const before = db.get().entryTestIssues.length

  await expect(decideEntryTestIssueSuggestion('u5', suggestionId, { decision: 'approved', reason: '' })).rejects.toThrow('Só a staff')
  await expect(decideEntryTestIssueSuggestion('u8', suggestionId, { decision: 'refused', reason: 'Não.' })).rejects.toThrow('10 caracteres')
  await decideEntryTestIssueSuggestion('u8', suggestionId, { decision: 'approved', reason: '' })
  expect(db.get().entryTestIssues).toHaveLength(before + 1)
  expect(db.get().entryTestIssues.at(-1)).toMatchObject({ repository: 'hub', number: 77, title: valid.title })
  expect(db.get().notifications.some((n) => n.notifiableId === 'u5' && n.data.title.includes('aprovou a sua sugestão'))).toBe(true)
  await expect(decideEntryTestIssueSuggestion('u8', suggestionId, { decision: 'refused', reason: 'Esta já foi decidida antes.' })).rejects.toThrow('já foi decidida')

  const second = await suggestEntryTestIssue('u5', { ...valid, url: 'https://github.com/he4rt/hub/issues/78', title: 'Outra melhoria no chip' })
  await decideEntryTestIssueSuggestion('u8', second.suggestionId, { decision: 'refused', reason: 'Já existe uma tarefa igual no board.' })
  expect(db.get().entryTestIssues).toHaveLength(before + 1)
  expect(db.get().entryTestIssueSuggestions.find((g) => g.id === second.suggestionId)).toMatchObject({ status: 'refused', refusalReason: 'Já existe uma tarefa igual no board.' })
  expect(db.get().notifications.some((n) => n.notifiableId === 'u5' && n.data.title.includes('recusou a sua sugestão'))).toBe(true)
  expect(events('entry_test_issue_suggestion_decided')).toHaveLength(2)
})

test('the label "teste-de-entrada" lists an issue only when the staff or a captain puts it; removing the label takes it off', async () => {
  const staffHandle = db.get().users.find((u) => u.id === 'u8')!.linkedAccounts.find((a) => a.provider === 'github')!.handle
  const outsiderHandle = db.get().users.find((u) => u.id === 'u5')!.linkedAccounts.find((a) => a.provider === 'github')?.handle ?? 'quem-nao-e-staff'
  const issue = { repository: 'hub', number: 301, title: 'Melhorar o foco do menu', labeled: true }
  await expect(entryTestIssueLabeled({ ...issue, labeledBy: outsiderHandle })).rejects.toThrow('Só a staff e os capitães')
  await entryTestIssueLabeled({ ...issue, labeledBy: staffHandle })
  expect(db.get().entryTestIssues.some((i) => i.number === 301)).toBe(true)
  await entryTestIssueLabeled({ ...issue, labeledBy: staffHandle, labeled: false })
  expect(db.get().entryTestIssues.some((i) => i.number === 301)).toBe(false)
  expect(events('entry_test_issue_labeled')).toHaveLength(1)
  expect(events('entry_test_issue_unlabeled')).toHaveLength(1)
})
