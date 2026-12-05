import { track } from '@/mocks/analytics'
import { db, newId, type ImprovementPoint, type OfferDeclineReason, type ValidationOutcome, type ValidationPoint } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { expireNotifications, notifyOnce } from '@/mocks/notifications'
import { moderate, requireText } from '@/mocks/squads'
import { contestationOf, distribute, NO_EMPLOYER, offerExpiresAt, OFFER_DECLINE_REASONS, recordExpiresAt, requestFocus } from '@/mocks/validation'

export type ValidationDraft = {
  context: string
  contribution: string
  answer?: string
  strengths: ValidationPoint[]
  improvements: ImprovementPoint[]
  conflictDeclared: boolean
  conflictDescription: string
  insufficientEvidence: boolean
  /** Only for a request born from the captain's nomination: "Confirma a competência" or "Retorno para crescer". */
  outcome?: ValidationOutcome | null
  growth?: { missing: string; practice: string } | null
}

/** The request is with this validator and still within RECORD_DAYS; past it, it goes back to the queue. */
function assigned(validatorId: string, requestId: string) {
  const state = db.get()
  const request = state.validationRequests.find((r) => r.id === requestId && r.validatorId === validatorId && r.status === 'assigned')
  if (!request || recordExpiresAt(request) <= Date.now()) {
    distribute()
    throw new MockError('Este pedido não está mais com você: o prazo para registrar venceu e ele voltou para a fila.')
  }
  return { state, request }
}

/** The offer is still this validator's and within OFFER_DAYS; past it, it goes to someone else. */
function offered(validatorId: string, requestId: string) {
  const request = db.get().validationRequests.find((r) => r.id === requestId && r.validatorId === validatorId && r.status === 'offered')
  if (!request || offerExpiresAt(request) <= Date.now()) {
    distribute()
    throw new MockError('Este pedido não está mais oferecido a você: o prazo para responder venceu.')
  }
  return request
}

/** After reading the request, the validator takes it: RECORD_DAYS to record from now. */
export function acceptValidationRequest(validatorId: string, requestId: string) {
  return mockAction('panel-app.validation-requests.acceptance.store', { requestId }, () => {
    offered(validatorId, requestId)
    db.set((s) => ({
      ...s,
      validationRequests: s.validationRequests.map((r) => (r.id === requestId ? { ...r, status: 'assigned' as const, assignedAt: new Date().toISOString() } : r)),
    }))
    track('validation_offer_accepted', { requestId })
    expireNotifications((key) => key.startsWith(`offer:${requestId}:`))
  })
}

export type OfferDeclineInput = { reason: OfferDeclineReason | null; note: string }

/**
 * Turns an offer down with a reason only the staff reads. The request goes back to the front of the
 * queue, to another validator; "Conheço o membro" also records a conflict with this member.
 */
export function declineValidationRequest(validatorId: string, requestId: string, input: OfferDeclineInput) {
  return mockAction('panel-app.validation-requests.offer.destroy', { requestId, ...input }, () => {
    offered(validatorId, requestId)
    const reason = input.reason
    if (!reason || !(reason in OFFER_DECLINE_REASONS)) throw new MockError('Escolha o motivo da recusa.', 'reason')
    const note = reason === 'other' ? requireText(input.note, 10, 'Conte o motivo em ao menos 10 caracteres.', 'note') : input.note.trim()
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      validationRequests: s.validationRequests.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'queued' as const,
              validatorId: null,
              offeredAt: null,
              requeuedAt: now,
              declines: [...(r.declines ?? []), { validatorId, reason, note, at: now }],
              conflicts: reason === 'knows-member' ? [...r.conflicts, { validatorId, description: note || OFFER_DECLINE_REASONS[reason], at: now }] : r.conflicts,
            }
          : r,
      ),
    }))
    track('validation_offer_declined', { requestId, reason })
    expireNotifications((key) => key.startsWith(`offer:${requestId}:`))
    distribute()
  })
}

