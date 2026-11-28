import { ArrowRightLeft, FolderClosed, FolderOpen, ListChecks } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { TrailLog, TrailLogItem } from '@/components/ui/trail-log'
import { useDebugActions } from '@/debug/use-debug-actions'
import { FullStackOffer, ManyApplications, SecondOption, SubcaptainStepDown } from '../components/more-flows'
import '../../squads/components/squad-page.css'
import './show.css'

/*
 * Design POC of the member's flows still without a screen (docs: "Squads: proposta ao time"): criteria
 * changed with an open application (2.2), a new application after "Ainda não atende" (2.7), a transfer
 * to another squad (2.3), a project closed with an open application (2.3) and the notice of a new project
 * for who stays (2.4). Local state only: no action, no store.
 */

type State = {
  criteria: 'notice' | 'kept' | 'withdrawn'
  confirmingWithdraw: boolean
  reapply: 'form' | 'sent'
  transfer: 'open' | 'offer' | 'confirmed'
  closed: boolean
  newProject: 'notice' | 'leaving' | 'left'
}

const base: State = { criteria: 'notice', confirmingWithdraw: false, reapply: 'form', transfer: 'open', closed: true, newProject: 'notice' }

/** Each scenario opens directly from the POC index (`?cenario=`), on its tab. */
const SCENARIOS: Record<string, { tab: string; state: Partial<State> }> = {
  criterios: { tab: 'criteria', state: {} },
  'criterios-retirada': { tab: 'criteria', state: { criteria: 'withdrawn' } },
  'nova-candidatura': { tab: 'reapply', state: {} },
  transferencia: { tab: 'transfer', state: {} },
  'transferencia-oferta': { tab: 'transfer', state: { transfer: 'offer' } },
  encerrado: { tab: 'closed', state: {} },
  'projeto-novo': { tab: 'new', state: {} },
  'varias-candidaturas': { tab: 'many', state: {} },
  'segunda-opcao': { tab: 'second', state: {} },
  'full-stack': { tab: 'fullstack', state: {} },
  'deixar-subcapitao': { tab: 'stepdown', state: {} },
}

/** Ana's last application to the Catálogo: what the captain checked and the single feedback she read. */
const PREVIOUS = [
  { criterion: 'Monta telas em Livewire a partir do design', met: true },
  { criterion: 'Escreve teste de componente', met: false },
  { criterion: 'Explica as escolhas no PR', met: false },
  { criterion: 'Cuida de acessibilidade básica', met: true },
]
const FEEDBACK =
  'As telas do loja-basement mostram que você monta bem a partir do design. Faltou ver um teste de componente e um PR em que você explica por que escolheu um caminho.'

export default function Show() {
  const [params] = useSearchParams()
  const scenario = params.get('cenario') ?? 'criterios'
  const start = SCENARIOS[scenario] ?? SCENARIOS.criterios
  return <Poc key={scenario} tab={start.tab} state={{ ...base, ...start.state }} />
}

