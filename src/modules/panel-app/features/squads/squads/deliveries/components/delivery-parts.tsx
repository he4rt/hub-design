import { ChevronDown, ExternalLink } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import type { MockDb, SquadDelivery } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import { names } from '../lib/people'
import './delivery-review.css'

/**
 * What GitHub says about the delivery, to read: the PR, the merge, who wrote and who approved it.
 * Plain text in a sunken block, so nothing here looks like a field.
 */
export function GithubFacts({ state, delivery }: { state: MockDb; delivery: SquadDelivery }) {
  const name = (id: string) => state.users.find((u) => u.id === id)?.name ?? '?'
  const prs = state.boardItems.find((i) => i.id === delivery.boardItemId)?.pullRequests.filter((pr) => pr.merged) ?? []
  const refs = delivery.evidence.filter((e) => e.kind === 'pull-request')
  const writers = [...new Set(prs.flatMap((pr) => [pr.authorId, ...pr.coAuthorIds]))]
  const approvers = [...new Set(prs.flatMap((pr) => (pr.reviewerIds ?? []).filter((id) => id !== pr.authorId)))]
  return (
    <dl className="delivery-facts">
      <div>
        <dt>Pull request</dt>
        <dd>
          {refs.length === 0 ? (
            <span className="delivery-facts__none">Nenhuma referência do GitHub.</span>
          ) : (
            refs.map((e) => (
              <a key={e.ref} href={e.url} target="_blank" rel="noreferrer" className="delivery-facts__ref" title={e.url}>
                <span>{e.ref}</span>
                <ExternalLink size={14} aria-hidden />
              </a>
            ))
          )}
        </dd>
      </div>
      <div>
        <dt>Merge</dt>
        <dd>{prs.length > 0 ? 'Feito na main.' : 'Sem merge.'}</dd>
      </div>
      {writers.length > 0 && (
        <div>
          <dt>Escrito por</dt>
          <dd>{names(writers.map(name))}</dd>
        </div>
      )}
      <div>
        <dt>Aprovado por</dt>
        <dd>{approvers.length > 0 ? names(approvers.map(name)) : <span className="delivery-facts__none">Ninguém do time.</span>}</dd>
      </div>
      <div>
        <dt>Chegou em</dt>
        <dd className="squad-page__num">{formatDate(delivery.createdAt)}</dd>
      </div>
    </dl>
  )
}

/** Every decision on the delivery, oldest first; an old accepted one without the list shows its acceptance. */
function decisionsOf(delivery: SquadDelivery) {
  return delivery.decisions?.length
    ? delivery.decisions
    : delivery.decidedAt && delivery.status !== 'pending'
      ? [{ id: 'last', decision: delivery.status, actorId: delivery.decidedBy, reason: delivery.returnedReason ?? '', at: delivery.decidedAt }]
      : []
}

/** The decisions so far, collapsed under one line with their count; nothing when there is none. */
export function DecisionHistory({ state, delivery, defaultOpen = false }: { state: MockDb; delivery: SquadDelivery; defaultOpen?: boolean }) {
  const name = (id: string | null) => state.users.find((u) => u.id === id)?.name ?? 'Staff'
  const entries = decisionsOf(delivery)
  if (entries.length === 0) return null
  return (
    <Collapsible defaultOpen={defaultOpen} className="delivery-history">
      <CollapsibleTrigger className="delivery-history__trigger">
        <span>Histórico de decisões ({entries.length})</span>
        <ChevronDown size={16} aria-hidden className="delivery-history__chevron" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="delivery-history__list">
          {entries.map((entry) => (
            <li key={entry.id}>
              <p className="delivery-review__label">
                {entry.decision === 'accepted' ? 'Aceita' : 'Devolvida'} por {name(entry.actorId)}
                <span className="squad-page__muted squad-page__num"> em {formatDate(entry.at)}</span>
              </p>
              {entry.reason && <p className="squad-page__text">{entry.reason}</p>}
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  )
}
