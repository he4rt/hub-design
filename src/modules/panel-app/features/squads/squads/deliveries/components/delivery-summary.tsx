import { DeliveryHistory } from '@/components/squads/delivery-history'
import { Card } from '@/components/ui/card'
import type { MockDb, SquadDelivery } from '@/mocks/db'
import './delivery-review.css'

const COLLABORATION = { individual: 'Individual', pair: 'Em dupla', group: 'Em grupo' } as const

/** A decided delivery, to read: who did what, how and the decisions. */
export function DeliverySummary({ state, delivery }: { state: MockDb; delivery: SquadDelivery }) {
  const name = (id: string) => state.users.find((u) => u.id === id)?.name ?? '?'
  return (
    <div className="delivery-review">
      <Card variant="inset">
        <span className="delivery-review__kicker">No GitHub</span>
        <ul className="delivery-review__evidence" aria-label="Evidências no GitHub">
          {delivery.evidence.map((e) => (
            <li key={e.ref}>
              <a href={e.url} target="_blank" rel="noreferrer" className="squad-page__mono">
                {e.ref}
              </a>
            </li>
          ))}
        </ul>
      </Card>

      <section className="delivery-review__credits" aria-labelledby={`credits-${delivery.id}`}>
        <h2 id={`credits-${delivery.id}`} className="delivery-review__section">Quem fez o quê</h2>
        <ul className="squad-page__list">
          {delivery.credits.map((c) => (
            <li key={c.userId}>
              <span className="delivery-review__label">{name(c.userId)}</span>
              <span className="squad-page__text">{c.part || 'Sem parte registrada.'}</span>
            </li>
          ))}
        </ul>
        <p className="squad-page__muted">{COLLABORATION[delivery.collaboration]}.</p>
      </section>

      {delivery.returnedReason && <p className="squad-page__text">Devolvida: {delivery.returnedReason}</p>}
      <DeliveryHistory delivery={delivery} users={state.users} />
    </div>
  )
}
