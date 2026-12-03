import { MessageSquareWarning } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { ValidationRecord } from '@/components/validation/validation-record'
import { useDb, type ValidationRequest } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import { contestationOf } from '@/mocks/validation'
import './contestation-context.css'

/**
 * A request that answers a contestation: the points the member disagrees with, why, and the contested
 * record, so whoever takes it (the same validator or another) knows where to look again.
 */
export function ContestationContext({ request }: { request: ValidationRequest }) {
  const state = useDb((s) => s)
  const contestation = contestationOf(state, request)
  const contested = state.validations.find((v) => v.id === request.supersedesId)
  if (!contestation || !contested) return null
  const userId = state.session?.userId
  const project = state.projects.find((p) => p.id === contested.projectId)
  const someoneElse = contested.validatorId !== userId
  const intro =
    contestation.round === 2
      ? 'A staff decidiu que a validação precisa de um novo olhar. Registre um retorno novo; o anterior continua no histórico.'
      : someoneElse
        ? `Você assume a contestação de uma validação feita por ${contested.validator.name}. Leia o retorno original e o que o membro contestou antes de registrar o seu.`
        : 'O membro contestou a sua validação e pediu que você avalie de novo. Revise os pontos abaixo; o registro anterior continua no histórico.'

  return (
    <section className="contestation-context" aria-labelledby="contestation-context-title">
      <header className="contestation-context__header">
        <MessageSquareWarning size={18} aria-hidden />
        <h3 id="contestation-context-title">Contestação</h3>
        <Badge>{contestation.round === 2 ? 'Decisão da staff' : `Em ${formatDate(contestation.createdAt)}`}</Badge>
      </header>
      <p>{intro}</p>
      {contestation.points.length > 0 && (
        <div className="contestation-context__block">
          <strong>Pontos contestados</strong>
          <ul>
            {contestation.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="contestation-context__block">
        <strong>Motivo do membro</strong>
        <p>{contestation.reason}</p>
      </div>
      <Collapsible className="contestation-context__record">
        <CollapsibleTrigger className="contestation-context__trigger">Ver a validação contestada</CollapsibleTrigger>
        <CollapsibleContent>
          <ValidationRecord validation={contested} projectName={project?.name} showHistory={false} />
        </CollapsibleContent>
      </Collapsible>
    </section>
  )
}
