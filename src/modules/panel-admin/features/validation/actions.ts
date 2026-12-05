import { logActivity } from '@/mocks/activity'
import { track } from '@/mocks/analytics'
import { db, newId, type DeclineMotive, type ValidationArea } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { expireNotifications, notifyOnce } from '@/mocks/notifications'
import { isStaff, isSuperAdmin, requireText } from '@/mocks/squads'
import { approvalBlocker, DECLINE_MOTIVES, distribute, isEligible, validatorFrom } from '@/mocks/validation'

function staff(actorId: string) {
  if (!isStaff(db.get().users.find((u) => u.id === actorId))) throw new MockError('Só a staff faz isso.')
}

/** Approving validators is its own permission: the super admin, or staff they qualified. */
export function approvesValidators(user: { role: string; approvesValidators: boolean } | undefined): boolean {
  return !!user && (user.role === 'super-admin' || (isStaff(user as never) && user.approvesValidators))
}

function approver(actorId: string) {
  if (!approvesValidators(db.get().users.find((u) => u.id === actorId))) {
    throw new MockError('Só quem o super admin qualificou aprova validadores.')
  }
}

function superAdmin(actorId: string) {
  if (!isSuperAdmin(db.get().users.find((u) => u.id === actorId))) throw new MockError('Só o super admin faz isso.')
}

/**
 * Approves area by area: `areas` are the requested areas that meet the criteria. At least one;
 * an area left out is simply not enabled, and the validator may ask for it later.
 */
export function approveValidator(actorId: string, applicationId: string, areas?: ValidationArea[]) {
  return mockAction('panel-admin.validator-applications.update', { applicationId, decision: 'approved', areas }, () => {
    approver(actorId)
    const app = db.get().validatorApplications.find((a) => a.id === applicationId && a.status === 'pending')
    if (!app) throw new MockError('Pedido não encontrado ou já decidido.')
    if (actorId === app.userId) throw new MockError('Ninguém decide o próprio pedido.')
    const blocker = approvalBlocker(app)
    if (blocker) throw new MockError(blocker)
    const requested = [app.primaryArea, app.secondaryArea].filter((a): a is ValidationArea => a !== null)
    const approved = areas ? requested.filter((a) => areas.includes(a)) : requested
    if (approved.length === 0) throw new MockError('Marque ao menos uma área que atende aos critérios, ou recuse o pedido.', 'areas')
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      validatorApplications: s.validatorApplications.map((a) =>
        a.id === applicationId ? { ...a, status: 'approved' as const, decision: { motive: null, reason: '', nextSteps: '', decidedBy: actorId, decidedAt: now } } : a,
      ),
      validators: [
        ...s.validators.filter((v) => v.userId !== app.userId),
        { ...validatorFrom(app, now), approvedAreas: approved, primaryArea: approved[0], secondaryArea: approved[1] ?? null },
      ],
    }))
    track('validator_application_decided', { applicationId, decision: 'approved' })
    notifyOnce(app.userId, `application:${applicationId}`, 'Você agora é validador', 'Seu pedido foi aprovado. Os pedidos da sua área chegam na fila de validação.', '/app/validation/validator-application')
    distribute()
  })
}

export type ValidatorDeclineInput = { motive: DeclineMotive | null; reason: string; nextSteps: string }

