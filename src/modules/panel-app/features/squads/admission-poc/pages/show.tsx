import { CalendarClock, Clock, ShieldCheck, Users } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card, CardHeader } from '@/components/ui/card'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { TrailLog, TrailLogItem } from '@/components/ui/trail-log'
import { useDebugActions } from '@/debug/use-debug-actions'
import { SquadCrest } from '@/modules/panel-app/components/squad-crest'
import type { Crest } from '@/modules/panel-app/lib/squad-crest'
import { CriteriaFeedback, CriteriaReview } from '../components/criteria-review'
import { type Check, blankChecks, isApt, metCount } from '../lib/criteria'
import '../../squads/components/squad-page.css'
import './show.css'

/*
 * Design POC of the admission by role, option B (docs: "Squads: decisões pendentes"): the captain chooses
 * among the apt, with an honest feedback for everyone. Local state only: no action, no store.
 */

type Role = 'Back-end' | 'Front-end' | 'Full-stack'
type SeatRole = 'Back-end' | 'Front-end'
type Decision = 'chosen' | 'waitlist' | 'not-yet'
type Offer = 'reserved' | 'joined' | 'expired' | 'invited-again' | 'released'
type Candidate = { id: string; name: string; role: Role; second: Role | null; seat: SeatRole; answer: string; checks: Check[]; decision: Decision | null; feedback: string }
type Contest = { criterion: string; reason: string; sent: boolean }
type State = {
  floor: boolean
  applied: boolean
  count: number
  candidates: Candidate[]
  offer: Offer | null
  contest: Contest | null
  started: boolean
  other: 'pending' | 'closed' | 'withdrawn'
}

/** The staff floor: the same in every squad, checked by the Hub, eliminatory. */
const FLOOR = ['Teste de entrada aprovado', 'GitHub vinculado', 'Código de conduta aceito']

/** The captain's criteria, up to 5 per role. Apt with half of them; none is mandatory. */
const CRITERIA: Record<SeatRole, string[]> = {
  'Front-end': ['Monta telas em Livewire a partir do design', 'Escreve teste de componente', 'Explica as escolhas no PR', 'Cuida de acessibilidade básica'],
  'Back-end': ['Modela regra de negócio com teste em Pest', 'Revisa o PR de outra pessoa', 'Escreve migration reversível'],
}

const FREE: Record<SeatRole, number> = { 'Back-end': 1, 'Front-end': 2 }
const FREE_TOTAL = FREE['Back-end'] + FREE['Front-end']
/** The window closes at 3 applications per free seat, up to 15 per project. */
const LIMIT = Math.min(3 * FREE_TOTAL, 15)
const WINDOW_END = '03/12'
const DEADLINE = '28/11'

const SEATS: { id: string; role: string; who: string | null }[] = [
  { id: 's1', role: 'Capitão', who: 'Rafael Costa' },
  { id: 's2', role: 'Back-end', who: 'Bruno Lima' },
  { id: 's3', role: 'Back-end', who: null },
  { id: 's4', role: 'Front-end', who: null },
  { id: 's5', role: 'Front-end', who: null },
]

const ANA_ANSWER = 'Montei o carrinho da loja da Basement em Livewire, com teste de componente para o cupom inválido.'

const CANDIDATES: Candidate[] = [
  { id: 'ana', name: 'Ana Souza', role: 'Front-end', second: 'Back-end', seat: 'Front-end', answer: ANA_ANSWER, checks: blankChecks(CRITERIA['Front-end']), decision: null, feedback: '' },
  {
    id: 'gustavo',
    name: 'Gustavo Reis',
    role: 'Front-end',
    second: null,
    seat: 'Front-end',
    answer: 'Fiz o painel de pedidos do bazar da comunidade, com Alpine e Livewire.',
    checks: blankChecks(CRITERIA['Front-end']),
    decision: null,
    feedback: '',
  },
  {
    id: 'lara',
    name: 'Lara Nunes',
    role: 'Full-stack',
    second: null,
    seat: 'Back-end',
    answer: 'Entreguei a API e a tela de cupons de um e-commerce de estudo, com testes nas duas pontas.',
    checks: blankChecks(CRITERIA['Back-end']),
    decision: null,
    feedback: '',
  },
]

