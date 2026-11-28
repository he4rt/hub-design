import { CalendarClock, FolderCheck, MessageCircle, ShieldCheck, UserRoundX } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card, CardHeader } from '@/components/ui/card'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TrailLog, TrailLogItem } from '@/components/ui/trail-log'
import { useDebugActions } from '@/debug/use-debug-actions'
import './show.css'

/*
 * Design POC of the staff's squad flows still without a screen (docs: "Squads: proposta ao time"): the
 * criteria floor, the succession without a majority of yes, the captain's history, approving a project's
 * closing and the talk before a third extension. Local state only: no action, no store.
 */

type Event = { id: string; tone: 'success' | 'move' | 'warning' | 'past'; title: string; meta: string }
type State = {
  floor: Record<string, boolean>
  floorSaved: boolean
  emptySquad: boolean
  allocated: string | null
  closing: 'requested' | 'approved'
  talk: 'requested' | 'booked' | 'extended'
  log: Event[]
}

const FLOOR = [
  { id: 'entry-test', label: 'Teste de entrada aprovado', hint: 'O Hub confere o merge do teste.' },
  { id: 'github', label: 'GitHub vinculado', hint: 'O Hub confere a conta vinculada.' },
  { id: 'conduct', label: 'Código de conduta aceito', hint: 'O Hub confere o aceite na conta.' },
]

/** Agenda Aberta: Lia left, nobody was subcaptain, Carla volunteered and the yes did not reach a majority. */
const MEMBERS = [
  { id: 'carla', name: 'Carla Mendes', role: 'Back-end', deliveries: 6, note: 'Se indicou; o voto não teve maioria de sim.' },
  { id: 'diego', name: 'Diego Ramos', role: 'Front-end', deliveries: 9, note: 'Não se indicou.' },
  { id: 'julia', name: 'Júlia Martins', role: 'Full-stack', deliveries: 3, note: 'Não se indicou.' },
]

const base: State = {
  floor: { 'entry-test': true, github: true, conduct: true },
  floorSaved: false,
  emptySquad: false,
  allocated: null,
  closing: 'requested',
  talk: 'requested',
  log: [],
}

/** Each scenario opens directly from the POC index (`?cenario=`), on its tab. */
const SCENARIOS: Record<string, { tab: string; state: Partial<State> }> = {
  piso: { tab: 'floor', state: {} },
  sucessao: { tab: 'succession', state: {} },
  'squad-vazio': { tab: 'succession', state: { emptySquad: true } },
  historico: { tab: 'history', state: {} },
  encerramento: { tab: 'closing', state: {} },
  extensao: { tab: 'extension', state: {} },
  retornos: { tab: 'feedback', state: {} },
}

const row = () => crypto.randomUUID()

export default function Show() {
  const [params] = useSearchParams()
  const scenario = params.get('cenario') ?? 'piso'
  const start = SCENARIOS[scenario] ?? SCENARIOS.piso
  return <Poc key={scenario} tab={start.tab} state={{ ...base, ...start.state }} />
}

function Poc({ tab: startTab, state }: { tab: string; state: State }) {
  const [s, setS] = useState(state)
  const [tab, setTab] = useState(startTab)
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch }))
  const log = (event: Omit<Event, 'id'>) => setS((prev) => ({ ...prev, log: [{ id: row(), ...event }, ...prev.log] }))

  useDebugActions('POC: fluxos da staff', [
    { label: 'Recomeçar', run: () => setS(state) },
    { label: 'Sucessão sem maioria', run: () => (set({ emptySquad: false, allocated: null }), setTab('succession')) },
    { label: 'Squad vazio', run: () => (set({ emptySquad: true, allocated: null }), setTab('succession')) },
    { label: 'Pedido de encerramento', run: () => (set({ closing: 'requested' }), setTab('closing')) },
    { label: 'Pedido de conversa (terceira extensão)', run: () => (set({ talk: 'requested' }), setTab('extension')) },
    { label: 'Retornos do Catálogo', run: () => setTab('feedback') },
  ])

  return (
    <div className="staff-poc">
      <PageHeader title="Fluxos da staff nos squads" description="O que só a staff decide. Dados de exemplo; nada é gravado." />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList variant="segmented" aria-label="Fluxo">
          <TabsTrigger value="floor">Piso</TabsTrigger>
          <TabsTrigger value="succession">Sucessão</TabsTrigger>
          <TabsTrigger value="history">Histórico do capitão</TabsTrigger>
          <TabsTrigger value="closing">Encerramento</TabsTrigger>
          <TabsTrigger value="extension">Terceira extensão</TabsTrigger>
          <TabsTrigger value="feedback">Retornos</TabsTrigger>
        </TabsList>
        <div className="staff-poc__grid">
          <div className="staff-poc__col">
            <TabsContent value="floor" className="staff-poc__screen">
              <Floor s={s} set={set} log={log} />
            </TabsContent>
            <TabsContent value="succession" className="staff-poc__screen">
              <Succession s={s} set={set} log={log} />
            </TabsContent>
            <TabsContent value="history" className="staff-poc__screen">
              <CaptainHistory />
            </TabsContent>
            <TabsContent value="closing" className="staff-poc__screen">
              <Closing s={s} set={set} log={log} />
            </TabsContent>
            <TabsContent value="extension" className="staff-poc__screen">
              <Extension s={s} set={set} log={log} />
            </TabsContent>
            <TabsContent value="feedback" className="staff-poc__screen">
              <Feedbacks />
            </TabsContent>
          </div>
          <Log events={s.log} />
        </div>
      </Tabs>
    </div>
  )
}

