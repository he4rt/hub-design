import { ObjectiveHistory } from '@/modules/panel-app/components/objective-history'
import { useActionState, useOptimistic, useState, useTransition, type ReactNode } from 'react'
import { Bug, CalendarClock, ChartColumn, Target, TrendingUp, ChevronDown, CodeXml, UsersRound, Lock, Server, ShieldCheck, type LucideIcon } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { formatDay } from '@/lib/dates'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Card, CardHeader } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { useDebugActions } from '@/debug/use-debug-actions'
import { db, useDb, type MatrixArea, type MatrixTimeframe, type Seniority, type SkillMatrix } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { useAccount } from '@/modules/panel-app/hooks/use-account'
import { updateSkillMatrix, updateSkillMatrixPlan } from '../actions'
import { MatrixRadar } from '../components/matrix-radar'
import { SegmentedChoice } from '../components/segmented-choice'
import { PriorityRow } from '../components/priority-row'
import { SkillRating } from '../components/skill-rating'
import {
  areaLabel,
  dateAfter,
  DEFAULT_REASSESS,
  nextSeniority,
  PROMOTION_OPTIONS,
  REASSESS_OPTIONS,
  timeframeLabel,
  hasAllCurrent,
  LEVEL_GUIDE,
  LEVEL_MAX,
  LEVEL_MIN,
  MATRIX_AREAS,
  PRIORITIES,
  priorityError,
  SENIORITIES,
  seniorityLabel,
  skillsOf,
  hardSkillsOf,
  SOFT_SKILLS,
  STRENGTHS,
  strengthOf,
  validateArea,
  type MatrixInput,
  type Skill,
} from '../lib/skills'
import './index.css'

type Step = 'areas' | 'today' | 'goal' | 'summary'

/** The step in the URL (`?etapa=`), so a reload keeps the member where they were. */
const PARAMS: Record<string, Step> = { areas: 'areas', hoje: 'today', meta: 'goal' }
const PARAM_OF: Partial<Record<Step, string>> = { areas: 'areas', today: 'hoje', goal: 'meta' }
const STEPS: { step: Step; label: string }[] = [
  { step: 'areas', label: 'Área e nível' },
  { step: 'today', label: 'Ponto forte e evolução' },
  { step: 'goal', label: 'Meta (6 meses)' },
]

/** A step opens only once the ones before it are saved; otherwise the member lands where they stopped. */
/** What each area works on, as a stroke icon beside its name. */
const AREA_ICONS: Record<MatrixArea, LucideIcon> = { 'front-end': CodeXml, 'back-end': Server, cybersec: ShieldCheck, qa: Bug }

function resolveStep(requested: string | null, matrix: SkillMatrix | undefined): Step {
  const reachable: Step[] = !matrix ? ['areas'] : hasAllCurrent(matrix) ? ['areas', 'today', 'goal'] : ['areas', 'today']
  const wanted = requested ? PARAMS[requested] : undefined
  if (wanted && reachable.includes(wanted)) return wanted
  if (matrix?.completedAt) return 'summary'
  return reachable[reachable.length - 1]
}

const SAMPLE: MatrixInput = {
  area: 'back-end',
  seniority: 'mid-1',
  skills: [
    { skill: 'be-language', current: 7, target: 7 },
    { skill: 'be-apis', current: 6, target: 7 },
    { skill: 'be-databases', current: 5, target: 7 },
    { skill: 'be-architecture', current: 3, target: 3 },
    { skill: 'be-testing', current: 3, target: 6 },
    { skill: 'soft-communication', current: 6, target: 8 },
    { skill: 'soft-teamwork', current: 7, target: 7 },
    { skill: 'soft-leadership', current: 3, target: 5 },
    { skill: 'soft-pressure', current: 5, target: 5 },
    { skill: 'soft-organization', current: 4, target: 6 },
  ],
}

/**
 * Matriz (temporary name): the member picks their area and level, rates the area's skills from 1 to
 * 10 and sets where they want to be in 6 months. Each step is saved as the member moves on; once
 * complete, the page shows the matrix with today's levels and the goal.
 */
