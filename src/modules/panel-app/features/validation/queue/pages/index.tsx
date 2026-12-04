import { Bell, FileText, Layers, ListChecks, Settings, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDebugActions } from '@/debug/use-debug-actions'
import { AREAS, labelOf } from '@/lib/member-profile'
import { FEEDBACK_TOPICS } from '@/lib/feedback-topics'
import { db, newId, seedState, useDb, type ValidationRequest } from '@/mocks/db'
import { isPending } from '@/mocks/notifications'
import { formatDate } from '@/mocks/squads'
import { contestationOf, distribute, requestFocus, isActiveValidator, OFFER_DAYS, offerExpiresAt, RECORD_DAYS, recordExpiresAt, VALIDATOR_WINDOW } from '@/mocks/validation'
import { OfferPanel } from '../components/offer-panel'
import { ValidationHistory } from '../components/validation-history'
import { NoticesPanel } from '@/modules/panel-app/components/notices-panel'
import { ValidatorExitSummary } from '@/modules/panel-app/components/validator-exit-summary'
import { ValidatorSuspension } from '@/modules/panel-app/components/validator-suspension'
import '@/components/validation/validation-page.css'
import './index.css'

const STEPS = [
  { title: 'Leia o pedido', text: `Abra cada pedido oferecido e responda em até ${OFFER_DAYS} dias.` },
  { title: 'Aceite ou recuse', text: 'A recusa devolve o pedido à fila, para outro validador.' },
  { title: 'Registre a validação', text: `Até ${RECORD_DAYS} dias depois de aceitar. A vaga libera para o próximo.` },
]