type Props = { s: State; set: (p: Partial<State>) => void; log: (e: Omit<Event, 'id'>) => void }

/** 2.2: one floor for every squad, eliminatory and checked by the Hub. The captain sees it, never changes it. */
function Floor({ s, set, log }: Props) {
  return (
    <Card>
      <CardHeader>
        <h2>Piso dos critérios</h2>
        <Badge variant="neutral">Todos os squads</Badge>
      </CardHeader>
      <p className="staff-poc__muted">
        Quem não passa no piso não segue para o capitão. O Hub confere sozinho. Os critérios do capitão vêm por cima: até 5 por função, e a pessoa está apta com
        metade.
      </p>
      <ul className="staff-poc__rows">
        {FLOOR.map((f) => (
          <li key={f.id} className="staff-poc__row">
            <span className="staff-poc__stack">
              <label htmlFor={`floor-${f.id}`} className="staff-poc__name">
                {f.label}
              </label>
              <span className="staff-poc__muted">{f.hint}</span>
            </span>
            <Switch
              id={`floor-${f.id}`}
              checked={s.floor[f.id]}
              onCheckedChange={(on) => set({ floor: { ...s.floor, [f.id]: on }, floorSaved: false })}
            />
          </li>
        ))}
      </ul>
      <div className="staff-poc__actions">
        <Button
          variant="secondary"
          onClick={() => {
            set({ floorSaved: true })
            log({ tone: 'move', title: 'Piso dos critérios atualizado', meta: 'Daniel Reis, staff. Hoje.' })
          }}
        >
          Salvar o piso
        </Button>
      </div>
      <FormMessage tone="success">{s.floorSaved ? 'Piso salvo. A mudança entra no log.' : ''}</FormMessage>
    </Card>
  )
}

/** 2.1: without a majority of yes in 7 days, or with an empty squad, the staff allocates the captain. */
function Succession({ s, set, log }: Props) {
  const [choice, setChoice] = useState('')
  const chosen = MEMBERS.find((m) => m.id === s.allocated)

  return (
    <>
      <Callout variant="warning" icon={<UserRoundX size={16} aria-hidden />}>
        {s.emptySquad
          ? 'A Agenda Aberta ficou sem capitão e sem membros. A fila e as ofertas estão pausadas até você alocar alguém.'
          : 'Lia Prado saiu da Agenda Aberta em 25/11, sem subcapitão. Carla se indicou, e o voto terminou sem maioria de sim. A fila está pausada, e os prazos estão congelados.'}
      </Callout>
      <Card>
        <CardHeader>
          <h2>Alocar o capitão da Agenda Aberta</h2>
          {!chosen && <Badge variant="warning">Decisão rápida</Badge>}
        </CardHeader>
        {chosen ? (
          <Callout icon={<ShieldCheck size={16} aria-hidden />}>
            {chosen.name} assumiu como capitão da Agenda Aberta, com os critérios, a fila e a lista de espera. A fila volta a andar.
          </Callout>
        ) : s.emptySquad ? (
          <p className="staff-poc__muted">Sem membros, a escolha é de alguém da comunidade. A busca de pessoas entra aqui.</p>
        ) : (
          <>
            <p className="staff-poc__muted">
              As entregas aceitas ajudam você a decidir. Só a staff vê esse número; os membros não veem placar nem o resultado do voto.
            </p>
            <RadioCards aria-label="Quem vira capitão" value={choice} onValueChange={setChoice}>
              {MEMBERS.map((m) => (
                <RadioCard
                  key={m.id}
                  value={m.id}
                  label={`${m.name}, ${m.role}`}
                  description={<span className="staff-poc__num">{`${m.deliveries} entregas aceitas. ${m.note}`}</span>}
                />
              ))}
            </RadioCards>
            <div className="staff-poc__actions">
              <Button
                disabled={!choice}
                onClick={() => {
                  const m = MEMBERS.find((x) => x.id === choice)
                  set({ allocated: choice })
                  log({ tone: 'success', title: `${m?.name} assumiu como capitão`, meta: 'Pela staff, depois do voto sem maioria. Hoje.' })
                }}
              >
                Alocar como capitão
              </Button>
              <span className="staff-poc__muted">O lugar de função da pessoa fica livre para a lista de espera.</span>
            </div>
          </>
        )}
      </Card>
    </>
  )
}

