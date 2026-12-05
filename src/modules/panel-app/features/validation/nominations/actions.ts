import { FEEDBACK_TOPICS } from '@/lib/feedback-topics'
import { AREAS, labelOf } from '@/lib/member-profile'
import { track } from '@/mocks/analytics'
import { db, newId, type MockDb, type ValidationArea } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { notifyOnce } from '@/mocks/notifications'
import { GITHUB_REQUIRED, requireGithub, requireText } from '@/mocks/squads'
import { distribute, VALIDATION_AREAS } from '@/mocks/validation'
import { DELIVERY_AREA_REFUSAL, deliveryAreaUsed, openNomination } from '@/mocks/validation-nominations'
import { projectRequestOpen, validatableDeliveries } from '../requests/actions'
import { requestBriefError } from '@/modules/panel-app/lib/validation-request'

/** The question the captain asks the member, as the text of the invitation (docs/validation.md, Indicação do capitão). */
export function invitationText(areaLabel: string): string {
  return `Quero te indicar para validação em ${areaLabel}. Topa?`
}

/** The squad the person captains, while it is active. */
export function captainedSquad(state: MockDb, captainId: string) {
  return state.squads.find((s) => s.captainId === captainId && s.status === 'active')
}

/** Squad members the captain can invite: in the squad now, with an accepted delivery of the squad's projects they are credited on. */
export function nominableDeliveries(state: MockDb, captainId: string) {
  const squad = captainedSquad(state, captainId)
  if (!squad) return []
  const projectIds = new Set(state.projects.filter((p) => p.squadId === squad.id).map((p) => p.id))
  const members = new Set(state.memberships.filter((m) => m.squadId === squad.id && m.leftAt === null && m.userId !== captainId).map((m) => m.userId))
  return state.deliveries
    .filter((d) => d.status === 'accepted' && projectIds.has(d.projectId))
    .flatMap((d) => d.credits.filter((c) => members.has(c.userId)).map((c) => ({ delivery: d, memberId: c.userId })))
}

export type NominationInput = { memberId: string; deliveryId: string; area: ValidationArea; topics: string[]; question: string }

/** The captain invites a squad member to be validated in an area. Nothing reaches a validator until the member accepts. */
export function nominateForValidation(actorId: string, input: NominationInput) {
  return mockAction('panel-app.validation-nominations.store', { actorId, ...input }, () => {
    const state = db.get()
    const squad = captainedSquad(state, actorId)
    if (!squad) throw new MockError('Só o capitão de um squad ativo indica alguém para validação.')
    if (!nominableDeliveries(state, actorId).some((n) => n.memberId === input.memberId && n.delivery.id === input.deliveryId))
      throw new MockError('Escolha alguém do squad e uma entrega aceita em que a pessoa tem crédito.', 'deliveryId')
    if (!VALIDATION_AREAS.includes(input.area)) throw new MockError('Escolha uma área de validação disponível.', 'area')
    const topics = [...new Set(input.topics)]
    if (topics.length < 1 || topics.length > 3 || topics.some((t) => !FEEDBACK_TOPICS[input.area].includes(t)))
      throw new MockError('Escolha de um a três focos da área.', 'topics')
    const question = requireText(input.question, 30, 'Diga o que o validador deve olhar, em ao menos 30 caracteres.', 'question')
    if (question.length > 1000) throw new MockError('Use até 1000 caracteres.', 'question')
    const existing = openNomination(state, input.memberId, input.area)
    if (existing) throw new MockError('Já existe uma indicação aberta desta pessoa nesta área.')
    if (deliveryAreaUsed(state, input.memberId, input.deliveryId, input.area)) throw new MockError(DELIVERY_AREA_REFUSAL)
    const id = newId()
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      validationNominations: [...s.validationNominations, { id, captainId: actorId, memberId: input.memberId, squadId: squad.id, deliveryId: input.deliveryId, area: input.area, topics, question, status: 'invited', requestId: null, createdAt: now, answeredAt: null }],
    }))
    track('validation_nomination_created', { nominationId: id, area: input.area })
    const captain = state.users.find((u) => u.id === actorId)
    notifyOnce(input.memberId, `nomination:${id}`, `${captain?.name ?? 'Seu capitão'}: ${invitationText(labelOf(AREAS, input.area))}`, 'Só vai a um validador se você aceitar. Leia e responda em Minhas validações.', '/app/validation')
    return { id }
  })
}

