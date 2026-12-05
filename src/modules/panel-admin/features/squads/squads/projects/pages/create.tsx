import { useActionState, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Field } from '@/components/field'
import { ProjectBriefFields, type DoneItem } from '@/components/squads/project-brief-fields'
import { FormMessage } from '@/components/form-message'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card, CardHeader } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useDebugActions } from '@/debug/use-debug-actions'
import { FEEDBACK_TOPICS } from '@/lib/feedback-topics'
import { GITHUB_ORG } from '@/lib/github'
import { useDb, type Project, type RoleId, type StartingPoint } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import {
  activeProjectAreas,
  AVAILABILITY_QUESTION,
  dayOf,
  findSquadBySlug,
  LEVEL_LABELS,
  PROJECT_DURATIONS,
  ruleValue,
  SQUAD_ROLE_LABELS,
  SUGGESTED_DEFINITION_OF_DONE,
} from '@/mocks/squads'
import { useAdmin } from '@/modules/panel-admin/hooks/use-admin'
import { canCreateProject, createProject } from '../../actions'
import { CaptainField } from '../../components/captain-field'
import './create.css'

type Text = { rowId: string; text: string }
type Criterion = Text & { topic: string; essential: boolean }

const row = () => crypto.randomUUID()
const blankCriterion = (): Criterion[] => [{ rowId: row(), text: '', topic: '', essential: false }]
const ALL_ROLE_IDS: RoleId[] = ['back-end', 'front-end', 'mobile']
const NO_SEATS: Record<RoleId, number> = { 'back-end': 0, 'front-end': 0, mobile: 0 }

/** Project sizes, the same as the captain's: the size counts everyone, the captain included. */
const SIZES: { id: string; label: string; text: string; seats: Partial<Record<RoleId, number>> }[] = [
  { id: 'dupla', label: 'Dupla', text: 'Uma correção, uma lib pequena ou um estudo em par.', seats: { 'back-end': 1 } },
  { id: 'trio', label: 'Trio', text: 'Uma feature de ponta a ponta.', seats: { 'back-end': 1, 'front-end': 1 } },
  { id: 'quinteto', label: 'Quinteto', text: 'Um produto pequeno.', seats: { 'back-end': 2, 'front-end': 2 } },
  { id: 'grande', label: 'Grande', text: 'Frentes em paralelo. Exige mais do capitão para acompanhar todo mundo.', seats: { 'back-end': 3, 'front-end': 3 } },
]
const sizeOf = (seats: Record<RoleId, number>) => SIZES.find((s) => ALL_ROLE_IDS.every((r) => (s.seats[r] ?? 0) === seats[r]))?.id ?? ''

/** The squad's latest ended project with criteria for the role: the staff can start from them. */
function previousCriteria(projects: Project[], squadId: string, roleId: RoleId) {
  return projects
    .filter((p) => p.squadId === squadId && p.status === 'ended' && p.roles.some((r) => r.id === roleId && r.criteria.length > 0))
    .sort((a, b) => (b.endedAt ?? '').localeCompare(a.endedAt ?? ''))
    .map((p) => ({ name: p.name, criteria: p.roles.find((r) => r.id === roleId)!.criteria }))[0]
}

const updateList = <T extends { rowId: string }>(list: T[], rowId: string, patch: Partial<T>) => list.map((x) => (x.rowId === rowId ? { ...x, ...patch } : x))

/**
 * "Novo projeto": the same model as the captain's in Meu squad (standard fields, open seats by role with
 * their criteria, application window), plus what only the staff does: picking the squad's captain.
 */
