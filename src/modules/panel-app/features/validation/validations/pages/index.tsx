import { ChevronDown, CircleHelp, Code2, Hourglass, Layers, MessageSquareText, Target } from 'lucide-react'
import { Link } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { StateChip } from '@/components/state-chip'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card, CardHeader } from '@/components/ui/card'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { AREAS, labelOf } from '@/lib/member-profile'
import { db, newId, useDb, type ValidationRequest } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import { requestFocus } from '@/mocks/validation'
import { ValidationHeader } from '@/modules/panel-app/components/validation-header'
import { RequestValidationButton } from '@/modules/panel-app/components/request-validation-button'
import { useAccount } from '@/modules/panel-app/hooks/use-account'
import { CONTRIBUTION_KINDS } from '@/modules/panel-app/lib/validation-request'
import { cancelValidationRequest } from '../../requests/actions'
import { NominationInvites } from '../../nominations/components/nomination-invites'
import { requestProgress } from '@/mocks/validation-nominations'
import { hasOpenContestation } from '../actions'
import '@/components/validation/validation-page.css'
import './index.css'

/** Debug examples have their own request, never completing or changing the member's real one. */
function receiveExamples(memberId: string, insufficient = false, count = 1) {
  db.set((s) => {
    const delivery = s.deliveries.find((d) => d.status === 'accepted' && d.credits.some((c) => c.userId === memberId))
    if (!delivery) throw new Error('Entre como um membro com entrega aceita para gerar o exemplo.')
    const evidenceRef = delivery.evidence[0]?.ref ?? delivery.title
    const requests: ValidationRequest[] = Array.from({ length: count }, () => ({
      id: newId(), memberId, projectId: delivery.projectId, deliveryIds: [delivery.id], criterionId: null,
      brief: {
        contributionKinds: ['logic', 'tests'], area: 'back-end', topics: ['Regras de negócio', 'Testes'],
        contribution: 'Implementei as regras da entrega e os testes do fluxo principal.',
        question: 'Os testes do fluxo principal são suficientes? Como tratar os cenários em que uma integração falha?',
        reference: evidenceRef,
      },
      status: 'recorded', validatorId: 'u9', assignedAt: null, conflicts: [], createdAt: new Date().toISOString(),
    }))
    return {
      ...s,
      validationRequests: [...s.validationRequests, ...requests],
      validations: [...s.validations, ...requests.map((request) => ({
        id: newId(), requestId: request.id, memberId, validatorId: 'u9', projectId: delivery.projectId,
        validator: { name: 'Diego Ramos', jobTitle: 'Engenheiro de software', company: 'Empresa Exemplo' },
        competency: requestFocus(s, request), context: `Exemplo do painel de debug para a entrega: ${delivery.title}.`,
        contribution: 'Separou as regras da integração e cobriu o fluxo principal com testes.',
        answer: insufficient
          ? 'As referências não mostram os cenários de falha da integração. Inclua os testes e suas saídas para permitir uma análise desses casos.'
          : 'O fluxo principal é um bom começo, mas não cobre falhas de integração. Simule timeout, resposta inválida e indisponibilidade, verificando a orientação exibida em cada caso.',
        strengths: [{ text: 'O fluxo principal tem cenários reproduzíveis.', evidenceRef }],
        improvements: [{ text: 'Falta evidência dos caminhos de falha.', evidenceRef, suggestion: 'Adicione testes independentes para timeout e indisponibilidade.' }],
        conflictOfInterest: { declared: false, description: '' }, insufficientEvidence: insufficient,
        status: 'recorded' as const, review: null, recordedAt: new Date().toISOString(), readAt: null,
        published: false, publishedAt: null, supersedesId: null,
      }))],
    }
  })
}