/** Sends the request back to the front of the queue; it never comes to this validator again. */
export function declareConflict(validatorId: string, requestId: string, description: string) {
  return mockAction('panel-app.validation-requests.conflicts.store', { requestId }, () => {
    assigned(validatorId, requestId)
    const text = requireText(description, 10, 'Descreva o conflito (só a staff lê).', 'description')
    db.set((s) => ({
      ...s,
      validationRequests: s.validationRequests.map((r) =>
        r.id === requestId
          ? { ...r, status: 'queued' as const, validatorId: null, assignedAt: null, requeuedAt: new Date().toISOString(), conflicts: [...r.conflicts, { validatorId, description: text, at: new Date().toISOString() }] }
          : r,
      ),
      validations: s.validations.filter((v) => !(v.requestId === requestId && v.status === 'draft')),
    }))
    track('validation_conflict_declared', { requestId })
    distribute()
  })
}

function toValidation(state: ReturnType<typeof db.get>, validatorId: string, requestId: string, draft: ValidationDraft) {
  const request = state.validationRequests.find((r) => r.id === requestId)!
  const validator = state.validators.find((v) => v.userId === validatorId)
  // Job title and company always show (PRODUCT.md): from the profile at record time; the approval's copy only fills a gap.
  const experience = state.profiles.find((p) => p.userId === validatorId)?.experiences.find((e) => e.endedAt === null)
  const jobTitle = experience?.role ?? validator?.jobTitle ?? null
  const company = experience ? (experience.organization === NO_EMPLOYER ? null : experience.organization) : validator?.company || null
  const existing = state.validations.find((v) => v.requestId === requestId && v.status !== 'recorded')
  return {
    id: existing?.id ?? newId(),
    requestId,
    memberId: request.memberId,
    validatorId,
    validator: {
      name: state.users.find((u) => u.id === validatorId)?.name ?? '',
      jobTitle,
      company,
    },
    projectId: request.projectId,
    competency: requestFocus(state, request),
    context: draft.context.trim(),
    contribution: draft.contribution.trim(),
    answer: draft.answer?.trim() || undefined,
    strengths: draft.strengths,
    improvements: draft.improvements,
    conflictOfInterest: { declared: draft.conflictDeclared, description: draft.conflictDeclared ? draft.conflictDescription.trim() : '' },
    insufficientEvidence: draft.insufficientEvidence,
    outcome: request.nominationId ? draft.outcome ?? null : null,
    growth: request.nominationId && draft.outcome === 'grow' ? draft.growth ?? null : null,
    status: 'draft' as const,
    recordedAt: null,
    readAt: null,
    published: false,
    publishedAt: null,
    supersedesId: request.supersedesId ?? null,
  }
}

export function saveValidationDraft(validatorId: string, requestId: string, draft: ValidationDraft) {
  return mockAction('panel-app.validation-requests.validation.update', { requestId }, () => {
    const { state } = assigned(validatorId, requestId)
    const validation = toValidation(state, validatorId, requestId, draft)
    db.set((s) => ({ ...s, validations: [...s.validations.filter((v) => v.id !== validation.id), validation] }))
  })
}

/**
 * Records the validation. Every point cites its evidence; there are always strengths and points to
 * improve. It is recorded at once, with no review step; an answer to a contestation closes round 1.
 */
