import { Field } from '@/components/field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { AcceptanceCriterion, ProjectEndRequest } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import './end-request-decision.css'

/**
 * The staff's check of a captain's request to end the project: the acceptance criteria the captain marked as met,
 * what is missing when the staff returns it, and the two buttons. The squad page and Pedidos both use it; the page runs `decideProjectEnd` and shows the result.
 */
export function EndRequestDecision({
  request,
  criteria,
  requesterName,
  refusal,
  onRefusalChange,
  pending,
  onDecide,
}: {
  request: ProjectEndRequest
  /** The project's acceptance criteria: the staff checks each against the delivered work. */
  criteria: AcceptanceCriterion[]
  requesterName: string
  refusal: string
  onRefusalChange: (value: string) => void
  pending: boolean
  onDecide: (decision: 'approved' | 'refused') => void
}) {
  return (
    <div className="end-request-decision">
      <p className="end-request-decision__text">
        {requesterName} pediu em {formatDate(request.createdAt)}: {request.reason}
      </p>
      <p className="end-request-decision__muted">{request.archiveRepository ? 'Arquivar o repositório.' : 'Manter o repositório aberto.'}</p>
      <ul className="end-request-decision__criteria" aria-label="Critérios de aceite">
        {criteria.map((c) => (
          <li key={c.id}>
            {c.text}
            <span className="end-request-decision__muted"> {request.criteriaMet.includes(c.id) ? 'Marcado como cumprido pelo capitão.' : 'Não marcado.'}</span>
          </li>
        ))}
      </ul>
      <Field id={`end-refusal-${request.id}`} label="O que falta" hint="Obrigatório para devolver; o capitão lê.">
        <Input id={`end-refusal-${request.id}`} value={refusal} onChange={(e) => onRefusalChange(e.target.value)} />
      </Field>
      <div className="end-request-decision__actions">
        <Button variant="secondary" disabled={pending} onClick={() => onDecide('refused')}>
          Devolver ao capitão
        </Button>
        <Button variant="danger" loading={pending} onClick={() => onDecide('approved')}>
          Critérios cumpridos: encerrar
        </Button>
      </div>
    </div>
  )
}
