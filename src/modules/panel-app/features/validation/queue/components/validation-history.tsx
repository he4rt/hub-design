import { CalendarDays, Eye, History } from 'lucide-react'
import { Link } from 'react-router'
import { StateChip } from '@/components/state-chip'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { ValidationRecord } from '@/components/validation/validation-record'
import { useDb, type Validation } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import './validation-history.css'

/** Author-only history. Reading a record here never marks it read or publishes it for its recipient. */
export function ValidationHistory({ validations }: { validations: Validation[] }) {
  const state = useDb((s) => s)
  return (
    <Card className="validation-history">
      <header className="validation-history__header">
        <History size={22} aria-hidden />
        <div>
          <h2>Seu histórico de validações</h2>
          <p>Consulte os retornos que você enviou aos membros.</p>
        </div>
      </header>
      {validations.length === 0 ? (
        <div className="validation-history__empty">
          <History size={32} aria-hidden />
          <h3>Nenhuma validação enviada ainda</h3>
          <p>Depois de enviar uma validação, você pode consultá-la aqui.</p>
          <Button asChild variant="secondary"><Link to="/app/validation/queue">Ver pedidos na fila</Link></Button>
        </div>
      ) : (
        <ul className="validation-history__list">
          {validations.map((validation) => {
            const member = state.users.find((u) => u.id === validation.memberId)
            const project = state.projects.find((p) => p.id === validation.projectId)
            const inReview = validation.status === 'in-review'
            return (
              <li key={validation.id} className="validation-history__row">
                <Avatar src={member?.photoUrl ?? null} name={member?.name ?? 'Membro'} />
                <div className="validation-history__info">
                  <h3 title={member?.name}>{member?.name ?? 'Membro'}</h3>
                  <p title={validation.competency}>{validation.competency}</p>
                  {project && <span title={project.name}>Projeto {project.name}</span>}
                  {validation.recordedAt && <span className="validation-history__date"><CalendarDays size={14} aria-hidden /><time dateTime={validation.recordedAt}>{formatDate(validation.recordedAt)}</time></span>}
                  {validation.supersedesId && <span>Correção de um registro anterior</span>}
                  {inReview && <StateChip entity="validation" state="in-review" />}
                </div>
                {inReview ? (
                  <Button asChild variant="secondary" size="sm">
                    <Link to={`/app/validation/queue/${validation.requestId}`}><Eye size={16} aria-hidden />Ver envio</Link>
                  </Button>
                ) : (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="secondary" size="sm"><Eye size={16} aria-hidden />Ver validação</Button>
                    </DialogTrigger>
                    <DialogContent placement="side" title={`Validação de ${member?.name ?? 'membro'}`} description="Registro enviado por você. A publicação no perfil é uma escolha do membro." footer={<DialogClose asChild><Button variant="secondary">Fechar</Button></DialogClose>}>
                      <ValidationRecord validation={validation} projectName={project?.name} showHistory={false} />
                    </DialogContent>
                  </Dialog>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