/** Not enough background is a "not yet": the main motive, why, and what to bring after REAPPLY_DAYS. */
export function declineValidator(actorId: string, applicationId: string, input: ValidatorDeclineInput) {
  return mockAction('panel-admin.validator-applications.update', { applicationId, decision: 'declined', ...input }, () => {
    approver(actorId)
    const app = db.get().validatorApplications.find((a) => a.id === applicationId && a.status === 'pending')
    if (!app) throw new MockError('Pedido não encontrado ou já decidido.')
    if (!input.motive || !(input.motive in DECLINE_MOTIVES)) throw new MockError('Escolha o motivo principal.', 'motive')
    const reason = requireText(input.reason, 30, 'Justifique em ao menos 30 caracteres: o que a candidatura não mostrou.', 'reason')
    const nextSteps = requireText(input.nextSteps, 30, 'Diga em ao menos 30 caracteres o que trazer no próximo pedido.', 'nextSteps')
    db.set((s) => ({
      ...s,
      validatorApplications: s.validatorApplications.map((a) =>
        a.id === applicationId
          ? { ...a, status: 'declined' as const, decision: { motive: input.motive, reason, nextSteps, decidedBy: actorId, decidedAt: new Date().toISOString() } }
          : a,
      ),
    }))
    track('validator_application_decided', { applicationId, decision: 'declined' })
    notifyOnce(app.userId, `application:${applicationId}`, 'Seu pedido para validar foi recusado', 'Veja o motivo, a justificativa e quando pedir de novo.', '/app/validation/validator-application')
  })
}

/** Suspended validators get no new requests; the ones they held go back to the front of the queue. */
export function suspendValidator(actorId: string, validatorId: string, reason: string) {
  return mockAction('panel-admin.validators.update', { validatorId, suspended: true, reason }, () => {
    superAdmin(actorId)
    const text = requireText(reason, 10, 'Diga o motivo da suspensão.', 'reason')
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      validators: s.validators.map((v) => (v.userId === validatorId ? { ...v, suspension: { reason: text, by: actorId, at: now } } : v)),
      validationRequests: s.validationRequests.map((r) =>
        r.validatorId === validatorId && (r.status === 'offered' || r.status === 'assigned')
          ? { ...r, status: 'queued' as const, validatorId: null, offeredAt: null, assignedAt: null, requeuedAt: now }
          : r,
      ),
      validations: s.validations.filter((v) => !(v.validatorId === validatorId && v.status !== 'recorded')),
    }))
    notifyOnce(validatorId, `suspension:${now}`, 'Sua atuação como validador foi suspensa', 'Veja o motivo e o que acontece com seus pedidos.', '/app/validation/queue')
    distribute()
  })
}

export function reinstateValidator(actorId: string, validatorId: string) {
  return mockAction('panel-admin.validators.update', { validatorId, suspended: false }, () => {
    superAdmin(actorId)
    db.set((s) => ({ ...s, validators: s.validators.map((v) => (v.userId === validatorId ? { ...v, suspension: null } : v)) }))
    distribute()
  })
}

/**
 * Approves what a validator asked for. Both send back to the queue everything not recorded, offers
 * and accepted requests alike, drafts discarded (R1): the member never waits for the validator to
 * come back. An exit also ends the enablement.
 */
export function approveValidatorStepBack(actorId: string, validatorId: string, kind: 'pause' | 'exit') {
  return mockAction(`panel-admin.validators.${kind}.update`, { validatorId }, () => {
    staff(actorId)
    const request = db.get().validators.find((v) => v.userId === validatorId)?.[kind]
    if (!request || request.decidedAt) throw new MockError('Nenhum pedido esperando decisão.')
    const now = new Date().toISOString()
    const back = (status: string) => status === 'offered' || status === 'assigned'
    const returned = db.get().validationRequests.filter((r) => r.validatorId === validatorId && back(r.status)).map((r) => r.id)
    expireNotifications((key) => returned.some((id) => key.startsWith(`offer:${id}:`) || key.startsWith(`reminder:${id}:`)))
    db.set((s) => ({
      ...s,
      validators: s.validators.map((v) => (v.userId === validatorId ? { ...v, [kind]: { ...request, decidedBy: actorId, decidedAt: now } } : v)),
      validationRequests: s.validationRequests.map((r) =>
        r.validatorId === validatorId && back(r.status) ? { ...r, status: 'queued' as const, validatorId: null, offeredAt: null, assignedAt: null, requeuedAt: now } : r,
      ),
      validations: s.validations.filter((v) => !(v.validatorId === validatorId && v.status !== 'recorded')),
    }))
    notifyOnce(
      validatorId,
      `${kind}:${request.requestedAt}`,
      kind === 'pause' ? 'Sua pausa foi aprovada' : 'Sua saída foi aprovada',
      kind === 'pause' ? 'Os pedidos com você voltaram para a fila. Volte a receber quando quiser.' : 'Seus pedidos em aberto voltaram para a fila. A porta continua aberta para voltar.',
      kind === 'pause' ? '/app/validation/queue/settings' : '/app/validation/validator-application',
    )
    distribute()
  })
}

