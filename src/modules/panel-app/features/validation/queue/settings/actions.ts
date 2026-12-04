import { track } from '@/mocks/analytics'
import { db, type ValidationArea } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { approvers, notifyOnce } from '@/mocks/notifications'
import { requireText } from '@/mocks/squads'
import { distribute, isActiveValidator, STEP_BACK_MIN, validatorRequirementGaps, VALIDATION_AREAS } from '@/mocks/validation'

function validator(userId: string) {
  const state = db.get()
  if (!isActiveValidator(state, userId)) throw new MockError('Você não é um validador ativo.')
  return state.validators.find((v) => v.userId === userId)!
}

/** Primary and secondary areas, picked only among the areas the staff approved. */
export function updateSpecialty(userId: string, input: { primaryArea: ValidationArea; secondaryArea: ValidationArea | null }) {
  return mockAction('panel-app.validators.specialty.update', input, () => {
    const v = validator(userId)
    if (!v.approvedAreas.includes(input.primaryArea)) throw new MockError('Escolha uma área em que você foi aprovado.', 'primaryArea')
    if (input.secondaryArea && (!v.approvedAreas.includes(input.secondaryArea) || input.secondaryArea === input.primaryArea)) {
      throw new MockError('A secundária precisa ser outra área em que você foi aprovado.', 'secondaryArea')
    }
    db.set((s) => ({
      ...s,
      validators: s.validators.map((x) => (x.userId === userId ? { ...x, primaryArea: input.primaryArea, secondaryArea: input.secondaryArea } : x)),
    }))
    distribute()
  })
}

/** Asks the staff for a pause, with why. From now on no new offers; once approved, every open request goes back to the queue. */
export function requestPause(userId: string, reason: string) {
  return mockAction('panel-app.validators.pause.store', { reason }, () => {
    const v = validator(userId)
    if (v.pause) throw new MockError('Você já pediu uma pausa.')
    if (v.exit) throw new MockError('Sua saída já está em análise.')
    const text = requireText(reason, STEP_BACK_MIN, `Conte o motivo em ao menos ${STEP_BACK_MIN} caracteres.`, 'reason')
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      validators: s.validators.map((x) => (x.userId === userId ? { ...x, pause: { reason: text, requestedAt: now, decidedBy: null, decidedAt: null } } : x)),
    }))
    track('validator_pause_requested', {})
    askStaff(userId, `pause-asked:${userId}:${now}`, 'pediu uma pausa como validador.')
  })
}

/**
 * Cancels a pause still in analysis, or comes back from an approved one: offers start again. Coming
 * back needs the requirements a pause let the validator remove (public profile, GitHub, LinkedIn).
 */
export function resumeOffers(userId: string) {
  return mockAction('panel-app.validators.pause.destroy', {}, () => {
    const v = validator(userId)
    if (!v.pause) throw new MockError('Você já está recebendo pedidos.')
    const gaps = validatorRequirementGaps(db.get(), userId)
    if (gaps.length > 0) throw new MockError(`Antes de voltar: ${gaps.join(' ')}`)
    db.set((s) => ({ ...s, validators: s.validators.map((x) => (x.userId === userId ? { ...x, pause: null } : x)) }))
    distribute()
  })
}

/** Asks the staff to leave the validators, with why. From now on no new offers. */
export function requestExit(userId: string, reason: string) {
  return mockAction('panel-app.validators.exit.store', { reason }, () => {
    const v = validator(userId)
    if (v.exit) throw new MockError('Sua saída já está em análise.')
    const text = requireText(reason, STEP_BACK_MIN, `Conte o motivo em ao menos ${STEP_BACK_MIN} caracteres.`, 'reason')
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      validators: s.validators.map((x) => (x.userId === userId ? { ...x, exit: { reason: text, requestedAt: now, decidedBy: null, decidedAt: null } } : x)),
    }))
    track('validator_exit_requested', {})
    askStaff(userId, `exit-asked:${userId}:${now}`, 'pediu para sair do time de validadores.')
  })
}

/** Withdraws an exit request still in analysis. */
export function cancelExit(userId: string) {
  return mockAction('panel-app.validators.exit.destroy', {}, () => {
    const v = validator(userId)
    if (!v.exit) throw new MockError('Nenhuma saída em análise.')
    db.set((s) => ({ ...s, validators: s.validators.map((x) => (x.userId === userId ? { ...x, exit: null } : x)) }))
    distribute()
  })
}

export type AreaChangeInput = { area: ValidationArea | null; reason: string }

/**
 * Asks the staff for an additional area, with why. Until the
 * staff decides, the validator keeps validating in the areas already approved.
 */
export function requestAreaChange(userId: string, input: AreaChangeInput) {
  return mockAction('panel-app.validators.area-change.store', input, () => {
    const v = validator(userId)
    if (v.areaChange?.status === 'pending') throw new MockError('Você já tem uma especialização em análise.')
    const { area } = input
    if (!area || !VALIDATION_AREAS.includes(area)) throw new MockError('Escolha a especialização que deseja adicionar.', 'area')
    if (v.approvedAreas.includes(area)) {
      throw new MockError('Essa especialização já foi aprovada. Ajuste sua preferência em Áreas de especialidade.', 'area')
    }
    const reason = requireText(input.reason, STEP_BACK_MIN, `Justifique em ao menos ${STEP_BACK_MIN} caracteres.`, 'reason')
    db.set((s) => ({
      ...s,
      validators: s.validators.map((x) =>
        x.userId === userId
          ? { ...x, areaChange: { primaryArea: area, secondaryArea: null, reason, requestedAt: new Date().toISOString(), status: 'pending' as const, decidedBy: null, decidedAt: null, note: null, declineReason: null, nextSteps: null } }
          : x,
      ),
    }))
    track('validator_area_change_requested', {})
    askStaff(userId, `area-asked:${userId}:${Date.now()}`, 'pediu uma nova especialização.')
  })
}

/** Withdraws a change still in analysis. */
export function cancelAreaChange(userId: string) {
  return mockAction('panel-app.validators.area-change.destroy', {}, () => {
    const v = validator(userId)
    if (v.areaChange?.status !== 'pending') throw new MockError('Nenhuma especialização em análise.')
    db.set((s) => ({ ...s, validators: s.validators.map((x) => (x.userId === userId ? { ...x, areaChange: null } : x)) }))
  })
}

/** Tells the staff who decides validator requests that one is waiting. */
function askStaff(userId: string, key: string, what: string) {
  const state = db.get()
  const name = state.users.find((u) => u.id === userId)?.name ?? 'Um validador'
  for (const id of approvers(state).filter((id) => id !== userId)) notifyOnce(id, key, 'Pedido de validador para decidir', `${name} ${what}`, '/admin/validation/validators')
}
