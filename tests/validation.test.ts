import { beforeEach, expect, test } from 'bun:test'
import type { ValidationDraft } from '@/modules/panel-app/features/validation/queue/actions'
import type { Validation, ValidationRequestBrief } from '@/mocks/db'

// Run the public action handlers against an in-memory store only, never the API/database.
Object.assign(globalThis, { __HUB_SERVER__: true, window: { matchMedia: () => ({ matches: false }) } })
const { db, seedState } = await import('@/mocks/db')
const { validationHistory } = await import('@/mocks/validation')
const { recordValidation, saveValidationDraft } = await import('@/modules/panel-app/features/validation/queue/actions')
const { reassignValidationRequest, openContestation, suspendValidator, reinstateValidator } = await import('@/modules/panel-admin/features/validation/actions')
const { requestValidation, cancelValidationRequest } = await import('@/modules/panel-app/features/validation/requests/actions')
const { acceptValidationRequest, declineValidationRequest } = await import('@/modules/panel-app/features/validation/queue/actions')

const brief: ValidationRequestBrief = {
  contributionKinds: ['logic', 'tests'], contribution: 'Implementei o cálculo de frete e os testes para CEP inválido.',
  area: 'back-end', topics: ['Regras de negócio', 'Testes'],
  question: 'O tratamento de CEP inválido cobre os casos de borda? Quais cenários faltam?', reference: 'PR #34, calcularFrete.',
}

test('a focused request reaches approved primary expertise, falls back on decline, and keeps its focus in the record', async () => {
  db.set((s) => ({ ...s, validationRequests: [], memberships: [], validators: [
    { ...s.validators[0], userId: 'u1', approvedAreas: ['front-end', 'back-end'], primaryArea: 'front-end', secondaryArea: 'back-end', lastAssignedAt: null },
    { ...s.validators[0], userId: 'u9', approvedAreas: ['back-end'], primaryArea: 'back-end', secondaryArea: null, lastAssignedAt: '2026-12-01T12:00:00Z' },
    { ...s.validators[0], userId: 'u3', approvedAreas: ['mobile'], primaryArea: 'mobile', secondaryArea: null, lastAssignedAt: null },
  ] }))
  const { id } = await requestValidation('u2', { deliveryIds: ['d1'], brief })
  expect(db.get().validationRequests.find((r) => r.id === id)).toMatchObject({ brief, status: 'offered', validatorId: 'u9' })
  await declineValidationRequest('u9', id, { reason: 'no-time', note: '' })
  expect(db.get().validationRequests.find((r) => r.id === id)).toMatchObject({ brief, status: 'offered', validatorId: 'u1' })
  await acceptValidationRequest('u1', id)
  await recordValidation('u1', id, draft)
  expect(db.get().validations.find((v) => v.requestId === id)).toMatchObject({
    competency: 'Back-end: Regras de negócio, Testes',
    answer: 'Diferencie CEP inválido de timeout e cubra os dois caminhos com testes independentes.',
    published: false,
  })
})

test('no eligible specialty leaves the request queued; only one open request or contestation per project', async () => {
  db.set((s) => ({ ...s, validationRequests: [], validators: s.validators.map((v) => ({ ...v, approvedAreas: ['mobile'], primaryArea: 'mobile', secondaryArea: null })) }))
  const { id } = await requestValidation('u2', { deliveryIds: ['d1'], brief })
  expect(db.get().validationRequests.find((r) => r.id === id)).toMatchObject({ status: 'queued', validatorId: null })
  await expect(requestValidation('u2', { deliveryIds: ['d1'], brief })).rejects.toThrow('em andamento neste projeto')
  await cancelValidationRequest('u2', id)
  await expect(requestValidation('u2', { deliveryIds: ['d1'], brief })).resolves.toHaveProperty('id')
  db.set((s) => ({ ...s, validationRequests: [], validations: [original], contestations: [{ id: 'open-contestation', validationId: original.id, openedBy: 'u2', round: 1, target: 'same', points: [], reason: 'Reavaliar o foco pedido.', status: 'open', decision: null, createdAt: '2026-12-01T12:00:00Z' }] }))
  await expect(requestValidation(original.memberId, { deliveryIds: ['d1'], brief })).rejects.toThrow('em andamento neste projeto')
})

test('request action rejects mismatched focus, missing brief, short answers and uncredited delivery without writing', async () => {
  db.set((s) => ({ ...s, validationRequests: [] }))
  const before = structuredClone(db.get())
  for (const changed of [undefined, { ...brief, topics: ['Layout e hierarquia'] }, { ...brief, contributionKinds: [] }, { ...brief, contribution: 'curto' }, { ...brief, question: 'Está bom?' }]) {
    await expect(requestValidation('u2', { deliveryIds: ['d1'], brief: changed as ValidationRequestBrief })).rejects.toThrow()
    expect(db.get()).toEqual(before)
  }
  await expect(requestValidation('u11', { deliveryIds: ['d1'], brief })).rejects.toThrow('crédito')
  expect(db.get()).toEqual(before)
})

