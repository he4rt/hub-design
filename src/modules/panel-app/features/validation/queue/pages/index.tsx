import { FileText, Layers, ListChecks, Settings, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { useDebugActions } from '@/debug/use-debug-actions'
import { db, newId, useDb, type ValidationRequest } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import { distribute, evaluationCriterion, isActiveValidator, OFFER_DAYS, RECORD_DAYS, VALIDATOR_WINDOW } from '@/mocks/validation'
import { OfferPanel } from '../components/offer-panel'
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
  const offers = mine.filter((r) => r.status === 'offered')
  const accepted = mine.filter((r) => r.status === 'assigned')
  const open = offers.find((r) => r.id === searchParams.get('pedido'))
  const queued = state.validationQueueSize ?? state.validationRequests.filter((r) => r.status === 'queued').length

  const openOffer = (id: string) => setSearchParams({ pedido: id })
  const closeOffer = () => setSearchParams({}, { replace: true })

  useDebugActions('Fila do validador', [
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
              criterionId: ['ec1', 'ec2', 'ec3'][i % 3],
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
    { label: 'Entrar como Diego (validador)', run: () => db.set((s) => ({ ...s, session: { userId: 'u9' } })) },
    { label: 'Entrar como Ana (não validadora)', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' } })) },
  ])

  if (!isActiveValidator(state, userId)) return <NotFound />

  return (
    <div className="validation-page">
      <PageHeader
        title="Fila do validador"
        description="Leia cada pedido antes de aceitar ou recusar. Uma recusa devolve o pedido à fila."
        actions={
          <Button asChild variant="secondary">
            <Link viewTransition to="/app/validation/queue/settings">
              <Settings size={16} aria-hidden />
              Configurações
            </Link>
          </Button>
        }
      />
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
        <span>
          {offered
            ? `Oferecido em ${formatDate(request.offeredAt ?? request.createdAt)}`
            : `Registre até ${formatDate(new Date(Date.parse(request.assignedAt ?? request.createdAt) + RECORD_DAYS * 86_400_000).toISOString())}`}
        </span>
      </div>
      <span className="validator-queue__chips">
        <Badge variant="comp">{evaluationCriterion(state, request)?.competency}</Badge>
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