/** The member's requests and validations; each one is published or kept private by the member. */
export default function Index() {
  const account = useAccount()
  const state = useDb((s) => s)
  const { run, pending, error } = useActionRunner()
  const memberId = account?.id ?? ''
  const requests = state.validationRequests.filter(
    (r) => r.memberId === memberId && (r.status === 'queued' || r.status === 'offered' || r.status === 'assigned'),
  )
  const validations = state.validations
    .filter((v) => v.memberId === memberId && v.status === 'recorded')
    .sort((a, b) => (b.recordedAt ?? '').localeCompare(a.recordedAt ?? ''))

  useDebugActions('Minhas validações', [
    { label: 'Receber validação', run: () => receiveExamples(memberId) },
    {
      label: 'Receber validação com evidência insuficiente',
      run: () => receiveExamples(memberId, true),
    },
    {
      label: 'Gerar 20 validações',
      run: () => receiveExamples(memberId, false, 20),
    },
    { label: 'Entrar como Ana', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' } })) },
    {
      label: 'Pedido numa área sem validador',
      run: () =>
        db.set((s) => {
          const request = s.validationRequests.find((r) => r.memberId === memberId && r.brief && ['queued', 'offered', 'assigned'].includes(r.status))
          if (!request?.brief) return s
          const area = request.brief.area
          return {
            ...s,
            validationRequests: s.validationRequests.map((r) => (r.id === request.id ? { ...r, status: 'queued' as const, validatorId: null, offeredAt: null, assignedAt: null } : r)),
            validators: s.validators.map((v) => ({ ...v, approvedAreas: v.approvedAreas.filter((x) => x !== area) })),
          }
        }),
    },
  ])

  return (
    <div className="validation-page">
      <ValidationHeader
        actions={
          <RequestValidationButton />
        }
      />

      <NominationInvites memberId={memberId} />

      <section className="validations">
        <header className="validations__heading">
          <h2>Recebidas ({validations.length})</h2>
          <span className="validation-page__muted">Retornos sobre sua contribuição e as dúvidas dos seus pedidos.</span>
        </header>
        <div className="validations__content">
          {validations.length === 0 ? (
            <p className="validations__empty">Nenhuma validação ainda. Elas chegam aqui, privadas, quando um validador registra.</p>
          ) : (
            <ul className="validations__requests">
              {validations.map((v) => {
                const request = state.validationRequests.find((r) => r.id === v.requestId)
                const project = state.projects.find((p) => p.id === v.projectId)
                return (
                  <li key={v.id}>
                    <Collapsible asChild>
                      <Card className="validations__request validations__received" aria-labelledby={`received-${v.id}`}>
                        <CardHeader className="validations__request-header">
                          <h3>
                            <CollapsibleTrigger className="validations__card-trigger">
                              <MessageSquareText size={22} aria-hidden className="validations__request-icon" />
                              <span className="validations__request-heading">
                                <span className="validations__request-title" id={`received-${v.id}`} title={project?.name ?? v.competency}>
                                  {project?.name ?? v.competency}
                                </span>
                                <span className="validations__request-meta">Recebida em {formatDate(v.recordedAt)}</span>
                              </span>
                              <span className="validation-page__chips">
                                {hasOpenContestation(state.contestations, v.id) ? (
                                  <StateChip entity="contestation" state="open" />
                                ) : v.insufficientEvidence ? (
                                  <StateChip entity="validation" state="insufficient-evidence" />
                                ) : v.readAt === null ? (
                                  <StateChip entity="validation-publication" state="unread" />
                                ) : (
                                  <StateChip entity="validation" state="recorded" />
                                )}
                              </span>
                              <ChevronDown size={18} aria-hidden className="validations__chevron" />
                            </CollapsibleTrigger>
                          </h3>
                        </CardHeader>
                        <CollapsibleContent className="validations__card-content">
                          <div className="validations__card-body">
                            <div className="validation-page__chips" aria-label="Detalhes da validação">
                              <Badge variant="comp">{request?.brief ? labelOf(AREAS, request.brief.area) : v.competency}</Badge>
                              {request?.brief?.topics.map((topic) => (
                                <Badge key={topic} variant="comp">
                                  {topic}
                                </Badge>
                              ))}
                              <StateChip entity="validation-publication" state={v.published ? 'published' : 'private'} />
                            </div>
                            <dl className="validations__request-preview">
                              <div>
                                <dt>
                                  <CircleHelp size={18} aria-hidden />
                                  {request?.brief ? 'Sua dúvida' : 'Contribuição observada'}
                                </dt>
                                <dd className="validations__request-excerpt" title={request?.brief?.question ?? v.contribution}>
                                  {request?.brief?.question ?? v.contribution}
                                </dd>
                              </div>
                              <div>
                                <dt>
                                  <MessageSquareText size={18} aria-hidden />
                                  {v.answer ? 'Resposta do validador' : 'Contexto da análise'}
                                </dt>
                                <dd className="validations__request-excerpt" title={v.answer ?? v.context}>
                                  {v.answer ?? v.context}
                                </dd>
                              </div>
                            </dl>
                            <footer className="validations__received-footer">
                              <div className="validations__author">
                                <Avatar name={v.validator.name} src={null} size="sm" />
                                <span title={v.validator.name}>{v.validator.name}</span>
                              </div>
                              <Button asChild variant="secondary" size="sm">
                                <Link viewTransition to={`/app/validation/${v.id}`}>
                                  Ler avaliação
                                </Link>
                              </Button>
                            </footer>
                          </div>
                        </CollapsibleContent>
                      </Card>
                    </Collapsible>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </section>

      <section className="validations">
        <header className="validations__heading">
          <h2>Pedidos ({requests.length})</h2>
          <span className="validation-page__muted">
            Pedidos que ainda não viraram validação. Validadores são voluntários, sem prazo prometido.
          </span>
        </header>
        <div className="validations__content">
          {requests.length === 0 ? (
            <div className="validations__empty" data-variant="action">
              <p>Nenhum pedido aberto. Peça validação a partir de uma entrega aceita no seu squad.</p>
              <RequestValidationButton variant="secondary" />
            </div>
          ) : (
            <ul className="validations__requests">
              {requests.map((r) => (
                <li key={r.id}>
                  <Collapsible asChild>
                    <Card className="validations__request" aria-labelledby={`request-${r.id}`}>
                      <CardHeader className="validations__request-header">
                        <h3>
                          <CollapsibleTrigger className="validations__card-trigger">
                            <Code2 size={22} aria-hidden className="validations__request-icon" />
                            <span className="validations__request-heading">
                              <span className="validations__request-title" id={`request-${r.id}`} title={requestFocus(state, r)}>
                                {requestFocus(state, r)}
                              </span>
                              <span className="validations__request-meta">
                                <span>Projeto {state.projects.find((p) => p.id === r.projectId)?.name}</span>
                                <span>Pedido em {formatDate(r.createdAt)}</span>
                              </span>
                            </span>
                            <span className="validation-page__chips">
                              <StateChip entity="validation-progress" state={requestProgress(r)} />
                            </span>
                            <ChevronDown size={18} aria-hidden className="validations__chevron" />
                          </CollapsibleTrigger>
                        </h3>
                      </CardHeader>
                      <CollapsibleContent className="validations__card-content">
                        <div className="validations__card-body">
                          {r.brief && (
                            <>
                              <dl className="validations__request-preview">
                                <div>
                                  <dt>
                                    <Layers size={18} aria-hidden />O que fez
                                  </dt>
                                  <dd className="validations__request-kinds">
                                    {r.brief.contributionKinds
                                      .map((kind) => CONTRIBUTION_KINDS.find((option) => option.value === kind)?.label ?? kind)
                                      .join(', ')}
                                  </dd>
                                  <dd className="validations__request-excerpt" title={r.brief.contribution}>
                                    {r.brief.contribution}
                                  </dd>
                                </div>
                                <div>
                                  <dt>
                                    <CircleHelp size={18} aria-hidden />
                                    Dúvida que quer esclarecer
                                  </dt>
                                  <dd className="validations__request-excerpt" title={r.brief.question}>
                                    {r.brief.question}
                                  </dd>
                                </div>
                              </dl>
                              <div className="validations__request-focus">
                                <h4>
                                  <Target size={18} aria-hidden />
                                  Focos da validação
                                </h4>
                                <div className="validation-page__chips">
                                  <Badge variant="comp">{labelOf(AREAS, r.brief.area)}</Badge>
                                  {r.brief.topics.map((topic) => (
                                    <Badge key={topic} variant="comp" title={topic}>
                                      {topic}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            </>
                          )}
                          {!r.brief && <p className="validation-page__muted">Este pedido não tem um resumo detalhado.</p>}
                          {requestProgress(r) === 'awaiting-other-validator' && !r.unservedArea && (
                            <Callout icon={<Hourglass size={16} aria-hidden />}>
                              Seu pedido aguarda outro validador. Ele segue na frente da fila e você não precisa fazer nada.
                            </Callout>
                          )}
                          {r.status === 'queued' && r.unservedArea && (
                            <Callout icon={<Hourglass size={16} aria-hidden />}>
                              Ainda não há validador disponível em {labelOf(AREAS, r.unservedArea)}, nem quem tenha essa área como secundária. Seu pedido continua na fila, na mesma posição, e vai para a primeira pessoa habilitada nessa área.
                            </Callout>
                          )}
                          {r.status === 'queued' && (
                            <footer className="validations__request-actions">
                              <Button variant="ghost" disabled={pending} onClick={() => run(() => cancelValidationRequest(memberId, r.id))}>
                                Cancelar pedido
                              </Button>
                            </footer>
                          )}
                        </div>
                      </CollapsibleContent>
                    </Card>
                  </Collapsible>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <FormMessage tone="error">{error}</FormMessage>
    </div>
  )
}
