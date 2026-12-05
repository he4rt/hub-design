import { AREAS, labelOf } from '@/lib/member-profile'
import { db, type MockDb, type ValidationArea, type ValidationNomination, type ValidationRequest } from './db'
import { notifyOnce } from './notifications'

/** The request statuses that still wait for a validator or a record. */
const OPEN_REQUEST = ['queued', 'offered', 'assigned']

/** Where a request stands for the member and the captain: "awaiting another validator" never shows why. */
export type RequestProgress = 'queued' | 'awaiting-other-validator' | 'offered' | 'assigned' | 'recorded' | 'cancelled'

/**
 * A queued request that already went back to the queue (a validator declined, let the deadline pass, declared
 * a conflict, paused or left) waits for another validator. Only the staff reads the reason (04/12). A correction
 * after a contestation has its own states.
 */
export function requestProgress(request: Pick<ValidationRequest, 'status' | 'requeuedAt' | 'supersedesId'>): RequestProgress {
  if ((request.status === 'queued' || request.status === 'offered') && request.requeuedAt && !request.supersedesId) return 'awaiting-other-validator'
  return request.status
}

/** Where an accepted nomination stands, from its request. Null while the member has not accepted. */
export function nominationProgress(state: MockDb, nomination: ValidationNomination): ValidationNomination['progress'] {
  const request = state.validationRequests.find((r) => r.id === nomination.requestId)
  if (!request) return null
  const progress = requestProgress(request)
  if (progress === 'queued' || progress === 'awaiting-other-validator' || progress === 'recorded' || progress === 'cancelled') return progress
  return 'with-validator'
}

/**
 * The nomination still open for this member in this area: invited and not answered, or accepted and its request
 * still waiting. The member's own request in the same area is refused while it exists, so nothing is asked twice.
 */
export function openNomination(state: MockDb, memberId: string, area: ValidationArea): ValidationNomination | undefined {
  return state.validationNominations.find((n) => {
    if (n.memberId !== memberId || n.area !== area) return false
    if (n.status === 'invited') return true
    const request = state.validationRequests.find((r) => r.id === n.requestId)
    return n.status === 'accepted' && !!request && OPEN_REQUEST.includes(request.status)
  })
}

/** What is said to the member who asks while the captain's nomination is open in the same area. */
export function nominationDuplicateMessage(nomination: ValidationNomination): string {
  return nomination.status === 'invited'
    ? 'Seu capitão já indicou você para esta área. Responda ao convite em Minhas validações.'
    : 'Seu capitão já indicou você para esta área e o pedido está em andamento. Acompanhe em Minhas validações.'
}

/** Requests that already used this delivery for this area (a cancelled one does not count). */
function requestsFor(state: MockDb, memberId: string, deliveryId: string, area: ValidationArea): ValidationRequest[] {
  return state.validationRequests.filter((r) => r.memberId === memberId && r.status !== 'cancelled' && r.brief?.area === area && r.deliveryIds.includes(deliveryId))
}

/** One validation per delivery and area (04/12): true when this delivery was already asked in this area. */
export function deliveryAreaUsed(state: MockDb, memberId: string, deliveryId: string, area: ValidationArea): boolean {
  return requestsFor(state, memberId, deliveryId, area).length > 0
}

/** The member's latest recorded validation for this delivery and area: what a new request can mark as improved. */
export function improvableValidation(state: MockDb, memberId: string, deliveryId: string, area: ValidationArea) {
  const requestIds = new Set(requestsFor(state, memberId, deliveryId, area).map((r) => r.id))
  return state.validations
    .filter((v) => v.memberId === memberId && v.status === 'recorded' && requestIds.has(v.requestId))
    .toSorted((a, b) => (b.recordedAt ?? '').localeCompare(a.recordedAt ?? ''))[0]
}

export const DELIVERY_AREA_REFUSAL =
  'Esta entrega já teve uma validação nesta área. Para pedir de novo, escolha uma entrega nova ou marque esta como melhoria da anterior, com o link do PR.'

/** The Hub does not check the PR (open item, 04/12): it only takes an https link the member typed. */
export function improvementPrError(url: string | undefined | null): string | null {
  return url && /^https:\/\/\S+$/.test(url.trim()) ? null : 'Informe o link (https) do PR que mostra a melhoria.'
}

/**
 * Tells the member, and the captain who nominated, that the request waits for another validator: once per time it
 * went back to the queue. The reason stays with the staff (04/12). Runs with every distribution, so it also reaches
 * what the staff sent back.
 */
export function notifyAwaitingOtherValidator() {
  const state = db.get()
  for (const request of state.validationRequests) {
    if (requestProgress(request) !== 'awaiting-other-validator' || !request.requeuedAt) continue
    const area = request.brief ? ` em ${labelOf(AREAS, request.brief.area)}` : ''
    notifyOnce(request.memberId, `awaiting:${request.id}:${request.requeuedAt}`, `Seu pedido de validação${area} aguarda outro validador.`, 'Ele segue na frente da fila. Você não precisa fazer nada.', '/app/validation')
    const nomination = state.validationNominations.find((n) => n.id === request.nominationId)
    if (nomination) {
      const member = state.users.find((u) => u.id === request.memberId)
      notifyOnce(nomination.captainId, `awaiting-captain:${request.id}:${request.requeuedAt}`, `A validação de ${member?.name ?? 'quem você indicou'}${area} aguarda outro validador.`, 'Acompanhe na tela de indicações.', '/app/validation/nominations')
    }
  }
}
