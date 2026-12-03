import { Field } from '@/components/field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { ProjectEndRequest } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import './end-request-decision.css'

/**
 * The staff's decision on a captain's request to end the project: what was asked, the refusal reason and the
 * two buttons. The squad page and Pedidos both use it; the page runs `decideProjectEnd` and shows the result.
 */
export function EndRequestDecision({
  request,
  requesterName,
  refusal,
  onRefusalChange,
  pending,
  onDecide,
}: {
  request: ProjectEndRequest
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
      <Field id={`end-refusal-${request.id}`} label="Motivo da recusa" hint="Obrigatório para recusar; o capitão lê.">
        <Input id={`end-refusal-${request.id}`} value={refusal} onChange={(e) => onRefusalChange(e.target.value)} />
      </Field>
      <div className="end-request-decision__actions">
        <Button variant="secondary" disabled={pending} onClick={() => onDecide('refused')}>
          Recusar
        </Button>
        <Button variant="danger" loading={pending} onClick={() => onDecide('approved')}>
          Aprovar e encerrar
        </Button>
      </div>
    </div>
  )
}
