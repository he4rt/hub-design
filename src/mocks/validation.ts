import { track } from './analytics'
import { db, type DeclineMotive, type MockDb, type OfferDeclineReason, type Validation, type ValidationArea, type ValidationRequest, type Validator, type ValidatorApplication } from './db'
import { isStaff } from './squads'
import { AREAS, labelOf } from '@/lib/member-profile'

/** Areas a validator can ask for in v1: development only. */
export const VALIDATION_AREAS: ValidationArea[] = ['front-end', 'back-end', 'mobile']

/** "Principal: Back-end; secundária: Front-end", for an application or a validator. */
export function specialtyLabel({ primaryArea, secondaryArea }: { primaryArea: ValidationArea | null; secondaryArea: ValidationArea | null }): string {
  if (!primaryArea) return 'Especialização não definida'
  const primary = `Principal: ${labelOf(AREAS, primaryArea)}`
  return secondaryArea ? `${primary}; secundária: ${labelOf(AREAS, secondaryArea)}` : primary
}

/** Shown when the member has no current employer; job title and company always show on validations. */
export const NO_EMPLOYER = 'Sem vínculo atual'

/** Days after a decline before the member can ask again: time to act on the feedback. */
export const REAPPLY_DAYS = 30

/** The main motive of a decline, one per approval criterion, as the member reads it. */
export const DECLINE_MOTIVES: Record<DeclineMotive, string> = {
  application: 'Informações da candidatura insuficientes',
  references: 'Redes e referências insuficientes',
  technical: 'Experiência e evidências técnicas insuficientes',
  community: 'Pouca contribuição com a comunidade',
}

/** When the member can ask again after this decline, in ms. */
export function reopensAt(decidedAt: string): number {
  return Date.parse(decidedAt) + REAPPLY_DAYS * 24 * 60 * 60 * 1000
}

/** When a declined member can ask again, in ms; null when nothing holds them back. */
export function reapplyAt(state: MockDb, userId: string): number | null {
  const declines = state.validatorApplications.filter((a) => a.userId === userId && a.status === 'declined' && a.decision)
  if (declines.length === 0) return null
  return Math.max(...declines.map((a) => reopensAt(a.decision!.decidedAt)))
}

/** Validations open at once per validator. */
export const VALIDATOR_WINDOW = 3
/** A new validator's first validations go through review before they are recorded. */
export const REVIEWED_VALIDATIONS = 5
/** An assigned request older than this shows as stalled to the staff. No deadline is promised to the member. */
export const STALLED_DAYS = 21

export function isActiveValidator(state: MockDb, userId: string | undefined): boolean {
  return state.validators.some((v) => v.userId === userId && v.suspension === null && !v.exit?.decidedAt)
}

/**
 * Why the staff cannot approve this request yet. A request sent before the specialty and the consent
 * existed has neither: approving it would enable an area and show the employer without anyone deciding.
 */
export function approvalBlocker(app: ValidatorApplication): string | null {
  if (!app.primaryArea) return 'O pedido não tem especialização escolhida. Peça ao membro um novo pedido.'
  if (!app.employerConsentAt) return 'O pedido não tem o consentimento para mostrar cargo, empresa e certificações. Peça ao membro um novo pedido.'
  return null
}

/** The validator an approved application creates: enabled in the areas asked for, the primary first. */
export function validatorFrom(app: ValidatorApplication, now: string): Validator {
  const areas = [app.primaryArea, app.secondaryArea].filter((a): a is ValidationArea => a !== null)
  return {
    userId: app.userId,
    approvedAreas: areas,
    primaryArea: app.primaryArea,
    secondaryArea: app.secondaryArea,
    approvedAt: now,
    // Job title and company always show (PRODUCT.md); no current employer leaves the company empty.
    jobTitle: app.jobTitle,
    company: app.company ?? '',
    showEmployer: true,
    suspension: null,
    pause: null,
    exit: null,
    areaChange: null,
    lastAssignedAt: null,
  }
}

/** A pause or exit asks the staff and, until then, already stops new offers. */
export const STEP_BACK_MIN = 20

/** Days a validator has to accept or decline an offer, and to record once accepted. */
export const OFFER_DAYS = 3
export const RECORD_DAYS = 7

/** Why a validator turns an offer down; only the staff reads it. */
export const OFFER_DECLINE_REASONS: Record<OfferDeclineReason, string> = {
  'out-of-area': 'Fora da minha especialidade',
  'no-time': 'Sem disponibilidade agora',
  'knows-member': 'Conheço o membro',
  'insufficient-evidence': 'Evidência insuficiente para começar',
  other: 'Outro',
}

/** Offers, accepted requests, drafts and validations in review all hold a slot. */
export function openCount(state: MockDb, validatorId: string): number {
  return state.validationRequests.filter((r) => r.validatorId === validatorId && (r.status === 'offered' || r.status === 'assigned')).length
}

