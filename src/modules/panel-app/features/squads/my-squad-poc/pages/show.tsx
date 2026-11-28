import { CalendarClock, Clock, ShieldCheck, UserRoundCheck } from 'lucide-react'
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
import { TrailLog, TrailLogItem } from '@/components/ui/trail-log'
import { useDebugActions } from '@/debug/use-debug-actions'
import { SquadCrest } from '@/modules/panel-app/components/squad-crest'
import type { Crest } from '@/modules/panel-app/lib/squad-crest'
import '../../squads/components/squad-page.css'
import './show.css'

/*
 * Design POC of "Meu squad" (docs: "Squads: proposta ao time"): places by role, subcaptain, the captain's
 * notice, project length, inactivity and the squad log. Captain and member views. Local state only.
 */

/** No pause (Dandan): a seat without activity goes to whoever is waiting. Not everyone fits. */
type Inactivity = 'none' | 'warned' | 'no-reply' | 'left' | 'released'
type State = {
  subcaptain: boolean
  nomination: 'none' | 'carla' | 'me'
  vote: 'yes' | 'no' | null
  invited: boolean
  leaving: boolean
  /** The subcaptain took over as captain: the viewer is Bruno, and the squad elects a new subcaptain. */
  succeeded: boolean
  extensions: number
  inactivity: Inactivity
  /** The third extension: the captain asks, the staff approves or refuses (Dandan). No talk in between. */
  talk: 'none' | 'requested' | 'extended' | 'refused'
  /** The captain closes the project only with the staff's approval (Dandan). */
  closing: 'none' | 'requested' | 'approved'
}

const base: State = { subcaptain: true, nomination: 'none', vote: null, invited: false, leaving: false, succeeded: false, extensions: 0, inactivity: 'none', talk: 'none', closing: 'none' }

/** Each scenario opens directly from the POC index (`?cenario=`). */
const SCENARIOS: Record<string, State> = {
  normal: base,
  inatividade: { ...base, inactivity: 'warned' },
  'sem-resposta': { ...base, inactivity: 'no-reply' },
  'sem-subcapitao': { ...base, subcaptain: false },
  votacao: { ...base, subcaptain: false, nomination: 'carla' },
  saida: { ...base, leaving: true },
  'saida-sem-subcapitao': { ...base, subcaptain: false, leaving: true },
  'novo-capitao': { ...base, subcaptain: false, succeeded: true },
  prazo: { ...base, extensions: 2 },
  'prazo-pedido': { ...base, extensions: 2, talk: 'requested' },
  'prazo-estendido': { ...base, extensions: 3, talk: 'extended' },
  'prazo-recusado': { ...base, extensions: 2, talk: 'refused' },
  'encerramento-pedido': { ...base, closing: 'requested' },
  encerrado: { ...base, closing: 'approved' },
}

const LOJA: Crest = { shape: 'shield', symbol: 'bolt', color: 3 }
const MAX = 8

const PEOPLE = [
  { id: 'rafael', name: 'Rafael Costa', role: 'Capitão' },
  { id: 'bruno', name: 'Bruno Lima', role: 'Back-end' },
  { id: 'carla', name: 'Carla Mendes', role: 'Back-end' },
  { id: 'ana', name: 'Ana Souza', role: 'Front-end' },
  { id: 'gustavo', name: 'Gustavo Reis', role: 'Front-end' },
  { id: 'lara', name: 'Lara Nunes', role: 'Back-end' },
]

const DEADLINES = ['01/12', '15/12', '29/12', '12/01']

export default function Show() {
  const [params, setParams] = useSearchParams()
  const scenario = params.get('cenario') ?? 'normal'
  const view = params.get('visao') === 'membro' ? 'member' : 'captain'
  const setView = (v: string) =>
    setParams((p) => {
      p.set('visao', v === 'member' ? 'membro' : 'capitao')
      return p
    })
  return <Poc key={scenario} start={SCENARIOS[scenario] ?? base} view={view} setView={setView} />
}