/** 2.8 and the feedback rule: only the staff sees the captain's history, to spot badly written criteria. */
function CaptainHistory() {
  return (
    <Card>
      <CardHeader>
        <span className="staff-poc__stack">
          <h2>Rafael Costa</h2>
          <span className="staff-poc__muted">Capitão da Loja Comunitária desde 28/09. Só a staff vê.</span>
        </span>
        <Avatar src={null} name="Rafael Costa" size="md" />
      </CardHeader>
      <TrailLog>
        <TrailLogItem tone="warning" title="Contestação aceita: Ana Souza" meta="Critério “Escreve teste de componente”. 27/11." />
        <TrailLogItem tone="past" title="Contestação mantida: Diego Ramos" meta="Critério “Explica as escolhas no PR”. 15/10." />
        <TrailLogItem tone="move" title="Retornos de 12 candidaturas" meta="Catálogo. Todos com motivo. 22/11." />
        <TrailLogItem tone="move" title="Previsão do Checkout estendida 2 vezes" meta="Sozinho, dentro do limite. 15/12 e 29/12." />
        <TrailLogItem tone="past" title="Critérios de Front-end na versão 2" meta="Catálogo. 14/11." />
      </TrailLog>
      <p className="staff-poc__muted">Contestação aceita que se repete é sinal de critério mal escrito ou de retorno pouco honesto. Vale uma conversa.</p>
    </Card>
  )
}

/** The captain has autonomy, but closing a project needs the staff's approval (Dandan). */
function Closing({ s, set, log }: Props) {
  return (
    <Card>
      <CardHeader>
        <h2>Encerrar o projeto Checkout</h2>
        <Badge variant={s.closing === 'approved' ? 'neutral' : 'warning'}>{s.closing === 'approved' ? 'Encerrado' : 'Pedido em 27/11'}</Badge>
      </CardHeader>
      {s.closing === 'approved' ? (
        <Callout icon={<FolderCheck size={16} aria-hidden />}>
          Projeto encerrado. As candidaturas pendentes e a lista de espera se encerraram, sem contar como recusa. Rafael já pode criar o próximo projeto.
        </Callout>
      ) : (
        <>
          <p className="staff-poc__muted">
            Rafael Costa pediu o encerramento. Começou em 06/10, com previsão até 29/12 depois de 2 extensões. 14 entregas aceitas. 1 candidatura pendente e 2
            pessoas na lista de espera.
          </p>
          <div className="staff-poc__actions">
            <Button
              onClick={() => {
                set({ closing: 'approved' })
                log({ tone: 'past', title: 'Projeto Checkout encerrado', meta: 'Pedido de Rafael Costa, aprovado pela staff. Hoje.' })
              }}
            >
              Aprovar o encerramento
            </Button>
          </div>
          <p className="staff-poc__muted">Ao aprovar, quem está na fila e na lista de espera recebe o aviso. O squad continua; só o projeto acaba.</p>
        </>
      )}
    </Card>
  )
}

