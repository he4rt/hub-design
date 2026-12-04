import { track } from '@/mocks/analytics'
import { db, newId } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { approvers, notifyOnce } from '@/mocks/notifications'
import { requireText } from '@/mocks/squads'
import { distribute, nextContestationRound } from '@/mocks/validation'

function own(memberId: string, validationId: string) {
  const state = db.get()
  const validation = state.validations.find((v) => v.id === validationId && v.memberId === memberId && v.status === 'recorded')
  if (!validation) throw new MockError('Validação não encontrada.')
  return { validation, state }
}

/** Publishing needs the public profile on; the validation always goes whole. */
export function canPublish(published: boolean): boolean {
  return published
}

export function setValidationPublished(memberId: string, validationId: string, published: boolean) {
  return mockAction(
    published ? 'panel-app.validations.publication.store' : 'panel-app.validations.publication.destroy',
    { validationId },
    () => {
      const { validation, state } = own(memberId, validationId)
      const member = state.users.find((u) => u.id === memberId)
      if (published && !validation.readAt) throw new MockError('Leia a validação antes de publicar.')
      if (published && !canPublish(member?.published ?? false)) {
        throw new MockError('Ligue o perfil público para publicar validações.')
      }
      db.set((s) => ({
        ...s,
        validations: s.validations.map((v) =>
          v.id === validationId ? { ...v, published, publishedAt: published ? new Date().toISOString() : null } : v,
        ),
      }))
      track(published ? 'validation_published' : 'validation_unpublished', { validationId })
    },
  )
}

/** Opening a validation marks it read once: the member decides what to publish after reading it whole. */
export function markValidationRead(memberId: string, validationId: string) {
  return mockAction('panel-app.validations.reading.store', { validationId }, () => {
    const { validation } = own(memberId, validationId)
    if (validation.readAt) return
    const now = new Date().toISOString()
    db.set((s) => ({ ...s, validations: s.validations.map((v) => (v.id === validationId ? { ...v, readAt: now } : v)) }))
  })
}

export function hasOpenContestation(contestations: { validationId: string; status: string }[], validationId: string) {
  return contestations.some((c) => c.validationId === validationId && c.status === 'open')
}

export type ContestationInput = { points: string[]; reason: string; target: 'same' | 'other' | null }

/**
 * Round 1: the member names the points they disagree with and who reassesses; the request goes back
 * to the queue, within the validator's window and deadlines. Round 2 goes to the staff. No third round.
 */
export function contestValidation(memberId: string, validationId: string, input: ContestationInput) {
  return mockAction('panel-app.validations.contestations.store', { validationId, ...input }, () => {
    const { state, validation } = own(memberId, validationId)
    if (hasOpenContestation(state.contestations, validationId)) throw new MockError('Já existe uma contestação aberta.')
    if (state.contestations.some((c) => c.validationId === validationId)) throw new MockError('Esta validação já foi contestada.')
    if (state.validations.some((v) => v.supersedesId === validationId)) throw new MockError('Esta validação já foi substituída por um novo registro.')
    const round = nextContestationRound(state, validationId)
    if (!round) throw new MockError('Esta validação já passou pelas duas rodadas de contestação.')
    const written = new Set([...validation.strengths, ...validation.improvements].map((p) => p.text))
    const points = input.points.filter((p) => written.has(p))
    if (points.length === 0) throw new MockError('Marque ao menos um ponto de que você discorda.', 'points')
    const reason = requireText(input.reason, 20, 'Explique o motivo em ao menos 20 caracteres.', 'reason')
    if (round === 1 && input.target !== 'same' && input.target !== 'other') throw new MockError('Escolha quem avalia de novo.', 'target')
    const now = new Date().toISOString()
    const request = state.validationRequests.find((r) => r.id === validation.requestId)
    const contestation = { id: newId(), validationId, openedBy: memberId, round, target: round === 1 ? input.target : null, points, reason, status: 'open' as const, decision: null, createdAt: now }
    db.set((s) => ({
      ...s,
      contestations: [...s.contestations, contestation],
      // Round 1 goes back to the validator queue as a new request that points to the contested record.
      validationRequests: round === 1 && request
        ? [...s.validationRequests, { ...request, id: newId(), status: 'queued' as const, validatorId: null, offeredAt: null, assignedAt: null, declines: [], conflicts: [], requeuedAt: now, supersedesId: validationId, createdAt: now }]
        : s.validationRequests,
    }))
    track('validation_contested', { validationId, round })
    if (round === 2) {
      for (const id of approvers(state).filter((id) => id !== validation.validatorId)) {
        notifyOnce(id, `contestation:${contestation.id}`, 'Contestação para a decisão da staff', 'Segunda rodada: manter o registro ou enviar para outro validador.', '/admin/validation/contestations')
      }
    }
    if (round === 1) distribute()
  })
}
