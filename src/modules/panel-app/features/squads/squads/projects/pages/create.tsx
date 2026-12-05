import { Plus, X } from 'lucide-react'
import { useActionState, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { HelpPopover } from '@/components/ui/help-popover'
import { HelpLink } from '@/modules/panel-app/components/help-link'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useDebugActions } from '@/debug/use-debug-actions'
import { FEEDBACK_TOPICS } from '@/lib/feedback-topics'
import { GITHUB_ORG } from '@/lib/github'
import { db, type MockDb, type RoleId, type StartingPoint } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { activeProject, activeProjectAreas, carryCandidates, closeProjectState, LEVEL_LABELS, previousProject, PROJECT_DURATIONS, ruleValue, SQUAD_ROLE_LABELS, SUGGESTED_DEFINITION_OF_DONE } from '@/mocks/squads'
import { Count, FlowField, FlowSection } from '@/modules/panel-app/components/flow-field'
import { ProjectBriefFields, type DoneItem } from '@/components/squads/project-brief-fields'
import { useSquadPage } from '../../hooks/use-squad-page'
import { createSquadProject } from '../actions'
import '../../components/squad-page.css'
import './create.css'

type Text = { rowId: string; text: string }
type Criterion = Text & { topic: string; essential: boolean }

const row = () => crypto.randomUUID()
const blank = (): Text[] => [{ rowId: row(), text: '' }]
const blankCriterion = (): Criterion[] => [{ rowId: row(), text: '', topic: '', essential: false }]
const ALL_ROLE_IDS: RoleId[] = ['back-end', 'front-end', 'mobile']
const NO_SEATS: Record<RoleId, number> = { 'back-end': 0, 'front-end': 0, mobile: 0 }

/** Project sizes: the size counts everyone, the captain included, and fills the open seats by role. */
const SIZES: { id: string; label: string; text: string; seats: Partial<Record<RoleId, number>> }[] = [
  { id: 'dupla', label: 'Dupla', text: 'Uma correção, uma lib pequena ou um estudo em par.', seats: { 'back-end': 1 } },
  { id: 'trio', label: 'Trio', text: 'Uma feature de ponta a ponta.', seats: { 'back-end': 1, 'front-end': 1 } },
  { id: 'quinteto', label: 'Quinteto', text: 'Um produto pequeno.', seats: { 'back-end': 2, 'front-end': 2 } },
  { id: 'grande', label: 'Grande', text: 'Frentes em paralelo. Exige mais de você para acompanhar todo mundo.', seats: { 'back-end': 3, 'front-end': 3 } },
]
/** The size counts the carried people too: their seats plus the open ones. */
const sizeOf = (seats: Record<RoleId, number>, carried: Record<RoleId, number>) =>
  SIZES.find((s) => ALL_ROLE_IDS.every((r) => (s.seats[r] ?? 0) === seats[r] + carried[r]))?.id ?? ''

/** The captain's choice for one person of the previous project; unset until they pick. */
type Carry = { continues: boolean | null; feedback: string }

/** The squad's latest ended project with criteria for the role: the captain can start from them. */
function previousCriteria(state: MockDb, squadId: string, roleId: RoleId) {
  return state.projects
    .filter((p) => p.squadId === squadId && p.status === 'ended' && p.roles.some((r) => r.id === roleId && r.criteria.length > 0))
    .sort((a, b) => (b.endedAt ?? '').localeCompare(a.endedAt ?? ''))
    .map((p) => ({ name: p.name, criteria: p.roles.find((r) => r.id === roleId)!.criteria }))[0]
}