function Poc({ tab: startTab, state }: { tab: string; state: State }) {
  const [s, setS] = useState(state)
  const [tab, setTab] = useState(startTab)
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch }))

  useDebugActions('POC: fluxos do membro', [
    { label: 'Recomeçar', run: () => setS(state) },
    { label: 'Critérios mudaram', run: () => (set({ criteria: 'notice' }), setTab('criteria')) },
    { label: 'Retirou a candidatura', run: () => (set({ criteria: 'withdrawn' }), setTab('criteria')) },
    { label: 'Nova candidatura', run: () => (set({ reapply: 'form' }), setTab('reapply')) },
    { label: 'Transferência com oferta', run: () => (set({ transfer: 'offer' }), setTab('transfer')) },
    { label: 'Projeto encerrado', run: () => setTab('closed') },
    { label: 'Projeto novo no squad', run: () => (set({ newProject: 'notice' }), setTab('new')) },
    { label: 'Várias candidaturas fora de squad', run: () => setTab('many') },
    { label: 'Oferta pela segunda opção', run: () => setTab('second') },
    { label: 'Full-stack com oferta de Front-end', run: () => setTab('fullstack') },
    { label: 'Subcapitão deixa a responsabilidade', run: () => setTab('stepdown') },
  ])

  return (
    <div className="squad-page member-poc">
      <PageHeader
        title="Fluxos do membro"
        description="Fluxos do membro nos squads, cada um numa aba. Dados de exemplo; nada é gravado."
        parent={{ to: '/app/squads/pocs?papel=membro', label: 'POCs do Membro' }}
      />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList variant="segmented" aria-label="Fluxo">
          <TabsTrigger value="criteria">Critérios mudaram</TabsTrigger>
          <TabsTrigger value="reapply">Nova candidatura</TabsTrigger>
          <TabsTrigger value="transfer">Transferência</TabsTrigger>
          <TabsTrigger value="closed">Projeto encerrado</TabsTrigger>
          <TabsTrigger value="new">Projeto novo</TabsTrigger>
          <TabsTrigger value="many">Várias candidaturas</TabsTrigger>
          <TabsTrigger value="second">Segunda opção</TabsTrigger>
          <TabsTrigger value="fullstack">Full-stack</TabsTrigger>
          <TabsTrigger value="stepdown">Subcapitão</TabsTrigger>
        </TabsList>
        <div className="member-poc__grid">
          <div className="member-poc__col">
            <TabsContent value="criteria" className="member-poc__screen">
              <CriteriaChanged s={s} set={set} />
            </TabsContent>
            <TabsContent value="reapply" className="member-poc__screen">
              <Reapply s={s} set={set} />
            </TabsContent>
            <TabsContent value="transfer" className="member-poc__screen">
              <Transfer s={s} set={set} />
            </TabsContent>
            <TabsContent value="closed" className="member-poc__screen">
              <ProjectClosed />
            </TabsContent>
            <TabsContent value="new" className="member-poc__screen">
              <NewProject s={s} set={set} />
            </TabsContent>
            <TabsContent value="many" className="member-poc__screen">
              <ManyApplications />
            </TabsContent>
            <TabsContent value="second" className="member-poc__screen">
              <SecondOption />
            </TabsContent>
            <TabsContent value="fullstack" className="member-poc__screen">
              <FullStackOffer />
            </TabsContent>
            <TabsContent value="stepdown" className="member-poc__screen">
              <SubcaptainStepDown />
            </TabsContent>
          </div>
          <MemberLog s={s} />
        </div>
      </Tabs>
    </div>
  )
}

/** 2.2: the application stays and is checked by the version she read; the notice informs, it does not ask. */
function CriteriaChanged({ s, set }: { s: State; set: (p: Partial<State>) => void }) {
  return (
    <Card>
      <CardHeader>
        <h2>Critérios de Front-end mudaram</h2>
        <Badge variant="neutral">Versão 3</Badge>
      </CardHeader>
      {s.criteria === 'withdrawn' ? (
        <p className="squad-page__muted">
          Você retirou a candidatura ao Catálogo. Isso não conta como recusa. Se quiser, pode se candidatar de novo pela versão 3.
        </p>
      ) : (
        <>
          <p className="squad-page__muted">Rafael Costa mudou os critérios de Front-end do Catálogo em 27/11. O que mudou:</p>
          <ul className="member-poc__changes">
            <li>
              <Badge variant="success">Novo</Badge> Já revisou um PR de outra pessoa
            </li>
            <li>
              <Badge variant="neutral">Saiu</Badge> Cuida de acessibilidade básica
            </li>
          </ul>
          <Callout icon={<ListChecks size={16} aria-hidden />}>
            Sua candidatura continua valendo. Ela é conferida pela versão 2, a que você leu quando se candidatou. Você não precisa fazer nada.
          </Callout>
          {s.criteria === 'kept' ? (
            <FormMessage tone="success">Candidatura mantida.</FormMessage>
          ) : s.confirmingWithdraw ? (
            <div className="squad-page__actions">
              <Button variant="danger" onClick={() => set({ criteria: 'withdrawn', confirmingWithdraw: false })}>
                Confirmar retirada
              </Button>
              <Button variant="ghost" onClick={() => set({ confirmingWithdraw: false })}>
                Cancelar
              </Button>
            </div>
          ) : (
            <div className="squad-page__actions">
              <Button variant="secondary" onClick={() => set({ criteria: 'kept' })}>
                Manter candidatura
              </Button>
              <Button variant="ghost" onClick={() => set({ confirmingWithdraw: true })}>
                Retirar candidatura
              </Button>
            </div>
          )}
          <p className="squad-page__muted">Retirar não conta como recusa, e você pode se candidatar de novo pela versão 3.</p>
        </>
      )}
    </Card>
  )
}