const draft: ValidationDraft = {
  context: 'Contexto observado nas entregas aceitas do projeto.',
  contribution: 'Implementou os testes e o fluxo de cadastro do projeto.',
  answer: 'Diferencie CEP inválido de timeout e cubra os dois caminhos com testes independentes.',
  strengths: [{ text: 'Cobriu os principais cenários.', evidenceRef: 'repo#34' }],
  improvements: [{ text: 'Falta cobrir timeout.', evidenceRef: 'repo#34', suggestion: 'Simular o timeout nos testes.' }],
  conflictDeclared: false, conflictDescription: '', insufficientEvidence: false,
}
let original: Validation
let requestId: string
let validatorId: string
let adminId: string

beforeEach(() => {
  const state = structuredClone(seedState)
  original = structuredClone(state.validations[0])
  requestId = original.requestId
  validatorId = original.validatorId
  adminId = state.users.find((u) => u.role === 'super-admin' && u.id !== validatorId && u.id !== original.memberId)!.id
  state.validationRequests = state.validationRequests.filter((r) => r.id === requestId).map((r) => ({ ...r, status: 'assigned', validatorId, assignedAt: new Date().toISOString() }))
  state.validations = []
  state.events = []
  state.contestations = []
  db.set(() => state)
})

const offensiveInputs: [string, (d: ValidationDraft) => void][] = [
  ['answer', (d) => { d.answer = 'Sua implementação está idiota.' }],
  ['context', (d) => { d.context += ' idiota' }],
  ['contribution', (d) => { d.contribution += ' idiota' }],
  ['strength', (d) => { d.strengths[0].text = 'idiota' }],
  ['improvement', (d) => { d.improvements[0].text = 'idiota' }],
  ['suggestion', (d) => { d.improvements[0].suggestion = 'idiota' }],
  ['strength evidence', (d) => { d.strengths[0].evidenceRef = 'idiota' }],
  ['improvement evidence', (d) => { d.improvements[0].evidenceRef = 'idiota' }],
  ['conflict', (d) => { d.conflictDeclared = true; d.conflictDescription = 'Esta pessoa é idiota' }],
]

test('focused feedback needs its own answer, preserves incomplete drafts, and never copies context into it', async () => {
  db.set((s) => ({ ...s, validationRequests: s.validationRequests.map((r) => ({ ...r, brief })) }))
  await saveValidationDraft(validatorId, requestId, { ...draft, answer: '  rascunho  ' })
  expect(db.get().validations[0].answer).toBe('rascunho')
  const before = structuredClone(db.get())
  for (const answer of [undefined, '', '  ', 'a'.repeat(19)]) {
    await expect(recordValidation(validatorId, requestId, { ...draft, answer })).rejects.toThrow('Responda à dúvida')
    expect(db.get()).toEqual(before)
  }
  await recordValidation(validatorId, requestId, { ...draft, answer: `  ${'a'.repeat(20)}  ` })
  expect(db.get().validations[0].answer).toBe('a'.repeat(20))
})

test('legacy requests can still be recorded without inventing a question or answer', async () => {
  await recordValidation(validatorId, requestId, { ...draft, answer: undefined })
  expect(db.get().validations[0].answer).toBeUndefined()
  expect(db.get().validations[0].context).toBe(draft.context)
})

for (const [field, change] of offensiveInputs) {
  test(`moderates ${field} without changing the saved draft or emitting success`, async () => {
    await saveValidationDraft(validatorId, requestId, draft)
    const before = structuredClone(db.get())
    const input = structuredClone(draft)
    change(input)
    await expect(recordValidation(validatorId, requestId, input)).rejects.toThrow('Reescreva')
    expect(db.get()).toEqual(before)
  })
}

test('a validation is recorded at once, with job title and company from the profile, and becomes immutable', async () => {
  await recordValidation(validatorId, requestId, draft)
  const recorded = db.get().validations[0]
  expect(recorded).toMatchObject({ status: 'recorded', published: false })
  expect(recorded.validator.jobTitle).not.toBeNull()
  expect(db.get().validationRequests[0].status).toBe('recorded')
  await expect(saveValidationDraft(validatorId, requestId, draft)).rejects.toThrow()
  expect(db.get().validations[0]).toEqual(recorded)
})

test('deadlines: an unanswered offer and an unrecorded request go to someone else, never back to the same person', async () => {
  const { distribute } = await import('@/mocks/validation')
  const day = 86_400_000
  await saveValidationDraft(validatorId, requestId, draft)
  const other = { ...db.get().validators[0], userId: 'u3', approvedAreas: ['back-end' as const], primaryArea: 'back-end' as const, lastAssignedAt: null }
  db.set((s) => ({ ...s, memberships: [], validators: [...s.validators.filter((v) => v.userId === validatorId), other],
    validationRequests: s.validationRequests.map((r) => ({ ...r, brief, assignedAt: new Date(Date.now() - 7 * day - 60_000).toISOString() })) }))
  await expect(recordValidation(validatorId, requestId, draft)).rejects.toThrow('prazo')
  const released = db.get().validationRequests[0]
  expect(released).toMatchObject({ status: 'offered', validatorId: 'u3' })
  expect(released.declines?.map((d) => [d.validatorId, d.reason])).toEqual([[validatorId, 'expired']])
  expect(db.get().validations).toEqual([])
  expect(db.get().notifications.some((n) => n.notifiableId === validatorId && n.type === 'validation' && n.data.title.includes('voltou para a fila'))).toBe(true)
  // Three days without an answer: nobody else eligible, so it waits in the queue.
  db.set((s) => ({ ...s, validationRequests: s.validationRequests.map((r) => ({ ...r, offeredAt: new Date(Date.now() - 3 * day - 60_000).toISOString() })) }))
  distribute()
  expect(db.get().validationRequests[0]).toMatchObject({ status: 'queued', validatorId: null })
})