/**
 * Adds approved areas without changing the validator's preferences. Keep the decision for follow-up.
 */
export function decideAreaChange(actorId: string, validatorId: string, decision: 'approved' | 'declined', note: string, feedback?: { reason: string; nextSteps: string }) {
  return mockAction('panel-admin.validators.area-change.update', { validatorId, decision, note, feedback }, () => {
    approver(actorId)
    const change = db.get().validators.find((v) => v.userId === validatorId)?.areaChange
    if (change?.status !== 'pending') throw new MockError('Nenhuma especialização esperando decisão.')
    const now = new Date().toISOString()
    if (decision === 'declined') {
      const text = requireText(note, 10, 'Explique a recusa em ao menos 10 caracteres.', 'note')
      const declineReason = requireText(feedback?.reason ?? '', 10, 'Descreva o motivo em ao menos 10 caracteres.', 'reason')
      const nextSteps = requireText(feedback?.nextSteps ?? '', 10, 'Oriente como melhorar em ao menos 10 caracteres.', 'nextSteps')
      db.set((s) => ({
        ...s,
        validators: s.validators.map((v) => (v.userId === validatorId ? { ...v, areaChange: { ...change, status: 'declined' as const, decidedBy: actorId, decidedAt: now, note: text, declineReason, nextSteps } } : v)),
      }))
      notifyOnce(validatorId, `area-change:${change.requestedAt}`, 'Nova especialização recusada', 'Veja o motivo e o que melhorar nas configurações do validador.', '/app/validation/queue/settings')
      return
    }
    const areas = change.secondaryArea ? [change.primaryArea, change.secondaryArea] : [change.primaryArea]
    db.set((s) => ({
      ...s,
      validators: s.validators.map((v) =>
        v.userId === validatorId ? {
          ...v,
          approvedAreas: [...new Set([...v.approvedAreas, ...areas])],
          primaryArea: v.primaryArea ?? change.primaryArea,
          areaChange: { ...change, status: 'approved' as const, decidedBy: actorId, decidedAt: now },
        } : v,
      ),
    }))
    notifyOnce(validatorId, `area-change:${change.requestedAt}`, 'Nova especialização aprovada', 'Escolha nas configurações em qual área quer receber pedidos primeiro.', '/app/validation/queue/settings')
    distribute()
  })
}

export function reassignValidationRequest(actorId: string, requestId: string, validatorId: string) {
  return mockAction('panel-admin.validation-requests.update', { requestId, validatorId }, () => {
    staff(actorId)
    const state = db.get()
    const request = state.validationRequests.find((r) => r.id === requestId && r.status === 'assigned')
    if (!request) throw new MockError('Pedido não encontrado.')
    if (request.validatorId === validatorId || !isEligible(state, validatorId, request)) {
      throw new MockError('Esta pessoa não pode receber o pedido: janela cheia, do mesmo squad ou com conflito.')
    }
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      validationRequests: s.validationRequests.map((r) => (r.id === requestId ? { ...r, validatorId, assignedAt: now } : r)),
      validations: s.validations.filter((v) => !(v.requestId === requestId && v.status !== 'recorded')),
      validators: s.validators.map((v) => (v.userId === validatorId ? { ...v, lastAssignedAt: now } : v)),
    }))
    track('validation_assigned', { requestId })
    distribute()
  })
}