/** 2.7: a new application, the previous one stays in the history. "O que mudou" only on what was missing. */
function Reapply({ s, set }: { s: State; set: (p: Partial<State>) => void }) {
  const missing = PREVIOUS.filter((c) => !c.met)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const ready = missing.every((c) => (answers[c.criterion] ?? '').trim().length >= 20)

  if (s.reapply === 'sent') {
    return (
      <Card>
        <CardHeader>
          <h2>Candidatura enviada</h2>
          <Badge variant="info">Em conferência</Badge>
        </CardHeader>
        <p className="squad-page__muted">
          Rafael vê o retorno anterior ao lado do que mudou. A candidatura de 20/11 fica no seu histórico.
        </p>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader>
          <h2>Nova candidatura ao Catálogo</h2>
          <Badge variant="neutral">Front-end</Badge>
        </CardHeader>
        <p className="squad-page__muted">Sem carência. Conte o que mudou nos critérios que faltaram da outra vez.</p>
        <div className="member-poc__feedback">
          <strong>Retorno de 22/11.</strong> {FEEDBACK}
        </div>
      </Card>
      {PREVIOUS.map((c) => (
        <div key={c.criterion} className="member-poc__criterion">
          <span className="member-poc__criterion-head">
            {c.criterion}
            <Badge variant={c.met ? 'success' : 'warning'}>{c.met ? 'Atendeu' : 'Ainda não'}</Badge>
          </span>
          {!c.met && (
            <>
              <Field id={`changed-${c.criterion}`} label="O que mudou neste critério?" required>
                <Textarea
                  id={`changed-${c.criterion}`}
                  value={answers[c.criterion] ?? ''}
                  placeholder="O que você fez desde a última candidatura."
                  onChange={(e) => setAnswers({ ...answers, [c.criterion]: e.target.value })}
                />
              </Field>
              <Field id={`link-${c.criterion}`} label="Link da evidência" hint="Opcional. Um PR, uma issue ou um repositório.">
                <Input id={`link-${c.criterion}`} placeholder="he4rt/loja-basement#12" />
              </Field>
            </>
          )}
        </div>
      ))}
      <div className="squad-page__actions">
        <Button disabled={!ready} onClick={() => set({ reapply: 'sent' })}>
          Enviar candidatura
        </Button>
        {!ready && <span className="squad-page__muted">Responda os {missing.length} critérios que faltaram, com ao menos 20 caracteres.</span>}
      </div>
    </>
  )
}

/** 2.3: inside a squad, one transfer application at a time; confirming the new one leaves the current. */
function Transfer({ s, set }: { s: State; set: (p: Partial<State>) => void }) {
  return (
    <>
      <Card>
        <CardHeader>
          <h2>Transferência para a Agenda Aberta</h2>
          <Badge variant={s.transfer === 'confirmed' ? 'success' : s.transfer === 'offer' ? 'warning' : 'info'}>
            {s.transfer === 'confirmed' ? 'Confirmada' : s.transfer === 'offer' ? 'Lugar reservado até 02/12' : 'Em conferência'}
          </Badge>
        </CardHeader>
        {s.transfer === 'confirmed' ? (
          <Callout icon={<ArrowRightLeft size={16} aria-hidden />}>
            Você entrou na Agenda Aberta e saiu da Loja Comunitária. Seu lugar de Front-end de lá chamou a lista de espera. Nada sai do seu histórico.
          </Callout>
        ) : s.transfer === 'offer' ? (
          <>
            <p className="squad-page__muted">
              Lia Prado escolheu você para um lugar de Front-end no projeto Agenda. Ao confirmar, você sai da Loja Comunitária, e o seu lugar de lá vai para a
              lista de espera.
            </p>
            <div className="squad-page__actions">
              <Button onClick={() => set({ transfer: 'confirmed' })}>Confirmar a entrada</Button>
              <Button variant="ghost">Recusar o lugar</Button>
            </div>
          </>
        ) : (
          <p className="squad-page__muted">
            Você está na Loja Comunitária e pode ter uma candidatura de transferência aberta por vez. Continua no seu lugar até confirmar a entrada no outro squad.
          </p>
        )}
        <p className="squad-page__muted">Sugestão em discussão: o capitão atual só fica sabendo quando você confirma.</p>
      </Card>
      {s.transfer === 'open' && (
        <Card>
          <CardHeader>
            <h2>Projeto Painel, squad Dados Abertos</h2>
          </CardHeader>
          <p className="squad-page__muted">Você já tem uma candidatura de transferência aberta, para a Agenda Aberta. Retire aquela para se candidatar aqui.</p>
          <div className="squad-page__actions">
            <Button disabled>Candidatar-se</Button>
          </div>
        </Card>
      )}
    </>
  )
}

/** 2.3: the project closed; pending applications and the waitlist end, not as a refusal. */
function ProjectClosed() {
  return (
    <Card>
      <CardHeader>
        <h2>Projeto Vitrine encerrado</h2>
        <Badge variant="neutral">Encerrado</Badge>
      </CardHeader>
      <Callout icon={<FolderClosed size={16} aria-hidden />}>
        Sua candidatura de Front-end ao Vitrine, da Agenda Aberta, se encerrou junto com o projeto, e a lista de espera também. Isso não conta como recusa.
      </Callout>
      <p className="squad-page__muted">Você está livre para se candidatar em outros squads.</p>
      <div className="squad-page__actions">
        <Button asChild variant="secondary">
          <Link to="/app/squads">Ver squads com candidaturas abertas</Link>
        </Button>
      </div>
    </Card>
  )
}

/** 2.4: who stays does not confirm; an informative notice, the natural moment to leave. */
function NewProject({ s, set }: { s: State; set: (p: Partial<State>) => void }) {
  return (
    <Card>
      <CardHeader>
        <h2>Projeto novo na Loja Comunitária</h2>
        <Badge variant="success">Começou em 01/12</Badge>
      </CardHeader>
      {s.newProject === 'left' ? (
        <p className="squad-page__muted">Você saiu do squad. Seu lugar de Front-end foi para a lista de espera, e nada sai do seu histórico.</p>
      ) : (
        <>
          <Callout icon={<FolderOpen size={16} aria-hidden />}>
            O squad começou o projeto Cupons. Você continua no seu lugar de Front-end, sem precisar confirmar.
          </Callout>
          <p className="squad-page__muted">Se quiser sair, este é o melhor momento: o projeto acabou de começar.</p>
          {s.newProject === 'leaving' ? (
            <div className="squad-page__actions">
              <Button variant="danger" onClick={() => set({ newProject: 'left' })}>
                Confirmar saída
              </Button>
              <Button variant="ghost" onClick={() => set({ newProject: 'notice' })}>
                Cancelar
              </Button>
            </div>
          ) : (
            <div className="squad-page__actions">
              <Button variant="ghost" onClick={() => set({ newProject: 'leaving' })}>
                Sair do squad
              </Button>
            </div>
          )}
        </>
      )}
    </Card>
  )
}

function MemberLog({ s }: { s: State }) {
  return (
    <Card>
      <CardHeader>
        <h2>Seu histórico</h2>
      </CardHeader>
      <TrailLog>
        {s.newProject === 'left' && <TrailLogItem tone="past" title="Saiu da Loja Comunitária" meta="No início do projeto Cupons. Hoje." />}
        {s.transfer === 'confirmed' && <TrailLogItem tone="move" title="Entrou na Agenda Aberta" meta="Transferência da Loja Comunitária. Hoje." />}
        {s.reapply === 'sent' && <TrailLogItem tone="move" title="Nova candidatura ao Catálogo" meta="Front-end. Hoje." />}
        {s.criteria === 'withdrawn' && <TrailLogItem tone="past" title="Retirou a candidatura ao Catálogo" meta="Critérios mudaram. Não conta como recusa." />}
        <TrailLogItem tone="warning" title="Retorno do Catálogo: ainda não atende" meta="2 de 4 critérios. 22/11." />
        <TrailLogItem tone="move" title="Candidatura ao Catálogo" meta="Front-end, versão 2 dos critérios. 20/11." />
        <TrailLogItem tone="success" title="Entrou na Loja Comunitária" meta="Front-end. 06/10." />
      </TrailLog>
    </Card>
  )
}