test('an approved pause returns accepted requests too, discarding the draft; resuming needs the requirements back', async () => {
  const { requestPause, resumeOffers } = await import('@/modules/panel-app/features/validation/queue/settings/actions')
  const { approveValidatorStepBack } = await import('@/modules/panel-admin/features/validation/actions')
  const { setProfilePublished } = await import('@/modules/panel-app/features/account/settings/actions')
  db.set((s) => ({ ...s, validators: s.validators.filter((v) => v.userId === validatorId), session: { userId: validatorId }, users: s.users.map((u) => (u.id === validatorId ? { ...u, published: true } : u)) }))
  await saveValidationDraft(validatorId, requestId, draft)
  await expect(setProfilePublished(validatorId, false)).rejects.toThrow('pause ou saia')
  await requestPause(validatorId, 'Mudança de emprego nas próximas semanas.')
  await expect(setProfilePublished(validatorId, false)).rejects.toThrow('pause ou saia')
  await approveValidatorStepBack(adminId, validatorId, 'pause')
  expect(db.get().validationRequests[0]).toMatchObject({ status: 'queued', validatorId: null })
  expect(db.get().validations).toEqual([])
  await setProfilePublished(validatorId, false)
  await expect(resumeOffers(validatorId)).rejects.toThrow('perfil público')
  await setProfilePublished(validatorId, true)
  await resumeOffers(validatorId)
  expect(db.get().validators.find((v) => v.userId === validatorId)?.pause).toBeNull()
})

test('contestation: round 1 goes back to the queue for the chosen validator, round 2 to the staff, never a third', async () => {
  const { contestValidation } = await import('@/modules/panel-app/features/validation/validations/actions')
  const { decideContestation } = await import('@/modules/panel-admin/features/validation/actions')
  const memberId = original.memberId
  const point = original.strengths[0].text
  db.set((s) => ({ ...s, memberships: [], validations: [original], validationRequests: s.validationRequests.map((r) => ({ ...r, status: 'recorded' as const })) }))
  await expect(contestValidation(memberId, original.id, { points: [], reason: 'O ponto cita um PR que não é meu.', target: 'same' })).rejects.toThrow('ponto')
  await contestValidation(memberId, original.id, { points: [point], reason: 'O ponto cita um PR que não é meu.', target: 'same' })
  const reopened = db.get().validationRequests.find((r) => r.supersedesId === original.id)!
  expect(reopened).toMatchObject({ status: 'offered', validatorId })
  await expect(contestValidation(memberId, original.id, { points: [point], reason: 'De novo o mesmo motivo aqui.', target: 'same' })).rejects.toThrow()
  await acceptValidationRequest(validatorId, reopened.id)
  await recordValidation(validatorId, reopened.id, draft)
  const answer = db.get().validations.find((v) => v.supersedesId === original.id)!
  expect(db.get().contestations[0].status).toBe('answered')
  await contestValidation(memberId, answer.id, { points: [answer.strengths[0].text], reason: 'Continua citando um PR que não é meu.', target: null })
  const round2 = db.get().contestations.find((c) => c.validationId === answer.id)!
  expect(round2).toMatchObject({ round: 2, status: 'open' })
  expect(db.get().validationRequests.filter((r) => r.supersedesId === answer.id)).toEqual([])
  await decideContestation(adminId, round2.id, 'upheld', 'Conferido: a evidência é do membro.')
  await expect(contestValidation(memberId, answer.id, { points: [answer.strengths[0].text], reason: 'Terceira tentativa de contestação.', target: null })).rejects.toThrow()
})

test('a contestation to the same validator who paused goes to another validator with the context', async () => {
  const { contestValidation } = await import('@/modules/panel-app/features/validation/validations/actions')
  const other = { ...db.get().validators[0], userId: 'u3', approvedAreas: ['back-end' as const], primaryArea: 'back-end' as const, lastAssignedAt: null }
  const now = new Date().toISOString()
  db.set((s) => ({ ...s, memberships: [], validations: [original],
    validationRequests: s.validationRequests.map((r) => ({ ...r, status: 'recorded' as const })),
    validators: [...s.validators.filter((v) => v.userId === validatorId).map((v) => (v.userId === validatorId ? { ...v, pause: { reason: 'Férias', requestedAt: now, decidedBy: adminId, decidedAt: now } } : v)), other] }))
  await contestValidation(original.memberId, original.id, { points: [original.strengths[0].text], reason: 'O ponto cita um PR que não é meu.', target: 'same' })
  expect(db.get().validationRequests.find((r) => r.supersedesId === original.id)).toMatchObject({ status: 'offered', validatorId: 'u3' })
})