/** The captain extends twice alone; the third goes through a talk with the staff. How the talk happens is open. */
function Extension({ s, set, log }: Props) {
  return (
    <Card>
      <CardHeader>
        <h2>Terceira extensão do Checkout</h2>
        <Badge variant={s.talk === 'extended' ? 'success' : 'warning'}>
          {s.talk === 'extended' ? 'Estendido até 12/01' : s.talk === 'booked' ? 'Conversa marcada' : 'Pedido em 27/11'}
        </Badge>
      </CardHeader>
      <p className="staff-poc__muted">Rafael já estendeu duas vezes, até 29/12. Para a terceira, a staff conversa com ele antes.</p>
      {s.talk === 'requested' ? (
        <div className="staff-poc__actions">
          <Button
            variant="secondary"
            onClick={() => {
              set({ talk: 'booked' })
              log({ tone: 'move', title: 'Conversa com Rafael marcada', meta: 'Terceira extensão do Checkout. Hoje.' })
            }}
          >
            <MessageCircle size={16} aria-hidden /> Marcar a conversa
          </Button>
          <span className="staff-poc__muted">Como a conversa acontece ainda está em aberto.</span>
        </div>
      ) : s.talk === 'booked' ? (
        <div className="staff-poc__actions">
          <Button
            onClick={() => {
              set({ talk: 'extended' })
              log({ tone: 'move', title: 'Previsão estendida de 29/12 para 12/01', meta: 'Pela staff, depois da conversa com o capitão. Hoje.' })
            }}
          >
            <CalendarClock size={16} aria-hidden /> Estender 2 semanas
          </Button>
        </div>
      ) : (
        <p className="staff-poc__muted">A extensão entrou no log. Uma nova extensão passa de novo pela staff.</p>
      )}
    </Card>
  )
}

function Log({ events }: { events: Event[] }) {
  return (
    <Card>
      <CardHeader>
        <h2>Log</h2>
      </CardHeader>
      {events.length === 0 ? (
        <p className="staff-poc__muted">O que você decidir aqui aparece no log do squad.</p>
      ) : (
        <TrailLog>
          {events.map((e) => (
            <TrailLogItem key={e.id} tone={e.tone} title={e.title} meta={e.meta} />
          ))}
        </TrailLog>
      )}
    </Card>
  )
}

type Decision = 'chosen' | 'waitlist' | 'not-yet'

const DECISION: Record<Decision, { label: string; tone: 'success' | 'info' | 'neutral' }> = {
  chosen: { label: 'Escolhida', tone: 'success' },
  waitlist: { label: 'Lista de espera', tone: 'info' },
  'not-yet': { label: 'Ainda não atende', tone: 'neutral' },
}

/** The single feedback each person read, with the reason, as the captain wrote it. */
const FEEDBACKS: { name: string; role: string; met: string; decision: Decision; text: string }[] = [
  {
    name: 'Ana Souza',
    role: 'Front-end',
    met: '3 de 4',
    decision: 'chosen',
    text: 'Escolhi você porque o PR do carrinho tem teste de componente e explica as escolhas. É o que o Catálogo mais precisa agora.',
  },
  {
    name: 'Diego Ramos',
    role: 'Front-end',
    met: '3 de 4',
    decision: 'waitlist',
    text: 'Você atende aos critérios. Escolhi a Ana porque o projeto começa pelo carrinho, que ela já testou. Faltou lugar, não algo em você.',
  },
  {
    name: 'Lara Nunes',
    role: 'Front-end',
    met: '1 de 4',
    decision: 'not-yet',
    text: 'As telas seguem o design. Faltou ver um teste de componente e um PR em que você explica por que escolheu um caminho.',
  },
]

/** Feedback rule (Daniel + Dandan): everyone gets a reason, and the staff sees the reasons. Read only. */
function Feedbacks() {
  return (
    <Card>
      <CardHeader>
        <span className="staff-poc__stack">
          <h2>Retornos do Catálogo</h2>
          <span className="staff-poc__muted">Loja Comunitária, capitão Rafael Costa. Conferidos pela versão 2 dos critérios de Front-end.</span>
        </span>
      </CardHeader>
      <p className="staff-poc__muted">
        É o mesmo texto que cada pessoa leu. A staff só lê: um retorno vago ou sem motivo é assunto para conversar com o capitão.
      </p>
      <ul className="staff-poc__rows">
        {FEEDBACKS.map((f) => (
          <li key={f.name} className="staff-poc__row staff-poc__feedback">
            <span className="staff-poc__line">
              <span className="staff-poc__stack">
                <span className="staff-poc__name">{f.name}</span>
                <span className="staff-poc__muted">
                  {f.role}, atendeu <span className="staff-poc__num">{f.met}</span>.
                </span>
              </span>
              <Badge variant={DECISION[f.decision].tone}>{DECISION[f.decision].label}</Badge>
            </span>
            <p className="staff-poc__quote">{f.text}</p>
          </li>
        ))}
      </ul>
    </Card>
  )
}
