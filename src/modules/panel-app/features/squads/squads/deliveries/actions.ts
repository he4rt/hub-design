import { track } from '@/mocks/analytics'
import { db, newId } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { notifyDeliveryDecided } from '@/mocks/notifications'
import { canManageSquad, collaborationOf, isStalled, recordAcceptance, requireText, writersOf } from '@/mocks/squads'

export type DeliveryDecision = {
  credits: { userId: string; part: string }[]
}

function managed(actorId: string, deliveryId: string) {
  const state = db.get()
  const delivery = state.deliveries.find((d) => d.id === deliveryId)
  const project = state.projects.find((p) => p.id === delivery?.projectId)
  if (!delivery || !project) throw new MockError('Entrega não encontrada.')
  if (!canManageSquad(state, project.squadId, actorId)) throw new MockError('Só o capitão do squad decide as entregas.')
  if (project.status !== 'active') throw new MockError('O projeto não está ativo.')
  if (delivery.status !== 'pending') throw new MockError('Esta entrega já foi decidida.')
  return { delivery, project, state }
}

/**
 * A delivery credited only to the captain is accepted on GitHub, by the teammate who approves the PR,
 * never by the captain in the Hub.
 */
export function onlyCaptain(captainId: string | null, credits: { userId: string }[]): boolean {
  return credits.length > 0 && credits.every((c) => c.userId === captainId)
}

/**
 * The captain completes a delivery the merge could not accept on its own: a part missing in
 * "Quem fez o quê", or a merge by someone else. Most deliveries are accepted by the captain's merge.
 */
export function acceptDelivery(actorId: string, deliveryId: string, input: DeliveryDecision) {
  return mockAction('panel-app.squads.deliveries.update', { deliveryId, status: 'accepted', credits: input.credits }, () => {
    const { delivery, project, state } = managed(actorId, deliveryId)
    if (isStalled(state, project.squadId)) throw new MockError('O projeto está parado até um capitão novo assumir.')
    const credits = input.credits
      .map((c) => ({ userId: c.userId, part: c.part.trim() }))
      .filter((c) => c.part)
    if (credits.length === 0) throw new MockError('Registre o que ao menos uma pessoa fez.', 'credits')
    if (new Set(credits.map((c) => c.userId)).size !== credits.length || credits.some((c) => !state.users.some((u) => u.id === c.userId))) {
      throw new MockError('Cada crédito precisa identificar uma pessoa existente, sem repetição.', 'credits')
    }
    credits.forEach((c) => requireText(c.part, 3, 'Descreva a parte de cada pessoa.', 'credits'))
    const item = state.boardItems.find((i) => i.id === delivery.boardItemId)
    if (!item?.pullRequests.some((pr) => pr.merged)) throw new MockError('A entrega precisa de um PR com merge.')
    const captainId = state.squads.find((s) => s.id === project.squadId)?.captainId ?? null
    if (onlyCaptain(captainId, credits)) {
      throw new MockError('A entrega só do capitão é aceita no GitHub, pela aprovação de outra pessoa do time no PR.')
    }
    // How it was done comes from who wrote the PR; the captain does not choose it.
    recordAcceptance(deliveryId, actorId, { credits, collaboration: collaborationOf(credits, writersOf(item)) })
    notifyDeliveryDecided(deliveryId, actorId)
  })
}

export function returnDelivery(actorId: string, deliveryId: string, reason: string) {
  return mockAction('panel-app.squads.deliveries.update', { deliveryId, status: 'returned', reason }, () => {
    managed(actorId, deliveryId)
    const text = requireText(reason, 10, 'Diga o motivo da devolução.', 'reason')
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      deliveries: s.deliveries.map((d) =>
        d.id === deliveryId
          ? { ...d, status: 'returned' as const, returnedReason: text, decidedBy: actorId, decidedAt: now,
            decisions: [...(d.decisions ?? []), { id: newId(), decision: 'returned' as const, actorId, reason: text, at: now }] }
          : d,
      ),
    }))
    notifyDeliveryDecided(deliveryId, actorId)
    track('delivery_returned', { deliveryId })
  })
}
