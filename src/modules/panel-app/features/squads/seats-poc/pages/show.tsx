import { ArrowRightLeft, Clock, Lock, Plus, Scale, UserMinus, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { TrailLog, TrailLogItem } from '@/components/ui/trail-log'
import { useDebugActions } from '@/debug/use-debug-actions'
import { FullStackSeat, ReservedWithdrawal, SimultaneousOffers } from '../components/offer-flows'
import '../../squads/components/squad-page.css'
import './show.css'

/*
 * Design POC of the captain's flows while a project runs (docs: "Squads: proposta ao time"): a seat opens
 * and the Hub points to the first of the waitlist, an accepted contestation, the GitHub invite, adjusting
 * the seats and changing the criteria. Local state only: no action, no store.
 */

const ROLES = ['Back-end', 'Front-end', 'Full-stack', 'Mobile'] as const
type Role = (typeof ROLES)[number]
type Seat = { rowId: string; role: Role; who: string | null; reserved?: string }
type Event = { id: string; tone: 'success' | 'move' | 'warning' | 'past'; title: string; meta: string }

type Opening = 'inactivity' | 'transfer'
type State = {
  opening: Opening
  /** Index of the person the Hub points to in the Front-end waitlist; past the end, the list is empty. */
  pointed: number
  offer: 'none' | 'sent'
  declining: boolean
  contest: 'before' | 'after'
  invite: 'pending' | 'resent' | 'declined' | 'released'
  seats: Seat[]
  seatsSaved: boolean
  /** Ana has an offer for a Front-end seat: its criteria stay locked until she answers (Sther, rule 5). */
  offerInProgress: boolean
  log: Event[]
}

const row = () => crypto.randomUUID()
const MAX = 8

const WAITLIST = [
  { name: 'Ana Souza', since: '20/11', met: 'Atendeu 3 de 4 critérios na versão 2.' },
  { name: 'Diego Ramos', since: '21/11', met: 'Atendeu 2 de 4 critérios na versão 2.' },
]

const SEATS: Seat[] = [
  { rowId: 'bruno', role: 'Back-end', who: 'Bruno Lima' },
  { rowId: 'carla', role: 'Back-end', who: 'Carla Mendes' },
  { rowId: 'lara', role: 'Back-end', who: 'Lara Nunes' },
  { rowId: 'gustavo', role: 'Front-end', who: 'Gustavo Reis' },
  { rowId: 'ana', role: 'Front-end', who: null, reserved: 'Ana Souza, até 02/12' },
  { rowId: 'free-1', role: 'Full-stack', who: null },
]

const CRITERIA: Record<'Back-end' | 'Front-end', string[]> = {
  'Back-end': ['Modela regra de negócio com teste em Pest', 'Explica as escolhas no PR', 'Já revisou um PR de outra pessoa'],
  'Front-end': ['Monta telas em Livewire a partir do design', 'Escreve teste de componente', 'Explica as escolhas no PR', 'Cuida de acessibilidade básica'],
}

const base: State = {
  opening: 'inactivity',
  pointed: 0,
  offer: 'none',
  declining: false,
  contest: 'before',
  invite: 'pending',
  seats: SEATS,
  seatsSaved: false,
  offerInProgress: true,
  log: [],
}

/** Each scenario opens directly from the POC index (`?cenario=`), on its tab. */
const SCENARIOS: Record<string, { tab: string; state: Partial<State> }> = {
  'lugar-abriu': { tab: 'seat', state: {} },
  transferencia: { tab: 'seat', state: { opening: 'transfer' } },
  'contestacao-antes': { tab: 'contest', state: { contest: 'before' } },
  'contestacao-depois': { tab: 'contest', state: { contest: 'after' } },
  convite: { tab: 'invite', state: {} },
  'convite-reenviado': { tab: 'invite', state: { invite: 'resent' } },
  'convite-desistiu': { tab: 'invite', state: { invite: 'declined' } },
  lugares: { tab: 'seats', state: {} },
  criterios: { tab: 'criteria', state: { offerInProgress: false } },
  'criterios-oferta': { tab: 'criteria', state: {} },
  'full-stack': { tab: 'fullstack', state: {} },
  desistencia: { tab: 'withdrawal', state: {} },
  'ofertas-juntas': { tab: 'together', state: {} },
}

export default function Show() {
  const [params] = useSearchParams()
  const scenario = params.get('cenario') ?? 'lugar-abriu'
  const start = SCENARIOS[scenario] ?? SCENARIOS['lugar-abriu']
  return <Poc key={scenario} tab={start.tab} state={{ ...base, ...start.state }} />
}

function Poc({ tab: startTab, state }: { tab: string; state: State }) {
  const [s, setS] = useState(state)
  const [tab, setTab] = useState(startTab)
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch }))
  const log = (event: Omit<Event, 'id'>) => setS((prev) => ({ ...prev, log: [{ id: row(), ...event }, ...prev.log] }))

  useDebugActions('POC: lugares e lista de espera', [
    { label: 'Recomeçar', run: () => setS(state) },
    { label: 'Lugar abriu por inatividade', run: () => (setS({ ...base, opening: 'inactivity' }), setTab('seat')) },
    { label: 'Lugar abriu por transferência', run: () => (setS({ ...base, opening: 'transfer' }), setTab('seat')) },
    { label: 'Lista de espera vazia', run: () => (set({ pointed: WAITLIST.length, offer: 'none' }), setTab('seat')) },
    { label: 'Contestação aceita antes do início', run: () => (set({ contest: 'before' }), setTab('contest')) },
    { label: 'Contestação aceita com o lugar preenchido', run: () => (set({ contest: 'after' }), setTab('contest')) },
    { label: 'Ana avisou que não vai participar', run: () => (set({ invite: 'declined' }), setTab('invite')) },
    { label: 'Squad com 8 pessoas', run: () => (set({ seats: [...SEATS, { rowId: row(), role: 'Mobile', who: 'Júlia Martins' }] }), setTab('seats')) },
    { label: 'Oferta de Front-end em andamento', run: () => (set({ offerInProgress: true }), setTab('criteria')) },
    { label: 'Full-stack no lugar de Front-end', run: () => setTab('fullstack') },
    { label: 'Desistência com lugar reservado', run: () => setTab('withdrawal') },
    { label: 'Dois lugares livres ao mesmo tempo', run: () => setTab('together') },
  ])

  return (
    <div className="squad-page seats-poc">
      <PageHeader
        title="Lugares e lista de espera"
        description="O que o capitão faz com o projeto rodando. Loja Comunitária, projeto Checkout. Dados de exemplo; nada é gravado."
        parent={{ to: '/app/squads/pocs?papel=capitao', label: 'POCs do Capitão' }}
      />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList variant="segmented" aria-label="Fluxo">
          <TabsTrigger value="seat">Lugar livre</TabsTrigger>
          <TabsTrigger value="contest">Contestação</TabsTrigger>
          <TabsTrigger value="invite">Convite do GitHub</TabsTrigger>
          <TabsTrigger value="seats">Ajustar lugares</TabsTrigger>
          <TabsTrigger value="criteria">Critérios</TabsTrigger>
          <TabsTrigger value="fullstack">Full-stack</TabsTrigger>
          <TabsTrigger value="withdrawal">Desistência</TabsTrigger>
          <TabsTrigger value="together">Ofertas juntas</TabsTrigger>
        </TabsList>
        <div className="seats-poc__grid">
          <div className="seats-poc__col">
            <TabsContent value="seat" className="seats-poc__screen">
              <SeatOpened s={s} set={set} log={log} />
            </TabsContent>
            <TabsContent value="contest" className="seats-poc__screen">
              <ContestAccepted s={s} />
            </TabsContent>
            <TabsContent value="invite" className="seats-poc__screen">
              <GithubInvite s={s} set={set} log={log} />
            </TabsContent>
            <TabsContent value="seats" className="seats-poc__screen">
              <AdjustSeats key={s.seats.length} s={s} set={set} log={log} />
            </TabsContent>
            <TabsContent value="criteria" className="seats-poc__screen">
              <CriteriaVersions s={s} log={log} />
            </TabsContent>
            <TabsContent value="fullstack" className="seats-poc__screen">
              <FullStackSeat log={log} />
            </TabsContent>
            <TabsContent value="withdrawal" className="seats-poc__screen">
              <ReservedWithdrawal log={log} />
            </TabsContent>
            <TabsContent value="together" className="seats-poc__screen">
              <SimultaneousOffers log={log} />
            </TabsContent>
          </div>
          <SquadLog events={s.log} />
        </div>
      </Tabs>
    </div>
  )
}

