import { CalendarClock, ExternalLink, FileText, FolderGit2, GitPullRequest, Gauge, Layers } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { Textarea } from '@/components/ui/textarea'
import { RequestBrief } from '@/modules/panel-app/components/request-brief'
import { useActionRunner } from '@/hooks/use-action-runner'
import { labelOf, STARTING_POINTS } from '@/lib/member-profile'
import { useDb, type OfferDeclineReason, type ValidationRequest } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import { evaluationCriterion, offerExpiresAt, OFFER_DECLINE_REASONS, RECORD_DAYS } from '@/mocks/validation'
import { acceptValidationRequest, declineValidationRequest } from '../actions'
import { ContestationContext } from './contestation-context'
import './offer-panel.css'

/**
 * An offered request read in full before deciding: what to validate, the project and the deliveries
 * with their pull requests. Accepting opens the record; declining needs a reason and sends it on.
 */
export function OfferPanel({ request, onClose }: { request: ValidationRequest | undefined; onClose: (declined?: boolean) => void }) {
  return (
    <Dialog open={!!request} onOpenChange={(open) => !open && onClose()}>
      {request && <OfferContent key={request.id} request={request} onClose={onClose} />}
    </Dialog>
  )
}

function OfferContent({ request, onClose }: { request: ValidationRequest; onClose: (declined?: boolean) => void }) {
  const state = useDb((s) => s)
  const navigate = useNavigate()
  const { run, pending, error } = useActionRunner()
  const [declining, setDeclining] = useState(false)
  const [reason, setReason] = useState<OfferDeclineReason | null>(null)
  const [note, setNote] = useState('')

  const userId = state.session?.userId ?? ''
  const member = state.users.find((u) => u.id === request.memberId)
  const project = state.projects.find((p) => p.id === request.projectId)
  const criterion = evaluationCriterion(state, request)
  const deliveries = state.deliveries.filter((d) => request.deliveryIds.includes(d.id))
  const answerBy = new Date(offerExpiresAt(request)).toISOString()
  const levels = project?.expectedLevel.map((level) => labelOf(STARTING_POINTS, level)).join(', ')

  const accept = () => run(() => acceptValidationRequest(userId, request.id), () => navigate(`/app/validation/queue/${request.id}`))
  const decline = () => run(() => declineValidationRequest(userId, request.id, { reason, note }), () => onClose(true))

  return (
    <DialogContent
      placement="side"
      title={declining ? 'Recusar pedido' : 'Pedido de validação'}
      description={declining ? 'O pedido volta para a fila e vai para outro validador. Só a staff lê o motivo.' : undefined}
      footer={
        <div className="offer-panel__footer">
          <FormMessage tone="error">{error}</FormMessage>
          <div className="offer-panel__actions">
            {declining ? (
              <>
                <Button variant="secondary" disabled={pending} onClick={() => setDeclining(false)}>
                  Voltar ao pedido
                </Button>
                <Button variant="danger" loading={pending} disabled={!reason} onClick={decline}>
                  Recusar pedido
                </Button>
              </>
            ) : (
              <>
                <Button variant="secondary" disabled={pending} onClick={() => setDeclining(true)}>
                  Recusar
                </Button>
                <Button loading={pending} onClick={accept}>
                  Aceitar e validar
                </Button>
              </>
            )}
          </div>
        </div>
      }
    >
      {declining ? (
        <div className="offer-panel__decline">
          <h3 id="offer-decline-reason">Motivo da recusa</h3>
          <RadioCards aria-labelledby="offer-decline-reason" value={reason ?? ''} onValueChange={(value) => value && setReason(value as OfferDeclineReason)}>
            {Object.entries(OFFER_DECLINE_REASONS).map(([value, label]) => (
              <RadioCard key={value} value={value} label={label} />
            ))}
          </RadioCards>
          <Field
            id="offer-decline-note"
            label={reason === 'other' ? 'Conte o motivo' : 'Detalhe'}
            required={reason === 'other'}
            hint={reason === 'knows-member' ? 'Vira uma declaração de conflito: você não recebe mais pedidos deste membro.' : 'Opcional. Só a staff lê.'}
          >
            <Textarea id="offer-decline-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
        </div>
      ) : (
        <div className="offer-panel">
          <header className="offer-panel__member">
            <Avatar src={member?.photoUrl ?? null} name={member?.name ?? ''} size="lg" />
            <div>
              <strong title={member?.name}>{member?.name}</strong>
              <span>Pedido em {formatDate(request.createdAt)}</span>
            </div>
            {criterion && <Badge variant="comp">{criterion.competency}</Badge>}
          </header>

          <ContestationContext request={request} />

          {request.brief ? <RequestBrief brief={request.brief} /> : <section className="offer-panel__section" aria-labelledby="offer-what">
            <h3 id="offer-what">
              <FileText size={18} aria-hidden />O que validar
            </h3>
            <p>{criterion?.description}</p>
          </section>}

          <dl className="offer-panel__facts">
            <div>
              <dt>
                <Layers size={16} aria-hidden />
                Projeto
              </dt>
              <dd title={project?.name}>{project?.name}</dd>
            </div>
            <div>
              <dt>
                <Gauge size={16} aria-hidden />
                Nível esperado
              </dt>
              <dd title={levels}>{levels}</dd>
            </div>
            <div>
              <dt>
                <CalendarClock size={16} aria-hidden />
                Responda até
              </dt>
              <dd>{formatDate(answerBy)}</dd>
            </div>
          </dl>

          <section className="offer-panel__section" aria-labelledby="offer-content">
            <h3 id="offer-content">
              <FolderGit2 size={18} aria-hidden />O que você vai analisar
            </h3>
            {project?.goal && <p>{project.goal}</p>}
            <ul className="offer-panel__items">
              {project?.repository && (
                <li>
                  <a href={project.repository.url} target="_blank" rel="noreferrer">
                    <FolderGit2 size={18} aria-hidden />
                    <span>
                      <strong>Repositório do projeto</strong>
                      <code>{project.repository.fullName}</code>
                    </span>
                    <ExternalLink size={16} aria-hidden />
                  </a>
                </li>
              )}
              {deliveries.flatMap((delivery) =>
                delivery.evidence.map((evidence) => (
                  <li key={`${delivery.id}-${evidence.ref}`}>
                    <a href={evidence.url} target="_blank" rel="noreferrer">
                      <GitPullRequest size={18} aria-hidden />
                      <span>
                        <strong title={delivery.title}>{delivery.title}</strong>
                        <code>{evidence.ref}</code>
                      </span>
                      <ExternalLink size={16} aria-hidden />
                    </a>
                  </li>
                )),
              )}
            </ul>
            {deliveries
              .filter((d) => d.context)
              .map((d) => (
                <p key={d.id} className="offer-panel__context">
                  <strong>Contexto do capitão.</strong> {d.context}
                </p>
              ))}
          </section>

          <p className="offer-panel__note">Ao aceitar, você tem {RECORD_DAYS} dias para registrar a validação.</p>
        </div>
      )}
    </DialogContent>
  )
}