const initial: State = { floor: true, applied: false, count: 2, candidates: CANDIDATES, offer: null, contest: null, started: false, other: 'pending' }

const CHIP: Record<Decision, [family: 'success' | 'neutral' | 'info', label: string]> = {
  chosen: ['info', 'Escolhida'],
  waitlist: ['neutral', 'Na lista de espera'],
  'not-yet': ['neutral', 'Ainda não atende'],
}

const LOJA: Crest = { shape: 'shield', symbol: 'bolt', color: 3 }
const AGENDA: Crest = { shape: 'hexagon', symbol: 'compass', color: 1 }

const mark = (checks: Check[], verdicts: ('meets' | 'not-yet')[]) => checks.map((c, i) => ({ ...c, verdict: verdicts[i] }))

/** Every candidate checked and answered; Ana's outcome is the one given. */
const decided = (prev: State, anaDecision: Decision): State => ({
    ...prev,
    applied: true,
    count: 3,
    offer: anaDecision === 'chosen' ? 'reserved' : null,
    candidates: [
      {
        ...prev.candidates[0],
        checks: mark(prev.candidates[0].checks, anaDecision === 'not-yet' ? ['meets', 'not-yet', 'not-yet', 'not-yet'] : ['meets', 'meets', 'meets', 'not-yet']),
        decision: anaDecision,
        feedback:
          anaDecision === 'not-yet'
            ? 'O carrinho mostra que você monta tela a partir do design. Faltou ver teste de componente e as escolhas explicadas no PR. Um bom caminho é a issue he4rt/loja#41, que pede os dois.'
            : anaDecision === 'waitlist'
              ? 'Você atende aos critérios de Front-end. Escolhi o Gustavo porque o painel dele já usa o mesmo fluxo de pedidos do Checkout. Você fica na lista de espera e é considerada no próximo lugar de Front-end.'
              : 'Seu teste do cupom inválido é exatamente o cuidado que o Checkout pede.',
      },
      {
        ...prev.candidates[1],
        checks: mark(prev.candidates[1].checks, ['meets', 'meets', 'not-yet', 'meets']),
        decision: 'chosen',
        feedback: 'O painel de pedidos já resolve o mesmo fluxo do Checkout.',
      },
      {
        ...prev.candidates[2],
        checks: mark(prev.candidates[2].checks, ['meets', 'meets', 'not-yet']),
        decision: 'chosen',
        feedback: 'A API de cupons cobre a regra de negócio do Checkout.',
      },
    ],
  })


/** Each screen of the POC opened directly from the index (`?cenario=`), without going through the flow. */
const SCENARIOS: Record<string, { tab: string; state: () => State }> = {
  projeto: { tab: 'project', state: () => initial },
  candidatura: { tab: 'apply', state: () => initial },
  'sem-piso': { tab: 'apply', state: () => ({ ...initial, floor: false }) },
  'janela-fechada': { tab: 'project', state: () => ({ ...initial, count: LIMIT }) },
  'capitao-conferir': { tab: 'captain', state: () => ({ ...initial, applied: true, count: 3 }) },
  'capitao-todos-com-retorno': { tab: 'captain', state: () => decided(initial, 'waitlist') },
  'membro-lugar-reservado': { tab: 'member', state: () => decided(initial, 'chosen') },
  'membro-lista-de-espera': { tab: 'member', state: () => decided(initial, 'waitlist') },
  'membro-ainda-nao-atende': { tab: 'member', state: () => decided(initial, 'not-yet') },
  'membro-prazo-perdido': { tab: 'member', state: () => ({ ...decided(initial, 'chosen'), offer: 'expired' }) },
  'membro-convite-github': { tab: 'member', state: () => ({ ...decided(initial, 'chosen'), offer: 'joined', other: 'closed' }) },
}

export default function Show() {
  const [params] = useSearchParams()
  const scenario = params.get('cenario') ?? 'projeto'
  return <Poc key={scenario} scenario={SCENARIOS[scenario] ?? SCENARIOS.projeto} />
}