function SeatOpened({ s, set, log }: { s: State; set: (p: Partial<State>) => void; log: (e: Omit<Event, 'id'>) => void }) {
  const [feedback, setFeedback] = useState('')
  const person = WAITLIST[s.pointed]
  const next = WAITLIST[s.pointed + 1]
  const transfer = s.opening === 'transfer'
  const role = transfer ? 'Back-end' : 'Front-end'

  return (
    <>
      <Callout variant="warning" icon={transfer ? <ArrowRightLeft size={16} aria-hidden /> : <UserMinus size={16} aria-hidden />}>
        {transfer
          ? 'Lara Nunes confirmou a entrada no squad Agenda Aberta e saiu da Loja Comunitária. O lugar de Back-end dela ficou livre.'
          : 'Gustavo Reis ficou 20 dias sem atividade. O lugar de Front-end dele ficou livre; nada sai do histórico dele.'}
      </Callout>

      <Card>
        <CardHeader>
          <h2>Lugar de {role} livre</h2>
          {person && s.offer === 'none' && <Badge variant="warning">Confirmar até 29/11</Badge>}
        </CardHeader>
        {!person ? (
          <p className="squad-page__muted">A lista de espera de {role} está vazia. O lugar fica livre até o próximo projeto, ou até você abrir candidaturas.</p>
        ) : s.offer === 'sent' ? (
          <>
            <Callout icon={<Clock size={16} aria-hidden />}>
              Oferta enviada a {person.name}, com o lugar reservado até 02/12. A pessoa recebe no Hub e por e-mail.
            </Callout>
            <p className="squad-page__muted">Se o prazo passar, a pessoa volta ao fim da lista, e o Hub indica a próxima.</p>
          </>
        ) : (
          <>
            <p className="squad-page__muted">
              O Hub indica a primeira pessoa da lista de espera de {role}. Você confere se ela ainda atende, em até 2 dias. Os 3 dias dela para confirmar só
              começam quando a oferta sai.
            </p>
            <div className="seats-poc__person">
              <Avatar src={null} name={person.name} size="sm" />
              <span className="seats-poc__stack">
                <span className="squad-page__name">{person.name}</span>
                <span className="squad-page__muted">
                  Na lista desde {person.since}. {person.met}
                </span>
              </span>
            </div>
            {s.declining ? (
              <>
                <Field id="seat-feedback" label={`Retorno para ${person.name.split(' ')[0]}`} required hint="Todo mundo recebe o motivo. A pessoa sai da lista de espera.">
                  <Textarea
                    id="seat-feedback"
                    value={feedback}
                    placeholder="O que mudou desde a conferência e o que mostraria isso de novo."
                    onChange={(e) => setFeedback(e.target.value)}
                  />
                </Field>
                <div className="squad-page__actions">
                  <Button
                    variant="danger"
                    disabled={!feedback.trim()}
                    onClick={() => {
                      log({ tone: 'warning', title: `${person.name} saiu da lista de espera de ${role}`, meta: 'Não atende mais. Recebeu o retorno. Hoje.' })
                      setFeedback('')
                      set({ pointed: s.pointed + 1, declining: false })
                    }}
                  >
                    Enviar retorno
                  </Button>
                  <Button variant="ghost" onClick={() => set({ declining: false })}>
                    Voltar
                  </Button>
                </div>
              </>
            ) : (
              <div className="squad-page__actions">
                <Button
                  onClick={() => {
                    log({ tone: 'move', title: `Oferta de ${role} para ${person.name}`, meta: 'Primeira da lista de espera. Vale até 02/12.' })
                    set({ offer: 'sent' })
                  }}
                >
                  Ainda atende: enviar oferta
                </Button>
                <Button variant="secondary" onClick={() => set({ declining: true })}>
                  Não atende mais
                </Button>
              </div>
            )}
          </>
        )}
      </Card>

      <Card>
        <CardHeader>
          <h2>Lista de espera de {role}</h2>
          <span className="squad-page__muted">Só você e a staff veem</span>
        </CardHeader>
        {WAITLIST.slice(s.pointed).length ? (
          <ol className="squad-page__list" aria-label={`Lista de espera de ${role}`}>
            {WAITLIST.slice(s.pointed).map((p, i) => (
              <li key={p.name}>
                <span className="squad-page__row">
                  <span className="squad-page__name">
                    <span className="seats-poc__num">{i + 1}.</span> {p.name}
                  </span>
                  {i === 0 && <Badge variant="info">{s.offer === 'sent' ? 'Lugar reservado' : 'Indicada pelo Hub'}</Badge>}
                </span>
                <span className="squad-page__muted">Na lista desde {p.since}.</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="squad-page__muted">Ninguém na lista.</p>
        )}
        {next && s.offer === 'none' && <p className="squad-page__muted">A ordem é de chegada na lista. Você não pula ninguém.</p>}
      </Card>
    </>
  )
}

function ContestAccepted({ s }: { s: State }) {
  const after = s.contest === 'after'
  return (
    <>
      <Callout icon={<Scale size={16} aria-hidden />}>
        A staff revisou a contestação da Ana Souza e deu razão a ela no critério “Escreve teste de componente”. Ela fica apta, com 3 de 4.
      </Callout>
      <Card>
        <CardHeader>
          <h2>{after ? 'Lugar a mais de Front-end' : 'A candidatura voltou para você'}</h2>
          <Badge variant="info">{after ? 'Reservado para Ana' : 'Para conferir'}</Badge>
        </CardHeader>
        <p className="squad-page__muted">
          {after
            ? 'Os lugares de Front-end já estavam preenchidos. O projeto ganhou um lugar a mais, só para a Ana, e ninguém perde o lugar. Ela tem 3 dias para confirmar. Esse lugar não conta no limite da janela.'
            : 'O projeto ainda não começou. A Ana concorre em igualdade com quem está apto, e você escolhe como nas outras candidaturas, com retorno para todo mundo.'}
        </p>
        <Card variant="inset">
          <span className="squad-page__name">Nota da staff</span>
          <p>O PR he4rt/loja#38 tem teste de componente do carrinho. A conferência não viu esse PR.</p>
        </Card>
        {!after && (
          <div className="squad-page__actions">
            <Button asChild>
              <Link to="/app/squads/admission-poc?cenario=capitao-conferir">Conferir de novo</Link>
            </Button>
          </div>
        )}
        <p className="squad-page__muted">A decisão entra no seu histórico de capitão, que só a staff vê.</p>
      </Card>
    </>
  )
}

function GithubInvite({ s, set, log }: { s: State; set: (p: Partial<State>) => void; log: (e: Omit<Event, 'id'>) => void }) {
  const chip =
    s.invite === 'released'
      ? (['neutral', 'Lugar liberado'] as const)
      : s.invite === 'declined'
        ? (['warning', 'Avisou que não vai'] as const)
        : (['info', 'Convite pendente'] as const)
  return (
    <Card>
      <CardHeader>
        <span className="seats-poc__person">
          <Avatar src={null} name="Ana Souza" size="sm" />
          <span className="seats-poc__stack">
            <span className="squad-page__name">Ana Souza</span>
            <span className="squad-page__muted">Confirmou a entrada como Front-end em 30/11.</span>
          </span>
        </span>
        <Badge variant={chip[0]}>{chip[1]}</Badge>
      </CardHeader>

      {s.invite === 'released' ? (
        <p className="squad-page__muted">O lugar de Front-end ficou livre, e o Hub indica a próxima da lista de espera.</p>
      ) : (
        <>
          <p className="squad-page__muted">
            {s.invite === 'resent'
              ? 'Convite reenviado. Era o único reenvio; vale até 14/12. Se expirar, o lugar fica livre e Ana volta ao fim da lista.'
              : s.invite === 'declined'
                ? 'Ana avisou pelo Hub que não vai participar. Você pode liberar o lugar agora, sem esperar o convite expirar.'
                : 'O convite do time no GitHub vale até 07/12. Ana recebe um lembrete 2 dias antes.'}
          </p>
          <div className="squad-page__actions">
            <Button
              variant="secondary"
              disabled={s.invite !== 'pending'}
              onClick={() => {
                log({ tone: 'move', title: 'Convite do GitHub reenviado para Ana Souza', meta: 'Rafael Costa. Único reenvio, até 14/12.' })
                set({ invite: 'resent' })
              }}
            >
              Reenviar convite
            </Button>
            <Button
              variant="danger"
              disabled={s.invite !== 'declined'}
              title={s.invite !== 'declined' ? 'Só depois que Ana avisar que não vai participar' : undefined}
              onClick={() => {
                log({ tone: 'past', title: 'Lugar de Front-end liberado', meta: 'Ana Souza avisou que não vai participar. Hoje.' })
                set({ invite: 'released' })
              }}
            >
              Liberar o lugar
            </Button>
          </div>
          <p className="squad-page__muted">
            Um reenvio só, a pedido dela ou seu. Liberar antes do prazo só quando ela avisa que não vai.
          </p>
        </>
      )}
    </Card>
  )
}

function AdjustSeats({ s, set, log }: { s: State; set: (p: Partial<State>) => void; log: (e: Omit<Event, 'id'>) => void }) {
  const [seats, setSeats] = useState(s.seats)
  const taken = seats.filter((x) => x.who || x.reserved).length
  const total = seats.length + 1
  const changed = JSON.stringify(seats) !== JSON.stringify(s.seats)

  return (
    <Card>
      <CardHeader>
        <h2>Lugares do Checkout</h2>
        <span className="squad-page__muted">
          <span className="seats-poc__num">{total}</span> de <span className="seats-poc__num">{MAX}</span> pessoas
        </span>
      </CardHeader>
      <p className="squad-page__muted">Lugar ocupado ou reservado não sai. Você muda a função ou remove só os livres.</p>
      <ul className="seats-poc__seats" aria-label="Lugares do projeto">
        <li className="seats-poc__seat">
          <span className="seats-poc__person">
            <Avatar src={null} name="Rafael Costa" size="sm" />
            <span className="seats-poc__stack">
              <span className="squad-page__name">Rafael Costa</span>
              <span className="squad-page__muted">Capitão, você</span>
            </span>
          </span>
          <span className="squad-page__muted seats-poc__fixed">
            <Lock size={14} aria-hidden /> Ocupado
          </span>
        </li>
        {seats.map((seat) => {
          const locked = !!(seat.who || seat.reserved)
          return (
            <li key={seat.rowId} className="seats-poc__seat" data-free={!locked || undefined}>
              <span className="seats-poc__person">
                {seat.who ? <Avatar src={null} name={seat.who} size="sm" /> : <span className="seats-poc__empty" aria-hidden />}
                <span className="seats-poc__stack">
                  <span className="squad-page__name">{seat.who ?? (seat.reserved ? 'Reservado' : 'Livre')}</span>
                  <span className="squad-page__muted">{seat.reserved ?? seat.role}</span>
                </span>
              </span>
              {locked ? (
                <span className="squad-page__muted seats-poc__fixed">
                  <Lock size={14} aria-hidden /> {seat.reserved ? 'Reservado' : 'Ocupado'}
                </span>
              ) : (
                <span className="seats-poc__edit">
                  <ToggleGroup
                    type="single"
                    aria-label="Função do lugar livre"
                    value={seat.role}
                    onValueChange={(v) => v && setSeats((prev) => prev.map((x) => (x.rowId === seat.rowId ? { ...x, role: v as Role } : x)))}
                  >
                    {ROLES.map((r) => (
                      <ToggleGroupItem key={r} value={r}>
                        {r}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label="Remover o lugar livre"
                    onClick={() => setSeats((prev) => prev.filter((x) => x.rowId !== seat.rowId))}
                  >
                    <X size={16} aria-hidden />
                  </Button>
                </span>
              )}
            </li>
          )
        })}
      </ul>
      <div className="squad-page__actions">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={total >= MAX}
          onClick={() => setSeats((prev) => [...prev, { rowId: row(), role: 'Back-end', who: null }])}
        >
          <Plus size={16} aria-hidden /> Adicionar lugar
        </Button>
        <span className="squad-page__muted">
          {total >= MAX ? 'Limite de 8 pessoas, com você.' : `Mínimo: os ${taken + 1} ocupados e reservados, com você.`}
        </span>
      </div>
      <FormMessage tone="success">{s.seatsSaved && !changed ? 'Lugares salvos. A mudança entrou no log do squad.' : ''}</FormMessage>
      <div className="squad-page__actions">
        <Button
          disabled={!changed}
          onClick={() => {
            log({ tone: 'move', title: `Lugares ajustados: ${total} pessoas`, meta: `Rafael Costa. ${seats.length - taken} livres. Hoje.` })
            set({ seats, seatsSaved: true })
          }}
        >
          Salvar lugares
        </Button>
      </div>
    </Card>
  )
}

function CriteriaVersions({ s, log }: { s: State; log: (e: Omit<Event, 'id'>) => void }) {
  const [role, setRole] = useState<'Back-end' | 'Front-end'>('Back-end')
  const [versions, setVersions] = useState({ 'Back-end': 2, 'Front-end': 2 })
  const [lists, setLists] = useState(CRITERIA)
  const [draft, setDraft] = useState<{ rowId: string; text: string }[] | null>(null)
  const [saved, setSaved] = useState('')
  const locked = role === 'Front-end' && s.offerInProgress
  const open = role === 'Back-end' ? 3 : 2
  const items = draft ?? lists[role].map((text) => ({ rowId: text, text }))
  const filled = items.filter((x) => x.text.trim())
  const changed = draft !== null && JSON.stringify(filled.map((x) => x.text)) !== JSON.stringify(lists[role])

  const pick = (r: 'Back-end' | 'Front-end') => (setRole(r), setDraft(null), setSaved(''))

  return (
    <Card>
      <CardHeader>
        <h2>Critérios de cada função</h2>
        <span className="squad-page__muted">Versão {versions[role]}</span>
      </CardHeader>
      <ToggleGroup type="single" aria-label="Função" value={role} onValueChange={(v) => v && pick(v as 'Back-end' | 'Front-end')}>
        <ToggleGroupItem value="Back-end">Back-end</ToggleGroupItem>
        <ToggleGroupItem value="Front-end">Front-end</ToggleGroupItem>
      </ToggleGroup>

      {locked ? (
        <Callout icon={<Lock size={16} aria-hidden />}>
          Há uma oferta de Front-end em andamento: Ana Souza tem até 02/12 para confirmar. Os critérios de Front-end ficam travados até ela responder.
        </Callout>
      ) : (
        <p className="squad-page__muted">
          Mudar cria a versão {versions[role] + 1}. Quem já se candidatou continua conferido pela versão que leu.
        </p>
      )}

      <fieldset className="seats-poc__criteria" disabled={locked || draft === null}>
        <legend className="squad-page__name">{role}</legend>
        {items.map((item, i) => (
          <div key={item.rowId} className="seats-poc__criteria-row">
            <Input
              aria-label={`Critério ${i + 1} de ${role}`}
              value={item.text}
              readOnly={draft === null}
              onChange={(e) => setDraft(items.map((x) => (x.rowId === item.rowId ? { ...x, text: e.target.value } : x)))}
            />
            {draft !== null && (
              <Button type="button" variant="ghost" size="sm" aria-label={`Remover o critério ${i + 1}`} onClick={() => setDraft(items.filter((x) => x.rowId !== item.rowId))}>
                <X size={16} aria-hidden />
              </Button>
            )}
          </div>
        ))}
        {draft !== null && (
          <div>
            <Button type="button" variant="secondary" size="sm" disabled={items.length >= 5} onClick={() => setDraft([...items, { rowId: row(), text: '' }])}>
              <Plus size={16} aria-hidden /> Adicionar critério
            </Button>
          </div>
        )}
      </fieldset>

      {draft !== null && changed && (
        <Callout icon={<Clock size={16} aria-hidden />}>
          {open} pessoas com candidatura aberta para {role} recebem um aviso no Hub e por e-mail com o que mudou. Podem manter ou retirar, sem contar como
          recusa. Se não responderem, a candidatura continua.
        </Callout>
      )}
      <FormMessage tone="success">{saved}</FormMessage>
      <div className="squad-page__actions">
        {draft === null ? (
          <Button variant="secondary" disabled={locked} onClick={() => (setDraft(items), setSaved(''))}>
            Editar critérios de {role}
          </Button>
        ) : (
          <>
            <Button
              disabled={!changed || filled.length === 0}
              onClick={() => {
                const v = versions[role] + 1
                setLists((prev) => ({ ...prev, [role]: filled.map((x) => x.text) }))
                setVersions((prev) => ({ ...prev, [role]: v }))
                setDraft(null)
                setSaved(`Versão ${v} salva. ${open} pessoas foram avisadas.`)
                log({ tone: 'move', title: `Critérios de ${role} na versão ${v}`, meta: `Rafael Costa. ${open} candidaturas abertas avisadas. Hoje.` })
              }}
            >
              Salvar como versão {versions[role] + 1}
            </Button>
            <Button variant="ghost" onClick={() => setDraft(null)}>
              Cancelar
            </Button>
          </>
        )}
      </div>
    </Card>
  )
}

function SquadLog({ events }: { events: Event[] }) {
  return (
    <Card className="seats-poc__log">
      <CardHeader>
        <h2>Log do squad</h2>
      </CardHeader>
      <TrailLog>
        {events.map((e) => (
          <TrailLogItem key={e.id} tone={e.tone} title={e.title} meta={e.meta} />
        ))}
        <TrailLogItem tone="move" title="Critérios de Front-end na versão 2" meta="Rafael Costa. 14/11." />
        <TrailLogItem tone="move" title="Projeto Checkout começou" meta="Previsão de 8 semanas. 06/10." />
      </TrailLog>
    </Card>
  )
}
