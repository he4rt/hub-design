import { ExternalLink } from 'lucide-react'
import type { MockDb, SquadDelivery } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import './delivery-review.css'

const EVIDENCE_KIND = { 'pull-request': 'Pull request', commit: 'Commit', review: 'Revisão' } as const

/** The GitHub references of a delivery, one per row: what it is and the reference in mono. */
export function GithubEvidence({ delivery }: { delivery: SquadDelivery }) {
  if (delivery.evidence.length === 0) return <p className="squad-page__muted">Nenhuma referência do GitHub.</p>
  return (
    <ul className="delivery-review__rows" aria-label="Evidências no GitHub">
      {delivery.evidence.map((e) => (
        <li key={e.ref} className="delivery-review__row">
          <span className="squad-page__muted">{EVIDENCE_KIND[e.kind]}</span>
          <a href={e.url} target="_blank" rel="noreferrer" className="delivery-review__ref" title={e.url}>
            <span>{e.ref}</span>
            <ExternalLink size={14} aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  )
}

/** Every decision on the delivery, oldest first; an old accepted one without the list shows its acceptance. */
export function DecisionList({ state, delivery }: { state: MockDb; delivery: SquadDelivery }) {
  const name = (id: string | null) => state.users.find((u) => u.id === id)?.name ?? 'Staff'
  const entries = delivery.decisions?.length
    ? delivery.decisions
    : delivery.decidedAt && delivery.status !== 'pending'
      ? [{ id: 'last', decision: delivery.status, actorId: delivery.decidedBy, reason: delivery.returnedReason ?? '', at: delivery.decidedAt }]
      : []
  if (entries.length === 0) return <p className="squad-page__muted">Nenhuma decisão ainda.</p>
  return (
    <ul className="delivery-review__rows">
      {entries.map((entry) => (
        <li key={entry.id} className="delivery-review__decision">
          <p className="delivery-review__label">
            {entry.decision === 'accepted' ? 'Aceita' : 'Devolvida'} por {name(entry.actorId)}
          </p>
          <p className="squad-page__muted squad-page__num">{formatDate(entry.at)}</p>
          {entry.reason && <p className="squad-page__text">{entry.reason}</p>}
        </li>
      ))}
    </ul>
  )
}
