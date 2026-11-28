import { Check, FolderCheck, Lock, Plus, X } from 'lucide-react'
import { useActionState, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Input } from '@/components/ui/input'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useDebugActions } from '@/debug/use-debug-actions'
import { Count, FlowField, FlowSection } from '@/modules/panel-app/components/flow-field'
import { FlowStepper } from '@/modules/panel-app/components/flow-stepper'
import { SquadCrest } from '@/modules/panel-app/components/squad-crest'
import type { Crest } from '@/modules/panel-app/lib/squad-crest'
import { CopyCriteriaDialog } from '../components/copy-criteria-dialog'
import '../../squads/components/squad-page.css'
import './show.css'

/*
 * Design POC: the captain creates the squad's next project (H4, H5, H7). Local state only: no action, no
 * store. Not meant to be committed.
 */

const ROLES = ['Back-end', 'Front-end', 'Full-stack', 'Mobile'] as const
type Role = (typeof ROLES)[number]
type Seat = { rowId: string; role: Role; who: string | null }
type Text = { rowId: string; text: string }

const row = () => crypto.randomUUID()

/** At most 8 people per squad, counting the captain (Renan's proposal). */
const MAX = 8

/** Project sizes (Daniel's idea). The size counts everyone, captain included; it only fills the open seats. */
const SIZES: { id: string; label: string; size: number; description: string; roles: Role[] }[] = [
  { id: 'pair', label: 'Dupla', size: 2, description: 'Uma correção, uma lib pequena ou um estudo em par.', roles: ['Full-stack'] },
  { id: 'trio', label: 'Trio', size: 3, description: 'Uma feature de ponta a ponta.', roles: ['Back-end', 'Front-end'] },
  { id: 'quintet', label: 'Quinteto', size: 5, description: 'Um produto pequeno.', roles: ['Back-end', 'Back-end', 'Front-end', 'Front-end'] },
  { id: 'large', label: 'Grande', size: 7, description: 'Frentes em paralelo. Exige mais de você para acompanhar todo mundo.', roles: ['Back-end', 'Back-end', 'Back-end', 'Front-end', 'Front-end', 'Full-stack'] },
]

/** Bruno and Carla stay in the squad from the Checkout: they keep their Back-end seat. */
const STAYING: { who: string; role: Role }[] = [
  { who: 'Bruno Lima', role: 'Back-end' },
  { who: 'Carla Mendes', role: 'Back-end' },
]

/** Who stays keeps a seat; the size fills the rest with open seats, taking out the roles already taken. */
function seatsOf(sizeId: string): Seat[] {
  const size = SIZES.find((m) => m.id === sizeId) ?? SIZES[2]
  const open = [...size.roles]
  for (const s of STAYING) {
    const i = open.indexOf(s.role)
    if (i >= 0) open.splice(i, 1)
  }
  return [...STAYING.map((s) => ({ rowId: row(), ...s })), ...open.slice(0, Math.max(0, size.size - 1 - STAYING.length)).map((role) => ({ rowId: row(), role, who: null }))]
}

/** Planned length in weeks. The end date is counted from the start, which only comes after everyone got feedback. */
const DURATIONS = ['4', '6', '8', '12']

function endOf(weeks: string) {
  const end = new Date(Date.UTC(2026, 11, 8 + Number(weeks) * 7))
  return `${String(end.getUTCDate()).padStart(2, '0')}/${String(end.getUTCMonth() + 1).padStart(2, '0')}`
}

const CRITERIA: Record<Role, string> = {
  'Back-end': 'Modela regra de negócio com teste em Pest',
  'Front-end': 'Monta telas em Livewire a partir do design',
  'Full-stack': 'Entrega uma feature da API à tela, com teste nas duas pontas',
  Mobile: 'Testa as telas em Android e iOS',
}

/** The steps of the form; the buttons name the step they lead to, as in the Showcase. */
const STEPS = ['Projeto', 'Lugares', 'Critérios', 'Candidaturas', 'Revisar'] as const