/** The super admin qualifies or revokes staff to approve validators; qualifying does not make them a validator. */
export function setValidatorApprover(actorId: string, userId: string, approves: boolean) {
  return mockAction(approves ? 'panel-admin.users.validator-approval.store' : 'panel-admin.users.validator-approval.destroy', { userId }, () => {
    superAdmin(actorId)
    const user = db.get().users.find((u) => u.id === userId)
    if (!user || !isStaff(user)) throw new MockError('Só a staff pode ser qualificada.')
    if (user.role === 'super-admin') throw new MockError('O super admin já aprova validadores.')
    db.set((s) => ({ ...s, users: s.users.map((u) => (u.id === userId ? { ...u, approvesValidators: approves } : u)) }))
    logActivity(actorId, 'user.validator-approver-changed', 'user', userId, approves ? 'Qualificada para aprovar validadores' : 'Qualificação removida')
    track('validator_approver_updated', { userId, approves })
  })
}

export function openContestation(actorId: string, validationId: string, reason: string) {
  return mockAction('panel-admin.contestations.store', { validationId, reason }, () => {
    staff(actorId)
    const state = db.get()
    if (!state.validations.some((v) => v.id === validationId && v.status === 'recorded')) throw new MockError('Validação não encontrada.')
    if (state.contestations.some((c) => c.validationId === validationId && c.status === 'open')) throw new MockError('Já existe uma contestação aberta.')
    const text = requireText(reason, 20, 'Explique o motivo em ao menos 20 caracteres.', 'reason')
    // A case the staff opens goes straight to its decision, like a round 2.
    db.set((s) => ({
      ...s,
      contestations: [
        ...s.contestations,
        { id: newId(), validationId, openedBy: actorId, round: 2, target: null, points: [], reason: text, status: 'open', decision: null, createdAt: new Date().toISOString() },
      ],
    }))
    track('validation_contested', { validationId, round: 2 })
  })
}

/**
 * Decides round 2. Keeping the record is final; "Corrigir" sends it to a third validator, nobody
 * who recorded before, for a new record that points to the old one, which stays visible.
 */
export function decideContestation(actorId: string, contestationId: string, outcome: 'upheld' | 'corrected', note: string) {
  return mockAction('panel-admin.contestations.update', { contestationId, outcome, note }, () => {
    superAdmin(actorId)
    const state = db.get()
    const c = state.contestations.find((x) => x.id === contestationId && x.status === 'open' && x.round === 2)
    const v = state.validations.find((x) => x.id === c?.validationId)
    if (!c || !v) throw new MockError('Contestação não encontrada.')
    if (actorId === v.validatorId || actorId === v.memberId) throw new MockError('Quem decide é alguém de fora do caso.')
    const text = requireText(note, 10, 'Explique a decisão.', 'note')
    const old = state.validationRequests.find((r) => r.id === v.requestId)
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      contestations: s.contestations.map((x) => (x.id === contestationId ? { ...x, status: outcome, decision: { by: actorId, note: text, at: now } } : x)),
      validationRequests:
        outcome === 'corrected' && old
          ? [
              ...s.validationRequests,
              {
                ...old,
                id: `${old.id}-c${newId().slice(0, 3)}`,
                status: 'queued' as const,
                validatorId: null,
                offeredAt: null,
                assignedAt: null,
                declines: [],
                conflicts: [],
                requeuedAt: null,
                createdAt: now,
                supersedesId: v.id,
              },
            ]
          : s.validationRequests,
    }))
    track('validation_contestation_decided', { contestationId, outcome })
    notifyOnce(
      v.memberId,
      `contestation:${contestationId}`,
      outcome === 'upheld' ? 'A staff manteve a validação' : 'A staff enviou sua validação para outro validador',
      outcome === 'upheld' ? 'A decisão é final. Leia a nota da staff.' : 'Um novo registro chega quando o validador concluir.',
      `/app/validation/${v.id}`,
    )
    if (outcome === 'corrected') distribute()
  })
}
