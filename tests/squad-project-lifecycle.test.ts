import { afterEach, beforeEach, expect, test } from 'bun:test'

// Run the public action handlers against an in-memory store only, never the API/database.
Object.assign(globalThis, { __HUB_SERVER__: true, window: { matchMedia: () => ({ matches: false }) } })
const { db, seedState } = await import('@/mocks/db')
const { dayOf, carryCandidates, staffRequests } = await import('@/mocks/squads')
const { approveProjectDraft, changeCaptain, closeProject, decideProjectEnd } = await import('@/modules/panel-admin/features/squads/squads/actions')
const { acceptCaptainInvitation } = await import('@/modules/panel-app/features/squads/squads/actions')
const { createSquadProject, declineContinuation, endProject, requestProjectEnd } = await import('@/modules/panel-app/features/squads/squads/projects/actions')

const DAY = 24 * 60 * 60 * 1000

// Loja Comunitária (s1): Rafael (u6) captain of Checkout (p1), with Ana (u2) and Lucas (u7) in Back-end.
beforeEach(() => db.set(() => structuredClone(seedState)))
afterEach(() => db.reset())

const project = (id: string) => db.get().projects.find((p) => p.id === id)!
const allChecked = { what: true, audience: true, scope: true, stack: true, roles: true }
const events = (name: string) => db.get().events.filter((e) => e.event === name)

const nextProject = (carry: { membershipId: string; continues: boolean; feedback: string }[], roles = [{ id: 'front-end' as const, seats: 1, criteria: [{ text: 'Escreve teste de componente', topic: 'Testes', essential: true }] }]) => ({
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
  carry,
})

test('the captain picks who continues: carried people keep their role and seat and can decline for 3 days; the others get the feedback', async () => {
  await closeProject('u8', 'p1', { archiveRepository: false })
  const [ana, lucas] = ['u2', 'u7'].map((id) => carryCandidates(db.get(), 's1').find((m) => m.userId === id)!)
  expect(ana && lucas).toBeTruthy()

  await expect(createSquadProject('u6', 's1', nextProject([{ membershipId: ana.id, continues: true, feedback: '' }]))).rejects.toThrow('segue no projeto novo')
  await expect(createSquadProject('u6', 's1', nextProject([
    { membershipId: ana.id, continues: true, feedback: '' },
    { membershipId: lucas.id, continues: false, feedback: 'Valeu.' },
  ]))).rejects.toThrow('ao menos 30 caracteres')
  // Below 8 people, the new project opens at least one seat.
  await expect(createSquadProject('u6', 's1', nextProject([
    { membershipId: ana.id, continues: true, feedback: '' },
    { membershipId: lucas.id, continues: false, feedback: 'Boas entregas; este projeto precisa de outra função.' },
  ], []))).rejects.toThrow('Abra ao menos um lugar')

  const { projectId, draft } = await createSquadProject('u6', 's1', nextProject([
    { membershipId: ana.id, continues: true, feedback: '' },
    { membershipId: lucas.id, continues: false, feedback: 'Boas entregas; este projeto precisa de outra função.' },
  ]))
  // The captain's project is a draft: nobody is carried and nothing opens until the staff approves it with the checklist.
  expect(draft).toBe(true)
  expect(project(projectId).status).toBe('draft')
  expect(db.get().memberships.some((m) => m.projectId === projectId)).toBe(false)
  await expect(approveProjectDraft('u6', projectId, { checklist: allChecked })).rejects.toThrow('staff')
  await expect(approveProjectDraft('u8', projectId, { checklist: { ...allChecked, scope: false } })).rejects.toThrow('checklist')
  await approveProjectDraft('u8', projectId, { checklist: allChecked })
  const created = project(projectId)
  expect(created.status).not.toBe('draft')
  // Captain + Ana (carried, Back-end) + 1 open Front-end seat.
  expect(created.seats).toBe(3)
  expect(created.roles.map((r) => [r.id, r.seats])).toEqual([['front-end', 1], ['back-end', 1]])
  const carried = db.get().memberships.find((m) => m.projectId === projectId && m.userId === 'u2')!
  expect(carried).toMatchObject({ roleId: 'back-end', leftAt: null, carriedFromId: ana.id })
  expect(db.get().memberships.find((m) => m.id === lucas.id)).toMatchObject({ nextProjectId: projectId, exitFeedback: 'Boas entregas; este projeto precisa de outra função.' })
  expect(db.get().memberships.some((m) => m.projectId === projectId && m.userId === 'u7')).toBe(false)
  expect(events('squad_project_members_carried')[0].props).toMatchObject({ carried: 1, notCarried: 1 })

  // "Não vou continuar": only the person, within the 3 days.
  await expect(declineContinuation('u7', carried.id)).rejects.toThrow()
  await declineContinuation('u2', carried.id)
  expect(db.get().memberships.find((m) => m.id === carried.id)).toMatchObject({ leftReason: 'Não vai continuar' })
  expect(events('squad_continuation_declined')).toHaveLength(1)
})

test('after the 3 days a carried person simply continues', async () => {
  await closeProject('u8', 'p1', { archiveRepository: false })
  const ana = carryCandidates(db.get(), 's1').find((m) => m.userId === 'u2')!
  const lucas = carryCandidates(db.get(), 's1').find((m) => m.userId === 'u7')!
  const { projectId } = await createSquadProject('u6', 's1', nextProject([
    { membershipId: ana.id, continues: true, feedback: '' },
    { membershipId: lucas.id, continues: true, feedback: '' },
  ]))
  await approveProjectDraft('u8', projectId, { checklist: allChecked })
  const carried = db.get().memberships.find((m) => m.projectId === projectId && m.userId === 'u2')!
  db.set((s) => ({ ...s, memberships: s.memberships.map((m) => (m.id === carried.id ? { ...m, continueUntil: new Date(Date.now() - 1000).toISOString() } : m)) }))
  await expect(declineContinuation('u2', carried.id)).rejects.toThrow('O prazo')
  expect(db.get().memberships.find((m) => m.id === carried.id)!.leftAt).toBeNull()
})