export default function Matriz() {
  const account = useAccount()
  const userId = account?.id ?? ''
  const matrix = useDb((s) => s.skillMatrices.find((m) => m.userId === s.session?.userId))
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const step = resolveStep(params.get('etapa'), matrix)
  const go = (next: Step) => {
    const etapa = PARAM_OF[next]
    setParams(etapa ? { etapa } : {})
    window.scrollTo({ top: 0 })
  }

  useDebugActions('Matriz', [
    { label: 'Preencher um exemplo completo', run: () => updateSkillMatrix(userId, SAMPLE).then(() => go('summary')) },
    {
      label: 'Só a área escolhida',
      run: () => updateSkillMatrix(userId, { area: 'qa', seniority: 'junior-2', skills: [] }).then(() => go('today')),
    },
    {
      label: 'Nível 11 (erro esperado)',
      run: () => updateSkillMatrix(userId, { ...SAMPLE, skills: [{ skill: 'be-language', current: 11, target: null }] }),
    },
    { label: 'Ir para a meta', run: () => navigate('/app/matriz?etapa=meta') },
    {
      label: 'Apagar minha matriz',
      run: () => {
        db.set((s) => ({ ...s, skillMatrices: s.skillMatrices.filter((m) => m.userId !== s.session?.userId) }))
        setParams({})
      },
    },
  ])

  if (!account) return null

  return (
    <div className="matriz">
      {step === 'areas' && <AreaStep key="areas" userId={userId} matrix={matrix} onDone={() => go('today')} />}
      {step === 'today' && matrix && (
        <LevelStep key="today" userId={userId} matrix={matrix} onBack={() => go('areas')} onDone={() => go('goal')} />
      )}
      {step === 'goal' && matrix && (
        <GoalStep key="goal" userId={userId} matrix={matrix} onBack={() => go('today')} onDone={() => go('summary')} />
      )}
      {step === 'summary' && matrix && <Summary userId={userId} matrix={matrix} />}
      {step === 'summary' && matrix && <ObjectiveHistory userId={userId} />}
    </div>
  )
}

/** The three steps, each named, in the onboarding's quiet stepper. */
function Stepper({ step }: { step: Step }) {
  const index = STEPS.findIndex((s) => s.step === step)
  return (
    <ol className="matriz__steps" aria-label={`Etapa ${index + 1} de ${STEPS.length}`}>
      {STEPS.map((s, i) => (
        <li key={s.step} data-state={i < index ? 'done' : i === index ? 'current' : 'todo'} aria-current={i === index ? 'step' : undefined}>
          {s.label}
        </li>
      ))}
    </ol>
  )
}

const STEP_COPY: Record<'today' | 'goal', { title: string; hint: string }> = {
  today: { title: 'Onde você está hoje?', hint: 'Avalie cada habilidade pelo que você já fez na prática, em trabalho, estudo ou projetos.' },
  goal: {
    title: 'Como você quer evoluir nos próximos 6 meses?',
    hint: `Escolha ${PRIORITIES} habilidades técnicas e ${PRIORITIES} interpessoais para priorizar, e até onde quer chegar em cada uma.`,
  },
}

function StepHeader({ step }: { step: 'today' | 'goal' }) {
  return (
    <header className="matriz__header">
      <Stepper step={step} />
      <h1>{STEP_COPY[step].title}</h1>
      <p className="matriz__hint">{STEP_COPY[step].hint}</p>
    </header>
  )
}