function Poc({ scenario }: { scenario: (typeof SCENARIOS)[string] }) {
  const [s, setS] = useState(scenario.state)
  const [tab, setTab] = useState(scenario.tab)
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch }))
  const patchCandidate = (id: string, patch: Partial<Candidate>) =>
    setS((prev) => ({
      ...prev,
      candidates: prev.candidates.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      offer: id === 'ana' && patch.decision ? (patch.decision === 'chosen' ? 'reserved' : null) : prev.offer,
    }))
  const ana = s.candidates[0]

  const decideAll = (anaDecision: Decision) => setS((prev) => decided(prev, anaDecision))

  useDebugActions('POC: admissão por função', [
    { label: 'Recomeçar', run: () => (setS(initial), setTab('project')) },
    { label: 'Sem teste de entrada (piso da staff)', run: () => (set({ floor: false }), setTab('apply')) },
    { label: `Janela lotada (${LIMIT} de ${LIMIT})`, run: () => set({ count: LIMIT }) },
    { label: 'Candidatura enviada', run: () => (set({ applied: true, count: 3 }), setTab('captain')) },
    { label: 'Todos conferidos: Ana escolhida', run: () => (decideAll('chosen'), setTab('member')) },
    { label: 'Todos conferidos: Ana na lista de espera', run: () => (decideAll('waitlist'), setTab('member')) },
    { label: 'Todos conferidos: Ana ainda não atende', run: () => (decideAll('not-yet'), setTab('member')) },
    { label: 'Confirmou: convite do GitHub', run: () => (decideAll('chosen'), set({ offer: 'joined', other: 'closed' }), setTab('member')) },
    { label: 'Passar 3 dias sem confirmar', run: () => (decideAll('chosen'), set({ offer: 'expired' }), setTab('member')) },
  ])

  return (
    <div className="squad-page admission-poc">
      <PageHeader title="POC: admissão por função" description="O capitão escolhe entre quem está apto, e todo mundo recebe retorno. Dados de exemplo; nada é gravado." />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList variant="segmented" aria-label="Tela">
          <TabsTrigger value="project">Projeto</TabsTrigger>
          <TabsTrigger value="apply">Candidatura</TabsTrigger>
          <TabsTrigger value="captain">Capitão</TabsTrigger>
          <TabsTrigger value="member">Membro</TabsTrigger>
        </TabsList>
        <TabsContent value="project" className="admission-poc__screen">
          <ProjectScreen s={s} onApply={() => setTab('apply')} />
        </TabsContent>
        <TabsContent value="apply" className="admission-poc__screen">
          <ApplyScreen
            s={s}
            onSend={(role, second) => (
              setS((prev) => ({
                ...prev,
                applied: true,
                count: prev.count + 1,
                candidates: prev.candidates.map((c) =>
                  c.id === 'ana' ? { ...c, role, second, seat: role === 'Back-end' ? 'Back-end' : 'Front-end', checks: blankChecks(CRITERIA[role === 'Back-end' ? 'Back-end' : 'Front-end']) } : c,
                ),
              })),
              setTab('captain')
            )}
          />
        </TabsContent>
        <TabsContent value="captain" className="admission-poc__screen">
          <CaptainScreen s={s} patch={patchCandidate} onStart={() => set({ started: true })} />
        </TabsContent>
        <TabsContent value="member" className="admission-poc__screen">
          <MemberScreen s={s} ana={ana} set={set} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function WindowLine({ s }: { s: State }) {
  return s.count >= LIMIT ? (
    <>Candidaturas fechadas: esta janela chegou ao limite.</>
  ) : (
    <>Candidaturas abertas até {WINDOW_END}, ou até fechar o limite desta janela.</>
  )
}

function ProjectScreen({ s, onApply }: { s: State; onApply: () => void }) {
  return (
    <>
      <Card>
        <CardHeader>
          <span className="admission-poc__person">
            <SquadCrest crest={LOJA} size="md" />
            <h2>Loja Comunitária</h2>
          </span>
          {s.applied && <Badge variant="warning">Pendente</Badge>}
        </CardHeader>
        <p className="squad-page__muted">Projeto Checkout. Capitão Rafael Costa. Laravel, Livewire e Pest.</p>
        <h3 className="admission-poc__subtitle">Lugares do projeto</h3>
        <ul className="admission-poc__seats">
          {SEATS.map((seat) => (
            <li key={seat.id} className="admission-poc__seat" data-free={!seat.who || undefined}>
              {seat.who ? <Avatar src={null} name={seat.who} size="sm" /> : <span className="admission-poc__seat-empty" aria-hidden />}
              <span className="admission-poc__seat-text">
                <span className="squad-page__name">{seat.role}</span>
                <span className="squad-page__muted">{seat.who ?? 'Lugar livre'}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="squad-page__row">
          <p className="squad-page__muted admission-poc__window">
            <CalendarClock size={16} aria-hidden /> <WindowLine s={s} />
          </p>
          <Button onClick={onApply} disabled={s.applied || s.count >= LIMIT}>
            Candidatar-se
          </Button>
        </div>
      </Card>
      <Card>
        <CardHeader>
          <h2>Como a admissão funciona</h2>
        </CardHeader>
        <TrailLog>
          <TrailLogItem tone="past" title="O Hub confere o piso da staff" meta="Teste de entrada, GitHub vinculado e código de conduta. Sem eles, a candidatura não segue." />
          <TrailLogItem tone="past" title="O capitão confere os critérios da função" meta="Com metade deles, você está apta." />
          <TrailLogItem tone="move" title="Entre quem está apto, o capitão escolhe" meta="E explica o motivo. Quem não foi escolhido fica na lista de espera." />
          <TrailLogItem tone="success" title="Todo mundo recebe retorno" meta="Antes de o projeto começar." />
        </TrailLog>
      </Card>
      <Card>
        <CardHeader>
          <h2>Critérios</h2>
        </CardHeader>
        <div className="admission-poc__criteria">
          <Card variant="inset">
            <span className="admission-poc__person">
              <ShieldCheck size={16} aria-hidden />
              <span className="squad-page__name">Piso da staff</span>
            </span>
            <ul className="admission-poc__bullets">
              {FLOOR.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </Card>
          {(Object.keys(CRITERIA) as SeatRole[]).map((role) => (
            <Card key={role} variant="inset">
              <span className="squad-page__name">
                {role}, apta com {Math.ceil(CRITERIA[role].length / 2)} de {CRITERIA[role].length}
              </span>
              <ul className="admission-poc__bullets">
                {CRITERIA[role].map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
        <p className="squad-page__muted">Full-stack pode ocupar um lugar de Back-end ou Front-end quando a fila dessa função está vazia, conferido pelos critérios do lugar.</p>
      </Card>
    </>
  )
}

function ApplyScreen({ s, onSend }: { s: State; onSend: (role: Role, second: Role | null) => void }) {
  const [role, setRole] = useState<Role>('Front-end')
  const [second, setSecond] = useState<Role | null>('Back-end')
  const closed = s.count >= LIMIT
  const blocked = !s.floor || closed || s.applied
  const seatRole = (r: Role): SeatRole => (r === 'Back-end' ? 'Back-end' : 'Front-end')
  const roles = [role, second].filter((r): r is Role => r !== null)
  const hint = (r: Role) => (r === 'Full-stack' ? 'Ocupa Back-end ou Front-end com a fila vazia' : `${FREE[r]} ${FREE[r] === 1 ? 'lugar livre' : 'lugares livres'}`)

  return (
    <>
      <Card>
        <CardHeader>
          <h2>Piso da staff</h2>
          <span className="squad-page__muted">Conferido pelo Hub</span>
        </CardHeader>
        <ul className="squad-page__list">
          {FLOOR.map((item, i) => {
            const ok = i !== 0 || s.floor
            return (
              <li key={item} className="squad-page__row">
                <span>{item}</span>
                <Badge variant={ok ? 'success' : 'warning'}>{ok ? 'Ok' : 'Falta'}</Badge>
              </li>
            )
          })}
        </ul>
      </Card>
      <Card>
        <CardHeader>
          <h2>Candidatura ao Checkout</h2>
        </CardHeader>
        <Field id="role" label="Função principal">
          <RadioCards id="role" value={role} onValueChange={(v) => (setRole(v as Role), second === v && setSecond(null))}>
            {(['Front-end', 'Back-end', 'Full-stack'] as Role[]).map((r) => (
              <RadioCard key={r} value={r} label={r} description={hint(r)} />
            ))}
          </RadioCards>
        </Field>
        <Field id="second" label="Segunda opção" hint="Opcional. Vale só se você não estiver apta na principal.">
          <RadioCards id="second" value={second ?? 'none'} onValueChange={(v) => setSecond(v === 'none' ? null : (v as Role))}>
            <RadioCard value="none" label="Nenhuma" />
            {(['Front-end', 'Back-end'] as Role[])
              .filter((r) => r !== role)
              .map((r) => (
                <RadioCard key={r} value={r} label={r} description={hint(r)} />
              ))}
          </RadioCards>
        </Field>
        {[...new Set(roles.map(seatRole))].map((r) => (
          <Card key={r} variant="inset">
            <span className="squad-page__name">
              Critérios de {r}: apta com {Math.ceil(CRITERIA[r].length / 2)} de {CRITERIA[r].length}
            </span>
            <ul className="admission-poc__bullets">
              {CRITERIA[r].map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </Card>
        ))}
        <Field id="q1" label="Conte uma tela que você montou e como testou">
          <Textarea id="q1" defaultValue={ANA_ANSWER} />
        </Field>
        <FormMessage tone={s.applied ? 'success' : 'error'}>
          {s.applied
            ? 'Candidatura enviada. Você recebe retorno antes de o projeto começar.'
            : !s.floor
              ? 'Falta o teste de entrada. O piso da staff vale para todos os squads.'
              : closed
                ? 'Candidaturas fechadas: esta janela chegou ao limite.'
                : ''}
        </FormMessage>
        <div className="squad-page__actions">
          <Button onClick={() => onSend(role, second)} disabled={blocked}>
            Enviar candidatura
          </Button>
          <span className="squad-page__muted">Até {WINDOW_END}.</span>
        </div>
      </Card>
    </>
  )
}

function CaptainScreen({ s, patch, onStart }: { s: State; patch: (id: string, p: Partial<Candidate>) => void; onStart: () => void }) {
  const visible = s.applied ? s.candidates : s.candidates.filter((c) => c.id !== 'ana')
  const pending = visible.filter((c) => !c.decision).length
  const left = (seat: SeatRole) => FREE[seat] - visible.filter((c) => c.seat === seat && c.decision === 'chosen').length
  const waitlist = visible.filter((c) => c.decision === 'waitlist')

  return (
    <>
      <Card>
        <CardHeader>
          <h2>Candidaturas do Checkout</h2>
          <span className="squad-page__muted">
            <span className="admission-poc__num">{s.count}</span> de <span className="admission-poc__num">{LIMIT}</span>, até {WINDOW_END}
          </span>
        </CardHeader>
        <p className="squad-page__muted">
          A janela fecha em {WINDOW_END} ou com {LIMIT} candidaturas, 3 por lugar livre. O projeto só começa quando todo mundo recebeu retorno.
        </p>
        {s.started ? (
          <Callout icon={<Users size={16} aria-hidden />}>Projeto começou. Todo mundo recebeu retorno.</Callout>
        ) : (
          <>
            <FormMessage tone="error">{pending ? `Falta dar retorno a ${pending === 1 ? '1 pessoa' : `${pending} pessoas`}.` : ''}</FormMessage>
            <div className="squad-page__actions">
              <Button disabled={pending > 0} onClick={onStart}>
                Começar o projeto
              </Button>
            </div>
          </>
        )}
      </Card>
      {visible.map((c) => (
        <CandidateCard key={c.id} c={c} left={left(c.seat)} onChange={(p) => patch(c.id, p)} />
      ))}
      <Card>
        <CardHeader>
          <h2>Lista de espera</h2>
          <span className="squad-page__muted">Só você e a staff veem</span>
        </CardHeader>
        {waitlist.length ? (
          <ol className="admission-poc__queue">
            {waitlist.map((c) => (
              <li key={c.id}>
                {c.name}, {c.seat}
              </li>
            ))}
          </ol>
        ) : (
          <p className="squad-page__muted">Ninguém na lista de espera.</p>
        )}
      </Card>
    </>
  )
}

function CandidateCard({ c, left, onChange }: { c: Candidate; left: number; onChange: (p: Partial<Candidate>) => void }) {
  const marked = c.checks.every((x) => x.verdict)
  const apt = isApt(c.checks)
  const template = !marked
    ? ''
    : apt && left > 0
      ? `Você atende aos critérios de ${c.seat}. Escolhi você porque … No projeto, conto com você para …`
      : apt
      ? `Você atende aos critérios de ${c.seat}. Escolhi outra pessoa porque … Você fica na lista de espera e é considerada no próximo lugar de ${c.seat}.`
      : `Faltou ver ${c.checks
          .filter((x) => x.verdict === 'not-yet')
          .map((x) => x.criterion.toLowerCase())
          .join(' e ')}. Um bom caminho é …`
  // Everyone gets a written feedback, including who is chosen: it says why, so the choice is never a silent click.
  // The template leaves "…" for the captain to fill in; the feedback is only ready once those are gone.
  const ready = c.feedback.trim() !== '' && !c.feedback.includes('…')
  const hint = !marked ? '' : !c.feedback.trim() ? 'Escreva o retorno: todo mundo recebe o motivo, inclusive quem é escolhido.' : !ready ? 'Complete os trechos com “…” da frase-modelo.' : ''

  return (
    <Card>
      <CardHeader>
        <span className="admission-poc__person">
          <Avatar src={null} name={c.name} size="sm" />
          <span className="squad-page__name">{c.name}</span>
        </span>
        {c.decision ? <Badge variant={CHIP[c.decision][0]}>{CHIP[c.decision][1]}</Badge> : <Badge variant="warning">Pendente</Badge>}
      </CardHeader>
      <span className="squad-page__muted">
        {c.role}
        {c.second ? `, segunda opção ${c.second}` : ''}
      </span>
      {c.role === 'Full-stack' && (
        <Callout icon={<Users size={16} aria-hidden />}>
          A fila de {c.seat} está vazia. {c.name} é Full-stack e é conferida pelos critérios de {c.seat}. Se escolhida, passa a ter a função {c.seat}.
        </Callout>
      )}
      <div className="admission-poc__review">
        <div className="admission-poc__review-main">
          <div className="admission-poc__answer">
            <span className="squad-page__name">Resposta da candidatura</span>
            <p>{c.answer}</p>
          </div>
          <CriteriaReview checks={c.checks} onChange={(checks) => onChange({ checks })} disabled={!!c.decision} />
        </div>
        <div className="admission-poc__review-side">
      {c.decision ? (
        <Card variant="inset">
          <span className="squad-page__name">Retorno enviado</span>
          <p>{c.feedback}</p>
          <span className="squad-page__muted">A pessoa recebe no Hub.</span>
        </Card>
      ) : (
        <>
          <Field id={`feedback-${c.id}`} label="Retorno para a pessoa" hint="Um texto só, que a pessoa lê. Obrigatório para todo mundo, inclusive para quem é escolhido.">
            <Textarea
              id={`feedback-${c.id}`}
              value={c.feedback}
              placeholder="O que pesou na decisão e o que mostraria isso na próxima."
              onChange={(e) => onChange({ feedback: e.target.value })}
            />
          </Field>
          <div className="squad-page__actions">
            <Button type="button" variant="ghost" size="sm" disabled={!template} onClick={() => onChange({ feedback: template })}>
              Usar frase-modelo
            </Button>
          </div>
          <FormMessage tone="error">{hint}</FormMessage>
          <div className="squad-page__actions">
            {(!marked || apt) && (
              <>
                <Button variant="secondary" disabled={!apt || left === 0 || !ready} onClick={() => onChange({ decision: 'chosen' })}>
                  Escolher para o lugar
                </Button>
                <Button variant="secondary" disabled={!apt || !ready} onClick={() => onChange({ decision: 'waitlist' })}>
                  Lista de espera
                </Button>
              </>
            )}
            {marked && !apt && (
              <Button variant="danger" disabled={!ready} onClick={() => onChange({ decision: 'not-yet' })}>
                Ainda não atende
              </Button>
            )}
            <span className="squad-page__muted">
              <span className="admission-poc__num">{left}</span> {left === 1 ? 'lugar livre' : 'lugares livres'} de {c.seat}
            </span>
          </div>
        </>
      )}
        </div>
      </div>
    </Card>
  )
}

function MemberScreen({ s, ana, set }: { s: State; ana: Candidate; set: (p: Partial<State>) => void }) {
  const contest = s.contest
  const misses = ana.checks.filter((c) => c.verdict === 'not-yet')
  const waiting = ana.decision === 'waitlist' || s.offer === 'expired'
  const chip = !ana.decision ? (['warning', 'Pendente'] as const) : waiting ? CHIP.waitlist : s.offer === 'joined' || s.offer === 'invited-again' ? (['success', 'No squad'] as const) : s.offer === 'released' ? (['neutral', 'Desistiu'] as const) : ana.decision === 'chosen' ? (['info', 'Lugar reservado'] as const) : CHIP[ana.decision]

  return (
    <Card>
      <CardHeader>
        <h2>Minhas candidaturas</h2>
      </CardHeader>
      <ul className="squad-page__list">
        {s.applied && (
          <li>
            <div className="squad-page__row">
              <span className="admission-poc__person">
                <SquadCrest crest={LOJA} size="sm" />
                <span className="squad-page__name">Loja Comunitária, Checkout, como {ana.seat}</span>
              </span>
              <Badge variant={chip[0]}>{chip[1]}</Badge>
            </div>
            {!ana.decision && <p className="squad-page__muted">Esperando o capitão. Você recebe retorno antes de o projeto começar.</p>}

            {ana.decision === 'chosen' && s.offer === 'reserved' && (
              <>
                <Callout icon={<Clock size={16} aria-hidden />}>Este lugar de {ana.seat} está reservado para você até {DEADLINE}.</Callout>
                <Card variant="inset">
                  <span className="squad-page__name">Retorno do capitão</span>
                  <p>{ana.feedback}</p>
                </Card>
                <div className="squad-page__actions">
                  <Button onClick={() => set({ offer: 'joined', other: s.other === 'pending' ? 'closed' : s.other })}>Confirmar entrada</Button>
                </div>
                <p className="squad-page__muted">Ao confirmar, você recebe o convite do GitHub e suas outras candidaturas se encerram.</p>
              </>
            )}
            {(s.offer === 'joined' || s.offer === 'invited-again') && (
              <>
                <Callout icon={<Clock size={16} aria-hidden />}>
                  {s.offer === 'joined'
                    ? `Você ocupa um lugar de ${ana.seat}. Aceite o convite do time no GitHub até 07/12. Lembramos 2 dias antes.`
                    : 'Convite reenviado. É o último: vale até 14/12. Se expirar, o lugar fica livre e você volta ao fim da fila.'}
                </Callout>
                <div className="squad-page__actions">
                  <Button variant="secondary" size="sm" disabled={s.offer === 'invited-again'} onClick={() => set({ offer: 'invited-again' })}>
                    Pedir reenvio do convite
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => set({ offer: 'released' })}>
                    Não vou participar
                  </Button>
                </div>
                <p className="squad-page__muted">Um reenvio só. O capitão só libera seu lugar antes do prazo se você avisar que não vai participar.</p>
              </>
            )}
            {s.offer === 'released' && (
              <p className="squad-page__muted">Você avisou que não vai participar. O lugar foi liberado na hora, e isso não conta como recusa.</p>
            )}

            {waiting && (
              <>
                {s.offer === 'expired' ? (
                  <Callout icon={<Clock size={16} aria-hidden />}>
                    Você não confirmou a entrada no prazo. O lugar foi liberado, e sua candidatura voltou para o fim da lista de espera.
                  </Callout>
                ) : (
                  <p className="squad-page__muted">
                    Você está apta: {metCount(ana.checks)} de {ana.checks.length} critérios. Faltou lugar, não algo em você.
                  </p>
                )}
                <CriteriaFeedback checks={ana.checks} />
                {ana.decision === 'waitlist' && (
                  <Card variant="inset">
                    <span className="squad-page__name">Retorno do capitão</span>
                    <p>{ana.feedback}</p>
                  </Card>
                )}
              </>
            )}

            {ana.decision === 'not-yet' && (
              <>
                <p className="squad-page__muted">
                  Você atendeu {metCount(ana.checks)} de {ana.checks.length}. Para estar apta, precisava de {Math.ceil(ana.checks.length / 2)}.
                </p>
                <CriteriaFeedback checks={ana.checks} />
                <Card variant="inset">
                  <span className="squad-page__name">Retorno do capitão</span>
                  <p>{ana.feedback}</p>
                </Card>
                <p className="squad-page__muted">Você pode se candidatar de novo. O formulário mostra este retorno e pergunta o que mudou nos critérios que faltaram.</p>
                {!contest ? (
                  <div className="squad-page__actions">
                    <Button variant="secondary" size="sm" onClick={() => set({ contest: { criterion: '', reason: '', sent: false } })}>
                      Contestar um critério
                    </Button>
                    <span className="squad-page__muted">Uma vez por candidatura, até 3 dias.</span>
                  </div>
                ) : contest.sent ? (
                  <Callout icon={<ShieldCheck size={16} aria-hidden />}>
                    Contestação enviada sobre “{contest.criterion}”. A staff revê só esse critério, em até 3 dias. Se você tiver razão e o lugar já estiver ocupado, abre um lugar a mais.
                  </Callout>
                ) : (
                  <Card variant="inset">
                    <span className="squad-page__name">Qual critério foi conferido errado?</span>
                    <ToggleGroup variant="chips" type="single" aria-label="Critério contestado" value={contest.criterion} onValueChange={(v) => set({ contest: { ...contest, criterion: v } })}>
                      {misses.map((c) => (
                        <ToggleGroupItem key={c.criterion} value={c.criterion}>
                          {c.criterion}
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                    <Field id="contest-reason" label="Por quê">
                      <Textarea
                        id="contest-reason"
                        value={contest.reason}
                        placeholder="Ex.: o teste de componente está no PR ana-souza/loja-basement#7."
                        onChange={(e) => set({ contest: { ...contest, reason: e.target.value } })}
                      />
                    </Field>
                    <div className="squad-page__actions">
                      <Button variant="secondary" size="sm" disabled={!contest.criterion || !contest.reason.trim()} onClick={() => set({ contest: { ...contest, sent: true } })}>
                        Enviar contestação
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => set({ contest: null })}>
                        Cancelar
                      </Button>
                    </div>
                  </Card>
                )}
              </>
            )}
          </li>
        )}
        <li>
          <div className="squad-page__row">
            <span className="admission-poc__person">
              <SquadCrest crest={AGENDA} size="sm" />
              <span className="squad-page__name">Agenda He4rt, Lembretes, como Back-end</span>
            </span>
            <Badge variant={s.other === 'pending' ? 'warning' : 'neutral'}>{s.other === 'pending' ? 'Pendente' : s.other === 'withdrawn' ? 'Retirada' : 'Encerrada'}</Badge>
          </div>
          <p className="squad-page__muted">
            {s.other === 'pending'
              ? 'Esperando o capitão.'
              : s.other === 'withdrawn'
                ? 'Você desistiu desta candidatura.'
                : 'Encerrada: você entrou no squad Loja Comunitária. Não é uma recusa.'}
          </p>
          {s.other === 'pending' && (
            <div className="squad-page__actions">
              <Button variant="ghost" size="sm" onClick={() => set({ other: 'withdrawn' })}>
                Desistir
              </Button>
            </div>
          )}
        </li>
      </ul>
    </Card>
  )
}