function Poc({ start, view, setView }: { start: State; view: string; setView: (v: string) => void }) {
  const [s, setS] = useState(start)
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch }))

  useDebugActions('POC: Meu squad', [
    { label: 'Recomeçar', run: () => setS(base) },
    { label: 'Gustavo sem atividade há 10 dias', run: () => set({ inactivity: 'warned' }) },
    { label: 'Sem resposta em 5 dias', run: () => set({ inactivity: 'no-reply' }) },
    { label: '20 dias sem atividade', run: () => set({ inactivity: 'released' }) },
    { label: 'Squad sem subcapitão', run: () => set({ subcaptain: false, nomination: 'none' }) },
    { label: 'Carla se indica para subcapitã', run: () => set({ subcaptain: false, nomination: 'carla', vote: null }) },
    { label: 'Capitão avisa a saída', run: () => set({ leaving: true }) },
    { label: 'Bruno assumiu como capitão', run: () => set({ subcaptain: false, succeeded: true, leaving: false, nomination: 'none' }) },
    { label: 'Duas extensões usadas', run: () => set({ extensions: 2, talk: 'none' }) },
    { label: 'Pediu a terceira extensão', run: () => set({ extensions: 2, talk: 'requested' }) },
    { label: 'Staff aprovou a extensão', run: () => set({ extensions: 3, talk: 'extended' }) },
    { label: 'Staff recusou a extensão', run: () => set({ extensions: 2, talk: 'refused' }) },
    { label: 'Pediu o encerramento', run: () => set({ closing: 'requested' }) },
    { label: 'Staff aprovou o encerramento', run: () => set({ closing: 'approved' }) },
  ])

  const urgent = !s.subcaptain

  return (
    <div className="squad-page my-squad-poc">
      <PageHeader title="Meu squad" description="Lugares, subcapitão, prazo e log. Dados de exemplo; nada é gravado." />
      <Tabs value={view} onValueChange={setView}>
        <TabsList variant="segmented" aria-label="Visão">
          <TabsTrigger value="captain">Capitão</TabsTrigger>
          <TabsTrigger value="member">Membro</TabsTrigger>
        </TabsList>
        <TabsContent value="captain" className="my-squad-poc__screen">
          <SquadHead s={s} you={s.succeeded ? 'Você assumiu como capitão em 12/12.' : 'Você é o capitão.'} />
          <div className="my-squad-poc__grid">
            <div className="my-squad-poc__col">
              {/* Subcaptain and leaving are decisions that cannot wait: while open, they lead the page. */}
              {urgent && <SubcaptainCaptain s={s} set={set} />}
              {s.leaving && <LeaveCard s={s} set={set} />}
              <ProjectCard s={s} set={set} captain />
              <Places s={s} />
              <ActivityCard s={s} />
              {!urgent && <SubcaptainCaptain s={s} set={set} />}
              {!s.leaving && <LeaveCard s={s} set={set} />}
            </div>
            <SquadLog s={s} captain />
          </div>
        </TabsContent>
        <TabsContent value="member" className="my-squad-poc__screen">
          <SquadHead s={s} you="Você ocupa um lugar de Front-end." />
          <div className="my-squad-poc__grid">
            <div className="my-squad-poc__col">
              <InactivityNotice s={s} set={set} />
              <CaptainLeavingNotice s={s} />
              <SubcaptainMember s={s} set={set} />
              <ProjectCard s={s} set={set} captain={false} />
              <Places s={s} />
            </div>
            <SquadLog s={s} captain={false} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function SquadHead({ s, you }: { s: State; you: string }) {
  return (
    <Card>
      <CardHeader>
        <span className="my-squad-poc__person">
          <SquadCrest crest={LOJA} size="md" />
          <span className="my-squad-poc__stack">
            <h2>Loja Comunitária</h2>
            <span className="squad-page__muted">Capitão {s.succeeded ? 'Bruno Lima' : 'Rafael Costa'}. {you}</span>
          </span>
        </span>
        <Badge variant="success">Ativo</Badge>
      </CardHeader>
      {s.leaving && (
        <Callout variant="warning" icon={<CalendarClock size={16} aria-hidden />}>
          Rafael sai do squad em 12/12.{' '}
          {s.subcaptain ? 'Bruno Lima assume como capitão.' : 'O squad ainda não tem quem assuma como capitão.'}
        </Callout>
      )}
    </Card>
  )
}

function ProjectCard({ s, set, captain }: { s: State; set: (p: Partial<State>) => void; captain: boolean }) {
  const deadline = DEADLINES[s.extensions]
  const needsStaff = s.extensions >= 2 && s.talk !== 'extended'
  if (s.closing === 'approved') {
    return (
      <Card>
        <CardHeader>
          <h2>Projeto Checkout</h2>
          <Badge variant="neutral">Encerrado</Badge>
        </CardHeader>
        <p className="squad-page__muted">
          Encerrado em 27/11, com a aprovação da staff. As candidaturas pendentes e a lista de espera se encerraram, sem contar como recusa.
        </p>
        {captain && (
          <div className="squad-page__actions">
            <Button asChild>
              <Link to="/app/squads/project-poc">Criar o próximo projeto</Link>
            </Button>
          </div>
        )}
      </Card>
    )
  }
  return (
    <Card>
      <CardHeader>
        <h2>Projeto Checkout</h2>
        <Badge variant="success">Ativo</Badge>
      </CardHeader>
      {/* Extensions and the staff limit are for the captain and the staff; the member sees only the date. */}
      <p className="squad-page__muted">
        {captain ? (
          <>
            Começou em 06/10. Previsão de 8 semanas, até {deadline}
            {s.extensions > 0 && `, depois de ${s.extensions === 1 ? '1 extensão' : `${s.extensions} extensões`}`}. A previsão não é trava.
          </>
        ) : (
          `Começou em 06/10. Previsão de término em ${deadline}.`
        )}
      </p>
      {captain && s.closing === 'requested' && (
        <Callout icon={<Clock size={16} aria-hidden />}>Você pediu o encerramento em 27/11. O projeto continua ativo até a staff aprovar.</Callout>
      )}
      {captain && s.closing === 'none' && (
        <>
          <div className="squad-page__actions">
            <Button variant="secondary" disabled={needsStaff} onClick={() => set({ extensions: s.extensions + 1 })}>
              Estender 2 semanas
            </Button>
            <Button variant="ghost" onClick={() => set({ closing: 'requested' })}>
              Pedir encerramento
            </Button>
          </div>
          {s.talk === 'extended' ? (
            <p className="squad-page__muted">A staff aprovou a terceira extensão. Uma nova extensão passa de novo pela staff.</p>
          ) : s.talk === 'refused' ? (
            <Callout icon={<CalendarClock size={16} aria-hidden />}>A staff recusou a terceira extensão. A previsão continua até {deadline}.</Callout>
          ) : !needsStaff ? (
            <p className="squad-page__muted">
              Você pode estender sozinho mais {2 - s.extensions === 1 ? '1 vez' : '2 vezes'}. O encerramento precisa da aprovação da staff.
            </p>
          ) : s.talk === 'none' ? (
            <>
              <p className="squad-page__muted">Você já estendeu duas vezes. A terceira precisa da aprovação da staff.</p>
              <div className="squad-page__actions">
                <Button variant="secondary" onClick={() => set({ talk: 'requested' })}>
                  Pedir a terceira extensão
                </Button>
              </div>
            </>
          ) : (
            <Callout icon={<Clock size={16} aria-hidden />}>Você pediu a terceira extensão em 27/11. A staff aprova ou recusa.</Callout>
          )}
        </>
      )}
    </Card>
  )
}


function Places({ s }: { s: State }) {
  const released = s.inactivity === 'released' || s.inactivity === 'left'
  // After the succession, Rafael left and Bruno moved from his Back-end seat to the captain's.
  const people = PEOPLE.filter((p) => !(released && p.id === 'gustavo') && !(s.succeeded && p.id === 'rafael')).map((p) =>
    s.succeeded && p.id === 'bruno' ? { ...p, role: 'Capitão' } : p,
  )
  const free = MAX - people.length
  return (
    <Card>
      <CardHeader>
        <h2>Lugares</h2>
        <span className="squad-page__muted">
          <span className="my-squad-poc__num">{people.length}</span> de <span className="my-squad-poc__num">{MAX}</span> pessoas
        </span>
      </CardHeader>
      <ul className="my-squad-poc__places">
        {people.map((p) => (
          <li key={p.id} className="my-squad-poc__place">
            <Avatar src={null} name={p.name} size="sm" />
            <span className="my-squad-poc__stack">
              <span className="squad-page__name">{p.name}</span>
              <span className="squad-page__muted">{p.role === 'Capitão' ? 'Lugar fixo do capitão' : p.role}</span>
            </span>
            {p.role === 'Capitão' && <Badge variant="tag">Capitão</Badge>}
            {p.id === 'bruno' && s.subcaptain && <Badge variant="tag">Subcapitão</Badge>}
          </li>
        ))}
        {Array.from({ length: free }, (_, i) => (
          <li key={`free-${i}`} className="my-squad-poc__place" data-free>
            <span className="my-squad-poc__empty" aria-hidden />
            <span className="my-squad-poc__stack">
              <span className="squad-page__name">{s.succeeded && i === 0 ? 'Back-end' : released && i === 0 ? 'Front-end' : 'Full-stack'}</span>
              <span className="squad-page__muted">Lugar livre</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="squad-page__muted">Capitão e subcapitão são responsabilidades: o subcapitão continua no lugar da função dele.</p>
    </Card>
  )
}

const ACTIVITY: Record<Exclude<Inactivity, 'none'>, string> = {
  warned: 'Sem atividade no GitHub há 16 dias. O Hub avisou o Gustavo em 25/11; ele tem até 02/12 para responder.',
  'no-reply': 'Gustavo não respondeu ao aviso em 5 dias. Fale com ele por fora do Hub, como no Discord. Aos 20 dias sem atividade, o lugar fica livre.',
  left: 'Gustavo saiu do squad depois do aviso. O lugar de Front-end dele chamou a lista de espera.',
  released: 'O lugar de Front-end do Gustavo ficou livre aos 20 dias sem atividade e chamou a lista de espera. Não é punição, e nada sai do histórico dele.',
}

function ActivityCard({ s }: { s: State }) {
  return (
    <Card>
      <CardHeader>
        <h2>Atividade</h2>
        <span className="squad-page__muted">Só você e a staff veem</span>
      </CardHeader>
      {s.inactivity === 'none' ? (
        <p className="squad-page__muted">Todo mundo teve atividade no GitHub nos últimos 10 dias.</p>
      ) : (
        <div className="squad-page__row my-squad-poc__activity">
          <span className="my-squad-poc__person">
            <Avatar src={null} name="Gustavo Reis" size="sm" />
            <span className="my-squad-poc__stack">
              <span className="squad-page__name">Gustavo Reis</span>
              <span className="squad-page__muted">{ACTIVITY[s.inactivity]}</span>
            </span>
          </span>
        </div>
      )}
      <p className="squad-page__muted">Conta o que acontece no GitHub: commit, PR, revisão ou item do board. Abrir o Hub não conta.</p>
    </Card>
  )
}

function SubcaptainCaptain({ s, set }: { s: State; set: (p: Partial<State>) => void }) {
  return (
    <Card>
      <CardHeader>
        <h2>Subcapitão</h2>
        {!s.subcaptain && <Badge variant="warning">Decisão rápida</Badge>}
      </CardHeader>
      {s.succeeded && (
        <p className="squad-page__muted">
          Você era o subcapitão e assumiu como capitão. Seu lugar de Back-end ficou livre para a lista de espera, e o squad elege um subcapitão novo. Só se indica
          quem quer.
        </p>
      )}
      {!s.subcaptain && (
        <Callout variant="warning" icon={<UserRoundCheck size={16} aria-hidden />}>
          {s.nomination !== 'none'
            ? 'Votação aberta até 04/12. Sem subcapitão, se você sair, o squad fica sem quem assuma.'
            : 'Todo squad precisa de um subcapitão. Sem ele, se você sair, o squad fica sem quem assuma.'}
        </Callout>
      )}
      {s.subcaptain ? (
        <p className="squad-page__muted">Bruno Lima é o subcapitão. Ele segue no lugar de Back-end e assume se você sair.</p>
      ) : s.nomination !== 'none' ? (
        <p className="squad-page__muted">
          {s.nomination === 'carla' ? 'Carla Mendes' : 'Gustavo Reis'} se indicou. O squad vota sim ou não até 04/12, sem placar.
        </p>
      ) : (
        <>
          <p className="squad-page__muted">Ninguém se indicou ainda. Você pode convidar alguém, que pode recusar sem consequência.</p>
          <div className="squad-page__actions">
            <Button variant="secondary" disabled={s.invited} onClick={() => set({ invited: true })}>
              Convidar a Carla
            </Button>
          </div>
          <FormMessage tone="success">{s.invited ? 'Convite enviado. Se ela aceitar, o squad vota sim ou não.' : ''}</FormMessage>
        </>
      )}
    </Card>
  )
}

function LeaveCard({ s, set }: { s: State; set: (p: Partial<State>) => void }) {
  const [confirming, setConfirming] = useState(false)
  return (
    <Card>
      <CardHeader>
        <h2>Sair do squad</h2>
        {s.leaving && <Badge variant="warning">Decisão rápida</Badge>}
      </CardHeader>
      {s.leaving ? (
        <>
          <Callout variant="warning" icon={<CalendarClock size={16} aria-hidden />}>
            Faltam 15 dias para a sua saída, em 12/12.
          </Callout>
          <p className="squad-page__muted">
            Você sai em 12/12. Até lá, passe o bastão:{' '}
            {s.subcaptain
              ? 'Bruno assume, e o lugar de Back-end dele fica livre para a lista de espera.'
              : 'o squad é avisado, quem quiser se indica e o squad vota sim ou não em 7 dias. Sem maioria de sim, a staff aloca.'}
          </p>
          <div className="squad-page__actions">
            <Button variant="ghost" onClick={() => set({ leaving: false })}>
              Desistir da saída
            </Button>
          </div>
        </>
      ) : confirming ? (
        <>
          <p className="squad-page__muted">A saída vale 15 dias depois do aviso, em 12/12. A troca entra no log do squad.</p>
          <div className="squad-page__actions">
            <Button variant="danger" onClick={() => (set({ leaving: true }), setConfirming(false))}>
              Confirmar aviso
            </Button>
            <Button variant="ghost" onClick={() => setConfirming(false)}>
              Cancelar
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="squad-page__muted">Capitão sai com aviso de 15 dias, para o squad não ficar parado.</p>
          <div className="squad-page__actions">
            <Button variant="danger" onClick={() => setConfirming(true)}>
              Avisar saída
            </Button>
          </div>
        </>
      )}
    </Card>
  )
}

function InactivityNotice({ s, set }: { s: State; set: (p: Partial<State>) => void }) {
  if (s.inactivity === 'none') return null
  return (
    <Card>
      <CardHeader>
        <h2>Atividade no Checkout</h2>
        <span className="squad-page__muted">Só você, o capitão e a staff veem</span>
      </CardHeader>
      {s.inactivity === 'left' ? (
        <p className="squad-page__muted">Você saiu do squad. Seu lugar foi para quem está na lista de espera, e nada sai do seu histórico.</p>
      ) : s.inactivity === 'released' ? (
        <p className="squad-page__muted">Seu lugar ficou livre depois de 20 dias sem atividade. Isso não é punição, e nada sai do seu histórico.</p>
      ) : (
        <>
          <Callout icon={<Clock size={16} aria-hidden />}>Você está sem atividade no Checkout há 10 dias. Vai continuar atuando ou prefere sair e liberar o lugar?</Callout>
          <div className="squad-page__actions">
            <Button onClick={() => set({ inactivity: 'none' })}>Vou continuar</Button>
            <Button variant="danger" onClick={() => set({ inactivity: 'left' })}>
              Sair e liberar o lugar
            </Button>
          </div>
          <p className="squad-page__muted">
            Não há pausa: um lugar parado é um lugar que outra pessoa poderia ocupar. Aos 20 dias sem atividade, ele fica livre. Conta o que acontece
            no GitHub; abrir o Hub não conta.
          </p>
        </>
      )}
    </Card>
  )
}

function CaptainLeavingNotice({ s }: { s: State }) {
  if (!s.leaving) return null
  return (
    <Card>
      <CardHeader>
        <h2>Troca de capitão</h2>
        <Badge variant="warning">Decisão rápida</Badge>
      </CardHeader>
      <Callout variant="warning" icon={<CalendarClock size={16} aria-hidden />}>
        {s.subcaptain ? 'Rafael sai em 12/12.' : 'Rafael sai em 12/12. Indicações e votação em até 7 dias.'}
      </Callout>
      <p className="squad-page__muted">
        {s.subcaptain
          ? 'Rafael avisou a saída. Bruno assume como capitão em 12/12, com os mesmos critérios, a fila e a lista de espera. A fila pausa durante a troca, e ninguém perde lugar por isso.'
          : 'Rafael avisou a saída, e o squad não tem subcapitão. Quem quiser ser capitão se indica; o squad vota sim ou não em 7 dias.'}
      </p>
      {!s.subcaptain && (
        <div className="squad-page__actions">
          <Button variant="secondary">Quero ser capitão</Button>
        </div>
      )}
    </Card>
  )
}

function SubcaptainMember({ s, set }: { s: State; set: (p: Partial<State>) => void }) {
  if (s.subcaptain) return null
  return (
    <Card>
      <CardHeader>
        <h2>Subcapitão</h2>
        <Badge variant="warning">Decisão rápida</Badge>
      </CardHeader>
      <Callout variant="warning" icon={<UserRoundCheck size={16} aria-hidden />}>
        {s.nomination === 'carla' && !s.vote ? 'Seu voto conta até 04/12.' : 'O squad está sem subcapitão. Isso precisa ser resolvido logo.'}
      </Callout>
      {s.nomination === 'carla' ? (
        <>
          <span className="my-squad-poc__person">
            <Avatar src={null} name="Carla Mendes" size="sm" />
            <span className="my-squad-poc__stack">
              <span className="squad-page__name">Carla Mendes se indicou</span>
              <span className="squad-page__muted">
                Atua no Checkout: <span className="my-squad-poc__mono">he4rt/loja-checkout#18</span> merged e revisões de PR.
              </span>
            </span>
          </span>
          {s.vote ? (
            <p className="squad-page__muted">Você votou {s.vote === 'yes' ? 'sim' : 'não'}. O resultado sai em 04/12, sem placar. Um “não” não é recusa pública.</p>
          ) : (
            <div className="squad-page__actions">
              <Button variant="secondary" onClick={() => set({ vote: 'yes' })}>
                Sim
              </Button>
              <Button variant="secondary" onClick={() => set({ vote: 'no' })}>
                Não
              </Button>
              <span className="squad-page__muted">Até 04/12.</span>
            </div>
          )}
        </>
      ) : s.nomination === 'me' ? (
        <Callout icon={<UserRoundCheck size={16} aria-hidden />}>Você se indicou. O squad vota sim ou não até 04/12, sem placar.</Callout>
      ) : (
        <>
          <p className="squad-page__muted">
            O squad está sem subcapitão. É um compromisso: você ajuda o capitão e assume se ele sair, sem deixar sua função. Só se indica quem
            quer.
          </p>
          <Field id="evidence" label="Evidência no projeto" hint="Opcional. Um PR, uma revisão ou uma entrega aceita.">
            <Input id="evidence" placeholder="he4rt/loja-checkout#21" />
          </Field>
          <div className="squad-page__actions">
            <Button variant="secondary" onClick={() => set({ nomination: 'me' })}>
              Quero ser subcapitão
            </Button>
          </div>
        </>
      )}
    </Card>
  )
}

function SquadLog({ s, captain }: { s: State; captain: boolean }) {
  return (
    <Card className="my-squad-poc__log">
      <CardHeader>
        <h2>Log do squad</h2>
      </CardHeader>
      <TrailLog>
        {s.leaving && <TrailLogItem tone="warning" title="Rafael avisou a saída" meta="Vale em 12/12. Hoje." />}
        {s.succeeded && <TrailLogItem tone="move" title="Squad sem subcapitão" meta="Indicações abertas. Hoje." />}
        {s.succeeded && <TrailLogItem tone="success" title="Bruno Lima assumiu como capitão" meta="Era o subcapitão. O lugar de Back-end dele ficou livre. 12/12." />}
        {s.succeeded && <TrailLogItem tone="past" title="Rafael Costa saiu do squad" meta="Com aviso de 15 dias. 12/12." />}
        {s.inactivity === 'released' && <TrailLogItem tone="past" title="Lugar de Front-end do Gustavo ficou livre" meta="20 dias sem atividade. Hoje." />}
        {captain && s.talk === 'extended' && <TrailLogItem tone="move" title="Previsão estendida de 29/12 para 12/01" meta="Terceira extensão, aprovada pela staff. Hoje." />}
        {/* The log never erases: one line per extension, newest first. */}
        {captain && s.talk === 'refused' && <TrailLogItem tone="warning" title="Terceira extensão recusada" meta="Pela staff. A previsão continua até 29/12. Hoje." />}
        {[2, 1]
          .filter((n) => captain && n <= s.extensions)
          .map((n) => (
            <TrailLogItem key={n} tone="move" title={`Previsão estendida até ${DEADLINES[n]}`} meta={`Rafael Costa. Extensão ${n} de 2 sem a staff.`} />
          ))}
        {s.closing === 'approved' && <TrailLogItem tone="past" title="Projeto Checkout encerrado" meta="Pedido de Rafael Costa, aprovado pela staff. 27/11." />}
        <TrailLogItem tone="success" title="Ana Souza entrou como Front-end" meta="Confirmou a entrada. 20/11." />
        <TrailLogItem tone="move" title="Critérios de Front-end na versão 2" meta="Rafael Costa. 14/11." />
        {(s.subcaptain || s.succeeded) && <TrailLogItem tone="success" title="Bruno Lima virou subcapitão" meta="O squad votou sim. 10/10." />}
        <TrailLogItem tone="move" title="Projeto Checkout começou" meta="Previsão de 8 semanas. 06/10." />
        <TrailLogItem tone="past" title="Brasão trocado para o escudo laranja" meta="Rafael Costa. 02/10." />
        <TrailLogItem tone="past" title="Squad criado pela staff" meta="Capitão Rafael Costa. 28/09." />
      </TrailLog>
      <p className="squad-page__muted my-squad-poc__note">
        <ShieldCheck size={16} aria-hidden /> O log nunca apaga.
      </p>
    </Card>
  )
}