export function recordValidation(validatorId: string, requestId: string, draft: ValidationDraft) {
  return mockAction('panel-app.validation-requests.validation.store', { requestId, insufficientEvidence: draft.insufficientEvidence }, () => {
    const { state, request } = assigned(validatorId, requestId)
    requireText(draft.context, 20, 'Escreva o contexto em ao menos 20 caracteres.', 'context')
    requireText(draft.contribution, 20, 'Descreva a contribuição observada em ao menos 20 caracteres.', 'contribution')
    if (request.brief || draft.answer?.trim()) {
      requireText(draft.answer ?? '', 20, 'Responda à dúvida do pedido em ao menos 20 caracteres.', 'answer')
    }
    const strengths = draft.strengths.filter((p) => p.text.trim())
    const improvements = draft.improvements.filter((p) => p.text.trim())
    if (strengths.length === 0) throw new MockError('Registre ao menos um ponto forte.', 'strengths')
    if (improvements.length === 0) throw new MockError('Registre ao menos um ponto de melhoria.', 'improvements')
    for (const p of [...strengths, ...improvements]) {
      moderate(p.text)
      if (!p.evidenceRef.trim()) throw new MockError('Cite a evidência de cada ponto.', 'evidence')
      moderate(p.evidenceRef, 'evidence')
    }
    if (improvements.some((p) => !p.suggestion.trim())) throw new MockError('Cada ponto de melhoria traz uma sugestão do que fazer.', 'improvements')
    for (const p of improvements) moderate(p.suggestion, 'improvements')
    if (draft.conflictDeclared) requireText(draft.conflictDescription, 10, 'Descreva o conflito declarado.', 'conflict')
    // A nominated person never gets "ainda não": the result is a confirmation or a return to grow, with what is missing and what to practice.
    if (request.nominationId) {
      if (draft.outcome !== 'confirms' && draft.outcome !== 'grow') throw new MockError('Escolha o resultado: confirma a competência ou retorno para crescer.', 'outcome')
      if (draft.outcome === 'grow') {
        requireText(draft.growth?.missing ?? '', 20, 'Diga o que falta, em ao menos 20 caracteres.', 'growth')
        requireText(draft.growth?.practice ?? '', 20, 'Diga o que praticar, em ao menos 20 caracteres.', 'growth')
      }
    }
    const now = new Date().toISOString()
    const growth = draft.outcome === 'grow' && draft.growth ? { missing: draft.growth.missing.trim(), practice: draft.growth.practice.trim() } : null
    const validation = { ...toValidation(state, validatorId, requestId, { ...draft, strengths, improvements, growth }), status: 'recorded' as const, recordedAt: now }
    const contestation = contestationOf(state, request)
    db.set((s) => ({
      ...s,
      validations: [...s.validations.filter((v) => v.id !== validation.id), validation],
      validationRequests: s.validationRequests.map((r) => (r.id === request.id ? { ...r, status: 'recorded' as const } : r)),
      contestations: s.contestations.map((c) =>
        c.id === contestation?.id && c.status === 'open' ? { ...c, status: 'answered' as const, decision: { by: validatorId, note: '', at: now } } : c,
      ),
    }))
    track('validation_recorded', { validationId: validation.id, insufficientEvidence: draft.insufficientEvidence })
    expireNotifications((key) => key.startsWith(`reminder:${requestId}:`))
    notifyOnce(
      request.memberId,
      `recorded:${validation.id}`,
      contestation ? 'Sua contestação foi respondida' : 'Você recebeu uma validação',
      'Leia o retorno inteiro. Ela fica privada até você decidir publicar.',
      `/app/validation/${validation.id}`,
    )
    const nomination = state.validationNominations.find((n) => n.id === request.nominationId)
    if (nomination) {
      const member = state.users.find((u) => u.id === request.memberId)
      notifyOnce(nomination.captainId, `nomination-result:${nomination.id}`, `Resultado da indicação de ${member?.name ?? 'quem você indicou'}: ${validation.outcome === 'grow' ? 'Retorno para crescer' : 'Confirma a competência'}.`, 'Leia o retorno na tela de indicações.', '/app/validation/nominations')
    }
    distribute()
    return { status: validation.status }
  })
}

/** Row of the points editor; `rowId` lives only on the client and is dropped before the action. */
export type PointRow = { rowId: string; text: string; evidenceRef: string; suggestion: string }

export function newPoint(): PointRow {
  return { rowId: crypto.randomUUID(), text: '', evidenceRef: '', suggestion: '' }
}