test('only qualified staff approve validators, area by area; nobody from the member\'s squad, past or present, or who worked with the member, may validate', async () => {
  const { approveValidator, setValidatorApprover } = await import('@/modules/panel-admin/features/validation/actions')
  const { isEligible } = await import('@/mocks/validation')
  const app = db.get().validatorApplications.find((a) => a.status === 'pending')!
  db.set((s) => ({ ...s, validatorApplications: s.validatorApplications.map((a) => (a.id === app.id ? { ...a, secondaryArea: 'back-end' } : a)) }))
  await expect(approveValidator('u8', app.id)).rejects.toThrow('qualificou')
  await setValidatorApprover(adminId, 'u8', true)
  await expect(approveValidator('u8', app.id, [])).rejects.toThrow('ao menos uma área')
  await approveValidator('u8', app.id, ['back-end'])
  expect(db.get().validators.find((v) => v.userId === app.userId)).toMatchObject({ approvedAreas: ['back-end'], primaryArea: 'back-end' })
  const request = { ...db.get().validationRequests[0], status: 'queued' as const, validatorId: null, brief }
  db.set((s) => ({ ...s, validationRequests: [request] }))
  const project = db.get().projects.find((p) => p.id === request.projectId)!
  const membership = (userId: string, squadId: string, projectId: string) => ({ id: `m-${userId}-${projectId}`, squadId, projectId, userId, responsibilities: '', roleId: null, joinedAt: '2026-01-01', leftAt: '2026-02-01', leftReason: null, shownOnProfile: false })
  db.set((s) => ({ ...s, memberships: [], squads: s.squads.map((q) => ({ ...q, captainId: adminId })) }))
  // Someone with no tie to the member or the squad may validate.
  expect(isEligible(db.get(), app.userId, request)).toBe(true)
  // A former member of another project of the same squad may not.
  db.set((s) => ({ ...s, memberships: [membership(app.userId, project.squadId, 'another-project')] }))
  expect(isEligible(db.get(), app.userId, request)).toBe(false)
  // Nor may someone who worked with the member in a different squad.
  db.set((s) => ({ ...s, memberships: [membership(request.memberId, 'other-squad', 'other-project'), membership(app.userId, 'other-squad', 'other-project')] }))
  expect(isEligible(db.get(), app.userId, request)).toBe(false)
  // A squad the member never joined does not count.
  db.set((s) => ({ ...s, memberships: [membership(app.userId, 'unrelated-squad', 'unrelated-project')] }))
  expect(isEligible(db.get(), app.userId, request)).toBe(true)
})

test('manual reassignment discards non-final content and emits exactly one assignment', async () => {
  await saveValidationDraft(validatorId, requestId, draft)
  const target = db.get().users.find((u) => ![validatorId, original.memberId, adminId].includes(u.id))!.id
  db.set((s) => ({ ...s, memberships: [], squads: s.squads.map((q) => ({ ...q, captainId: adminId })), validators: [...s.validators.filter((v) => v.userId !== target), { ...s.validators[0], userId: target, suspension: null }] }))
  await reassignValidationRequest(adminId, requestId, target)
  expect(db.get().validationRequests[0].validatorId).toBe(target)
  expect(db.get().validations).toEqual([])
  expect(db.get().events.filter((e) => e.event === 'validation_assigned')).toHaveLength(1)
  expect(db.get().events[0].props).toEqual({ requestId })
  await expect(reassignValidationRequest(adminId, requestId, target)).rejects.toThrow()
  expect(db.get().events).toHaveLength(1)
})

test('suspension requires a reason, preserves recorded content, and reinstates', async () => {
  await saveValidationDraft(validatorId, requestId, draft)
  db.set((s) => ({ ...s, validations: [...s.validations, { ...original, id: 'old-final', requestId: 'old-request' }], validators: s.validators.filter((v) => v.userId === validatorId) }))
  await expect(suspendValidator(adminId, validatorId, '')).rejects.toThrow('motivo')
  await suspendValidator(adminId, validatorId, 'Ausência temporária para acompanhar os pedidos.')
  expect(db.get().validators[0].suspension?.reason).toContain('Ausência')
  expect(db.get().validationRequests[0]).toMatchObject({ status: 'queued', validatorId: null })
  expect(db.get().validations).toEqual([{ ...original, id: 'old-final', requestId: 'old-request' }])
  await reinstateValidator(adminId, validatorId)
  expect(db.get().validators[0].suspension).toBeNull()
})

test('staff opens a contestation without altering publication or duplicating an open case', async () => {
  db.set((s) => ({ ...s, validations: [original] }))
  await openContestation(adminId, original.id, 'A evidência citada pertence a outra entrega.')
  expect(db.get().contestations[0]).toMatchObject({ validationId: original.id, openedBy: adminId, status: 'open' })
  expect(db.get().validations).toEqual([original])
  await expect(openContestation(adminId, original.id, 'Outro motivo com tamanho suficiente.')).rejects.toThrow('Já existe')
  expect(db.get().events.filter((e) => e.event === 'validation_contested')).toHaveLength(1)
})