/** The first page: what the Matriz is, the member's area and their level in it, with the matrix taking shape beside. */
function AreaStep({ userId, matrix, onDone }: { userId: string; matrix: SkillMatrix | undefined; onDone: () => void }) {
  const [area, setArea] = useState<MatrixArea | null>(matrix?.area ?? null)
  const [seniority, setSeniority] = useState<Seniority | null>(matrix?.seniority ?? null)
  const skills = area ? hardSkillsOf(area) : []
  // A missing choice follows the form, so its message changes or goes away as the member picks.
  const [result, submit, pending] = useActionState(async (): Promise<{ missing: true } | { error: string } | null> => {
    if (!area || !seniority || validateArea(area, seniority)) return { missing: true }
    try {
      // Another area starts its skills from scratch; the same area keeps its levels.
      await updateSkillMatrix(userId, { area, seniority, skills: matrix?.area === area ? matrix.skills : [] })
      onDone()
      return null
    } catch (e) {
      return { error: errorMessage(e) }
    }
  }, null)
  const error = result && ('missing' in result ? validateArea(area, seniority) : result.error)

  return (
    <form action={submit} className="matriz__step">
      <Stepper step="areas" />
      <div className="matriz__grid">
        <div className="matriz__main">
          <header className="matriz__header">
            <h1>Monte sua matriz de habilidades</h1>
            <p className="matriz__hint">Uma autoavaliação das habilidades da sua área. A validação vem depois, com entregas reais.</p>
          </header>
          <section className="matriz__section" aria-labelledby="matriz-area">
            <div>
              <h2 id="matriz-area">1. Escolha a sua área</h2>
              <p className="matriz__hint">A área em que você já trabalha ou que está estudando. Dá para trocar depois.</p>
            </div>
            {/* React resets the form after a submit; Radix answers with an empty value, which is never a real choice. */}
            <RadioCards
              className="matriz__areas"
              value={area ?? ''}
              onValueChange={(value) => value && setArea(value as MatrixArea)}
              aria-labelledby="matriz-area"
              disabled={pending}
            >
              {MATRIX_AREAS.map((a) => {
                const Icon = AREA_ICONS[a.value]
                return (
                  <RadioCard
                    key={a.value}
                    value={a.value}
                    className="matriz__area"
                    label={
                      <span className="matriz__area-label">
                        <Icon size={18} aria-hidden className="matriz__area-icon" />
                        {a.label}
                      </span>
                    }
                    description={hardSkillsOf(a.value).map((s) => s.short).join(', ')}
                  />
                )
              })}
            </RadioCards>
          </section>
          <section className="matriz__section" aria-labelledby="matriz-level">
            <div>
              <h2 id="matriz-level">2. Defina o seu nível</h2>
              <p className="matriz__hint">Onde você está hoje nessa área, pelo que já praticou, em trabalho, estudo ou projetos.</p>
            </div>
            <Card className="matriz__level" data-empty={!area || undefined}>
              <span key={area ?? 'none'} className="matriz__level-area matriz__enter">
                {area ? areaLabel(area) : 'Escolha uma área acima'}
              </span>
              <SegmentedChoice
                options={SENIORITIES.map((s) => ({ value: s.value, label: s.label }))}
                value={area ? seniority : null}
                onChange={(value) => setSeniority(value as Seniority)}
                aria-label={area ? `Seu nível em ${areaLabel(area)}` : 'Seu nível'}
                disabled={!area || pending}
              />
            </Card>
          </section>
          <FormMessage tone="error">{error}</FormMessage>
          <div className="matriz__actions">
            <Button variant="secondary" asChild>
              <Link to="/app">Fazer depois</Link>
            </Button>
            <Button type="submit" loading={pending}>
              Continuar
            </Button>
          </div>
        </div>
        <Card className="matriz__preview">
          <CardHeader>
            <div>
              <h2>Sua matriz</h2>
              <p className="matriz__hint">Como está ficando</p>
            </div>
          </CardHeader>
          <div className="matriz__choice">
            {area ? (
              <>
                <span key={area} className="matriz__choice-area matriz__enter">
                  {areaLabel(area)}
                </span>
                {seniority && (
                  <Badge key={seniority} variant="tag" className="matriz__enter">
                    {seniorityLabel(seniority)}
                  </Badge>
                )}
              </>
            ) : (
              <span className="matriz__hint">Escolha a sua área e o seu nível.</span>
            )}
          </div>
          <div className="matriz__choice-skills">
            <p className="matriz__hint">{area ? 'Você vai avaliar de 1 a 10:' : 'As 5 habilidades da área aparecem aqui.'}</p>
            <ul key={area ?? 'none'} className="matriz__skill-list">
              {skills.map((skill, i) => (
                <li key={skill.key} className="matriz__enter" style={{ animationDelay: `${i * 40}ms` }}>
                  {skill.label}
                </li>
              ))}
            </ul>
            {area && <p className="matriz__hint matriz__enter">E 5 habilidades interpessoais, as mesmas para todas as áreas.</p>}
          </div>
          <Callout icon={<Lock size={16} aria-hidden />}>
            Sua autoavaliação não aparece no seu perfil público e pode ser atualizada quando você quiser.
          </Callout>
        </Card>
      </div>
    </form>
  )
}

/** What each group is, the same words on both steps. */
const GROUP_COPY = {
  hard: (area: MatrixArea) => ({
    title: `Habilidades técnicas em ${areaLabel(area)}`,
    description: 'O que você sabe fazer com as ferramentas e as práticas da sua área.',
  }),
  soft: {
    title: 'Habilidades interpessoais',
    description: 'Como você trabalha com outras pessoas e organiza o seu trabalho. As mesmas para todas as áreas.',
  },
}

