import { track } from '@/mocks/analytics'
import { db, newId, type MockDb, type ValidationRequestBrief } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { GITHUB_REQUIRED, projectValidationAreas, requireGithub } from '@/mocks/squads'
import { distribute } from '@/mocks/validation'
import { DELIVERY_AREA_REFUSAL, deliveryAreaUsed, improvableValidation, improvementPrError, nominationDuplicateMessage, openNomination } from '@/mocks/validation-nominations'
import { requestBriefError } from '@/modules/panel-app/lib/validation-request'

export function openRequests(state: MockDb, memberId: string) {
  return state.validationRequests.filter((r) => r.memberId === memberId && (r.status === 'queued' || r.status === 'offered' || r.status === 'assigned'))
}

/** Accepted deliveries the member is credited on, grouped by the project they came from. */
export function validatableDeliveries(state: MockDb, memberId: string) {
  return state.deliveries.filter((d) => d.status === 'accepted' && d.credits.some((c) => c.userId === memberId))
}

/** "Pedir validação": enters the single queue and goes to the next validator with a free slot. */
export function requestValidation(memberId: string, input: { deliveryIds: string[]; brief: ValidationRequestBrief; improvement?: { prUrl: string } | null }) {
  return mockAction('panel-app.validation-requests.store', input, () => {
    const state = db.get()
    requireGithub(state, memberId, 'validation_request', GITHUB_REQUIRED.validationRequest, 'github')
    const deliveries = validatableDeliveries(state, memberId).filter((d) => input.deliveryIds.includes(d.id))
    if (deliveries.length !== 1 || input.deliveryIds.length !== 1) {
      throw new MockError('Escolha uma entrega aceita em que você tem crédito.', 'deliveries')
    }
    const projectId = deliveries[0].projectId
    if (projectRequestOpen(state, memberId, projectId))
      throw new MockError('Você já tem um pedido ou uma contestação em andamento neste projeto.')
    const invalid = requestBriefError(input.brief)
    if (invalid) throw new MockError(invalid)
    // The validation follows the functions of the project (04/12): only an area the project opens can be asked.
    if (!projectValidationAreas(state, projectId).includes(input.brief.area)) throw new MockError('Esta área não é uma função do projeto da entrega.', 'area')
    // The captain already invited this person in this area: the Hub shows it and does not duplicate (04/12).
    const nomination = openNomination(state, memberId, input.brief.area)
    if (nomination) throw new MockError(nominationDuplicateMessage(nomination))
    // One validation per delivery and area: asking again needs a new delivery, or this one marked as the improvement of the last.
    let improvement: { validationId: string; prUrl: string } | null = null
    if (deliveryAreaUsed(state, memberId, input.deliveryIds[0], input.brief.area)) {
      const previous = improvableValidation(state, memberId, input.deliveryIds[0], input.brief.area)
      if (!input.improvement || !previous) throw new MockError(DELIVERY_AREA_REFUSAL, 'improvement')
      const invalidLink = improvementPrError(input.improvement.prUrl)
      if (invalidLink) throw new MockError(invalidLink, 'improvement')
      improvement = { validationId: previous.id, prUrl: input.improvement.prUrl.trim() }
    }
    const brief = {
      ...input.brief,
      contributionKinds: [...new Set(input.brief.contributionKinds)],
      topics: [...new Set(input.brief.topics)],
      contribution: input.brief.contribution.trim(),
      question: input.brief.question.trim(),
      reference: input.brief.reference.trim(),
    }
    const id = newId()
    db.set((s) => ({
      ...s,
      validationRequests: [
        ...s.validationRequests,
        {
          id,
          memberId,
          projectId,
          deliveryIds: input.deliveryIds,
          criterionId: null,
          brief,
          improvement,
          status: 'queued',
          validatorId: null,
          assignedAt: null,
          conflicts: [],
          createdAt: new Date().toISOString(),
        },
      ],
    }))
    track('validation_requested', { requestId: id })
    if (improvement) track('validation_request_improvement_sent', { requestId: id })
    distribute()
    return { id }
  })
}

export function projectRequestOpen(state: MockDb, memberId: string, projectId: string): boolean {
  return openRequests(state, memberId).some((r) => r.projectId === projectId) ||
    state.contestations.some((c) => c.status === 'open' && state.validations.some((v) => v.id === c.validationId && v.memberId === memberId && v.projectId === projectId))
}

export function cancelValidationRequest(memberId: string, requestId: string) {
  return mockAction('panel-app.validation-requests.destroy', { requestId }, () => {
    const request = db.get().validationRequests.find((r) => r.id === requestId && r.memberId === memberId)
    if (!request) throw new MockError('Pedido não encontrado.')
    if (request.status !== 'queued') throw new MockError('Só dá para cancelar um pedido que ainda está na fila.')
    db.set((s) => ({
      ...s,
      validationRequests: s.validationRequests.map((r) => (r.id === requestId ? { ...r, status: 'cancelled' as const } : r)),
    }))
  })
}