/** The validator's window: offers to read and accept or decline, and the accepted ones to record. */
export default function Index() {
  const state = useDb((s) => s)
  const userId = state.session?.userId ?? ''
  // The open offer lives in the URL, so reloading or going back keeps the panel.
  const [searchParams, setSearchParams] = useSearchParams()
  const mine = state.validationRequests
    .filter((r) => r.validatorId === userId && (r.status === 'offered' || r.status === 'assigned'))
    .sort((a, b) => (a.offeredAt ?? a.createdAt).localeCompare(b.offeredAt ?? b.createdAt))
  const sent = state.validations
    .filter((v) => v.validatorId === userId && v.status !== 'draft')
    .sort((a, b) => (b.recordedAt ?? '').localeCompare(a.recordedAt ?? ''))
  const offers = mine.filter((r) => r.status === 'offered')
  const accepted = mine.filter((r) => r.status === 'assigned' && !sent.some((v) => v.requestId === r.id))
  const tab = searchParams.get('aba') === 'historico' ? 'historico' : 'fila'
  const open = offers.find((r) => r.id === searchParams.get('pedido'))
  const queued = state.validationQueueSize ?? state.validationRequests.filter((r) => r.status === 'queued').length

  // The validation notifications of the bell, also at the side of the validator's screen.
  const [noticesOpen, setNoticesOpen] = useState(false)
  const unreadNotices = state.notifications.filter((n) => n.notifiableId === userId && n.type === 'validation' && isPending(n)).length

  const openOffer = (id: string) => setSearchParams({ pedido: id })
  const closeOffer = () => setSearchParams({}, { replace: true })

  useDebugActions('Fila do validador', [
    {
      label: 'Histórico vazio',
      run: () => {
        db.set((s) => ({ ...s, validations: s.validations.filter((v) => v.validatorId !== userId || v.status === 'draft') }))
        setSearchParams({ aba: 'historico' })
      },
    },
    {
      label: 'Gerar 20 validações no histórico',
      description: 'Registros fictícios para testar a lista, sem publicar no perfil dos membros.',
      run: () => {
        const records = Array.from({ length: 20 }, (_, i) => ({
          ...seedState.validations[0], id: newId(), requestId: newId(), validatorId: userId,
          validator: { name: state.users.find((u) => u.id === userId)?.name ?? '', jobTitle: null, company: null },
          context: 'Registro fictício gerado pelo painel de debug.',
          recordedAt: new Date(Date.now() - i * 86_400_000).toISOString(),
          readAt: null, published: false, publishedAt: null, supersedesId: null,
        }))
        db.set((s) => ({
          ...s,
          validationRequests: [...s.validationRequests, ...records.map((v) => ({ ...seedState.validationRequests[0], id: v.requestId, validatorId: userId, status: 'recorded' as const }))],
          validations: [...s.validations, ...records],
        }))
        setSearchParams({ aba: 'historico' })
      },
    },
    {
      label: 'Membros pedem 4 validações',
      description: 'Até 3 viram ofertas para você; o que sobra fica na fila única.',
      run: () => {
        db.set((s) => ({
          ...s,
          validationRequests: [
            ...s.validationRequests,
            ...Array.from({ length: 4 }, (_, i) => ({
              id: newId(),
              memberId: i % 2 ? 'u7' : 'u2',
              projectId: 'p1',
              deliveryIds: ['d1'],
              criterionId: null,
              brief: {
                contributionKinds: ['tests'],
                contribution: 'Exemplo de debug: escrevi os testes de erro desta entrega.',
                area: validator?.primaryArea ?? 'back-end',
                topics: [FEEDBACK_TOPICS[validator?.primaryArea ?? 'back-end'][i % 3]],
                question: 'Quais cenários faltam para verificar o comportamento da entrega quando a integração falha?',
                reference: 'PR da entrega, cenários de erro.',
              },
              status: 'queued' as const,
              validatorId: null,
              offeredAt: null,
              assignedAt: null,
              declines: [],
              conflicts: [],
              createdAt: new Date(Date.now() - (4 - i) * 60_000).toISOString(),
            })),
          ],
        }))
        distribute()
      },
    },
    { label: 'Abrir a primeira oferta', run: () => offers[0] && openOffer(offers[0].id) },
    {
      label: 'Gerar avisos da validação',
      description: 'Uma oferta nova, um lembrete de prazo e uma oferta que foi para outra pessoa.',
      run: () => {
        const at = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString()
        const notice = (title: string, body: string, hoursAgo: number, read: boolean, expired = false) => ({
          id: newId(), type: 'validation' as const, notifiableId: userId, readAt: read ? at(hoursAgo) : null, createdAt: at(hoursAgo),
          data: { title, body, url: '/app/validation/queue', key: `debug:${newId()}`, ...(expired ? { expiredAt: at(1) } : {}) },
        })
        db.set((s) => ({
          ...s,
          notifications: [
            ...s.notifications,
            notice('Novo pedido para você ler', `Leia e responda em até ${OFFER_DAYS} dias.`, 2, false),
            notice('Falta 1 dia para registrar', `O prazo de ${RECORD_DAYS} dias termina amanhã.`, 20, false),
            notice('Novo pedido para você ler', 'Uma competência de Back-end.', 80, true, true),
          ],
        }))
        setNoticesOpen(true)
      },
    },
    { label: 'Entrar como Diego (validador)', run: () => db.set((s) => ({ ...s, session: { userId: 'u9' } })) },
    { label: 'Entrar como Ana (não validadora)', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' } })) },
    {
      label: 'Simular suspensão de Diego',
      run: () => {
        const now = new Date().toISOString()
        db.set((s) => ({
          ...s,
          session: { userId: 'u9' },
          validators: s.validators.map((v) => v.userId === 'u9' ? { ...v, suspension: { reason: 'Os retornos recentes incluíram comentários sobre a pessoa, em vez de evidências do projeto. Revise a linguagem e apresente sugestões práticas antes de retomar as validações.', by: 'u1', at: now } } : v),
          validationRequests: s.validationRequests.map((r) => r.validatorId === 'u9' && (r.status === 'offered' || r.status === 'assigned') ? { ...r, status: 'queued' as const, validatorId: null, offeredAt: null, assignedAt: null, requeuedAt: now } : r),
          validations: s.validations.filter((v) => v.validatorId !== 'u9' || v.status === 'recorded'),
        }))
        distribute()
      },
    },
    {
      label: 'Reativar Diego (staff)',
      run: () => {
        db.set((s) => ({ ...s, validators: s.validators.map((v) => v.userId === 'u9' ? { ...v, suspension: null } : v) }))
        distribute()
      },
    },
  ])

  const validator = state.validators.find((v) => v.userId === userId)
  const exit = validator?.exit
  if (exit?.decidedAt) return (
    <div className="validation-page"><PageHeader title="Fila do validador" /><ValidatorExitSummary decidedAt={exit.decidedAt} /></div>
  )
  if (validator?.suspension) return (
    <div className="validation-page"><PageHeader title="Fila do validador" /><ValidatorSuspension suspension={validator.suspension} /></div>
  )
  if (!isActiveValidator(state, userId)) return <NotFound />

  return (
    <div className="validation-page">
      <PageHeader
        title="Validações"
        description="Acompanhe seus pedidos e consulte as validações que enviou."
        actions={
          <div className="validator-queue__actions">
            <Button variant="secondary" onClick={() => setNoticesOpen(true)} aria-label={unreadNotices > 0 ? `Avisos, ${unreadNotices} não lidos` : 'Avisos'}>
              <Bell size={16} aria-hidden />
              Avisos
              {unreadNotices > 0 && <Badge variant="count" aria-hidden>{unreadNotices}</Badge>}
            </Button>
            <Button asChild variant="secondary">
              <Link viewTransition to="/app/validation/queue/settings">
                <Settings size={16} aria-hidden />
                Configurações
              </Link>
            </Button>
          </div>
        }
      />
      <NoticesPanel open={noticesOpen} onOpenChange={setNoticesOpen} />
      <Tabs className="validator-queue-tabs" value={tab} onValueChange={(value) => setSearchParams(value === 'historico' ? { aba: value } : {})}>
        <TabsList aria-label="Atuação como validador">
          <TabsTrigger value="fila">Fila do validador ({offers.length + accepted.length})</TabsTrigger>
          <TabsTrigger value="historico">Validações enviadas ({sent.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="fila">
          <div className="validator-queue">
            <aside className="validator-queue__aside">
              <Card className="validator-queue__occupancy">
                <span className="validator-queue__label">
                  <Layers size={18} aria-hidden />
                  Sua janela
                </span>
                <span className="validator-queue__stat">
                  {mine.length} de {VALIDATOR_WINDOW} abertas
                </span>
                <Progress value={(mine.length / VALIDATOR_WINDOW) * 100} aria-label="Ocupação da sua janela" />
                <span className="validation-page__muted">
                  {queued === 0 ? 'Ninguém esperando na fila única.' : `${queued} ${queued === 1 ? 'pedido espera' : 'pedidos esperam'} na fila única.`}
                </span>
              </Card>
              <Card className="validator-queue__how">
                <CardHeader>
                  <h2>Como funciona</h2>
                </CardHeader>
                <ol className="validator-queue__steps">
                  {STEPS.map((step) => (
                    <li key={step.title}>
                      <strong>{step.title}</strong>
                      <span>{step.text}</span>
                    </li>
                  ))}
                </ol>
              </Card>
            </aside>

            <div className="validator-queue__lists">
              <RequestList icon={FileText} title={`Pedidos na fila (${offers.length})`} description="Leia e decida se aceita ou recusa." empty="Nenhum pedido esperando sua decisão.">
                {offers.map((r) => (
                  <RequestRow key={r.id} request={r} selected={r.id === open?.id} onOpen={() => openOffer(r.id)} />
                ))}
              </RequestList>
              <RequestList icon={ListChecks} title={`Aceitos para validar (${accepted.length})`} description={`Registre cada um em até ${RECORD_DAYS} dias depois de aceitar.`} empty="Ao aceitar um pedido, ele aparece aqui.">
                {accepted.map((r) => (
                  <RequestRow key={r.id} request={r} selected={false} onOpen={() => openOffer(r.id)} />
                ))}
              </RequestList>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="historico">
          <ValidationHistory validations={sent} />
        </TabsContent>
      </Tabs>
      <OfferPanel request={open} onClose={closeOffer} />
    </div>
  )
}

function RequestList({ icon: Icon, title, description, empty, children }: { icon: LucideIcon; title: string; description: string; empty: string; children: ReactNode[] }) {
  return (
    <Card>
      <header className="validator-queue__list-header">
        <Icon size={20} aria-hidden />
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </header>
      {children.length === 0 ? <p className="validation-page__muted">{empty}</p> : <ul className="validator-queue__list">{children}</ul>}
    </Card>
  )
}

function RequestRow({ request, selected, onOpen }: { request: ValidationRequest; selected: boolean; onOpen: () => void }) {
  const state = useDb((s) => s)
  const member = state.users.find((u) => u.id === request.memberId)
  const draft = state.validations.find((v) => v.requestId === request.id)
  const offered = request.status === 'offered'
  return (
    <li className="validator-queue__row" data-selected={selected || undefined}>
      <Avatar src={member?.photoUrl ?? null} name={member?.name ?? ''} />
      <div className="validator-queue__who">
        <strong title={member?.name}>{member?.name}</strong>
        <span title={offered ? `Responda até ${formatDate(new Date(offerExpiresAt(request)).toISOString())}` : `Registre até ${formatDate(new Date(recordExpiresAt(request)).toISOString())}`}>
          {offered
            ? `Responda até ${formatDate(new Date(offerExpiresAt(request)).toISOString())}`
            : `Registre até ${formatDate(new Date(recordExpiresAt(request)).toISOString())}`}
        </span>
        {request.brief && <span title={request.brief.topics.join(', ')}>{request.brief.topics.join(', ')}</span>}
      </div>
      <span className="validator-queue__chips">
        <Badge variant="comp">{request.brief ? labelOf(AREAS, request.brief.area) : requestFocus(state, request)}</Badge>
        {contestationOf(state, request) && <Badge variant="warning">Contestação</Badge>}
        {draft && <StateChip entity="validation" state={draft.status} />}
      </span>
      {offered ? (
        <Button variant="secondary" size="sm" onClick={onOpen}>
          Ver pedido
        </Button>
      ) : (
        <Button asChild variant="secondary" size="sm">
          <Link to={`/app/validation/queue/${request.id}`}>{draft ? 'Continuar' : 'Validar'}</Link>
        </Button>
      )}
    </li>
  )
}
