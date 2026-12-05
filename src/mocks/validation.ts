import { track } from './analytics'
import { expireNotifications, notifyOnce } from './notifications'
import { db, type Contestation, type DeclineMotive, type MockDb, type OfferDeclineReason, type Validation, type ValidationArea, type ValidationRequest, type Validator, type ValidatorApplication } from './db'
import { AREAS, labelOf } from '@/lib/member-profile'
import { notifyAwaitingOtherValidator } from './validation-nominations'

/** Areas a validator can ask for in v1: development only. */
export const VALIDATION_AREAS: ValidationArea[] = ['front-end', 'back-end', 'mobile']

/** "Principal: Back-end; secundária: Front-end", for an application or a validator. */
export function specialtyLabel({ primaryArea, secondaryArea }: { primaryArea: ValidationArea | null; secondaryArea: ValidationArea | null }): string {
  if (!primaryArea) return 'Especialização não definida'
  const primary = `Principal: ${labelOf(AREAS, primaryArea)}`
  return secondaryArea ? `${primary}; secundária: ${labelOf(AREAS, secondaryArea)}` : primary
}

/** Fixed text that bounds every validation to the project: on the request, the record and the public profile. */
export const SCOPE_NOTICE =
  'Esta validação é um retorno técnico sobre o trabalho entregue neste projeto. Ela não avalia a pessoa como profissional. Não é indicação, nem recomendação de contratação, nem garantia de vaga. O validador fala por si, não pela empresa em que trabalha.'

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
/** An assigned request older than this shows as stalled to the staff. No deadline is promised to the member. */
export const STALLED_DAYS = 21

export function isActiveValidator(state: MockDb, userId: string | undefined): boolean {
  return state.validators.some((v) => v.userId === userId && v.suspension === null && !v.exit?.decidedAt)
}

/** Takes offers now: active, with no pause or exit asked for. */
export function isAvailableValidator(state: MockDb, userId: string | undefined): boolean {
  const v = state.validators.find((x) => x.userId === userId)
  return !!v && v.suspension === null && !v.pause && !v.exit && v.approvedAreas.length > 0
}

/**
 * What a validator must keep while they validate: the public profile (their name on a validation
 * links to it), GitHub and LinkedIn. Empty when nothing is missing.
 */
export function validatorRequirementGaps(state: MockDb, userId: string): string[] {
  const user = state.users.find((u) => u.id === userId)
  if (!user) return []
  const linked = (provider: string) => user.linkedAccounts.some((a) => a.provider === provider)
  return [
    !user.published && 'Ligue o perfil público.',
    !linked('github') && 'Vincule o GitHub.',
    !linked('linkedin') && 'Vincule o LinkedIn.',
  ].filter((gap): gap is string => !!gap)
}

/** Why the profile settings refuse: the requirement is part of validating. */
export const VALIDATOR_LOCK =
  'Você é validador: seu nome nas validações leva ao seu perfil público, com GitHub e LinkedIn. Para mudar isso, pause ou saia do time de validadores em Validador › Configurações.'

