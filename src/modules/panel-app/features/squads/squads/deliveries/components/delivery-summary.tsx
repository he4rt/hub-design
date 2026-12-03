import type { MockDb, SquadDelivery } from '@/mocks/db'
import { DecisionList, GithubEvidence } from './delivery-parts'
import { DeliverySection } from './delivery-section'
import './delivery-review.css'

const COLLABORATION = { individual: 'Individual', pair: 'Em dupla', group: 'Em grupo' } as const

/** A decided delivery, to read: GitHub, who did what, how they worked and the decisions, each in its section. */
export function DeliverySummary({ state, delivery }: { state: MockDb; delivery: SquadDelivery }) {
  const name = (id: string) => state.users.find((u) => u.id === id)?.name ?? '?'
  return (
    <div className="delivery-review">
      <DeliverySection id={`github-${delivery.id}`} title="No GitHub" subtitle="O PR e as revisões desta tarefa.">
        <GithubEvidence delivery={delivery} />
      </DeliverySection>

      <DeliverySection id={`credits-${delivery.id}`} title="Quem fez o quê" subtitle="A parte de cada pessoa, como ficou registrada.">
        <ul className="delivery-review__rows">
          {delivery.credits.map((c) => (
            <li key={c.userId} className="delivery-review__credit">
              <span className="delivery-review__label">{name(c.userId)}</span>
              <span className="squad-page__text">{c.part || 'Sem parte registrada.'}</span>
            </li>
          ))}
        </ul>
      </DeliverySection>

      <DeliverySection id={`collab-${delivery.id}`} title="Colaboração" subtitle="Vem de quem escreveu o PR.">
        <ul className="delivery-review__rows">
          <li className="delivery-review__credit">
            <span className="delivery-review__label">Como foi feita</span>
            <span>{COLLABORATION[delivery.collaboration]}</span>
          </li>
          {delivery.context && (
            <li className="delivery-review__credit">
              <span className="delivery-review__label">Contexto do capitão</span>
              <span className="squad-page__text">{delivery.context}</span>
            </li>
          )}
        </ul>
      </DeliverySection>

      <DeliverySection id={`history-${delivery.id}`} title="Histórico de decisões" subtitle="Cada decisão fica registrada.">
        <DecisionList state={state} delivery={delivery} />
      </DeliverySection>
    </div>
  )
}