test('public history stops at private, missing, draft, foreign or cyclic predecessors; owner keeps the chain', () => {
  const a = { ...original, id: 'a', published: true, supersedesId: null }
  const b = { ...original, id: 'b', published: true, supersedesId: 'a' }
  const c = { ...original, id: 'c', published: true, supersedesId: 'b' }
  expect(validationHistory([a, b, c], c).map((v) => v.id)).toEqual(['b', 'a'])
  const privateB = { ...b, published: false }
  expect(validationHistory([a, privateB, c], c)).toEqual([])
  expect(validationHistory([a, privateB, c], c, true).map((v) => v.id)).toEqual(['b', 'a'])
  for (const hiddenB of [{ ...b, status: 'draft' as const }, { ...b, memberId: 'foreign' }]) {
    expect(validationHistory([a, hiddenB, c], c)).toEqual([])
  }
  expect(validationHistory([a, c], c)).toEqual([])
  expect(validationHistory([a, b, c], { ...c, published: false })).toEqual([])
  expect(validationHistory([{ ...a, supersedesId: 'c' }, b, c], c).map((v) => v.id)).toEqual(['b', 'a'])
})

test('a declined member asks again only after the waiting period', async () => {
  const { declineValidator } = await import('@/modules/panel-admin/features/validation/actions')
  const { applyAsValidator } = await import('@/modules/panel-app/features/validation/validator-application/actions')
  const { REAPPLY_DAYS } = await import('@/mocks/validation')
  const state = db.get()
  const app = state.validatorApplications.find((a) => a.status === 'pending')!
  db.set((s) => ({ ...s, validatorApplications: s.validatorApplications.filter((a) => a.userId !== app.userId || a.id === app.id) }))
  const feedback = { reason: 'As referências não mostram atuação prática na área.', nextSteps: 'Traga PRs revisados por você e projetos atualizados.' }
  await expect(declineValidator(adminId, app.id, { motive: null, ...feedback })).rejects.toThrow('motivo')
  await declineValidator(adminId, app.id, { motive: 'technical', ...feedback })
  expect(db.get().validatorApplications.find((a) => a.id === app.id)?.decision).toMatchObject({ motive: 'technical', ...feedback })

  const input = { primaryArea: null, secondaryArea: null, mentoring: '', communityContribution: '', linkedinUrl: '', jobTitle: '', company: '', noEmployer: false, links: [], certifications: [], consent: false }
  await expect(applyAsValidator(app.userId, input)).rejects.toThrow('pedir de novo')

  // One minute past the period, the wait no longer blocks: the next check is the form itself.
  const decidedAt = new Date(Date.now() - (REAPPLY_DAYS * 24 * 60 + 1) * 60_000).toISOString()
  db.set((s) => ({ ...s, validatorApplications: s.validatorApplications.map((a) => (a.id === app.id ? { ...a, decision: { ...a.decision!, decidedAt } } : a)) }))
  await expect(applyAsValidator(app.userId, input)).rejects.toThrow('especialização principal')
})

test('no specialty or consent the member never gave: staff cannot approve it, and an area-less validator gets no offers', async () => {
  const { approveValidator } = await import('@/modules/panel-admin/features/validation/actions')
  const { distribute } = await import('@/mocks/validation')
  const app = db.get().validatorApplications.find((a) => a.status === 'pending')!
  // A request sent before the specialty and the consent existed, as the migration keeps it.
  db.set((s) => ({ ...s, validatorApplications: s.validatorApplications.map((a) => (a.id === app.id ? { ...a, primaryArea: null, secondaryArea: null, employerConsentAt: null } : a)) }))
  await expect(approveValidator(adminId, app.id)).rejects.toThrow('especialização')
  db.set((s) => ({ ...s, validatorApplications: s.validatorApplications.map((a) => (a.id === app.id ? { ...a, primaryArea: 'front-end' } : a)) }))
  await expect(approveValidator(adminId, app.id)).rejects.toThrow('consentimento')
  expect(db.get().validators.some((v) => v.userId === app.userId)).toBe(false)

  // The only validators were enabled before the specialty: the request waits instead of going to them.
  db.set((s) => ({
    ...s,
    validators: s.validators.map((v) => ({ ...v, approvedAreas: [], primaryArea: null, secondaryArea: null })),
    validationRequests: s.validationRequests.map((r) => ({ ...r, status: 'queued' as const, validatorId: null })),
  }))
  distribute()
  expect(db.get().validationRequests.every((r) => r.status === 'queued' && r.validatorId === null)).toBe(true)
  // Once the staff approves an area, the same request is offered.
  db.set((s) => ({ ...s, validators: s.validators.map((v) => (v.userId === validatorId ? { ...v, approvedAreas: ['back-end'], primaryArea: 'back-end' } : v)) }))
  distribute()
  expect(db.get().validationRequests[0]).toMatchObject({ status: 'offered', validatorId })
})