/** While the validator holds requests or takes offers, the profile requirements stay locked. */
export function locksValidatorRequirements(state: MockDb, userId: string): boolean {
  const v = state.validators.find((x) => x.userId === userId)
  return !!v && v.suspension === null && !v.exit?.decidedAt && !v.pause?.decidedAt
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

const DAY = 24 * 60 * 60 * 1000

/** When an offer stops waiting for an answer, in ms. */
export function offerExpiresAt(request: ValidationRequest): number {
  return Date.parse(request.offeredAt ?? request.createdAt) + OFFER_DAYS * DAY
}

/** When an accepted request stops waiting for the record, in ms. */
export function recordExpiresAt(request: ValidationRequest): number {
  return Date.parse(request.assignedAt ?? request.createdAt) + RECORD_DAYS * DAY
}

/** Why a validator turns an offer down; only the staff reads it. A missed deadline is recorded as `expired`. */
export const OFFER_DECLINE_REASONS: Record<Exclude<OfferDeclineReason, 'expired'>, string> = {
  'out-of-area': 'Fora da minha especialidade',
  'no-time': 'Sem disponibilidade agora',
  'knows-member': 'Conheço o membro',
  'insufficient-evidence': 'Evidência insuficiente para começar',
  other: 'Outro',
}

/** How the staff reads every reason, including a missed deadline. */
export const DECLINE_REASON_LABELS: Record<OfferDeclineReason, string> = { ...OFFER_DECLINE_REASONS, expired: 'Prazo vencido' }

/** Offers, accepted requests and their drafts all hold a slot. */
export function openCount(state: MockDb, validatorId: string): number {
  return state.validationRequests.filter((r) => r.validatorId === validatorId && (r.status === 'offered' || r.status === 'assigned')).length
}

/** The open contestation a request answers; null for an ordinary request. */
export function contestationOf(state: MockDb, request: ValidationRequest): Contestation | null {
  if (!request.supersedesId) return null
  return state.contestations.find((c) => c.validationId === request.supersedesId && (c.status === 'open' || c.status === 'corrected')) ?? null
}

/** Every validator who recorded in this chain of corrections, the current one first. */
function chainValidators(state: MockDb, validationId: string | null | undefined): string[] {
  const ids: string[] = []
  const seen = new Set<string>()
  let id = validationId
  while (id && !seen.has(id)) {
    seen.add(id)
    const v = state.validations.find((x) => x.id === id)
    if (!v) break
    ids.push(v.validatorId)
    id = v.supersedesId
  }
  return ids
}

/**
 * Who a contestation goes to. Round 1 to the same validator: only them while they take offers;
 * when they paused, were suspended or left, anyone else with the context. Round 1 to another
 * validator: never the one contested. A staff correction (round 2): nobody who recorded before.
 */
function contestationRoute(state: MockDb, request: ValidationRequest): { only: string | null; excluded: string[] } {
  const contestation = contestationOf(state, request)
  if (!contestation) return { only: null, excluded: [] }
  const previous = chainValidators(state, request.supersedesId)
  if (contestation.round === 2) return { only: null, excluded: previous }
  const original = previous[0]
  if (contestation.target === 'other') return { only: null, excluded: [original] }
  return isAvailableValidator(state, original) ? { only: original, excluded: [] } : { only: null, excluded: [original] }
}

/**
 * Who may validate this request: approved in its area, never someone who is or was in the member's squad or worked
 * with the member in any squad (captains included), never after a conflict or a decline.
 */
export function isEligible(state: MockDb, validatorId: string, request: ValidationRequest): boolean {
  if (!isAvailableValidator(state, validatorId)) return false
  const validator = state.validators.find((v) => v.userId === validatorId)!
  if (request.brief && !validator.approvedAreas.includes(request.brief.area)) return false
  if (validatorId === request.memberId) return false
  if (request.declines?.some((d) => d.validatorId === validatorId)) return false
  if (openCount(state, validatorId) >= VALIDATOR_WINDOW) return false
  if (inConflict(state, validatorId, request)) return false
  const route = contestationRoute(state, request)
  if (route.only && route.only !== validatorId) return false
  return !route.excluded.includes(validatorId)
}

/**
 * The validator is too close to the member: they are or were in the request's squad (any project, any time),
 * or worked in any squad with this member (captains included), or declared a conflict. Decided on 04/12.
 */
function inConflict(state: MockDb, validatorId: string, request: ValidationRequest): boolean {
  const project = state.projects.find((p) => p.id === request.projectId)
  const squadIds = new Set(state.memberships.filter((m) => m.userId === request.memberId).map((m) => m.squadId))
  if (project) squadIds.add(project.squadId)
  const closeToSquad = [...squadIds].some(
    (id) => state.squads.find((s) => s.id === id)?.captainId === validatorId || state.memberships.some((m) => m.squadId === id && m.userId === validatorId),
  )
  if (closeToSquad) return true
  return state.validationRequests.some((r) => r.memberId === request.memberId && r.conflicts.some((c) => c.validatorId === validatorId))
}

/**
 * Sends back to the front of the queue what can no longer wait with its validator: an offer not
 * answered in OFFER_DAYS, an accepted request not recorded in RECORD_DAYS (the draft is discarded),
 * and a request whose validator joined the project after taking it. A missed deadline counts as a
 * decline, so the request does not come back to the same person.
 */
export function releaseStale(now = Date.now()): string[] {
  const state = db.get()
  const released = state.validationRequests.filter((r) => {
    if (r.status === 'offered') return offerExpiresAt(r) <= now
    if (r.status !== 'assigned' || !r.validatorId) return false
    return recordExpiresAt(r) <= now || inConflict(state, r.validatorId, r)
  })
  if (released.length === 0) return []
  const at = new Date(now).toISOString()
  const ids = new Set(released.map((r) => r.id))
  db.set((s) => ({
    ...s,
    validationRequests: s.validationRequests.map((r) => {
      if (!ids.has(r.id) || !r.validatorId) return r
      const expired = r.status === 'offered' ? offerExpiresAt(r) <= now : recordExpiresAt(r) <= now
      return {
        ...r,
        status: 'queued' as const,
        validatorId: null,
        offeredAt: null,
        assignedAt: null,
        requeuedAt: at,
        declines: expired ? [...(r.declines ?? []), { validatorId: r.validatorId, reason: 'expired' as const, note: '', at }] : r.declines,
      }
    }),
    validations: s.validations.filter((v) => !(ids.has(v.requestId) && v.status !== 'recorded')),
  }))
  for (const r of released) {
    track('validation_request_released', { requestId: r.id })
    expireNotifications((key) => key.startsWith(`offer:${r.id}:`) || key.startsWith(`reminder:${r.id}:`))
    if (r.validatorId) {
      const offer = r.status === 'offered'
      notifyOnce(
        r.validatorId,
        `released:${r.id}:${at}`,
        offer ? 'Uma oferta foi para outra pessoa' : 'Um pedido voltou para a fila',
        offer
          ? `O prazo de ${OFFER_DAYS} dias para responder venceu e o pedido seguiu para outro validador.`
          : recordExpiresAt(r) <= now
            ? `O prazo de ${RECORD_DAYS} dias para registrar venceu. O rascunho foi descartado e outro validador assume.`
            : 'Você passou a participar deste projeto, então o pedido seguiu para outro validador.',
        '/app/validation/queue',
      )
    }
  }
  return [...ids]
}

const HOUR = 60 * 60 * 1000

/** One reminder, 24 hours before each deadline, only while the action is still pending. */
export function remindDeadlines(now = Date.now()) {
  for (const r of db.get().validationRequests) {
    if (!r.validatorId || (r.status !== 'offered' && r.status !== 'assigned')) continue
    const offer = r.status === 'offered'
    const due = offer ? offerExpiresAt(r) : recordExpiresAt(r)
    if (due - now > 24 * HOUR || due <= now) continue
    notifyOnce(
      r.validatorId,
      `reminder:${r.id}:${offer ? 'offer' : 'record'}:${r.offeredAt ?? r.assignedAt}`,
      offer ? 'Falta 1 dia para responder uma oferta' : 'Falta 1 dia para registrar uma validação',
      offer ? 'Aceite ou recuse até amanhã; depois disso o pedido vai para outro validador.' : 'Registre até amanhã; depois disso o pedido volta para a fila.',
      offer ? `/app/validation/queue?pedido=${r.id}` : `/app/validation/queue/${r.id}`,
    )
  }
}

/**
 * Offers queued requests, oldest first, to the eligible validator who has waited longest for one,
 * the primary area first; the validator reads it and accepts or declines. Runs whenever a request
 * enters the queue, a slot frees, a validator is enabled or a conflict is declared, and on a
 * schedule, after releasing what missed its deadline.
 */
export function distribute() {
  releaseStale()
  remindDeadlines()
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
      const contested = !!contestationOf(state, request)
      notifyOnce(
        candidate.userId,
        `offer:${request.id}:${now}`,
        contested ? 'Nova contestação para avaliar' : 'Novo pedido de validação',
        `Leia o pedido e responda em até ${OFFER_DAYS} dias.`,
        `/app/validation/queue?pedido=${request.id}`,
      )
      assigned.push(request.id)
      progressed = true
      break
    }
    if (!progressed) {
      notifyAwaitingOtherValidator()
      return assigned
    }
  }
}

/**
 * Why nobody can take this queued request right now: no available validator is approved in its
 * area at all. Null when someone could take it once a slot frees.
 */
export function unservedArea(state: MockDb, request: ValidationRequest): ValidationArea | null {
  const area = request.brief?.area
  if (!area) return null
  const covered = state.validators.some((v) => isAvailableValidator(state, v.userId) && v.approvedAreas.includes(area) && v.userId !== request.memberId)
  return covered ? null : area
}

/**
 * The round a new contestation of this validation opens: 1 goes back to a validator, 2 goes to the
 * staff. Null once a round 2 exists in the chain: there is no third round.
 */
export function nextContestationRound(state: MockDb, validationId: string): 1 | 2 | null {
  const chain = new Set<string>()
  let id: string | null | undefined = validationId
  while (id && !chain.has(id)) {
    chain.add(id)
    id = state.validations.find((v) => v.id === id)?.supersedesId
  }
  const rounds = state.contestations.filter((c) => chain.has(c.validationId)).map((c) => c.round)
  if (rounds.includes(2)) return null
  return rounds.includes(1) ? 2 : 1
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