const STEP_COPY = [
  { title: 'O próximo projeto do squad', hint: 'O Hub só pede o objetivo, um critério de aceite e um de avaliação.' },
  { title: 'Quem continua e quem entra', hint: 'Quem segue no squad mantém a função. Você escolhe o tamanho e a função dos lugares abertos.' },
  { title: 'O que você confere em cada função', hint: 'Começam vazios, só com o piso da staff. Até 5 por função, que dê para conferir num PR ou numa resposta.' },
  { title: 'Como as pessoas se candidatam', hint: 'A janela, as perguntas e o repositório do projeto.' },
  { title: 'Revise e crie o projeto', hint: 'É assim que quem se candidata vai ver o projeto.' },
]

const LOJA: Crest = { shape: 'shield', symbol: 'bolt', color: 3 }

export default function Show() {
  // `?etapa=` opens a step and `?modelo=` a size, straight from the POC index; `cheio` is a squad with 8 people.
  const [params, setParams] = useSearchParams()
  const requested = Number(params.get('etapa'))
  const step = requested >= 1 && requested <= STEPS.length ? requested : 1
  const [furthest, setFurthest] = useState(step)
  const start = params.get('modelo') ?? 'quintet'

  const [name, setName] = useState('Catálogo')
  const [goal, setGoal] = useState('Catálogo da loja com busca, filtros e página de produto.')
  const [stack, setStack] = useState('Laravel, Livewire, Pest')
  // A closed value in weeks, so the log records exactly what was planned and each extension.
  const [weeks, setWeeks] = useState('8')
  const [acceptance, setAcceptance] = useState<Text[]>([
    { rowId: row(), text: 'Busca devolve resultado em até 300 ms com 5 mil produtos' },
    { rowId: row(), text: 'Filtros por categoria e preço ficam na URL' },
  ])
  const [evaluation, setEvaluation] = useState<Text[]>([{ rowId: row(), text: 'Testes automatizados' }])
  const [seats, setSeats] = useState<Seat[]>(() => (start === 'cheio' ? [...seatsOf('large'), { rowId: row(), role: 'Front-end', who: null }] : seatsOf(start)))
  const [roleCriteria, setRoleCriteria] = useState<Record<Role, Text[]>>(() => Object.fromEntries(ROLES.map((r) => [r, [{ rowId: row(), text: '' }]])) as Record<Role, Text[]>)
  const [copied, setCopied] = useState('')
  const [windowEnd, setWindowEnd] = useState('2026-12-03')
  const [questions, setQuestions] = useState(['', ''])
  const [repository, setRepository] = useState<'create' | 'link'>('create')

  const total = seats.length + 1
  const size = SIZES.find((m) => m.size === total)
  const staying = seats.filter((x) => x.who)
  const free = seats.filter((s) => !s.who)
  const freeRoles = [...new Set(free.map((s) => s.role))]
  const roles = [...new Set(seats.map((s) => s.role))]
  // Below 8 people every new project opens at least 1 seat, so a size that only fits who stays is off.
  const smallest = staying.length + 2
  const limit = Math.min(3 * free.length, 15)
  const rolesWithout = freeRoles.filter((r) => !roleCriteria[r].some((c) => c.text.trim()))

  const checks: ChecklistItem[] = [
    { label: 'Objetivo final', done: !!goal.trim(), note: goal.trim() ? 'obrigatório' : 'Falta o objetivo', step: 1 },
    { label: 'Critério de aceite', done: acceptance.some((a) => a.text.trim()), note: 'obrigatório', step: 1 },
    { label: 'Critério de avaliação', done: evaluation.some((e) => e.text.trim()), note: 'obrigatório', step: 1 },
    {
      label: 'Um lugar aberto',
      done: free.length > 0 || total >= MAX,
      note: free.length > 0 || total >= MAX ? 'obrigatório abaixo de 8' : 'Falta abrir um lugar',
      step: 2,
    },
    {
      label: 'Critérios das funções abertas',
      done: rolesWithout.length === 0,
      note: rolesWithout.length ? `Falta ${list(rolesWithout)}` : 'obrigatório',
      step: 3,
    },
    { label: 'Perguntas da candidatura', done: questions.some((q) => q.trim()), note: 'recomendado', step: 4, optional: true },
  ]
  const missing = checks.filter((c) => !c.done && !c.optional)

  const [result, create, pending] = useActionState(async (): Promise<string> => {
    await new Promise((resolve) => setTimeout(resolve, 900))
    return `Projeto ${name.trim()} criado, com ${weeks} semanas previstas. O GitHub App está criando he4rt/loja-${slug(name)}, e as candidaturas abrem quando o repositório estiver pronto.`
  }, '')

  function goTo(next: number) {
    setFurthest((current) => Math.max(current, next))
    setParams(
      (p) => {
        p.set('etapa', String(next))
        return p
      },
      { preventScrollReset: false },
    )
  }

  const pickModel = (id: string) => setSeats(seatsOf(id))

  useDebugActions('POC: capitão cria o projeto', [
    { label: 'Começar do zero (Trio)', run: () => pickModel('trio') },
    { label: 'Projeto grande', run: () => pickModel('large') },
    { label: 'Squad cheio (8 pessoas)', run: () => setSeats([...seatsOf('large'), { rowId: row(), role: 'Front-end', who: null }]) },
    { label: 'Todos continuam, sem lugar livre (erro esperado)', run: () => setSeats(seatsOf('quintet').map((x, i) => ({ ...x, who: x.who ?? ['Diego Ramos', 'Júlia Martins'][i - 2] }))) },
    { label: 'Sem critério de avaliação (erro esperado)', run: () => setEvaluation([]) },
    { label: 'Nome longo', run: () => setName('Catálogo com busca, filtros, comparação de produtos e recomendações da comunidade') },
    { label: 'Ir para a revisão', run: () => (setFurthest(STEPS.length), goTo(STEPS.length)) },
  ])

  const copy = STEP_COPY[step - 1]

  return (
    <div className="project-poc">
      <header className="project-poc__bar">
        <nav className="project-poc__path" aria-label="Caminho">
          <Link viewTransition to="/app/squads/my-squad-poc?visao=capitao">
            Loja Comunitária
          </Link>
          <span aria-hidden>/</span>
          <span aria-current="page">Novo projeto</span>
        </nav>
        <Button variant="secondary" size="sm" asChild>
          <Link to="/app/squads/my-squad-poc?visao=capitao">Cancelar</Link>
        </Button>
      </header>

      <div className="project-poc__body">
        <FlowStepper steps={STEPS} step={step} furthest={furthest} onSelect={goTo} />
        <form action={create} className="project-poc__layout">
          <section className="project-poc__main" aria-labelledby="project-poc-title">
            <header className="project-poc__header">
              <h1 id="project-poc-title">{copy.title}</h1>
              <p>{copy.hint}</p>
            </header>

            {step === 1 && (
              <>
                <Callout icon={<FolderCheck size={16} aria-hidden />}>
                  O Checkout foi encerrado com a aprovação da staff. Um squad tem um projeto ativo por vez, então este é o próximo.
                </Callout>
                <FlowSection id="project-identity" title="O projeto">
                  <FlowField id="name" label="Nome" note="obrigatório" count={<Count value={name} max={80} />}>
                    <Input id="name" value={name} maxLength={80} placeholder="Ex.: Catálogo" onChange={(e) => setName(e.target.value)} />
                  </FlowField>
                  <FlowField id="goal" label="Objetivo final" note="obrigatório" count={<Count value={goal} max={240} />}>
                    <Textarea id="goal" value={goal} maxLength={240} onChange={(e) => setGoal(e.target.value)} />
                  </FlowField>
                  <FlowField id="stack" label="Stack" note="separe por vírgula">
                    <Input id="stack" value={stack} onChange={(e) => setStack(e.target.value)} />
                  </FlowField>
                  <FlowField id="duration" label="Duração prevista" note="não é trava" hint={`Se começar em 08/12, termina em ${endOf(weeks)}. Você estende 2 semanas por vez.`} group>
                    <ToggleGroup type="single" aria-labelledby="duration-label" value={weeks} onValueChange={(v) => v && setWeeks(v)}>
                      {DURATIONS.map((w) => (
                        <ToggleGroupItem key={w} value={w}>
                          {w} semanas
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                  </FlowField>
                </FlowSection>
                <FlowSection id="project-criteria" title="Critérios do projeto" hint="Você aceita as entregas pelos critérios de aceite. Os de avaliação viram as competências que o validador avalia.">
                  <TextList id="acceptance" label="Critérios de aceite" note="pelo menos 1" add="Adicionar critério de aceite" placeholder="Ex.: o carrinho mantém os itens depois do login" items={acceptance} onChange={setAcceptance} />
                  <TextList id="evaluation" label="Critérios de avaliação" note="pelo menos 1" add="Adicionar competência" placeholder="Ex.: Modelagem de dados" items={evaluation} onChange={setEvaluation} />
                </FlowSection>
              </>
            )}

            {step === 2 && (
              <>
                <FlowSection id="project-staying" title="Quem continua" note="do Checkout" hint="Mantêm a função e não precisam se candidatar de novo.">
                  <ul className="project-poc__seats" aria-label="Quem continua">
                    <li className="project-poc__seat">
                      <Person name="Rafael Costa" title="Rafael Costa" text="Capitão, você" />
                      <span className="squad-page__muted project-poc__fixed">
                        <Lock size={14} aria-hidden /> Continua
                      </span>
                    </li>
                    {staying.map((seat) => (
                      <li key={seat.rowId} className="project-poc__seat">
                        <Person name={seat.who ?? ''} title={seat.who ?? ''} text={seat.role} />
                        <span className="squad-page__muted project-poc__fixed">Continua</span>
                      </li>
                    ))}
                  </ul>
                </FlowSection>
                <FlowSection
                  id="project-size"
                  title="Tamanho do projeto"
                  aside={
                    <>
                      <span className="project-poc__num">{total}</span> de <span className="project-poc__num">{MAX}</span> pessoas
                    </>
                  }
                  hint={size ? `${size.label}: ${size.size} pessoas, com você. ${size.description}` : `${total} pessoas, com você. Tamanho seu, fora dos modelos.`}
                >
                  <ToggleGroup type="single" aria-label="Tamanho do projeto" value={size?.id ?? ''} onValueChange={(v) => v && pickModel(v)} className="project-poc__sizes">
                    {SIZES.map((m) => (
                      <ToggleGroupItem
                        key={m.id}
                        value={m.id}
                        disabled={m.size < smallest}
                        title={m.size < smallest ? `${staying.length + 1} pessoas continuam, e todo projeto novo abre pelo menos 1 lugar.` : undefined}
                      >
                        {m.label} <span className="project-poc__num">{m.size}</span>
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </FlowSection>
                <FlowSection
                  id="project-open"
                  title="Lugares abertos"
                  note="para candidaturas"
                  aside={
                    <>
                      <span className="project-poc__num">{free.length}</span> {free.length === 1 ? 'livre' : 'livres'}
                    </>
                  }
                  hint="Escolha a função de cada um. Funções da v1: só desenvolvimento."
                >
                  <ul className="project-poc__seats" aria-label="Lugares abertos">
                    {free.map((seat, i) => (
                      <li key={seat.rowId} className="project-poc__seat" data-free>
                        <span className="project-poc__who">
                          <span className="project-poc__empty" aria-hidden />
                          <span className="project-poc__who-text">
                            <span className="squad-page__name">Lugar {i + 1}</span>
                            <span className="squad-page__muted">Livre</span>
                          </span>
                        </span>
                        <ToggleGroup
                          type="single"
                          aria-label={`Função do lugar ${i + 1}`}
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
                          aria-label={`Remover o lugar ${i + 1}`}
                          title="Remover o lugar"
                          onClick={() => setSeats((prev) => prev.filter((x) => x.rowId !== seat.rowId))}
                        >
                          <X size={16} aria-hidden />
                        </Button>
                      </li>
                    ))}
                  </ul>
                  <div className="squad-page__actions">
                    <Button type="button" variant="secondary" size="sm" disabled={total >= MAX} onClick={() => setSeats((prev) => [...prev, { rowId: row(), role: 'Back-end', who: null }])}>
                      <Plus size={16} aria-hidden /> Adicionar lugar
                    </Button>
                    {total >= MAX && <span className="squad-page__muted">Limite de 8 pessoas, com você.</span>}
                  </div>
                </FlowSection>
              </>
            )}

            {step === 3 && (
              <>
                <FlowSection id="project-floor" title="Piso da staff" note="igual em todos os squads">
                  <div className="project-poc__floor">
                    <Lock size={16} aria-hidden />
                    <span>Teste de entrada aprovado, GitHub vinculado e código de conduta aceito. O Hub confere sozinho; sem ele, a candidatura não chega a você.</span>
                  </div>
                </FlowSection>
                <FlowSection
                  id="project-role-criteria"
                  title="Critérios de cada função"
                  note="até 5"
                  aside={
                    <CopyCriteriaDialog
                      roles={roles}
                      onCopy={(byRole, from) => {
                        setRoleCriteria((prev) => {
                          const next = { ...prev }
                          for (const [r, items] of Object.entries(byRole) as [Role, string[]][]) {
                            const kept = prev[r].filter((c) => c.text.trim())
                            const fresh = items.filter((t) => !kept.some((c) => c.text === t)).map((text) => ({ rowId: row(), text }))
                            next[r] = [...kept, ...fresh].slice(0, 5)
                          }
                          return next
                        })
                        setCopied(`Copiados do ${from}. Revise cada um: a cópia vira a versão 1 deste projeto, e o log registra de onde veio.`)
                      }}
                    />
                  }
                  hint="A pessoa está apta com metade deles; nenhum é obrigatório."
                >
                  <FormMessage tone="success">{copied}</FormMessage>
                  {freeRoles.map((r) => (
                    <TextList
                      key={r}
                      id={`criteria-${r}`}
                      label={r}
                      note={`${roleCriteria[r].filter((c) => c.text.trim()).length} de 5`}
                      add={`Adicionar critério de ${r}`}
                      placeholder={`Ex.: ${CRITERIA[r]}`}
                      items={roleCriteria[r]}
                      max={5}
                      onChange={(items) => setRoleCriteria((prev) => ({ ...prev, [r]: items }))}
                    />
                  ))}
                </FlowSection>
              </>
            )}

            {step === 4 && (
              <>
                <FlowSection id="project-window" title="Janela de candidatura">
                  <FlowField id="window" label="Candidaturas abertas até" note="obrigatório" hint={`Fecha antes se chegar a ${limit} candidaturas: 3 por lugar livre, até 15. O projeto só começa quando todo mundo recebeu retorno.`}>
                    <Input id="window" type="date" value={windowEnd} onChange={(e) => setWindowEnd(e.target.value)} />
                  </FlowField>
                </FlowSection>
                <FlowSection id="project-questions" title="Perguntas da candidatura" note="recomendado" hint="Todo mundo que se candidata à mesma função responde às mesmas perguntas.">
                  {questions.map((q, i) => (
                    <FlowField key={i} id={`q${i + 1}`} label={`Pergunta ${i + 1}`} note="opcional" count={<Count value={q} max={200} />}>
                      <Input
                        id={`q${i + 1}`}
                        value={q}
                        maxLength={200}
                        placeholder={i === 0 ? 'Ex.: Conte uma tela ou API que você montou e como testou.' : 'Ex.: Quantas horas por semana você tem para o squad?'}
                        onChange={(e) => setQuestions((prev) => prev.map((x, j) => (j === i ? e.target.value : x)))}
                      />
                    </FlowField>
                  ))}
                </FlowSection>
                <FlowSection id="project-repo" title="Repositório">
                  <RadioCards value={repository} onValueChange={(v) => setRepository(v as 'create' | 'link')} aria-label="Repositório">
                    <RadioCard value="create" label="Criar a partir do template" description={<span className="project-poc__mono">he4rt/loja-{slug(name) || 'projeto'}</span>} />
                    <RadioCard value="link" label="Vincular um repositório da He4rt" description="Para continuar um código que já existe na organização." />
                  </RadioCards>
                </FlowSection>
              </>
            )}

            {step === 5 && (
              <FlowSection id="project-review" title="Confira antes de criar">
                <ul className="project-poc__review">
                  <ReviewRow label="Projeto" value={`${name || 'Sem nome'}, ${weeks} semanas`} onEdit={() => goTo(1)} />
                  <ReviewRow label="Critérios do projeto" value={`${acceptance.filter((a) => a.text.trim()).length} de aceite, ${evaluation.filter((e) => e.text.trim()).length} de avaliação`} onEdit={() => goTo(1)} />
                  <ReviewRow label="Lugares" value={`${total} pessoas, ${free.length} ${free.length === 1 ? 'lugar aberto' : 'lugares abertos'}`} onEdit={() => goTo(2)} />
                  <ReviewRow
                    label="Critérios das funções"
                    value={freeRoles.map((r) => `${r}, ${roleCriteria[r].filter((c) => c.text.trim()).length} de 5`).join('; ') || 'Nenhuma função aberta'}
                    onEdit={() => goTo(3)}
                  />
                  <ReviewRow label="Candidaturas" value={`Até ${windowEnd.split('-').reverse().slice(0, 2).join('/')} ou ${limit} candidaturas`} onEdit={() => goTo(4)} />
                </ul>
              </FlowSection>
            )}

            <FormMessage tone={result ? 'success' : 'error'}>{result || (step === STEPS.length && missing.length ? `Ainda falta: ${list(missing.map((m) => m.label.toLowerCase()))}.` : '')}</FormMessage>
            <footer className="project-poc__nav">
              {step > 1 ? (
                <Button type="button" variant="secondary" onClick={() => goTo(step - 1)}>
                  {STEPS[step - 2]}
                </Button>
              ) : (
                <span />
              )}
              {step < STEPS.length ? (
                <Button type="button" onClick={() => goTo(step + 1)}>
                  Próximo: {STEPS[step].toLowerCase()}
                </Button>
              ) : (
                <Button type="submit" loading={pending} disabled={missing.length > 0 || !!result}>
                  Criar projeto
                </Button>
              )}
            </footer>
            {step === STEPS.length && <p className="squad-page__muted">Entra direto, sem conferência da staff.</p>}
          </section>

          <ProjectAside name={name} goal={goal} weeks={weeks} free={free} windowEnd={windowEnd} checks={checks} missing={missing.length} onStep={goTo} />
        </form>
      </div>
    </div>
  )
}

type ChecklistItem = { label: string; done: boolean; note: string; step: number; optional?: boolean }

/** Beside the form, as in the Showcase: the project as candidates will see it, and what is still missing. */
function ProjectAside({
  name,
  goal,
  weeks,
  free,
  windowEnd,
  checks,
  missing,
  onStep,
}: {
  name: string
  goal: string
  weeks: string
  free: Seat[]
  windowEnd: string
  checks: ChecklistItem[]
  missing: number
  onStep: (step: number) => void
}) {
  const byRole = ROLES.map((r) => [r, free.filter((s) => s.role === r).length] as const).filter(([, n]) => n > 0)
  const title = missing === 0 ? 'Pronto para criar' : missing === 1 ? 'Falta 1 item obrigatório' : `Faltam ${missing} itens obrigatórios`
  return (
    <aside className="project-poc__aside" aria-label="Prévia e checklist">
      <p className="project-poc__aside-label">Como vai aparecer para quem se candidata</p>
      <article className="project-poc__preview">
        <div className="project-poc__preview-head">
          <SquadCrest crest={LOJA} size="sm" />
          <span className="squad-page__muted">Loja Comunitária</span>
        </div>
        <h2 title={name}>{name.trim() || 'Nome do projeto'}</h2>
        <p className="project-poc__preview-goal">{goal.trim() || 'O objetivo final, em uma ou duas frases.'}</p>
        <div className="squad-page__chips">
          {byRole.length ? (
            byRole.map(([r, n]) => (
              <Badge key={r} variant="tag">
                <span className="project-poc__num">{n}</span> {r}
              </Badge>
            ))
          ) : (
            <span className="squad-page__muted">Nenhum lugar aberto</span>
          )}
        </div>
        <div className="project-poc__preview-foot">
          <span>Candidaturas até {windowEnd.split('-').reverse().slice(0, 2).join('/')}</span>
          <span>{weeks} semanas</span>
        </div>
      </article>
      <section className="project-poc__checklist" aria-labelledby="project-poc-checklist" data-ready={missing === 0 || undefined}>
        <h2 id="project-poc-checklist" aria-live="polite">
          {title}
        </h2>
        <ul>
          {checks.map((c) => (
            <li key={c.label} data-done={c.done || undefined} data-missing={(!c.done && !c.optional) || undefined}>
              <span className="project-poc__mark" aria-hidden>
                {c.done && <Check size={12} strokeWidth={3} />}
              </span>
              <button type="button" className="project-poc__check" onClick={() => onStep(c.step)}>
                {c.label}
              </button>
              <small>{c.note}</small>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  )
}

function ReviewRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return (
    <li>
      <span className="project-poc__review-text">
        <span className="squad-page__muted">{label}</span>
        <span className="project-poc__review-value">{value}</span>
      </span>
      <Button type="button" variant="ghost" size="sm" onClick={onEdit}>
        Editar
      </Button>
    </li>
  )
}

function TextList({
  id,
  label,
  note,
  add,
  placeholder,
  items,
  max,
  onChange,
}: {
  id: string
  label: string
  note?: string
  add: string
  placeholder: string
  items: Text[]
  max?: number
  onChange: (items: Text[]) => void
}) {
  return (
    <FlowField id={id} label={label} note={note} group>
      <div className="project-poc__list">
        {items.map((item, i) => (
          <div key={item.rowId} className="project-poc__list-row">
            <Input
              id={`${id}-${i}`}
              aria-label={`${label} ${i + 1}`}
              placeholder={placeholder}
              value={item.text}
              onChange={(e) => onChange(items.map((x) => (x.rowId === item.rowId ? { ...x, text: e.target.value } : x)))}
            />
            <Button type="button" variant="ghost" size="sm" aria-label={`Remover ${label.toLowerCase()} ${i + 1}`} onClick={() => onChange(items.filter((x) => x.rowId !== item.rowId))}>
              <X size={16} aria-hidden />
            </Button>
          </div>
        ))}
        <div>
          <Button type="button" variant="secondary" size="sm" disabled={max !== undefined && items.length >= max} onClick={() => onChange([...items, { rowId: row(), text: '' }])}>
            <Plus size={16} aria-hidden /> {add}
          </Button>
        </div>
      </div>
    </FlowField>
  )
}

function Person({ name, title, text }: { name: string; title: string; text: string }) {
  return (
    <span className="project-poc__who">
      <Avatar src={null} name={name} size="sm" />
      <span className="project-poc__who-text">
        <span className="squad-page__name" title={title}>
          {title}
        </span>
        <span className="squad-page__muted">{text}</span>
      </span>
    </span>
  )
}

function slug(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)
}

function list(items: string[]) {
  return items.length > 1 ? `${items.slice(0, -1).join(', ')} e ${items.at(-1)}` : items[0]
}