export function needsReview(state: MockDb, validatorId: string): boolean {
  return state.validations.filter((v) => v.validatorId === validatorId && v.status === 'recorded').length < REVIEWED_VALIDATIONS
}

/** A review only applies to the current assignment, by staff outside the case. */
export function reviewBlocker(state: MockDb, actorId: string, validation: Validation): string | null {
  if (!isStaff(state.users.find((u) => u.id === actorId))) return 'Só a staff faz isso.'
  if (validation.status !== 'in-review') return 'Validação não encontrada em revisão.'
  const request = state.validationRequests.find((r) => r.id === validation.requestId)
  if (request?.status !== 'assigned' || request.validatorId !== validation.validatorId) {
    return 'O pedido não está mais atribuído a este validador.'
  }
  if (actorId === validation.validatorId || actorId === validation.memberId) return 'Quem revisa não pode ser o validador nem o membro.'
  return null
}

/** Who may validate this request: from outside the squad, never the captain, never after a conflict. */
export function isEligible(state: MockDb, validatorId: string, request: ValidationRequest): boolean {
  const validator = state.validators.find((v) => v.userId === validatorId)
  if (!validator || validator.suspension || validator.pause || validator.exit) return false
  // No area approved by the staff yet: nothing to validate in.
  if (validator.approvedAreas.length === 0) return false
  if (request.brief && !validator.approvedAreas.includes(request.brief.area)) return false
  if (validatorId === request.memberId) return false
  if (request.declines?.some((d) => d.validatorId === validatorId)) return false
  if (openCount(state, validatorId) >= VALIDATOR_WINDOW) return false
  const project = state.projects.find((p) => p.id === request.projectId)
  const squad = state.squads.find((s) => s.id === project?.squadId)
  if (squad?.captainId === validatorId) return false
  if (state.memberships.some((m) => m.squadId === squad?.id && m.userId === validatorId)) return false
  const conflicted = state.validationRequests.some(
    (r) => r.memberId === request.memberId && r.conflicts.some((c) => c.validatorId === validatorId),
  )
  return !conflicted
}

/**
 * Offers queued requests, oldest first, to the eligible validator who has
 * waited longest for one; the validator reads it and accepts or declines. Runs whenever a request enters the queue, a slot
 * frees, a validator is enabled or a conflict is declared.
 */
export function distribute() {
  const assigned: string[] = []
  for (;;) {
    const state = db.get()
    const queue = state.validationRequests
      .filter((r) => r.status === 'queued')
      .sort(byQueueOrder)
    let progressed = false
    for (const request of queue) {
      const candidate = state.validators
        .filter((v) => isEligible(state, v.userId, request))
        .sort((a, b) => {
          const preferred = request.brief
            ? Number(b.primaryArea === request.brief.area) - Number(a.primaryArea === request.brief.area)
            : 0
          return preferred || (a.lastAssignedAt ?? '').localeCompare(b.lastAssignedAt ?? '')
        })[0]
      if (!candidate) continue
      const now = new Date().toISOString()
      db.set((s) => ({
        ...s,
        validationRequests: s.validationRequests.map((r) =>
          r.id === request.id ? { ...r, status: 'offered' as const, validatorId: candidate.userId, offeredAt: now, assignedAt: null } : r,
        ),
        validators: s.validators.map((v) => (v.userId === candidate.userId ? { ...v, lastAssignedAt: now } : v)),
      }))
      track('validation_assigned', { requestId: request.id })
      assigned.push(request.id)
      progressed = true
      break
    }
    if (!progressed) return assigned
  }
}

/** Oldest first; a request sent back to the queue goes to the front. */
export function byQueueOrder(a: ValidationRequest, b: ValidationRequest): number {
  return Number(!!b.requeuedAt) - Number(!!a.requeuedAt) || a.createdAt.localeCompare(b.createdAt)
}

export function evaluationCriterion(state: MockDb, request: ValidationRequest) {
  return state.projects.find((p) => p.id === request.projectId)?.evaluationCriteria.find((c) => c.id === request.criterionId)
}

export function requestFocus(state: MockDb, request: ValidationRequest): string {
  return request.brief
    ? `${labelOf(AREAS, request.brief.area)}: ${request.brief.topics.join(', ')}`
    : evaluationCriterion(state, request)?.competency ?? 'Validação da entrega'
}

/** Walk only authorized links; a missing/private link never discloses its predecessors. */
export function validationHistory(validations: Validation[], current: Validation, includePrivate = false): Validation[] {
  if (current.status !== 'recorded' || (!includePrivate && !current.published)) return []
  const history: Validation[] = []
  const visited = new Set([current.id])
  let previousId = current.supersedesId
  while (previousId && !visited.has(previousId)) {
    const previous = validations.find((v) => v.id === previousId && v.memberId === current.memberId && v.status === 'recorded' && (includePrivate || v.published))
    if (!previous) break
    visited.add(previous.id)
    history.push(previous)
    previousId = previous.supersedesId
  }
  return history
}