test('the captain asks to end only with every acceptance criterion met; the staff returns it saying what is missing, and the captain asks again with no wait', async () => {
  const criteria = project('p1').acceptanceCriteria.map((c) => c.id)
  await expect(endProject('u6', 'p1', { archiveRepository: false })).rejects.toThrow('pede o encerramento à staff')
  await expect(requestProjectEnd('u6', 'p1', { reason: 'Acabou.', criteriaMet: criteria, archiveRepository: true })).rejects.toThrow('10 caracteres')
  // A criterion left unmarked blocks the request, and giving up is not a way to end the project.
  await expect(requestProjectEnd('u6', 'p1', { reason: 'O checkout está pronto e entregue.', criteriaMet: criteria.slice(1), archiveRepository: true })).rejects.toThrow('critérios de aceite cumpridos')
  const { requestId } = await requestProjectEnd('u6', 'p1', { reason: 'O checkout está pronto e entregue.', criteriaMet: criteria, archiveRepository: true })
  await expect(requestProjectEnd('u6', 'p1', { reason: 'O checkout está pronto e entregue.', criteriaMet: criteria, archiveRepository: true })).rejects.toThrow('espera a staff')

  await expect(decideProjectEnd('u6', requestId, { decision: 'refused', reason: 'Ainda falta o cupom.' })).rejects.toThrow('staff')
  await expect(decideProjectEnd('u8', requestId, { decision: 'refused', reason: 'Não.' })).rejects.toThrow('10 caracteres')
  await decideProjectEnd('u8', requestId, { decision: 'refused', reason: 'Ainda falta o critério de testes do cupom.' })
  expect(project('p1').status).toBe('active')
  expect(staffRequests(db.get()).find((r) => r.id === requestId)).toMatchObject({ status: 'returned', decision: 'Ainda falta o critério de testes do cupom.' })

  // No waiting days after the return: the captain asks again right away, and the staff approves: the project ends.
  const again = await requestProjectEnd('u6', 'p1', { reason: 'Agora o cupom tem testes.', criteriaMet: criteria, archiveRepository: false })
  await decideProjectEnd('u8', again.requestId, { decision: 'approved', reason: '' })
  expect(project('p1').status).toBe('ended')
  expect(db.get().squads.find((s) => s.id === 's1')!.status).toBe('inactive')
  expect(db.get().projectEndRequests.find((r) => r.id === again.requestId)).toMatchObject({ status: 'approved', decidedBy: 'u8' })
  expect(events('squad_project_end_refused')).toHaveLength(1)
  expect(events('squad_project_end_approved')).toHaveLength(1)
  expect(events('squad_project_closed')).toHaveLength(1)
})

test('replacing the captain needs a reason, which closes the old captain\'s participation and stays in the log', async () => {
  await expect(changeCaptain('u8', 's1', 'u2', 'Pediu para sair da liderança.')).rejects.toThrow('super admin')
  await expect(changeCaptain('u1', 's1', 'u2', '')).rejects.toThrow('motivo')
  const reason = 'Rafael pediu para deixar a liderança por falta de tempo.'
  const { invitationId } = await changeCaptain('u1', 's1', 'u2', reason)
  expect(db.get().squads.find((s) => s.id === 's1')!.captainId).toBe('u6')
  await acceptCaptainInvitation('u2', invitationId)
  expect(db.get().squads.find((s) => s.id === 's1')!.captainId).toBe('u2')
  const old = db.get().memberships.find((m) => m.projectId === 'p1' && m.userId === 'u6')!
  expect(old.leftAt).not.toBeNull()
  expect(old.leftReason).toBe(reason)
  const log = db.get().squadLog.filter((e) => e.squadId === 's1')
  expect(log.some((e) => e.kind === 'member-left' && e.subjectId === 'u6' && e.reason === reason)).toBe(true)
  expect(log.some((e) => e.kind === 'captain-changed' && e.subjectId === 'u2' && e.reason === reason)).toBe(true)
  expect(events('squad_captain_changed')[0].props).toMatchObject({ kind: 'replaced' })
})

test('inviting someone who captains another squad needs that squad to have a subcaptain ready', async () => {
  // u6 captains s1; s3 is another squad looking for a captain.
  db.set((s) => ({ ...s, squads: s.squads.map((q) => (q.id === 's1' ? { ...q, subcaptainId: null } : q.id === 's3' ? { ...q, captainId: null } : q)), captainInvitations: [] }))
  await expect(changeCaptain('u8', 's3', 'u6', '')).rejects.toThrow('subcapitão')
  db.set((s) => ({ ...s, squads: s.squads.map((q) => (q.id === 's1' ? { ...q, subcaptainId: 'u2' } : q)) }))
  // With a subcaptain ready, the move still needs a reason.
  await expect(changeCaptain('u8', 's3', 'u6', '')).rejects.toThrow('motivo')
  const { invitationId } = await changeCaptain('u8', 's3', 'u6', 'Ela pediu para conduzir o Bot do Discord.')
  expect(db.get().captainInvitations.find((i) => i.id === invitationId)).toMatchObject({ userId: 'u6', status: 'pending', reason: 'Ela pediu para conduzir o Bot do Discord.' })
})