export default function Create() {
  const { squad: slug } = useParams()
  const navigate = useNavigate()
  const admin = useAdmin()
  const squad = useDb((s) => findSquadBySlug(s, slug))
  const captain = useDb((s) => s.users.find((u) => u.id === squad?.captainId))
  const projects = useDb((s) => s.projects)
  const repositories = useDb((s) => s.githubSync.repositories)
  // The rules in force now: a new project uses them.
  const SQUAD_MAX_PEOPLE = useDb((s) => ruleValue(s, 'squad_max_people'))
  const ROLE_CRITERIA_MAX = useDb((s) => ruleValue(s, 'role_criteria_max'))
  const ROLE_ESSENTIALS_MAX = useDb((s) => ruleValue(s, 'role_essentials_max'))
  // The functions come from the staff's catalog; one that is not offered stays hidden.
  const fullState = useDb((s) => s)
  const ROLE_IDS = activeProjectAreas(fullState)
  const windowMaxDays = useDb((s) => ruleValue(s, 'application_window_max_days'))
  // The day the page opened: the window's default end and its limit, read once.
  const [now] = useState(() => Date.now())
  const [name, setName] = useState('')
  const [goal, setGoal] = useState('')
  const [acceptance, setAcceptance] = useState<Text[]>(() => [{ rowId: row(), text: '' }])
  const [audience, setAudience] = useState('')
  const [scope, setScope] = useState('')
  const [done, setDone] = useState<DoneItem[]>(() => SUGGESTED_DEFINITION_OF_DONE.map((text) => ({ rowId: row(), text })))
  const [stack, setStack] = useState('')
  const [levels, setLevels] = useState<StartingPoint[]>(['junior'])
  const [durationWeeks, setDurationWeeks] = useState(8)
  const [seats, setSeats] = useState<Record<RoleId, number>>({ ...NO_SEATS, 'back-end': 2, 'front-end': 2 })
  const [criteria, setCriteria] = useState<Record<RoleId, Criterion[]>>(() => ({ 'back-end': blankCriterion(), 'front-end': blankCriterion(), mobile: blankCriterion() }))
  const [criteriaConfirmed, setCriteriaConfirmed] = useState(false)
  const [questions, setQuestions] = useState<Text[]>(() => [{ rowId: row(), text: AVAILABILITY_QUESTION }])
  const [closesOn, setClosesOn] = useState(() => dayOf(now + 7 * 86_400_000))
  const [captainId, setCaptainId] = useState<string | null>(squad?.captainId ?? null)
  const [repositoryMode, setRepositoryMode] = useState<'create' | 'link'>('create')
  const [repository, setRepository] = useState(`${GITHUB_ORG}/`)

  const open = ROLE_IDS.filter((r) => seats[r] > 0)
  const people = 1 + open.reduce((sum, r) => sum + seats[r], 0)

  const [result, submit, pending] = useActionState(async () => {
    try {
      await createProject(admin?.id ?? '', squad?.id ?? '', {
        name,
        goal,
        acceptanceCriteria: acceptance.map((a) => a.text),
        audience,
        scope,
        definitionOfDone: done.map((d) => d.text),
        stack,
        expectedLevel: levels,
        roles: open.map((id) => ({ id, seats: seats[id], criteria: criteria[id].map(({ text, topic, essential }) => ({ text, topic, essential })) })),
        closesOn,
        durationWeeks,
        criteriaConfirmed,
        questions: questions.map((q) => q.text),
        captainId: squad?.captainId ?? captainId ?? '',
        repositoryMode,
        repository,
      })
      navigate(`/admin/squads/${squad?.slug}`)
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)

  useDebugActions('Novo projeto', [
    {
      label: 'Preencher válido',
      run: () => {
        setName('Bot de avisos')
        setGoal('Bot que avisa no Discord quando sai validação, entrega ou projeto novo no Hub.')
        setAcceptance([{ rowId: row(), text: 'Aviso chega em até 1 minuto' }, { rowId: row(), text: 'Membro escolhe quais avisos recebe' }])
        setAudience('Membros da comunidade, que recebem o aviso no Discord, e a staff, que deixa de avisar à mão.')
        setScope('Entra: avisos de validação, entrega e projeto novo. Fica de fora: avisos de feed e de mural.')
        setStack('TypeScript, discord.js')
        setSeats({ ...NO_SEATS, 'back-end': 2, 'front-end': 1 })
        setCriteria({
          'back-end': [
            { rowId: row(), text: 'Integra a API do Discord com tratamento de falha', topic: 'APIs e integrações', essential: true },
            { rowId: row(), text: 'Escreve teste para a regra de quem recebe o aviso', topic: 'Testes', essential: false },
          ],
          'front-end': [{ rowId: row(), text: 'Monta a tela de preferências de aviso', topic: 'Layout e hierarquia', essential: true }],
          mobile: blankCriterion(),
        })
        setQuestions([{ rowId: row(), text: AVAILABILITY_QUESTION }])
        setClosesOn(dayOf(now + 7 * 86_400_000))
        setCriteriaConfirmed(true)
        setCaptainId('u7')
        setRepositoryMode('create')
        setRepository(`${GITHUB_ORG}/hub-bot`)
      },
    },
    { label: 'Nove pessoas com o capitão (erro esperado)', run: () => setSeats({ ...NO_SEATS, 'back-end': 4, 'front-end': 4 }) },
    { label: 'Critérios sem nenhum essencial (erro esperado)', run: () => setCriteria((c) => ({ ...c, 'back-end': c['back-end'].map((x) => ({ ...x, essential: false })) })) },
    { label: 'Projeto sem escopo (erro esperado)', run: () => setScope('') },
    { label: 'Função aberta sem critério (erro esperado)', run: () => setCriteria((c) => ({ ...c, 'back-end': blankCriterion() })) },
    { label: 'Candidaturas por 45 dias (erro esperado)', run: () => setClosesOn(dayOf(now + 45 * 86_400_000)) },
    { label: 'Sem critério de aceite (erro esperado)', run: () => setAcceptance([{ rowId: row(), text: '' }]) },
    { label: 'Criar repositório que já existe (erro esperado)', run: () => { setRepositoryMode('create'); setRepository(repositories[0] ?? `${GITHUB_ORG}/agenda`) } },
  ])

  if (!squad) return <NotFound />
  const header = (
    <PageHeader
      path={[
        { to: '/admin/squads', label: 'Squads' },
        { to: `/admin/squads/${squad.slug}`, label: squad.name },
      ]}
      title="Novo projeto"
    />
  )
  if (!canCreateProject(squad.id)) {
    return (
      <div className="project-create">
        {header}
        <Card>
          <p className="project-create__muted">Este squad já tem um projeto ativo. Encerre-o antes de encaminhar outro.</p>
        </Card>
      </div>
    )
  }

  return (
    <div className="project-create">
      {header}
      <form action={submit} className="project-create__form">
        <Card>
          <CardHeader>
            <h2>Objetivo</h2>
          </CardHeader>
          <Field id="name" label="Nome do projeto">
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field id="goal" label="Objetivo final" hint="O que existe quando o projeto termina.">
            <Textarea id="goal" value={goal} onChange={(e) => setGoal(e.target.value)} />
          </Field>
        </Card>
        <Card>
          <CardHeader>
            <h2>Critérios de aceite</h2>
          </CardHeader>
          <p className="project-create__muted">O capitão aceita as entregas contra estes critérios.</p>
          {acceptance.map((a, i) => (
            <div key={a.rowId} className="project-create__row">
              <Input aria-label={`Critério de aceite ${i + 1}`} value={a.text} onChange={(e) => setAcceptance(updateList(acceptance, a.rowId, { text: e.target.value }))} />
              {acceptance.length > 1 && (
                <Button type="button" variant="ghost" size="sm" onClick={() => setAcceptance(acceptance.filter((x) => x.rowId !== a.rowId))}>
                  Remover
                </Button>
              )}
            </div>
          ))}
          <div>
            <Button type="button" variant="secondary" size="sm" onClick={() => setAcceptance([...acceptance, { rowId: row(), text: '' }])}>
              Adicionar critério
            </Button>
          </div>
        </Card>
        <Card>
          <CardHeader>
            <h2>Time</h2>
          </CardHeader>
          <ProjectBriefFields audience={audience} onAudience={setAudience} scope={scope} onScope={setScope} done={done} onDone={setDone} />
          <Field id="stack" label="Stack" hint="Separe por vírgula.">
            <Input id="stack" value={stack} onChange={(e) => setStack(e.target.value)} />
          </Field>
          <Field id="duration" label="Duração prevista">
            <ToggleGroup type="single" variant="chips" aria-label="Duração prevista" value={String(durationWeeks)} onValueChange={(v) => v && setDurationWeeks(Number(v))}>
              {PROJECT_DURATIONS.map((w) => (
                <ToggleGroupItem key={w} value={String(w)}>
                  {w} semanas
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </Field>
          <Field id="levels" label="Nível esperado">
            <ToggleGroup id="levels" type="multiple" variant="chips" value={levels} onValueChange={(v) => setLevels(v as StartingPoint[])}>
              {(['beginner', 'junior', 'mid', 'senior'] as const).map((l) => (
                <ToggleGroupItem key={l} value={l}>
                  {LEVEL_LABELS[l]}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </Field>
          {squad.captainId ? (
            <p className="project-create__muted">Capitão: {captain?.name}. Para trocar, use a gestão do squad com motivo registrado.</p>
          ) : (
            <CaptainField value={captainId} onChange={setCaptainId} />
          )}
        </Card>
        <Card>
          <CardHeader>
            <h2>Lugares</h2>
            <span className="project-create__num" data-over={people > SQUAD_MAX_PEOPLE || undefined}>
              {people} de {SQUAD_MAX_PEOPLE} pessoas, com o capitão
            </span>
          </CardHeader>
          <p className="project-create__muted">Escolha um tamanho e ajuste os lugares de cada função.</p>
          <ToggleGroup
            type="single"
            variant="chips"
            aria-label="Tamanho"
            value={sizeOf(seats)}
            onValueChange={(id) => {
              const size = SIZES.find((s) => s.id === id)
              if (size) setSeats({ ...NO_SEATS, ...size.seats })
            }}
          >
            {SIZES.map((s) => (
              <ToggleGroupItem key={s.id} value={s.id} title={s.text}>
                {s.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <ul className="project-create__roles">
            {ROLE_IDS.map((r) => (
              <li key={r}>
                <label htmlFor={`seats-${r}`}>{SQUAD_ROLE_LABELS[r]}</label>
                <Input
                  id={`seats-${r}`}
                  type="number"
                  min={0}
                  max={SQUAD_MAX_PEOPLE - 1}
                  value={seats[r]}
                  className="project-create__seats"
                  onChange={(e) => setSeats({ ...seats, [r]: Math.max(0, Math.floor(Number(e.target.value) || 0)) })}
                />
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardHeader>
            <h2>O que o capitão confere em cada função</h2>
          </CardHeader>
          <p className="project-create__muted">
            Até {ROLE_CRITERIA_MAX} por função, que dê para conferir num PR ou numa resposta. Marque 1{ROLE_ESSENTIALS_MAX > 1 ? ` a ${ROLE_ESSENTIALS_MAX}` : ''} como Essencial e os outros ficam Desejáveis: é apta a pessoa que cumpre todos os essenciais e metade dos desejáveis, arredondando para cima. O piso da staff
            (teste de entrada, GitHub e código de conduta) o Hub confere sozinho.
          </p>
          <Card variant="inset" className="project-create__guide" aria-label="Como escrever um critério">
            <p>
              <strong>Vale</strong> o que dá para ver num PR ou repositório: &quot;Escreve teste de componente&quot;, &quot;Explica as escolhas no PR&quot;.
            </p>
            <p>
              <strong>Não vale</strong> anos de experiência, formação, empresa ou traço pessoal (&quot;É dedicado&quot;). O critério avalia o
              trabalho, não a pessoa.
            </p>
          </Card>
          {open.length === 0 && <p className="project-create__muted">Abra um lugar para escrever os critérios da função.</p>}
          {open.map((r) => {
            const previous = previousCriteria(projects, squad.id, r)
            return (
              <div key={r} className="project-create__role">
                <h3>
                  {SQUAD_ROLE_LABELS[r]}
                  <span className="project-create__num">
                    {criteria[r].length}/{ROLE_CRITERIA_MAX}, {criteria[r].filter((c) => c.essential).length}/{ROLE_ESSENTIALS_MAX} essenciais
                  </span>
                </h3>
                {previous && (
                  <div>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        setCriteria({ ...criteria, [r]: previous.criteria.slice(0, ROLE_CRITERIA_MAX).map((c) => ({ rowId: row(), text: c.text, topic: c.topic, essential: c.essential })) })
                      }
                    >
                      Usar os critérios de {previous.name}
                    </Button>
                  </div>
                )}
                {criteria[r].map((c, i) => (
                  <div key={c.rowId} className="project-create__criterion">
                    <div className="project-create__row">
                      <Input
                        aria-label={`Critério ${i + 1} de ${SQUAD_ROLE_LABELS[r]}`}
                        value={c.text}
                        onChange={(e) => setCriteria({ ...criteria, [r]: updateList(criteria[r], c.rowId, { text: e.target.value }) })}
                      />
                      {criteria[r].length > 1 && (
                        <Button type="button" variant="ghost" size="sm" onClick={() => setCriteria({ ...criteria, [r]: criteria[r].filter((x) => x.rowId !== c.rowId) })}>
                          Remover
                        </Button>
                      )}
                    </div>
                    <label className="project-create__essential">
                      <Checkbox
                        checked={c.essential}
                        onCheckedChange={(v) => setCriteria({ ...criteria, [r]: updateList(criteria[r], c.rowId, { essential: v === true }) })}
                      />
                      <span>Essencial</span>
                    </label>
                    <ToggleGroup
                      type="single"
                      variant="chips"
                      className="project-create__topics"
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
                  </div>
                ))}
                <div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={criteria[r].length >= ROLE_CRITERIA_MAX}
                    onClick={() => setCriteria({ ...criteria, [r]: [...criteria[r], ...blankCriterion()] })}
                  >
                    Adicionar critério
                  </Button>
                </div>
              </div>
            )
          })}
          {open.length > 0 && (
            <label className="project-create__confirm">
              <Checkbox checked={criteriaConfirmed} onCheckedChange={(v) => setCriteriaConfirmed(v === true)} />
              <span>
                <strong>Conferi os critérios.</strong> Eles não mudam depois que o projeto abrir as candidaturas, porque cada pessoa responde a eles
                ao se candidatar.
              </span>
            </label>
          )}
        </Card>
        <Card>
          <CardHeader>
            <h2>Candidaturas</h2>
          </CardHeader>
          <Field
            id="closes-on"
            label="Candidaturas abertas até"
            hint="Abrem quando o projeto é criado e ficam abertas por no máximo 30 dias. Fecham antes se chegarem a 3 por lugar livre, até 15."
          >
            <Input id="closes-on" type="date" min={dayOf(now)} max={dayOf(now + windowMaxDays * 86_400_000)} value={closesOn} onChange={(e) => setClosesOn(e.target.value)} className="project-create__date" />
          </Field>
          <p className="project-create__muted">Perguntas extras, opcionais: os critérios decidem quem é apto. A de disponibilidade vem sugerida.</p>
          {questions.map((q, i) => (
            <div key={q.rowId} className="project-create__row">
              <Input aria-label={`Pergunta ${i + 1}`} value={q.text} onChange={(e) => setQuestions(updateList(questions, q.rowId, { text: e.target.value }))} />
              <Button type="button" variant="ghost" size="sm" onClick={() => setQuestions(questions.filter((x) => x.rowId !== q.rowId))}>
                Remover
              </Button>
            </div>
          ))}
          <div>
            <Button type="button" variant="secondary" size="sm" onClick={() => setQuestions([...questions, { rowId: row(), text: '' }])}>
              Adicionar pergunta
            </Button>
          </div>
        </Card>
        <Card>
          <CardHeader>
            <h2>Repositório</h2>
          </CardHeader>
          <Callout>O GitHub App cria o repositório e o board, com o objetivo e os critérios no README.</Callout>
          <ToggleGroup type="single" value={repositoryMode} aria-label="Repositório" onValueChange={(v) => v && setRepositoryMode(v as 'create' | 'link')}>
            <ToggleGroupItem value="create">Criar do template</ToggleGroupItem>
            <ToggleGroupItem value="link">Vincular existente</ToggleGroupItem>
          </ToggleGroup>
          <Field
            id="repository"
            label="Repositório na organização"
            hint={repositoryMode === 'create' ? <>Criado a partir de <code>{GITHUB_ORG}/template-squad</code>.</> : 'Um repositório que a He4rt já tem.'}
          >
            <Input id="repository" className="project-create__repository" list="org-repositories" value={repository} onChange={(e) => setRepository(e.target.value)} />
          </Field>
          <datalist id="org-repositories">
            {repositories.map((r) => (
              <option key={r} value={r} />
            ))}
          </datalist>
        </Card>
        <FormMessage tone="error">{result}</FormMessage>
        <div>
          <Button type="submit" loading={pending}>
            Criar projeto
          </Button>
        </div>
      </form>
    </div>
  )
}
