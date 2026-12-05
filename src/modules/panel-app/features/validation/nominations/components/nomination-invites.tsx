import { useState } from 'react'
import { FormMessage } from '@/components/form-message'
import { StateChip } from '@/components/state-chip'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { useActionRunner } from '@/hooks/use-action-runner'
import { AREAS, labelOf } from '@/lib/member-profile'
import { useDb, type ValidationNomination } from '@/mocks/db'
import { requestProgress } from '@/mocks/validation-nominations'
import { acceptNomination, declineNomination, invitationText } from '../actions'
import './nomination-invites.css'

/**
 * "Indicações do seu capitão" in Minhas validações: the captain's invitation with an answer. Nothing goes to a
 * validator until the member accepts, and nothing about it is hidden from them.
 */
export function NominationInvites({ memberId }: { memberId: string }) {
  const state = useDb((s) => s)
  const mine = state.validationNominations.filter((n) => n.memberId === memberId).toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
  if (mine.length === 0) return null
  return (
    <section className="nomination-invites" aria-labelledby="nomination-invites-title">
      <header className="nomination-invites__heading">
        <h2 id="nomination-invites-title">Indicações do seu capitão ({mine.length})</h2>
        <span className="validation-page__muted">O capitão convida; só vai a um validador se você aceitar.</span>
      </header>
      <ul className="nomination-invites__list">
        {mine.map((n) => <NominationItem key={n.id} nomination={n} />)}
      </ul>
    </section>
  )
}

function NominationItem({ nomination }: { nomination: ValidationNomination }) {
  const state = useDb((s) => s)
  const { run, pending, error } = useActionRunner()
  const [contribution, setContribution] = useState('')
  const captain = state.users.find((u) => u.id === nomination.captainId)
  const delivery = state.deliveries.find((d) => d.id === nomination.deliveryId)
  const credit = delivery?.credits.find((c) => c.userId === nomination.memberId)
  const request = state.validationRequests.find((r) => r.id === nomination.requestId)
  const length = contribution.trim().length
  return (
    <li>
      <Card className="nomination-invites__item">
        <CardHeader>
          <h3 title={invitationText(labelOf(AREAS, nomination.area))}>{invitationText(labelOf(AREAS, nomination.area))}</h3>
          {nomination.status === 'invited' ? <StateChip entity="validation-nomination" state="invited" /> : request ? <StateChip entity="validation-progress" state={requestProgress(request)} /> : <StateChip entity="validation-nomination" state={nomination.status} />}
        </CardHeader>
        <p className="validation-page__muted">
          {captain?.name ?? 'Seu capitão'} indicou você a partir da entrega {delivery?.title ?? ''}.
        </p>
        <div className="validation-page__chips">
          <Badge variant="comp">{labelOf(AREAS, nomination.area)}</Badge>
          {nomination.topics.map((topic) => <Badge key={topic} variant="comp" title={topic}>{topic}</Badge>)}
        </div>
        <p className="validation-page__text">{nomination.question}</p>
        {nomination.status === 'invited' && (
          <>
            <label className="nomination-invites__field">
              <span>Conte qual parte da entrega foi sua</span>
              <Textarea rows={3} maxLength={600} value={contribution} disabled={pending} onChange={(e) => setContribution(e.target.value)} placeholder={credit ? `Ex.: ${credit.part}` : 'De 20 a 600 caracteres.'} />
            </label>
            <FormMessage tone="error">{error}</FormMessage>
            <div className="nomination-invites__actions">
              <Button loading={pending} disabled={length < 20} onClick={() => run(() => acceptNomination(nomination.memberId, nomination.id, contribution))}>Topo</Button>
              <Button variant="secondary" disabled={pending} onClick={() => run(() => declineNomination(nomination.memberId, nomination.id))}>Agora não</Button>
            </div>
          </>
        )}
        {nomination.status !== 'invited' && (
          <p className="validation-page__muted">
            {nomination.status === 'declined' ? 'Você não aceitou. Nada foi enviado a um validador.' : request?.status === 'recorded' ? 'O retorno do validador está em Recebidas.' : 'O pedido segue o caminho de qualquer validação.'}
          </p>
        )}
      </Card>
    </li>
  )
}