test('adding a specialization preserves qualifications and preferences, with a lasting staff decision', async () => {
  const { requestAreaChange, cancelAreaChange, updateSpecialty } = await import('@/modules/panel-app/features/validation/queue/settings/actions')
  const { decideAreaChange } = await import('@/modules/panel-admin/features/validation/actions')
  db.set((s) => ({ ...s, validators: s.validators.map((v) => (v.userId === validatorId ? { ...v, approvedAreas: ['back-end'], primaryArea: 'back-end', secondaryArea: null } : v)) }))
  const reason = 'Atuo com React Native há dois anos no meu trabalho atual.'
  await expect(updateSpecialty(validatorId, { primaryArea: 'mobile', secondaryArea: null })).rejects.toThrow('aprovado')
  await expect(requestAreaChange(validatorId, { area: 'back-end', reason })).rejects.toThrow('já foi aprovada')
  await expect(requestAreaChange(validatorId, { area: 'mobile', reason: ' ' })).rejects.toThrow('20 caracteres')
  await requestAreaChange(validatorId, { area: 'mobile', reason })
  await expect(requestAreaChange(validatorId, { area: 'front-end', reason })).rejects.toThrow('em análise')
  // Until the staff decides, nothing changes.
  expect(db.get().validators.find((v) => v.userId === validatorId)).toMatchObject({ approvedAreas: ['back-end'], primaryArea: 'back-end' })
  await cancelAreaChange(validatorId)
  expect(db.get().validators.find((v) => v.userId === validatorId)?.areaChange).toBeNull()
  await requestAreaChange(validatorId, { area: 'mobile', reason })
  await expect(decideAreaChange(adminId, validatorId, 'declined', '')).rejects.toThrow('10 caracteres')
  await expect(decideAreaChange(adminId, validatorId, 'declined', 'Faltam evidências recentes em mobile.')).rejects.toThrow('motivo')
  const feedback = { reason: 'Evidências insuficientes', nextSteps: 'Envie projetos recentes em React Native.' }
  await decideAreaChange(adminId, validatorId, 'declined', 'Faltam evidências recentes em mobile.', feedback)
  expect(db.get().validators.find((v) => v.userId === validatorId)).toMatchObject({ approvedAreas: ['back-end'], areaChange: { status: 'declined', note: 'Faltam evidências recentes em mobile.', declineReason: feedback.reason, nextSteps: feedback.nextSteps } })
  await requestAreaChange(validatorId, { area: 'mobile', reason })
  await expect(decideAreaChange(validatorId, validatorId, 'approved', '')).rejects.toThrow()
  await decideAreaChange(adminId, validatorId, 'approved', '')
  expect(db.get().validators.find((v) => v.userId === validatorId)).toMatchObject({ approvedAreas: ['back-end', 'mobile'], primaryArea: 'back-end', secondaryArea: null, areaChange: { status: 'approved', decidedBy: adminId } })
  await expect(decideAreaChange(adminId, validatorId, 'approved', '')).rejects.toThrow('esperando decisão')
  await expect(cancelAreaChange(validatorId)).rejects.toThrow('em análise')
  await updateSpecialty(validatorId, { primaryArea: 'mobile', secondaryArea: 'back-end' })
  await requestAreaChange(validatorId, { area: 'front-end', reason })
  await decideAreaChange(adminId, validatorId, 'approved', '')
  expect(db.get().validators.find((v) => v.userId === validatorId)).toMatchObject({ approvedAreas: ['back-end', 'mobile', 'front-end'], primaryArea: 'mobile', secondaryArea: 'back-end', areaChange: { status: 'approved', primaryArea: 'front-end' } })
})

test('a certification sent with the validator request becomes a public course on the profile, with its link', async () => {
  const { applyAsValidator, profileSource } = await import('@/modules/panel-app/features/validation/validator-application/actions')
  const userId = 'u2'
  db.set((s) => ({
    ...s,
    validators: s.validators.filter((v) => v.userId !== userId),
    validatorApplications: s.validatorApplications.filter((a) => a.userId !== userId),
    users: s.users.map((u) => (u.id === userId ? { ...u, published: true, linkedAccounts: [...u.linkedAccounts.filter((a) => a.provider !== 'github'), { provider: 'github' as const, handle: 'ana-souza-dev', linkedAt: '2025-01-01T00:00:00Z' }] } : u)),
  }))
  const url = 'https://www.credly.com/badges/aws-dev'
  const input = {
    primaryArea: 'back-end' as const, secondaryArea: null,
    mentoring: 'Nas revisões, explico o contexto das decisões técnicas, relaciono os pontos de melhoria às evidências do projeto e sugiro passos que o membro possa experimentar. Acompanho o aprendizado com exemplos concretos e respeito seu momento de desenvolvimento.',
    communityContribution: 'Respondo dúvidas no canal de back-end e revisei pull requests de projetos de squads da comunidade.',
    linkedinUrl: 'https://linkedin.com/in/ana-cert', jobTitle: 'Desenvolvedora', company: '', noEmployer: true, links: [], consent: true,
    certifications: [{ name: 'AWS Certified Developer', issuer: 'Amazon Web Services', year: 2024, url }],
  }
  await expect(applyAsValidator(userId, { ...input, certifications: [{ ...input.certifications[0], url: 'http://example.com/cert' }] })).rejects.toThrow('https://')
  await applyAsValidator(userId, input)
  const learning = db.get().profiles.find((p) => p.userId === userId)!.learnings.find((l) => l.url === url)
  expect(learning).toMatchObject({ title: 'AWS Certified Developer', description: 'Emitida por Amazon Web Services', completedAt: '2024-01-01T00:00:00.000Z', origin: 'member', visibility: 'public' })
  expect(profileSource(db.get(), userId).certifications.map((c) => c.id)).toContain(learning!.id)
  expect(db.get().users.find((u) => u.id === userId)).not.toHaveProperty('certifications')
})