/** A week from today, as the date input reads it. */
function inAWeek() {
  const d = new Date(Date.now() + 7 * 86_400_000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * "Novo projeto" in Meu squad: the captain creates the squad's next project (ADR-0003), with no staff
 * review in between. The same standard fields as the admin's, plus the open seats by role, what the captain
 * checks in each and when applications close.
 */
export default function Create() {
  const navigate = useNavigate()
  const { state, userId, squad, manager } = useSquadPage()
  const [name, setName] = useState('')
  const [goal, setGoal] = useState('')
  const [acceptance, setAcceptance] = useState<Text[]>(blank)
  const [audience, setAudience] = useState('')
  const [scope, setScope] = useState('')
  const [done, setDone] = useState<DoneItem[]>(() => SUGGESTED_DEFINITION_OF_DONE.map((text) => ({ rowId: row(), text })))
  const [note, setNote] = useState('')
  const [stack, setStack] = useState('')
  const [levels, setLevels] = useState<StartingPoint[]>(['junior'])
  const [durationWeeks, setDurationWeeks] = useState(8)
  const [seats, setSeats] = useState<Record<RoleId, number>>({ ...NO_SEATS, 'back-end': 2, 'front-end': 2 })
  const [criteria, setCriteria] = useState<Record<RoleId, Criterion[]>>(() => ({ 'back-end': blankCriterion(), 'front-end': blankCriterion(), mobile: blankCriterion() }))
  const [criteriaConfirmed, setCriteriaConfirmed] = useState(false)
  const [closesOn, setClosesOn] = useState(inAWeek)
  const [repositoryMode, setRepositoryMode] = useState<'create' | 'link'>('create')
  const [repository, setRepository] = useState(`${GITHUB_ORG}/`)
  const [carry, setCarry] = useState<Record<string, Carry>>({})

  // The rules in force now: a new project uses them.
  const SQUAD_MAX_PEOPLE = ruleValue(state, 'squad_max_people')
  const ROLE_CRITERIA_MAX = ruleValue(state, 'role_criteria_max')
  const ROLE_ESSENTIALS_MAX = ruleValue(state, 'role_essentials_max')
  // The functions come from the staff's catalog; one that is not offered stays hidden.
  const ROLE_IDS = activeProjectAreas(state)
  const candidates = squad ? carryCandidates(state, squad.id) : []
  const previous = squad ? previousProject(state, squad.id) : undefined
  const choiceOf = (id: string): Carry => carry[id] ?? { continues: null, feedback: '' }
  const carried = candidates.filter((m) => choiceOf(m.id).continues === true)
  const carriedByRole = Object.fromEntries(ROLE_IDS.map((r) => [r, carried.filter((m) => m.roleId === r).length])) as Record<RoleId, number>
  const open = ROLE_IDS.filter((r) => seats[r] > 0)
  const people = 1 + carried.length + open.reduce((sum, r) => sum + seats[r], 0)

  const [result, submit, pending] = useActionState(async () => {
    try {
      await createSquadProject(userId, squad?.id ?? '', {
        name,
        goal,
        acceptanceCriteria: acceptance.map((a) => a.text),
        audience,
        scope,
        definitionOfDone: done.map((d) => d.text),
        note,
        stack,
        expectedLevel: levels,
        roles: open.map((id) => ({ id, seats: seats[id], criteria: criteria[id].map(({ text, topic, essential }) => ({ text, topic, essential })) })),
        closesOn,
        durationWeeks,
        criteriaConfirmed,
        repositoryMode,
        repository,
        carry: candidates.flatMap((m) => {
          const choice = choiceOf(m.id)
          return choice.continues === null ? [] : [{ membershipId: m.id, continues: choice.continues, feedback: choice.feedback }]
        }),
      })
      navigate(`/app/squads/${squad?.slug}`)
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)

  const project = squad ? activeProject(state, squad.id) : undefined

  useDebugActions('Novo projeto (capitão)', [
    { label: 'Entrar como Rafael (capitão)', run: () => db.set((s) => ({ ...s, session: { userId: 'u6' } })) },
    {
      label: 'Staff encerra o projeto atual',
      description: 'Sem projeto ativo, o capitão pode criar o próximo e escolher quem segue.',
      run: () => project && db.set((s) => closeProjectState(s, project.id, 'u1', Date.now())),
    },
    {
      label: 'Todos seguem',
      run: () => setCarry(Object.fromEntries(candidates.map((m) => [m.id, { continues: true, feedback: '' }]))),
    },
    {
      label: 'Ninguém segue, com retorno',
      run: () =>
        setCarry(Object.fromEntries(candidates.map((m) => [m.id, { continues: false, feedback: 'Suas entregas foram boas; neste projeto preciso de outra função.' }]))),
    },
    {
      label: 'Não segue sem retorno (erro esperado)',
      run: () => setCarry(Object.fromEntries(candidates.map((m) => [m.id, { continues: false, feedback: '' }]))),
    },
    {
      label: 'Preencher válido',
      run: () => {
        setName('Avaliações')
        setGoal('Avaliações de produto com nota, comentário e moderação antes de publicar.')
        setAcceptance([{ rowId: row(), text: 'Avaliação só de quem comprou o produto' }, { rowId: row(), text: 'Comentário passa pela moderação antes de aparecer' }])
        setAudience('Quem compra na loja da comunidade e quem vende nela: a avaliação ajuda a escolher e mostra o que melhorar.')
        setScope('Entra: nota, comentário e moderação. Fica de fora: resposta do vendedor e fotos nas avaliações.')
        setStack('Laravel, Livewire, Pest')
        setSeats({ ...NO_SEATS, 'back-end': 2, 'front-end': 1 })
        setCriteria({
          'back-end': [
            { rowId: row(), text: 'Modela regra de negócio com teste em Pest', topic: 'Regras de negócio', essential: true },
            { rowId: row(), text: 'Revisa o PR de outra pessoa', topic: 'Estrutura e arquitetura', essential: false },
          ],
          'front-end': [{ rowId: row(), text: 'Monta telas em Livewire a partir do design', topic: 'Layout e hierarquia', essential: true }],
          mobile: blankCriterion(),
        })
        setRepositoryMode('create')
        setRepository(`${GITHUB_ORG}/loja-avaliacoes`)
        setCriteriaConfirmed(true)
        // The first person continues; the others do not, with the captain's feedback.
        setCarry(
          Object.fromEntries(
            candidates.map((m, i) => [m.id, i === 0 ? { continues: true, feedback: '' } : { continues: false, feedback: 'Boas entregas no checkout; este projeto precisa de outra função.' }]),
          ),
        )
      },
    },
    { label: 'Nove pessoas (erro esperado)', run: () => setSeats({ ...NO_SEATS, 'back-end': 4, 'front-end': 4 }) },
    { label: 'Critérios sem nenhum essencial (erro esperado)', run: () => setCriteria((c) => ({ ...c, 'back-end': c['back-end'].map((x) => ({ ...x, essential: false })) })) },
    { label: 'Projeto sem escopo (erro esperado)', run: () => setScope('') },
    { label: 'Função aberta sem critério (erro esperado)', run: () => setCriteria((c) => ({ ...c, 'back-end': blankCriterion() })) },
    { label: 'Desmarcar a conferência dos critérios (erro esperado)', run: () => setCriteriaConfirmed(false) },
  ])

  if (!squad) return <NotFound />
  if (!manager) return <Navigate to={`/app/squads/${squad.slug}`} replace />

  const header = (
    <PageHeader
      path={[{ to: `/app/squads/${squad.slug}`, label: 'Meu squad' }]}
      kind="Novo projeto"
      title={squad.name}
      status={
        <HelpPopover
          label="Dúvidas sobre o novo projeto"
          items={[
            {
              question: 'Por que os critérios não mudam depois?',
              answer: 'Cada pessoa se candidata respondendo a eles, e a candidatura é conferida pelos mesmos critérios. Mudar no meio deixaria quem já respondeu sem saber pelo que foi avaliado.',
            },
            {
              question: 'Quem segue do projeto anterior?',
              answer: `Quem você escolher, pessoa por pessoa, com a mesma função. Quem segue tem ${ruleValue(state, 'continue_days')} dias para dizer que não continua; quem não segue recebe o seu retorno privado e pode se candidatar ao projeto novo.`,
            },
            {
              question: 'Quantas extensões posso pedir?',
              answer: `Você estende o prazo ${ruleValue(state, 'extensions_without_staff')} vezes sozinho, de 1 a 4 semanas cada, com motivo. Depois disso, cada extensão é um pedido que a staff aprova ou recusa.`,
            },
          ]}
        >
          <HelpLink question="sq-o-que-e" />
        </HelpPopover>
      }
      description="O próximo projeto do squad. Ele nasce como rascunho: a staff o aprova antes de abrir as candidaturas."
    />
  )

  if (project) {
    return (
      <div className="squad-page">
        {header}
        <p className="squad-page__muted">
          {project.status === 'draft'
            ? `O projeto ${project.name} espera a aprovação da staff. As candidaturas abrem depois dela.`
            : `O squad está com o projeto ${project.name}. Encerre-o antes de criar o próximo.`}
        </p>
      </div>
    )
  }

  const updateList = <T extends { rowId: string }>(list: T[], rowId: string, patch: Partial<T>) =>
    list.map((x) => (x.rowId === rowId ? { ...x, ...patch } : x))

  return (
    <div className="squad-page">
      {header}
      <form action={submit} className="project-new">
        <div className="project-new__main">
          <FlowSection id="project-title" title="Projeto" note="obrigatório">
            <FlowField id="name" label="Nome" count={<Count value={name} max={40} />}>
              <Input id="name" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
            </FlowField>
            <FlowField id="goal" label="Objetivo final" hint="O que existe quando o projeto termina.">
              <Textarea id="goal" value={goal} onChange={(e) => setGoal(e.target.value)} />
            </FlowField>
            <ProjectBriefFields audience={audience} onAudience={setAudience} scope={scope} onScope={setScope} done={done} onDone={setDone} />
            <FlowField id="stack" label="Stack" hint="Separe por vírgula.">
              <Input id="stack" value={stack} onChange={(e) => setStack(e.target.value)} />
            </FlowField>
            <FlowField id="duration" label="Duração prevista" group>
              <ToggleGroup type="single" variant="chips" aria-label="Duração prevista" value={String(durationWeeks)} onValueChange={(v) => v && setDurationWeeks(Number(v))}>
                {PROJECT_DURATIONS.map((w) => (
                  <ToggleGroupItem key={w} value={String(w)}>
                    {w} semanas
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </FlowField>
            <FlowField id="levels" label="Nível esperado" group>
              <ToggleGroup type="multiple" variant="chips" value={levels} onValueChange={(v) => setLevels(v as StartingPoint[])}>
                {(['beginner', 'junior', 'mid', 'senior'] as const).map((l) => (
                  <ToggleGroupItem key={l} value={l}>
                    {LEVEL_LABELS[l]}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </FlowField>
          </FlowSection>

          <FlowSection id="acceptance-title" title="Critérios de aceite" hint="Você aceita as entregas contra estes critérios.">
            <ul className="project-new__list">
              {acceptance.map((a, i) => (
                <li key={a.rowId}>
                  <Input aria-label={`Critério de aceite ${i + 1}`} value={a.text} onChange={(e) => setAcceptance(updateList(acceptance, a.rowId, { text: e.target.value }))} />
                  {acceptance.length > 1 && (
                    <Button type="button" variant="ghost" size="sm" aria-label="Remover" onClick={() => setAcceptance(acceptance.filter((x) => x.rowId !== a.rowId))}>
                      <X size={16} aria-hidden />
                    </Button>
                  )}
                </li>
              ))}
            </ul>
            <Button type="button" variant="secondary" size="sm" className="project-new__add" onClick={() => setAcceptance([...acceptance, ...blank()])}>
              <Plus size={14} aria-hidden />
              Adicionar critério
            </Button>
          </FlowSection>

          {candidates.length > 0 && (
            <FlowSection
              id="carry-title"
              title="Quem segue"
              note="obrigatório"
              hint={`Do ${previous?.name}, escolha pessoa por pessoa quem segue, com a mesma função.`}
            >
              <ul className="project-new__carry">
                {candidates.map((m) => {
                  const person = state.users.find((u) => u.id === m.userId)
                  const choice = choiceOf(m.id)
                  const set = (patch: Partial<Carry>) => setCarry({ ...carry, [m.id]: { ...choice, ...patch } })
                  return (
                    <li key={m.id}>
                      <div className="project-new__carry-head">
                        <span className="project-new__carry-name" title={person?.name}>
                          {person?.name ?? 'Membro removido'}
                          <span className="squad-page__muted"> {m.roleId ? SQUAD_ROLE_LABELS[m.roleId] : 'Sem função'}</span>
                        </span>
                        <ToggleGroup
                          type="single"
                          aria-label={`${person?.name} segue no projeto novo?`}
                          value={choice.continues === null ? '' : choice.continues ? 'yes' : 'no'}
                          onValueChange={(v) => v && set({ continues: v === 'yes' })}
                        >
                          <ToggleGroupItem value="yes">Segue</ToggleGroupItem>
                          <ToggleGroupItem value="no">Não segue</ToggleGroupItem>
                        </ToggleGroup>
                      </div>
                      {choice.continues === false && (
                        <FlowField id={`carry-${m.id}`} label={`Retorno para ${person?.name ?? 'a pessoa'}`} hint="Só a pessoa lê. Ao menos 30 caracteres." count={<Count value={choice.feedback} max={500} />}>
                          <Textarea id={`carry-${m.id}`} maxLength={500} value={choice.feedback} onChange={(e) => set({ feedback: e.target.value })} />
                        </FlowField>
                      )}
                    </li>
                  )
                })}
              </ul>
              <p className="squad-page__muted">Quem segue tem {ruleValue(state, 'continue_days')} dias para dizer que não continua.</p>
            </FlowSection>
          )}

          <FlowSection
            id="seats-title"
            title="Lugares"
            note={<span className="project-new__num">{people} de {SQUAD_MAX_PEOPLE} pessoas, com você</span>}
            hint="Escolha um tamanho e ajuste os lugares de cada função."
          >
            <ToggleGroup
              type="single"
              variant="chips"
              aria-label="Tamanho"
              value={sizeOf(seats, carriedByRole)}
              onValueChange={(id) => {
                const size = SIZES.find((s) => s.id === id)
                // The size counts whoever continues; it only fills the seats that are missing.
                if (size) setSeats(Object.fromEntries(ROLE_IDS.map((r) => [r, Math.max(0, (size.seats[r] ?? 0) - carriedByRole[r])])) as Record<RoleId, number>)
              }}
            >
              {SIZES.map((s) => (
                <ToggleGroupItem key={s.id} value={s.id} title={s.text}>
                  {s.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <ul className="project-new__roles">
              {ROLE_IDS.map((r) => (
                <li key={r}>
                  <label htmlFor={`seats-${r}`}>{SQUAD_ROLE_LABELS[r]}</label>
                  <Input
                    id={`seats-${r}`}
                    type="number"
                    min={0}
                    max={SQUAD_MAX_PEOPLE - 1}
                    value={seats[r]}
                    className="project-new__seats"
                    onChange={(e) => setSeats({ ...seats, [r]: Math.max(0, Math.floor(Number(e.target.value) || 0)) })}
                  />
                </li>
              ))}
            </ul>
          </FlowSection>

          <FlowSection
            id="criteria-title"
            title="O que você confere em cada função"
            hint={`Até ${ROLE_CRITERIA_MAX} por função, que dê para conferir num PR ou numa resposta. Marque 1${ROLE_ESSENTIALS_MAX > 1 ? ` a ${ROLE_ESSENTIALS_MAX}` : ''} como Essencial e os outros ficam Desejáveis: é apta a pessoa que cumpre todos os essenciais e metade dos desejáveis, arredondando para cima. O piso da staff (teste de entrada, GitHub e código de conduta) o Hub confere sozinho.`}
          >
            <Card variant="inset" className="project-new__guide" aria-label="Como escrever um critério">
              <p>
                <strong>Vale</strong> o que dá para ver num PR ou repositório: &quot;Escreve teste de componente&quot;, &quot;Explica as
                escolhas no PR&quot;.
              </p>
              <p>
                <strong>Não vale</strong> anos de experiência, formação, empresa ou traço pessoal (&quot;É dedicado&quot;). O critério
                avalia o trabalho, não a pessoa.
              </p>
            </Card>
            {open.length === 0 && <p className="squad-page__muted">Abra um lugar para escrever os critérios da função.</p>}
            {open.map((r) => {
              const previous = previousCriteria(state, squad.id, r)
              return (
              <div key={r} className="project-new__role">
                <h3>
                  {SQUAD_ROLE_LABELS[r]}
                  <span className="project-new__num">{criteria[r].length}/{ROLE_CRITERIA_MAX}, {criteria[r].filter((c) => c.essential).length}/{ROLE_ESSENTIALS_MAX} essenciais</span>
                </h3>
                {previous && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="project-new__reuse"
                    onClick={() =>
                      setCriteria({
                        ...criteria,
                        [r]: previous.criteria.slice(0, ROLE_CRITERIA_MAX).map((c) => ({ rowId: row(), text: c.text, topic: c.topic, essential: c.essential })),
                      })
                    }
                  >
                    Usar os critérios de {previous.name}
                  </Button>
                )}
                <ul className="project-new__list">
                  {criteria[r].map((c, i) => (
                    <li key={c.rowId}>
                      <Input
                        aria-label={`Critério ${i + 1} de ${SQUAD_ROLE_LABELS[r]}`}
                        value={c.text}
                        onChange={(e) => setCriteria({ ...criteria, [r]: updateList(criteria[r], c.rowId, { text: e.target.value }) })}
                      />
                      {criteria[r].length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-label="Remover"
                          onClick={() => setCriteria({ ...criteria, [r]: criteria[r].filter((x) => x.rowId !== c.rowId) })}
                        >
                          <X size={16} aria-hidden />
                        </Button>
                      )}
                      <label className="project-new__essential">
                        <Checkbox
                          checked={c.essential}
                          onCheckedChange={(v) => setCriteria({ ...criteria, [r]: updateList(criteria[r], c.rowId, { essential: v === true }) })}
                        />
                        <span>Essencial</span>
                      </label>
                      <ToggleGroup
                        type="single"
                        variant="chips"
                        className="project-new__topics"
                        aria-label={`Foco do critério ${i + 1} de ${SQUAD_ROLE_LABELS[r]}`}
                        value={c.topic}
                        onValueChange={(topic) => topic && setCriteria({ ...criteria, [r]: updateList(criteria[r], c.rowId, { topic }) })}
                      >
                        {FEEDBACK_TOPICS[r].map((topic) => (
                          <ToggleGroupItem key={topic} value={topic}>
                            {topic}
                          </ToggleGroupItem>
                        ))}
                      </ToggleGroup>
                    </li>
                  ))}
                </ul>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="project-new__add"
                  disabled={criteria[r].length >= ROLE_CRITERIA_MAX}
                  onClick={() => setCriteria({ ...criteria, [r]: [...criteria[r], ...blankCriterion()] })}
                >
                  <Plus size={14} aria-hidden />
                  Adicionar critério
                </Button>
              </div>
              )
            })}
            {open.length > 0 && (
              <label className="project-new__confirm">
                <Checkbox checked={criteriaConfirmed} onCheckedChange={(v) => setCriteriaConfirmed(v === true)} />
                <span>
                  <strong>Conferi os critérios.</strong> Eles não mudam depois que o projeto abrir as candidaturas, porque cada
                  pessoa responde a eles ao se candidatar.
                </span>
              </label>
            )}
          </FlowSection>

          <FlowSection id="note-title" title="Observação" hint="Opcional. Algo que a staff precisa saber antes de aprovar o projeto.">
            <FlowField id="note" label="Observação para a staff" count={<Count value={note} max={500} />}>
              <Textarea id="note" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
            </FlowField>
          </FlowSection>

          <FlowSection id="window-title" title="Candidaturas e repositório">
            <FlowField
              id="closes-on"
              label="Candidaturas abertas até"
              hint="Contam da aprovação da staff, com esta duração. Fecham antes se chegarem a 3 por lugar livre, até 15."
            >
              <Input id="closes-on" type="date" value={closesOn} onChange={(e) => setClosesOn(e.target.value)} className="project-new__date" />
            </FlowField>
            <FlowField id="repository" label="Repositório na organização" hint={repositoryMode === 'create' ? `Criado a partir de ${GITHUB_ORG}/template-squad, com o objetivo e os critérios no README.` : 'Um repositório que a He4rt já tem.'}>
              <ToggleGroup type="single" value={repositoryMode} aria-label="Repositório" onValueChange={(v) => v && setRepositoryMode(v as 'create' | 'link')}>
                <ToggleGroupItem value="create">Criar do template</ToggleGroupItem>
                <ToggleGroupItem value="link">Vincular existente</ToggleGroupItem>
              </ToggleGroup>
              <Input id="repository" list="org-repositories" value={repository} onChange={(e) => setRepository(e.target.value)} className="project-new__repository" />
            </FlowField>
            <datalist id="org-repositories">
              {state.githubSync.repositories.map((r) => (
                <option key={r} value={r} />
              ))}
            </datalist>
          </FlowSection>
        </div>

        {/* Beside the form: the project as candidates will see it, and the one action. */}
        <aside className="project-new__side" aria-label="Resumo">
          <Card className="project-new__card">
            <h2 title={name || undefined}>{name.trim() || 'Projeto sem nome'}</h2>
            <dl className="project-new__facts">
              <div>
                <dt>Pessoas</dt>
                <dd className="project-new__num" data-over={people > SQUAD_MAX_PEOPLE || undefined}>
                  {people} de {SQUAD_MAX_PEOPLE}
                </dd>
              </div>
              {candidates.length > 0 && (
                <div>
                  <dt>Seguem</dt>
                  <dd className="project-new__num">{carried.length} de {candidates.length}</dd>
                </div>
              )}
              <div>
                <dt>Lugares livres</dt>
                <dd>{open.length ? open.map((r) => `${seats[r]} ${SQUAD_ROLE_LABELS[r]}`).join(', ') : 'Nenhum'}</dd>
              </div>
              <div>
                <dt>Candidaturas até</dt>
                <dd className="project-new__num">{closesOn ? closesOn.split('-').reverse().join('/') : 'Sem data'}</dd>
              </div>
            </dl>
            <FormMessage tone="error">{result}</FormMessage>
            <Button type="submit" loading={pending} className="project-new__submit">
              Enviar para a staff
            </Button>
            <p className="squad-page__muted">A staff confere o projeto com um checklist em até {ruleValue(state, 'staff_request_days')} dias. As candidaturas só abrem depois da aprovação.</p>
          </Card>
        </aside>
      </form>
    </div>
  )
}