/** Where the member is today: each skill rated from 1 to 10, the technical ones first. */
function LevelStep({
  userId,
  matrix,
  onBack,
  onDone,
}: {
  userId: string
  matrix: SkillMatrix
  onBack: () => void
  onDone: () => void
}) {
  const skills = skillsOf(matrix.area)
  const stored = (key: string) => matrix.skills.find((s) => s.skill === key)
  const [levels, setLevels] = useState<Record<string, number | null>>(() =>
    Object.fromEntries(skills.map((s) => [s.key, stored(s.key)?.current ?? null])),
  )
  const rated = skills.filter((s) => levels[s.key] !== null).length
  const hard = hardSkillsOf(matrix.area)
  const hardDone = hard.every((s) => levels[s.key] !== null)
  // Each group opens and folds on its own. Rating the last hard skill folds them and opens the soft ones.
  const [open, setOpen] = useState<Record<Group, boolean>>(() => ({ hard: !hardDone, soft: hardDone }))
  const toggle = (group: Group, isOpen: boolean) => setOpen((prev) => ({ ...prev, [group]: isOpen }))
  const rate = (key: string, level: number) => {
    const next = { ...levels, [key]: level }
    setLevels(next)
    if (!hardDone && hard.every((s) => next[s.key] !== null)) setOpen({ hard: false, soft: true })
  }

  const [error, submit, pending] = useActionState(async () => {
    if (rated < skills.length) {
      toggle(hardDone ? 'soft' : 'hard', true)
      return 'Escolha um nível em todas as habilidades.'
    }
    // A goal below the new level today moves up with it.
    const next: MatrixInput['skills'] = skills.map((s) => {
      const level = levels[s.key] as number
      const target = stored(s.key)?.target ?? null
      return { skill: s.key, current: level, target: target === null ? null : Math.max(target, level) }
    })
    // A group whose priorities no longer hold, such as a priority now reached, sets its goal again.
    for (const group of [hard, SOFT_SKILLS]) {
      if (!priorityError(group, next)) continue
      for (const row of next) if (group.some((g) => g.key === row.skill)) row.target = null
    }
    try {
      await updateSkillMatrix(userId, { area: matrix.area, seniority: matrix.seniority, skills: next })
      onDone()
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)

  const Icon = AREA_ICONS[matrix.area]
  const ratedSkills = skills.filter((s) => levels[s.key] !== null)
  const top = Math.max(...ratedSkills.map((s) => levels[s.key] ?? 0))
  const low = Math.min(...ratedSkills.map((s) => levels[s.key] ?? 0))
  // With every skill on the same level there is no strongest one to point at.
  const strongest = ratedSkills.length > 1 && top > low ? ratedSkills.filter((s) => levels[s.key] === top) : []
  const toGrow = strongest.length ? ratedSkills.filter((s) => levels[s.key] === low) : []

  return (
    <form action={submit} className="matriz__step">
      <StepHeader step="today" />
      <div className="matriz__grid">
        <div className="matriz__ratings">
          {[
            { key: 'hard' as const, skills: hard, ...GROUP_COPY.hard(matrix.area), icon: <Icon size={20} aria-hidden />, badge: seniorityLabel(matrix.seniority) },
            { key: 'soft' as const, skills: SOFT_SKILLS, ...GROUP_COPY.soft, icon: <UsersRound size={20} aria-hidden />, badge: undefined },
          ].map((group) => (
            <SkillGroup
              key={group.key}
              title={group.title}
              description={group.description}
              icon={group.icon}
              badge={group.badge}
              done={group.skills.filter((s) => levels[s.key] !== null).length}
              total={group.skills.length}
              open={open[group.key]}
              onOpenChange={(isOpen) => toggle(group.key, isOpen)}
            >
              {group.skills.map((skill) => (
                <SkillRating
                  key={skill.key}
                  skill={skill}
                  value={levels[skill.key]}
                  onChange={(level) => rate(skill.key, level)}
                  disabled={pending}
                />
              ))}
            </SkillGroup>
          ))}
        </div>
        <div className="matriz__side">
          <Card>
            <CardHeader>
              <h2>Prévia da matriz</h2>
            </CardHeader>
            <MatrixRadar skills={skills} current={levels} />
          </Card>
          <Card className="matriz__summary">
            <SummaryTitle title="Resumo" hint={`${areaLabel(matrix.area)}, ${seniorityLabel(matrix.seniority)}`} />
            <StrengthList
              groups={[
                { key: 'hard', label: 'Habilidades técnicas', grade: gradeOf(hard, levels) },
                { key: 'soft', label: 'Habilidades interpessoais', grade: gradeOf(SOFT_SKILLS, levels) },
              ]}
            />
            <p className="matriz__hint">A força de cada grupo vem do conjunto das suas notas e cresce conforme você evolui.</p>
            <dl className="matriz__facts">
              <div>
                <dt>Ponto forte</dt>
                <dd key={strongest.map((s) => s.key).join()} className="matriz__enter">
                  {strongest.length ? strongest.map((s) => <Badge key={s.key} variant="success">{s.short}</Badge>) : '–'}
                </dd>
              </div>
              <div>
                <dt>A evoluir</dt>
                <dd key={toGrow.map((s) => s.key).join()} className="matriz__enter">
                  {toGrow.length ? toGrow.map((s) => <Badge key={s.key} variant="info">{s.short}</Badge>) : '–'}
                </dd>
              </div>
            </dl>
            <p className="matriz__hint">
              {rated} de {skills.length} habilidades avaliadas.
            </p>
          </Card>
        </div>
      </div>
      <FormMessage tone="error">{error}</FormMessage>
      <div className="matriz__actions">
        <Button type="button" variant="secondary" onClick={onBack} disabled={pending}>
          Voltar
        </Button>
        <Button type="submit" loading={pending}>
          Continuar
        </Button>
      </div>
    </form>
  )
}

/**
 * The 6-month goal: 3 technical and 3 interpersonal priorities, each with the level the member wants to
 * reach; every other skill keeps today's level. Beside it, the matrix of today with the goal over it.
 */
function GoalStep({
  userId,
  matrix,
  onBack,
  onDone,
}: {
  userId: string
  matrix: SkillMatrix
  onBack: () => void
  onDone: () => void
}) {
  const hard = hardSkillsOf(matrix.area)
  const skills = [...hard, ...SOFT_SKILLS]
  const today = Object.fromEntries(skills.map((s) => [s.key, matrix.skills.find((r) => r.skill === s.key)?.current ?? LEVEL_MIN]))
  // A priority without a level yet is null: the member checked it and has not picked where to go.
  const [priorities, setPriorities] = useState<Record<string, number | null>>(() =>
    Object.fromEntries(matrix.skills.filter((s) => s.target !== null && s.target > s.current).map((s) => [s.skill, s.target])),
  )
  const target = Object.fromEntries(skills.map((s) => [s.key, priorities[s.key] ?? today[s.key]]))
  const select = (key: string, selected: boolean) =>
    setPriorities((prev) => {
      const next = { ...prev }
      if (selected) next[key] = null
      else delete next[key]
      return next
    })
  // A group is done with its priorities chosen and a goal in each.
  const doneIn = (group: Skill[], from: Record<string, number | null>) =>
    group.filter((s) => s.key in from && from[s.key] !== null).length
  const hardDone = (from: Record<string, number | null>) => doneIn(hard, from) >= Math.min(PRIORITIES, hard.filter((s) => today[s.key] < LEVEL_MAX).length)
  // As on the step before: each group folds on its own, and finishing the technical one opens the other.
  const [open, setOpen] = useState<Record<Group, boolean>>(() => ({ hard: !hardDone(priorities), soft: hardDone(priorities) }))
  const setLevel = (key: string, level: number) => {
    const next = { ...priorities, [key]: level }
    setPriorities(next)
    if (!hardDone(priorities) && hardDone(next)) setOpen({ hard: false, soft: true })
  }

  const Icon = AREA_ICONS[matrix.area]
  const groups = [
    { key: 'hard' as const, ...GROUP_COPY.hard(matrix.area), label: 'Habilidades técnicas', icon: <Icon size={20} aria-hidden />, skills: hard },
    { key: 'soft' as const, ...GROUP_COPY.soft, label: 'Habilidades interpessoais', icon: <UsersRound size={20} aria-hidden />, skills: SOFT_SKILLS },
  ].map((group) => ({ ...group, chosen: group.skills.filter((s) => s.key in priorities) }))
  const chosen = groups.flatMap((group) => group.chosen)

  const [error, submit, pending] = useActionState(async () => {
    const missing = groups.find((group) => group.chosen.some((s) => priorities[s.key] === null))
    if (missing) {
      setOpen((prev) => ({ ...prev, [missing.key]: true }))
      return 'Escolha até onde quer chegar em cada prioridade.'
    }
    try {
      await updateSkillMatrix(userId, {
        area: matrix.area,
        seniority: matrix.seniority,
        skills: skills.map((s) => ({ skill: s.key, current: today[s.key], target: target[s.key] })),
      })
      onDone()
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)

  return (
    <form action={submit} className="matriz__step">
      <StepHeader step="goal" />
      <div className="matriz__grid">
        <div className="matriz__ratings">
          {groups.map((group) => (
            <SkillGroup
              key={group.key}
              title={group.title}
              description={group.description}
              icon={group.icon}
              done={group.chosen.length}
              total={PRIORITIES}
              open={open[group.key]}
              onOpenChange={(isOpen) => setOpen((prev) => ({ ...prev, [group.key]: isOpen }))}
            >
              {group.skills.map((skill) => (
                <PriorityRow
                  key={skill.key}
                  skill={skill}
                  today={today[skill.key]}
                  selected={skill.key in priorities}
                  target={priorities[skill.key] ?? null}
                  locked={group.chosen.length >= PRIORITIES}
                  onSelect={(selected) => select(skill.key, selected)}
                  onChange={(level) => setLevel(skill.key, level)}
                  disabled={pending}
                />
              ))}
            </SkillGroup>
          ))}
        </div>
        <div className="matriz__side" data-after>
          <Card>
            <CardHeader>
              <h2>Evolução prevista</h2>
            </CardHeader>
            <MatrixRadar skills={skills} current={today} target={target} values={false} />
            <Legend />
          </Card>
          <Card className="matriz__summary">
            <SummaryTitle title="Resumo da meta" hint={`${chosen.length} de ${PRIORITIES * 2} prioridades escolhidas`} />
            {chosen.length ? (
              <ul className="matriz__goals">
                {chosen.map((skill) => (
                  <li key={skill.key} className="matriz__enter">
                    <span>{skill.label}</span>
                    <span
                      className="matriz__goal-levels"
                      aria-label={priorities[skill.key] ? `de ${today[skill.key]} para ${priorities[skill.key]}` : 'meta a escolher'}
                    >
                      {today[skill.key]} → <strong key={priorities[skill.key] ?? 'none'}>{priorities[skill.key] ?? '–'}</strong>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="matriz__hint matriz__goals-empty">Marque as habilidades que você quer priorizar.</p>
            )}
            <StrengthList
              groups={groups.map((group) => ({
                key: group.key,
                label: group.label,
                grade: gradeOf(group.skills, target),
                from: gradeOf(group.skills, today),
              }))}
            />
          </Card>
        </div>
      </div>
      <FormMessage tone="error">{error}</FormMessage>
      <div className="matriz__actions">
        <Button type="button" variant="secondary" onClick={onBack} disabled={pending}>
          Voltar
        </Button>
        <Button type="submit" loading={pending}>
          Salvar matriz
        </Button>
      </div>
    </form>
  )
}

/** The grade of a group from the levels that are set. */
const gradeOf = (group: Skill[], levels: Record<string, number | null>) =>
  strengthOf(group.flatMap((s) => (levels[s.key] === null ? [] : [levels[s.key] as number])))

function SummaryTitle({ title, hint }: { title: string; hint: string }) {
  return (
    <CardHeader>
      <div className="matriz__summary-title">
        <ChartColumn size={20} aria-hidden className="matriz__area-icon" />
        <div>
          <h2>{title}</h2>
          <p className="matriz__hint">{hint}</p>
        </div>
      </div>
    </CardHeader>
  )
}

/** The strength of each group in words, with a quiet bar; with `from`, where the goal takes it. */
function StrengthList({ groups }: { groups: { key: string; label: string; grade: number | null; from?: number | null }[] }) {
  return (
    <ul className="matriz__strengths">
      {groups.map((group) => {
        const grade = group.grade === null ? '–' : STRENGTHS[group.grade]
        const text =
          group.from !== undefined && group.from !== null && group.grade !== group.from ? `de ${STRENGTHS[group.from]} para ${grade}` : grade
        return (
          <li key={group.key}>
            <div className="matriz__strength-head">
              <span>{group.label}</span>
              <strong key={text} className="matriz__enter">
                {text}
              </strong>
            </div>
            <Progress
              value={group.grade === null ? 0 : ((group.grade + 1) / STRENGTHS.length) * 100}
              aria-label={`Força em ${group.label.toLowerCase()}: ${text}`}
            />
          </li>
        )
      })}
    </ul>
  )
}

type Group = 'hard' | 'soft'

/**
 * One group of skills in a card that folds, the same on both steps: its header says what the group is
 * and how far the member is in it, and the content is the group's list.
 */
function SkillGroup({
  title,
  description,
  icon,
  badge,
  done,
  total,
  open,
  onOpenChange,
  children,
}: {
  title: string
  description: string
  icon: ReactNode
  badge?: string
  done?: number
  total?: number
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
}) {
  return (
    <Collapsible open={open} onOpenChange={onOpenChange} asChild>
      <Card className="matriz__group" data-open={open || undefined}>
        <CollapsibleTrigger className="matriz__group-head">
          <span className="matriz__group-icon">{icon}</span>
          <span className="matriz__group-text">
            <span className="matriz__group-title">{title}</span>
            <span className="matriz__hint">{description}</span>
          </span>
          <span className="matriz__group-meta">
            {badge && <Badge variant="tag">{badge}</Badge>}
            {total !== undefined && (
              <span className="matriz__group-count" data-done={done === total || undefined}>
                {done} de {total}
              </span>
            )}
            <ChevronDown size={18} aria-hidden className="matriz__group-chevron" />
          </span>
        </CollapsibleTrigger>
        <CollapsibleContent className="matriz__group-content">
          <div className="matriz__list">{children}</div>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  )
}

function Legend() {
  return (
    <ul className="matriz__legend">
      <li data-kind="current">Hoje</li>
      <li data-kind="target">Meta em 6 meses</li>
    </ul>
  )
}

/**
 * The saved matrix, as a guide for the next months: the matrix of today with the goal over it, the
 * strength of each group and the skills to focus on beside it, every skill by group, and the member's
 * next steps: when to rate again and how soon to reach the next seniority.
 */
function Summary({ userId, matrix }: { userId: string; matrix: SkillMatrix }) {
  const hard = hardSkillsOf(matrix.area)
  const skills = [...hard, ...SOFT_SKILLS]
  const row = (key: string) => matrix.skills.find((s) => s.skill === key)
  const current = Object.fromEntries(skills.map((s) => [s.key, row(s.key)?.current ?? null]))
  const target = Object.fromEntries(skills.map((s) => [s.key, row(s.key)?.target ?? current[s.key]]))
  const gain = (key: string) => (target[key] ?? 0) - (current[key] ?? 0)
  const [open, setOpen] = useState<Record<Group, boolean>>({ hard: false, soft: false })
  const Icon = AREA_ICONS[matrix.area]
  const groups = [
    { key: 'hard' as const, ...GROUP_COPY.hard(matrix.area), label: 'Habilidades técnicas', icon: <Icon size={20} aria-hidden />, skills: hard },
    { key: 'soft' as const, ...GROUP_COPY.soft, label: 'Habilidades interpessoais', icon: <UsersRound size={20} aria-hidden />, skills: SOFT_SKILLS },
  ]
  // The priorities of each group, the 3 technical and the 3 interpersonal ones, the biggest gain first.
  const focus = groups.map((group) => ({
    ...group,
    skills: group.skills.filter((s) => gain(s.key) > 0).sort((a, b) => gain(b.key) - gain(a.key)),
  }))
  const since = matrix.completedAt ?? matrix.updatedAt
  const next = nextSeniority(matrix.seniority)

  return (
    <>
      <PageHeader
        title="Sua matriz de habilidades"
        description="A sua autoavaliação de hoje e onde você quer estar nos próximos 6 meses."
        actions={
          <Button asChild>
            <Link to="/app/matriz?etapa=areas">Reavaliar matriz</Link>
          </Button>
        }
      />
      <div className="matriz__overview">
        <div className="matriz__grid matriz__grid--summary">
          <Card>
            <SummaryTitle title="Hoje e meta" hint={`${areaLabel(matrix.area)}, ${seniorityLabel(matrix.seniority)}`} />
            <MatrixRadar skills={skills} current={current} target={target} />
            <Legend />
            <StrengthList
              groups={groups.map((group) => ({
                key: group.key,
                label: `Força em ${group.label.toLowerCase()}`,
                grade: gradeOf(group.skills, target),
                from: gradeOf(group.skills, current),
              }))}
            />
          </Card>
            <Card>
              <CardTitle
                icon={<Target size={20} aria-hidden className="matriz__area-icon" />}
                title="Principais focos de evolução"
                hint={`As ${PRIORITIES} técnicas e as ${PRIORITIES} interpessoais que você priorizou.`}
              />
              {focus.map((group) => (
                <section key={group.key} className="matriz__focus" aria-label={group.label}>
                  <h3>
                    {group.key === 'hard' ? <Icon size={16} aria-hidden /> : <UsersRound size={16} aria-hidden />}
                    {group.label}
                  </h3>
                  {group.skills.length ? (
                    <ul className="matriz__goals">
                      {group.skills.map((skill) => (
                        <li key={skill.key}>
                          <span title={skill.label}>{skill.label}</span>
                          <span className="matriz__goal-levels" aria-label={`de ${current[skill.key]} para ${target[skill.key]}`}>
                            {current[skill.key]} → <strong>{target[skill.key]}</strong>
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="matriz__hint">Sua meta é manter este grupo como está hoje.</p>
                  )}
                </section>
              ))}
            </Card>
        </div>
        <div className="matriz__pair">
          {groups.map((group) => (
            <SkillGroup
              key={group.key}
              title={group.title}
              description="O seu nível hoje e a meta em cada uma."
              icon={group.icon}
              open={open[group.key]}
              onOpenChange={(isOpen) => setOpen((prev) => ({ ...prev, [group.key]: isOpen }))}
            >
              {group.skills.map((skill) => (
                <div key={skill.key} className="matriz__item">
                  <div className="matriz__item-head">
                    <span className="matriz__item-name">{skill.label}</span>
                    <span className="matriz__goal-levels">
                      {current[skill.key]}
                      {gain(skill.key) > 0 && (
                        <>
                          {' → '}
                          <strong>{target[skill.key]}</strong>
                        </>
                      )}
                    </span>
                  </div>
                  <p className="matriz__item-guide">{LEVEL_GUIDE[current[skill.key] ?? LEVEL_MIN]}</p>
                </div>
              ))}
            </SkillGroup>
          ))}
        </div>
        <div className="matriz__pair" data-stretch>
          <TimeframeCard
            icon={<CalendarClock size={20} aria-hidden className="matriz__area-icon" />}
            title="Próxima reavaliação"
            options={REASSESS_OPTIONS}
            value={matrix.reassessIn ?? DEFAULT_REASSESS}
            describe={(value) => `Avalie de novo em ${formatDay(dateAfter(since, value ?? DEFAULT_REASSESS))}.`}
            onChange={(value) => updateSkillMatrixPlan(userId, { reassessIn: value })}
          />
          {next ? (
            <TimeframeCard
              icon={<TrendingUp size={20} aria-hidden className="matriz__area-icon" />}
              title="Próximo nível"
              options={PROMOTION_OPTIONS}
              value={matrix.promotionIn}
              describe={(value) =>
                value
                  ? `De ${seniorityLabel(matrix.seniority)} para ${seniorityLabel(next)} até ${formatDay(dateAfter(since, value))}.`
                  : `Em quanto tempo você quer chegar a ${seniorityLabel(next)}?`
              }
              onChange={(value) => updateSkillMatrixPlan(userId, { promotionIn: value })}
            />
          ) : (
            <Card>
              <CardTitle
                icon={<TrendingUp size={20} aria-hidden className="matriz__area-icon" />}
                title="Próximo nível"
                hint="Você está em Sênior, o nível mais alto da escala. A sua meta é seguir crescendo nas habilidades."
              />
            </Card>
          )}
        </div>
      </div>
    </>
  )
}

/** A card's title with its icon and one line under it, as in every card of the Matriz. */
function CardTitle({ icon, title, hint }: { icon: ReactNode; title: string; hint: string }) {
  return (
    <CardHeader>
      <div className="matriz__summary-title">
        {icon}
        <div>
          <h2>{title}</h2>
          <p className="matriz__hint">{hint}</p>
        </div>
      </div>
    </CardHeader>
  )
}

/**
 * A span of time the member picks on the saved matrix, in the same segmented control as the levels.
 * Each pick saves at once; the control shows it while the action runs.
 */
function TimeframeCard({
  icon,
  title,
  options,
  value,
  describe,
  onChange,
}: {
  icon: ReactNode
  title: string
  options: MatrixTimeframe[]
  value: MatrixTimeframe | null
  describe: (value: MatrixTimeframe | null) => string
  onChange: (value: MatrixTimeframe) => Promise<unknown>
}) {
  const [shown, setShown] = useOptimistic(value)
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const choose = (next: MatrixTimeframe) =>
    startTransition(async () => {
      setShown(next)
      setError(null)
      try {
        await onChange(next)
      } catch (e) {
        setError(errorMessage(e))
      }
    })

  return (
    <Card>
      <CardTitle icon={icon} title={title} hint={describe(shown)} />
      <SegmentedChoice
        options={options.map((option) => ({ value: option, label: timeframeLabel(option) }))}
        value={shown}
        onChange={(next) => choose(next as MatrixTimeframe)}
        aria-label={title}
        disabled={pending}
      />
      <FormMessage tone="error">{error}</FormMessage>
    </Card>
  )
}