test('leaving preserves recorded contributions, returns open work and requires a new approval to return', async () => {
  const { requestExit, cancelExit } = await import('@/modules/panel-app/features/validation/queue/settings/actions')
  const { approveValidatorStepBack, approveValidator } = await import('@/modules/panel-admin/features/validation/actions')
  const { applyAsValidator } = await import('@/modules/panel-app/features/validation/validator-application/actions')
  const { isActiveValidator } = await import('@/mocks/validation')
  await saveValidationDraft(validatorId, requestId, draft)
  const recorded = { ...original, id: 'old-final', requestId: 'old-request' }
  db.set((s) => ({
    ...s,
    validators: s.validators.filter((v) => v.userId === validatorId),
    validations: [...s.validations, recorded],
    validationRequests: [...s.validationRequests, { ...s.validationRequests[0], id: 'offered-request', status: 'offered', offeredAt: new Date().toISOString() }],
    users: s.users.map((u) => u.id === validatorId ? { ...u, published: true } : u),
    validatorApplications: s.validatorApplications.filter((a) => a.userId !== validatorId || a.status === 'approved'),
  }))
  const input = {
    primaryArea: 'mobile' as const, secondaryArea: null,
    mentoring: 'Nas revisões, explico o contexto das decisões técnicas, relaciono os pontos de melhoria às evidências do projeto e sugiro passos que o membro possa experimentar. Acompanho o aprendizado com exemplos concretos e respeito seu momento de desenvolvimento.',
    communityContribution: 'Respondo dúvidas no canal de mobile e ajudei a organizar o último encontro da comunidade.',
    linkedinUrl: 'https://linkedin.com/in/returning-validator', jobTitle: 'Desenvolvedor', company: '', noEmployer: true,
    links: [], certifications: [], consent: true,
  }
  await requestExit(validatorId, 'Preciso me dedicar a outros projetos neste momento.')
  expect(isActiveValidator(db.get(), validatorId)).toBe(true)
  await expect(applyAsValidator(validatorId, input)).rejects.toThrow('já é validador')
  await approveValidatorStepBack(adminId, validatorId, 'exit')
  expect(isActiveValidator(db.get(), validatorId)).toBe(false)
  expect(db.get().validators[0].exit?.decidedBy).toBe(adminId)
  expect(db.get().validationRequests.map((r) => [r.status, r.validatorId])).toEqual([['queued', null], ['queued', null]])
  expect(db.get().validations).toEqual([recorded])
  await expect(cancelExit(validatorId)).rejects.toThrow()
  await expect(saveValidationDraft(validatorId, requestId, draft)).rejects.toThrow()
  await applyAsValidator(validatorId, input)
  expect(isActiveValidator(db.get(), validatorId)).toBe(false)
  const application = db.get().validatorApplications.find((a) => a.userId === validatorId && a.status === 'pending')!
  await approveValidator(adminId, application.id)
  expect(isActiveValidator(db.get(), validatorId)).toBe(true)
  expect(db.get().validators.filter((v) => v.userId === validatorId)).toHaveLength(1)
  expect(db.get().validators[0]).toMatchObject({ exit: null, approvedAreas: ['mobile'], primaryArea: 'mobile' })
  expect(db.get().validations).toEqual([recorded])
})

// ---- Decided on 04/12: one validation per delivery and area, the captain's nomination as an invitation ----

const { nominateForValidation, acceptNomination, declineNomination } = await import('@/modules/panel-app/features/validation/nominations/actions')
const { requestProgress } = await import('@/mocks/validation-nominations')

/** Diego validates front-end and back-end; nobody else takes offers, so every request goes to him. */
function onlyDiego() {
  db.set((s) => ({
    ...s,
    validationRequests: [],
    validations: [],
    validationNominations: [],
    notifications: [],
    validators: s.validators.filter((v) => v.userId === 'u9').map((v) => ({ ...v, approvedAreas: ['front-end', 'back-end'], primaryArea: 'back-end', secondaryArea: 'front-end', lastAssignedAt: null })),
  }))
}
const question = 'Olhe como a entrega trata os cenários de erro e diga o que falta para a competência ficar clara.'

test('one validation per delivery and area: asking again needs a new delivery or the improvement with a PR link', async () => {
  onlyDiego()
  db.set((s) => ({
    ...s,
    validationRequests: [{ ...seedState.validationRequests[0], brief, status: 'recorded' }],
    validations: [{ ...original, requestId: seedState.validationRequests[0].id }],
  }))
  await expect(requestValidation('u2', { deliveryIds: ['d1'], brief })).rejects.toThrow('já teve uma validação nesta área')
  await expect(requestValidation('u2', { deliveryIds: ['d1'], brief, improvement: { prUrl: 'loja-checkout#40' } })).rejects.toThrow('https')
  // Another area of the same delivery is a new question.
  await expect(requestValidation('u2', { deliveryIds: ['d1'], brief: { ...brief, area: 'front-end', topics: ['Testes'] } })).resolves.toHaveProperty('id')
  db.set((s) => ({ ...s, validationRequests: s.validationRequests.filter((r) => r.status === 'recorded') }))
  const { id } = await requestValidation('u2', { deliveryIds: ['d1'], brief, improvement: { prUrl: 'https://github.com/he4rt/loja/pull/40' } })
  expect(db.get().validationRequests.find((r) => r.id === id)?.improvement).toEqual({ validationId: original.id, prUrl: 'https://github.com/he4rt/loja/pull/40' })
  expect(db.get().events.some((e) => e.event === 'validation_request_improvement_sent')).toBe(true)
})

