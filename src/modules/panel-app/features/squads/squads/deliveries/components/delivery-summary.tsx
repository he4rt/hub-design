import { Avatar } from '@/components/ui/avatar'
import type { MockDb, SquadDelivery } from '@/mocks/db'
import { prRoles } from '../lib/people'
import { DecisionHistory, GithubFacts } from './delivery-parts'
import { DeliverySection } from './delivery-section'
import './delivery-review.css'

const COLLABORATION = { individual: 'Individual', pair: 'Em dupla', group: 'Em grupo' } as const

/** A decided delivery, to read: GitHub, who did what and how, and the decisions. */
export function DeliverySummary({ state, delivery }: { state: MockDb; delivery: SquadDelivery }) {
  const user = (id: string) => state.users.find((u) => u.id === id)
  const roleOf = prRoles(state, delivery)
  return (
    <div className="delivery-review">
      <DeliverySection id={`github-${delivery.id}`} title="No GitHub">
        <GithubFacts state={state} delivery={delivery} />
      </DeliverySection>

      <DeliverySection id={`credits-${delivery.id}`} title="Quem fez o quê" subtitle={`${COLLABORATION[delivery.collaboration]}.`}>
        <ul className="delivery-credits" aria-label="Parte de cada pessoa">
          {delivery.credits.map((c) => {
            const person = user(c.userId)?.name ?? '?'
            const role = roleOf(c.userId)
            return (
              <li key={c.userId} className="delivery-credits__row" data-readonly>
                <div className="delivery-credits__who">
                  <Avatar src={user(c.userId)?.photoUrl ?? null} name={person} size="sm" />
                  <span className="delivery-credits__name">
                    <span className="delivery-review__label" title={person}>
                      {person}
                    </span>
                    {role && <span className="squad-page__muted">{role}</span>}
                  </span>
                </div>
                <div className="delivery-credits__part">
                  <p className={c.part ? 'squad-page__text' : 'squad-page__muted'}>{c.part || 'Sem crédito nesta entrega.'}</p>
                </div>
              </li>
            )
          })}
        </ul>
        {delivery.context && (
          <p className="squad-page__text delivery-review__context">
            <span className="delivery-review__label">Contexto do capitão: </span>
            {delivery.context}
          </p>
        )}
      </DeliverySection>

      <DecisionHistory state={state} delivery={delivery} defaultOpen />
    </div>
  )
}