function invited(memberId: string, nominationId: string) {
  const state = db.get()
  const nomination = state.validationNominations.find((n) => n.id === nominationId && n.memberId === memberId)
  if (!nomination) throw new MockError('Indicação não encontrada.')
  if (nomination.status !== 'invited') throw new MockError('Você já respondeu a esta indicação.')
  return { state, nomination }
}

/** The member accepts: now, and only now, the request enters the validators' queue. */
export function acceptNomination(memberId: string, nominationId: string, contribution: string) {
  return mockAction('panel-app.validation-nominations.acceptance.store', { memberId, nominationId }, () => {
    const { state, nomination } = invited(memberId, nominationId)
    requireGithub(state, memberId, 'validation_request', GITHUB_REQUIRED.validationRequest, 'github')
    const delivery = validatableDeliveries(state, memberId).find((d) => d.id === nomination.deliveryId)
    if (!delivery) throw new MockError('A entrega da indicação não está mais disponível para você.')
    if (projectRequestOpen(state, memberId, delivery.projectId)) throw new MockError('Você já tem um pedido ou uma contestação em andamento neste projeto.')
    if (deliveryAreaUsed(state, memberId, delivery.id, nomination.area)) throw new MockError(DELIVERY_AREA_REFUSAL)
    const brief = { contributionKinds: ['other'], contribution: contribution.trim(), area: nomination.area, topics: nomination.topics, question: nomination.question, reference: '' }
    const invalid = requestBriefError(brief)
    if (invalid) throw new MockError(invalid, 'contribution')
    const requestId = newId()
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      validationRequests: [...s.validationRequests, { id: requestId, memberId, projectId: delivery.projectId, deliveryIds: [delivery.id], criterionId: null, brief, status: 'queued', validatorId: null, assignedAt: null, conflicts: [], nominationId, createdAt: now }],
      validationNominations: s.validationNominations.map((n) => (n.id === nominationId ? { ...n, status: 'accepted' as const, requestId, answeredAt: now } : n)),
    }))
    track('validation_nomination_answered', { nominationId, accepted: true })
    track('validation_requested', { requestId, nominationId })
    const member = state.users.find((u) => u.id === memberId)
    notifyOnce(nomination.captainId, `nomination-answer:${nominationId}`, `${member?.name ?? 'A pessoa'} aceitou a indicação em ${labelOf(AREAS, nomination.area)}.`, 'O pedido entrou na fila dos validadores.', '/app/validation/nominations')
    distribute()
    return { requestId }
  })
}

/** The member says no: nothing goes to a validator, and the captain is told. */
export function declineNomination(memberId: string, nominationId: string) {
  return mockAction('panel-app.validation-nominations.acceptance.destroy', { memberId, nominationId }, () => {
    const { state, nomination } = invited(memberId, nominationId)
    const now = new Date().toISOString()
    db.set((s) => ({ ...s, validationNominations: s.validationNominations.map((n) => (n.id === nominationId ? { ...n, status: 'declined' as const, answeredAt: now } : n)) }))
    track('validation_nomination_answered', { nominationId, accepted: false })
    const member = state.users.find((u) => u.id === memberId)
    notifyOnce(nomination.captainId, `nomination-answer:${nominationId}`, `${member?.name ?? 'A pessoa'} não aceitou a indicação em ${labelOf(AREAS, nomination.area)}.`, 'Nada foi enviado a um validador.', '/app/validation/nominations')
  })
}