test('the captain\'s nomination reaches no validator until the member accepts, and the member cannot duplicate it', async () => {
  onlyDiego()
  const { id } = await nominateForValidation('u6', { memberId: 'u2', deliveryId: 'd1', area: 'front-end', topics: ['Testes'], question })
  expect(db.get().validationRequests).toEqual([])
  expect(db.get().notifications.find((n) => n.notifiableId === 'u2')?.data.title).toContain('Quero te indicar para validação em Front-end. Topa?')
  // The same area is not asked twice, by the captain or by the member.
  await expect(nominateForValidation('u6', { memberId: 'u2', deliveryId: 'd1', area: 'front-end', topics: ['Testes'], question })).rejects.toThrow('indicação aberta')
  await expect(requestValidation('u2', { deliveryIds: ['d1'], brief: { ...brief, area: 'front-end', topics: ['Testes'] } })).rejects.toThrow('já indicou você para esta área')
  // Only the captain of the squad nominates, and only people of that squad.
  await expect(nominateForValidation('u3', { memberId: 'u2', deliveryId: 'd1', area: 'back-end', topics: ['Testes'], question })).rejects.toThrow('capitão')
  // Only the person invited answers.
  await expect(acceptNomination('u7', id, 'x'.repeat(30))).rejects.toThrow('não encontrada')
  await acceptNomination('u2', id, 'Escrevi os testes e o cálculo do frete desta entrega.')
  expect(db.get().validationRequests).toHaveLength(1)
  expect(db.get().validationRequests[0]).toMatchObject({ nominationId: id, status: 'offered', validatorId: 'u9' })
  await expect(declineNomination('u2', id)).rejects.toThrow('já respondeu')
})

test('a declined nomination sends nothing to a validator and the captain is told', async () => {
  onlyDiego()
  const { id } = await nominateForValidation('u6', { memberId: 'u2', deliveryId: 'd1', area: 'back-end', topics: ['Testes'], question })
  await declineNomination('u2', id)
  expect(db.get().validationRequests).toEqual([])
  expect(db.get().validationNominations[0].status).toBe('declined')
  expect(db.get().notifications.some((n) => n.notifiableId === 'u6' && n.data.title.includes('não aceitou'))).toBe(true)
})

test('a nominated validation ends in "confirma a competência" or "retorno para crescer" with what is missing, never "ainda não"', async () => {
  onlyDiego()
  const { id } = await nominateForValidation('u6', { memberId: 'u2', deliveryId: 'd1', area: 'back-end', topics: ['Testes'], question })
  await acceptNomination('u2', id, 'Escrevi os testes e o cálculo do frete desta entrega.')
  const requestId = db.get().validationRequests[0].id
  await acceptValidationRequest('u9', requestId)
  await expect(recordValidation('u9', requestId, draft)).rejects.toThrow('Escolha o resultado')
  await expect(recordValidation('u9', requestId, { ...draft, outcome: 'not-yet' as never })).rejects.toThrow('Escolha o resultado')
  await expect(recordValidation('u9', requestId, { ...draft, outcome: 'grow', growth: { missing: 'curto', practice: 'curto' } })).rejects.toThrow('o que falta')
  await recordValidation('u9', requestId, { ...draft, outcome: 'grow', growth: { missing: 'Faltam testes para os cenários de falha da API.', practice: 'Escreva um teste por caminho de erro, começando pelo timeout.' } })
  expect(db.get().validations[0]).toMatchObject({ outcome: 'grow', growth: { missing: expect.stringContaining('testes'), practice: expect.stringContaining('timeout') } })
  expect(db.get().notifications.some((n) => n.notifiableId === 'u6' && n.data.title.includes('Retorno para crescer'))).toBe(true)
})

test('a request a validator turned down waits for another validator, and the member and the captain are told without the reason', async () => {
  onlyDiego()
  db.set((s) => ({ ...s, validators: [...s.validators, { ...s.validators[0], userId: 'u3', approvedAreas: ['back-end'], primaryArea: 'back-end', secondaryArea: null, lastAssignedAt: '2026-12-02T12:00:00Z' }] }))
  const { id } = await nominateForValidation('u6', { memberId: 'u2', deliveryId: 'd1', area: 'back-end', topics: ['Testes'], question })
  await acceptNomination('u2', id, 'Escrevi os testes e o cálculo do frete desta entrega.')
  const first = db.get().validationRequests[0]
  expect(requestProgress(first)).toBe('offered')
  await declineValidationRequest(first.validatorId!, first.id, { reason: 'knows-member', note: 'Conheço a pessoa do trabalho.' })
  expect(requestProgress(db.get().validationRequests[0])).toBe('awaiting-other-validator')
  const told = db.get().notifications.filter((n) => n.data.title.includes('aguarda outro validador'))
  expect(told.map((n) => n.notifiableId).toSorted()).toEqual(['u2', 'u6'])
  expect(JSON.stringify(told)).not.toContain('Conheço')
})
