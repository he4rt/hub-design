import { ObjectiveHistory } from '@/modules/panel-app/components/objective-history'
import { useActionState, useOptimistic, useRef, useState, useTransition, type ReactNode } from 'react'
import { Bug, CalendarClock, ChartColumn, Check, Clock, Target, TrendingUp, ChevronDown, CodeXml, Lock, UsersRound, Server, ShieldCheck, type LucideIcon } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { formatDay } from '@/lib/dates'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Card, CardHeader } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { useDebugActions } from '@/debug/use-debug-actions'
import { db, useDb, type MatrixArea, type MatrixTimeframe, type Seniority, type SkillMatrix } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { useAccount } from '@/modules/panel-app/hooks/use-account'
import { updateSkillMatrix, updateSkillMatrixPlan } from '../actions'
import { MatrixRadar } from '../components/matrix-radar'
import { SegmentedChoice } from '../components/segmented-choice'
import { PriorityRow } from '../components/priority-row'
import frontIcon from '../assets/icons/area-front.svg'
import backIcon from '../assets/icons/area-back.svg'
import cyberIcon from '../assets/icons/area-cyber.svg'
import qaIcon from '../assets/icons/area-qa.svg'
import blockArt from '../assets/icons/conquista-bloco.svg'
import selfArt from '../assets/icons/conquista-auto.svg'
import rumoArt from '../assets/icons/conquista-rumo.svg'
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
  LEVEL_BANDS,
  bandOf,
  byLevel,
  XP_PER_ACHIEVEMENT,
  XP_PER_ANSWER,
  XP_COMPLETE,
  XP_GOAL,
  GOAL_MAX_GAIN,
  defaultGoal,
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
  { step: 'today', label: 'Onde você está' },
  { step: 'goal', label: 'Meta de 6 meses' },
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
  // A debug action that rewrites the answers starts the step again from them.
  const [round, setRound] = useState(0)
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
    {
      label: 'Responder só as técnicas',
      description: 'Abre a pausa depois das 5 técnicas.',
      run: () =>
        updateSkillMatrix(userId, { ...SAMPLE, skills: SAMPLE.skills.slice(0, 5).map((s) => ({ ...s, target: null })) }).then(() => {
          setRound((r) => r + 1)
          go('today')
        }),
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
        <LevelStep key={`today-${round}`} userId={userId} matrix={matrix} onBack={() => go('areas')} onDone={() => go('goal')} />
      )}
      {step === 'goal' && matrix && (
        <GoalStep key="goal" userId={userId} matrix={matrix} onBack={() => go('today')} onDone={() => go('summary')} />
      )}
      {step === 'summary' && matrix && <Summary userId={userId} matrix={matrix} />}
      {step === 'summary' && matrix && <ObjectiveHistory userId={userId} />}
    </div>
  )
}

/** How long each step takes, under its name on the trail. */
const STEP_TIME: Record<'areas' | 'today' | 'goal', { detail: string; duration: string }> = {
  areas: { detail: '', duration: '30 segundos' },
  today: { detail: '10 habilidades, ', duration: '4 minutos' },
  goal: { detail: '', duration: '2 minutos' },
}

/**
 * The trail of the three steps, the same on every step: the current one in brand, the saved ones with a
 * check and open on click, the ones ahead waiting. A line joins them across the width of the content.
 */
function StepTrail({ step }: { step: Step }) {
  const matrix = useDb((s) => s.skillMatrices.find((m) => m.userId === s.session?.userId))
  const [, setParams] = useSearchParams()
  // The same rule as resolveStep: a step opens once the ones before it are saved.
  const furthest = !matrix ? 1 : hasAllCurrent(matrix) ? 3 : 2
  const current = STEPS.findIndex((s) => s.step === step) + 1
  return (
    <ol className="matriz__setup-steps" aria-label="Etapas da matriz">
      {STEPS.map((item, index) => {
        const number = index + 1
        const saved = [!!matrix, !!matrix && hasAllCurrent(matrix), !!matrix?.completedAt][index]
        const state = number === current ? 'current' : saved ? 'done' : 'todo'
        const open = number !== current && number <= furthest
        const time = STEP_TIME[item.step as keyof typeof STEP_TIME]
        const content = (
          <>
            <span className="matriz__setup-number" aria-hidden>
              {state === 'done' ? <Check size={16} strokeWidth={2.5} /> : number}
            </span>
            <span>
              <span className="matriz__setup-title">{item.label}</span>
              <span className="matriz__setup-duration">
                {time.detail}
                <span className="matriz__duration">
                  <Clock size={14} aria-hidden />
                  {time.duration}
                </span>
              </span>
            </span>
          </>
        )
        return (
          <li key={item.step} data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
            {open ? (
              <button
                type="button"
                className="matriz__setup-link"
                onClick={() => {
                  setParams({ etapa: PARAM_OF[item.step] as string })
                  window.scrollTo({ top: 0 })
                }}
              >
                {content}
              </button>
            ) : (
              content
            )}
          </li>
        )
      })}
    </ol>
  )
}

const AREA_ART: Record<MatrixArea, string> = { 'front-end': frontIcon, 'back-end': backIcon, cybersec: cyberIcon, qa: qaIcon }
const SENIORITY_GUIDE: Record<Seniority, string> = {
  'junior-1': 'Você conhece os conceitos e pratica com tutoriais ou com alguém por perto.',
  'junior-2': 'Você resolve tarefas simples com autonomia e pede ajuda nas mais difíceis.',
  'mid-1': 'Você entrega o dia a dia sem orientação e começa a revisar o trabalho de outras pessoas.',
  'mid-2': 'Você resolve problemas complexos, escolhe soluções e apoia quem está chegando.',
  senior: 'Você define caminhos técnicos, antecipa riscos e eleva o nível do time.',
}

/** The first page introduces the assessment and keeps both choices in one form. */
function AreaStep({ userId, matrix, onDone }: { userId: string; matrix: SkillMatrix | undefined; onDone: () => void }) {
  const [area, setArea] = useState<MatrixArea | null>(matrix?.area ?? null)
  const [seniority, setSeniority] = useState<Seniority | null>(matrix?.seniority ?? null)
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
    <form action={submit} className="matriz__step matriz__setup">
      <header className="matriz__header">
        <h1>Monte sua matriz de habilidades</h1>
        <p className="matriz__hint">São 3 passos, <span className="matriz__duration"><Clock size={14} aria-hidden />6 minutos no total.</span> Só você vê suas respostas, e dá para mudar depois.</p>
      </header>
      <StepTrail step="areas" />
      <section className="matriz__section" aria-labelledby="matriz-area">
        <div>
          <h2 id="matriz-area">Qual é a sua área?</h2>
          <p className="matriz__hint">A área em que você trabalha ou que está estudando.</p>
        </div>
        <div className="matriz__area-options" role="group" aria-labelledby="matriz-area">
          {MATRIX_AREAS.map((a) => (
            <Button key={a.value} type="button" variant="secondary" className="matriz__area-option"
              aria-pressed={area === a.value} disabled={pending} onClick={() => setArea(a.value)}>
              <img src={AREA_ART[a.value]} width={76} height={76} alt="" />
              <span className="matriz__area-name">{a.label}</span>
              <span className="matriz__area-skills">
                {hardSkillsOf(a.value).map((skill) => <Badge key={skill.key} variant="comp">{skill.short}</Badge>)}
              </span>
              <span className="matriz__area-check" aria-hidden><Check size={16} /></span>
            </Button>
          ))}
        </div>
      </section>
      <section className="matriz__section" aria-labelledby="matriz-level">
        <div>
          <h2 id="matriz-level">Em que nível você se vê hoje?</h2>
          <p className="matriz__hint">Pense no que já praticou no trabalho, nos estudos ou em projetos.</p>
        </div>
        <div className="matriz__level-options" role="group" aria-label="Nível">
          {SENIORITIES.map((s, index) => (
            <Button key={s.value} type="button" variant="secondary" className="matriz__level-option"
              aria-pressed={seniority === s.value} disabled={!area || pending} onClick={() => setSeniority(s.value)}>
              <span className="matriz__level-bars" aria-hidden>
                {[1, 2, 3, 4, 5].map((bar) => <span key={bar} data-filled={bar <= index + 1 || undefined} />)}
              </span>
              {s.label}
            </Button>
          ))}
        </div>
        <Card className="matriz__level-guide">
          <div className="matriz__level-description" aria-live="polite" aria-atomic="true">
            <p key={seniority ?? 'none'} className="matriz__enter">
              {seniority ? <><strong>{seniorityLabel(seniority)}.</strong> {SENIORITY_GUIDE[seniority]}</> : 'Escolha a sua área e o nível que melhor representa seu momento.'}
            </p>
          </div>
          <p className="matriz__level-tip">Ainda estudando e sem experiência na área? Comece em Júnior 1. O nível é uma referência, não um rótulo.</p>
        </Card>
      </section>
      <div className="matriz__setup-end">
        <FormMessage tone="error">{error}</FormMessage>
        <footer className="matriz__setup-footer">
          <p className="matriz__hint">Sua autoavaliação não aparece no seu perfil público.</p>
          <div className="matriz__actions">
            <Button variant="secondary" asChild><Link to="/app">Fazer depois</Link></Button>
            <Button type="submit" loading={pending}>Começar avaliação</Button>
          </div>
        </footer>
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

/** The achievements of the Matriz: two in the assessment, locked until their part is answered, and one for the goal. */
const ACHIEVEMENTS = {
  block: { name: 'Bloco técnico', art: blockArt },
  self: { name: 'Autoconhecimento', art: selfArt },
  rumo: { name: 'Rumo definido', art: rumoArt },
}

function AchievementArt({ kind, size, locked = false }: { kind: keyof typeof ACHIEVEMENTS; size: number; locked?: boolean }) {
  const { name, art } = ACHIEVEMENTS[kind]
  return (
    <span
      className="matriz__achievement"
      data-locked={locked || undefined}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Conquista ${name}${locked ? ' (bloqueada)' : ''}`}
    >
      <img src={art} width={size} height={size} alt="" />
      {locked && (
        <span className="matriz__achievement-lock" aria-hidden>
          <Lock size={9} strokeWidth={2.5} />
        </span>
      )}
    </span>
  )
}

type Phase = 'question' | 'pause' | 'end'

/**
 * Where the member is today, one skill at a time: the technical ones, a pause, then the interpersonal
 * ones. Each answer is saved as soon as it is picked, so the member can leave and come back where they
 * stopped. XP counts answers, never their value.
 */
function LevelStep({ userId, matrix, onBack, onDone }: { userId: string; matrix: SkillMatrix; onBack: () => void; onDone: () => void }) {
  const skills = skillsOf(matrix.area)
  const hard = hardSkillsOf(matrix.area)
  const stored = (key: string) => matrix.skills.find((s) => s.skill === key)
  const [levels, setLevels] = useState<Record<string, number | null>>(() =>
    Object.fromEntries(skills.map((s) => [s.key, stored(s.key)?.current ?? null])),
  )
  const firstOpen = skills.findIndex((s) => levels[s.key] === null)
  const [index, setIndex] = useState(firstOpen === -1 ? 0 : firstOpen)
  const [phase, setPhase] = useState<Phase>(firstOpen === -1 ? 'end' : 'question')
  // The skills answered for the first time on this visit, celebrated once with the +10 XP.
  const [answeredBefore] = useState(() => matrix.skills.map((s) => s.skill))
  const [celebrated, setCelebrated] = useState<string[]>([])
  const [gain, setGain] = useState(0)
  const [saveError, setSaveError] = useState<string | null>(null)
  // Saves run one after the other, so a quick change never lands before the one it follows.
  const queue = useRef(Promise.resolve())

  const answered = skills.filter((s) => levels[s.key] !== null).length
  const hardDone = hard.every((s) => levels[s.key] !== null)
  const allDone = answered === skills.length
  const xp = answered * XP_PER_ANSWER + (hardDone ? XP_PER_ACHIEVEMENT : 0) + (allDone ? XP_PER_ACHIEVEMENT : 0)
  const skill = skills[index]
  const value = levels[skill.key]

  const rate = (level: number) => {
    const next = { ...levels, [skill.key]: level }
    setLevels(next)
    // A goal below the new level today moves up with it; a group whose priorities no longer hold sets its goal again.
    const rows: MatrixInput['skills'] = skills
      .filter((s) => next[s.key] !== null)
      .map((s) => {
        const target = stored(s.key)?.target ?? null
        const current = next[s.key] as number
        return { skill: s.key, current, target: target === null ? null : Math.min(Math.max(target, current), current + GOAL_MAX_GAIN) }
      })
    for (const group of [hard, SOFT_SKILLS]) {
      if (!priorityError(group, rows)) continue
      for (const row of rows) if (group.some((g) => g.key === row.skill)) row.target = null
    }
    queue.current = queue.current.then(() =>
      updateSkillMatrix(userId, { area: matrix.area, seniority: matrix.seniority, skills: rows }).then(
        () => setSaveError(null),
        (e) => setSaveError(errorMessage(e)),
      ),
    )
  }

  const next = () => {
    if (value === null) return
    if (!answeredBefore.includes(skill.key) && !celebrated.includes(skill.key)) {
      setCelebrated((prev) => [...prev, skill.key])
      setGain((g) => g + 1)
    }
    if (index === hard.length - 1) setPhase('pause')
    else if (index === skills.length - 1) setPhase('end')
    else setIndex(index + 1)
    window.scrollTo({ top: 0 })
  }
  const back = () => (index === 0 ? onBack() : setIndex(index - 1))

  const top = byLevel(hard, levels, 'high')[0]
  const strongest = byLevel(skills, levels, 'high').slice(0, 2)
  const toGrow = byLevel(skills, levels, 'low').slice(0, 3)

  return (
    <div className="matriz__step matriz__assess">
      <StepTrail step="today" />
      <div className="matriz__assess-bar">
        <p className="matriz__xp">
          {xp} XP de reconhecimento
          {gain > 0 && (
            <span key={gain} className="matriz__xp-gain" aria-hidden>
              +{XP_PER_ANSWER} XP
            </span>
          )}
        </p>
      </div>

      <Card className="matriz__progress">
        {[
          { key: 'hard', label: `Técnicas de ${areaLabel(matrix.area)}`, skills: hard, art: 'block' as const, done: hardDone },
          { key: 'soft', label: 'Interpessoais', skills: SOFT_SKILLS, art: 'self' as const, done: allDone },
        ].map((group) => (
          <div key={group.key} className="matriz__progress-group">
            <div className="matriz__progress-track">
              <span className="matriz__progress-label">{group.label}</span>
              <span className="matriz__segments">
                {group.skills.map((s) => (
                  <span
                    key={s.key}
                    data-state={levels[s.key] !== null ? 'done' : phase === 'question' && s.key === skill.key ? 'current' : 'todo'}
                  />
                ))}
              </span>
            </div>
            <AchievementArt kind={group.art} size={36} locked={!group.done} />
          </div>
        ))}
      </Card>

      <div className="matriz__assess-grid">
        <Card className="matriz__question" data-phase={phase}>
          {phase === 'question' && (
            <>
              <div key={skill.key} className="matriz__question-head matriz__enter">
                {skill.area && <img src={AREA_ART[matrix.area]} width={80} height={80} alt="" />}
                <div className="matriz__question-text">
                  <p className="matriz__question-count">
                    Habilidade {index + 1} de {skills.length}
                    <Badge variant={skill.area ? 'comp' : 'neutral'}>{skill.area ? 'Técnica' : 'Interpessoal'}</Badge>
                  </p>
                  <h1>{skill.label}</h1>
                  <p className="matriz__question-description">{skill.description}</p>
                </div>
              </div>
              <h2 id="matriz-scale" className="matriz__scale-title">
                Em que ponto você está hoje?
              </h2>
              <div className="matriz__scale" aria-labelledby="matriz-scale" role="group">
                {LEVEL_BANDS.map((band) => (
                  <div
                    key={band.name}
                    className="matriz__band"
                    role="group"
                    aria-label={band.name}
                    data-active={(value !== null && band.levels.includes(value)) || undefined}
                  >
                    <span className="matriz__band-name">{band.name}</span>
                    <span className="matriz__band-levels">
                      {band.levels.map((level) => (
                        <Button
                          key={level}
                          type="button"
                          variant="secondary"
                          className="matriz__band-level"
                          aria-pressed={value === level}
                          onClick={() => rate(level)}
                        >
                          {level}
                        </Button>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
              <div className="matriz__answer" aria-live="polite" data-answered={value !== null || undefined}>
                {value === null ? (
                  <p>
                    Escolha o ponto da escala que mais combina com você. Se está começando, valores baixos são esperados: eles são o seu
                    ponto de partida.
                  </p>
                ) : (
                  <>
                    <span key={value} className="matriz__answer-number">
                      {value}
                    </span>
                    <span>
                      <strong>{LEVEL_GUIDE[value]}</strong>
                      <span className="matriz__answer-band">Faixa “{bandOf(value)}”</span>
                    </span>
                  </>
                )}
              </div>
              <FormMessage tone="error">{saveError}</FormMessage>
              <div className="matriz__actions">
                <Button type="button" variant="secondary" onClick={back}>
                  Voltar
                </Button>
                <Button type="button" className="matriz__next" aria-disabled={value === null} onClick={next}>
                  {index === skills.length - 1 ? 'Concluir avaliação' : 'Próxima habilidade'}
                </Button>
              </div>
            </>
          )}
          {phase === 'pause' && (
            <div className="matriz__milestone">
              <AchievementArt kind="block" size={144} />
              <p className="matriz__milestone-note">Conquista Bloco técnico, mais {XP_PER_ACHIEVEMENT} XP de reconhecimento</p>
              <h1>Metade do caminho</h1>
              <p>
                Você avaliou as 5 técnicas. Seu destaque até aqui é <strong>{top?.label}</strong>. Agora vêm 5 interpessoais, as mesmas para
                todas as áreas, em uns 2 minutos.
              </p>
              <Button
                type="button"
                onClick={() => {
                  setPhase('question')
                  setIndex(hard.length)
                }}
              >
                Continuar
              </Button>
              <p className="matriz__milestone-note">Precisa parar? Suas respostas ficam salvas.</p>
            </div>
          )}
          {phase === 'end' && (
            <div className="matriz__milestone">
              <AchievementArt kind="self" size={96} />
              <p className="matriz__milestone-note">Nova conquista, mais {XP_PER_ACHIEVEMENT} XP de reconhecimento</p>
              <h1>Autoconhecimento</h1>
              <p>Esse é o seu ponto de partida.</p>
              <div className="matriz__highlights">
                {[
                  { key: 'strong', title: 'Seus pontos fortes', icon: <TrendingUp size={16} aria-hidden />, list: strongest },
                  { key: 'grow', title: 'Onde dá para evoluir', icon: <Target size={16} aria-hidden />, list: toGrow },
                ].map((column) => (
                  <section key={column.key} className="matriz__highlight" data-kind={column.key}>
                    <h2>
                      {column.icon}
                      {column.title}
                    </h2>
                    <ul>
                      {column.list.map((s) => (
                        <li key={s.key}>
                          <span className="matriz__highlight-name">
                            <span title={s.label}>{s.label}</span>
                            <span className="matriz__highlight-band">{bandOf(levels[s.key] as number)}</span>
                          </span>
                          <span className="matriz__highlight-level">{levels[s.key]}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
              <p className="matriz__milestone-note">No próximo passo você escolhe o que priorizar. As habilidades para evoluir já vêm sugeridas.</p>
              <FormMessage tone="error">{saveError}</FormMessage>
              <div className="matriz__milestone-actions">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setPhase('question')
                    setIndex(0)
                  }}
                >
                  Revisar respostas
                </Button>
                <Button type="button" onClick={() => queue.current.then(onDone)}>
                  Definir minha meta
                </Button>
              </div>
            </div>
          )}
        </Card>

        <Card className="matriz__drawing">
          <CardHeader>
            <h2>Sua matriz se desenhando</h2>
            <span className="matriz__count">
              {answered} de {skills.length}
            </span>
          </CardHeader>
          <MatrixRadar skills={skills} current={levels} values={false} guided focus={phase === 'question' ? skill.key : undefined} />
          <ul className="matriz__drawing-list">
            {skills.map((s) => (
              <li key={s.key} data-focus={(phase === 'question' && s.key === skill.key) || undefined} data-hard={s.area !== null || undefined}>
                <span title={s.label}>{s.short}</span>
                <span className="matriz__drawing-level">{levels[s.key] ?? '–'}</span>
              </li>
            ))}
          </ul>
          <p className="matriz__hint matriz__drawing-note">Cada resposta acrescenta um ponto ao seu radar.</p>
        </Card>
      </div>
    </div>
  )
}

type GoalPart = 1 | 2 | 3

const GOAL_COPY: Record<GoalPart, { title: string; hint: string }> = {
  1: {
    title: 'Quais técnicas você quer priorizar?',
    hint: 'Escolha 3 e diga até onde quer chegar em cada uma. As de menor valor já vêm marcadas, e você troca o que quiser.',
  },
  2: { title: 'E quais interpessoais?', hint: 'Escolha 3. Elas são as mesmas para todas as áreas.' },
  3: { title: 'Confira sua meta', hint: 'Se estiver tudo certo, salve. Dá para mudar depois.' },
}

/**
 * The 6-month goal in three parts, one decision at a time: the technical priorities, the interpersonal
 * ones, then a review to save. Each priority goes 1 to 3 points above today; every other skill keeps
 * today's level. The part is in the URL (`&parte=`), and the radar beside follows every choice.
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
  // The 3 lowest of each group, below 10, come suggested; a tie keeps the catalog's order.
  const suggested = [hard, SOFT_SKILLS].flatMap((group) =>
    byLevel(group, today, 'low')
      .filter((s) => today[s.key] < LEVEL_MAX)
      .slice(0, PRIORITIES)
      .map((s) => s.key),
  )
  // Each group starts from its saved priorities, or from its suggestions when it has none yet.
  const [priorities, setPriorities] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      [hard, SOFT_SKILLS].flatMap((group) => {
        const saved = matrix.skills.filter((s) => group.some((g) => g.key === s.skill) && s.target !== null && s.target > s.current)
        if (saved.length) return saved.map((s) => [s.skill, Math.min(s.target as number, s.current + GOAL_MAX_GAIN)])
        return suggested.filter((key) => group.some((g) => g.key === key)).map((key) => [key, defaultGoal(today[key])])
      }),
    ),
  )
  const target = Object.fromEntries(skills.map((s) => [s.key, priorities[s.key] ?? today[s.key]]))

  const groups = [
    { part: 1 as const, title: `Técnicas de ${areaLabel(matrix.area)}`, skills: hard },
    { part: 2 as const, title: 'Interpessoais', skills: SOFT_SKILLS },
  ].map((group) => {
    const chosen = group.skills.filter((s) => s.key in priorities)
    // Fewer than 3 when the group has fewer skills below 10.
    const needed = Math.min(PRIORITIES, group.skills.filter((s) => today[s.key] < LEVEL_MAX).length)
    return { ...group, chosen, needed, missing: Math.max(0, needed - chosen.length) }
  })

  // A part opens once the ones before it are chosen.
  const [params, setParams] = useSearchParams()
  const requested = Number(params.get('parte'))
  const part: GoalPart = requested >= 2 && groups[0].missing ? 1 : requested === 3 && groups[1].missing ? 2 : requested === 2 || requested === 3 ? requested : 1
  const goPart = (next: GoalPart) => {
    setParams(next === 1 ? { etapa: 'meta' } : { etapa: 'meta', parte: String(next) })
    window.scrollTo({ top: 0 })
  }
  const group = groups[part - 1]

  const select = (key: string, selected: boolean) =>
    setPriorities((prev) => {
      const next = { ...prev }
      if (selected) next[key] = defaultGoal(today[key])
      else delete next[key]
      return next
    })

  const [error, submit, pending] = useActionState(async () => {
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
    <div className="matriz__step matriz__assess matriz__goal">
      <StepTrail step="goal" />
      <div className="matriz__goal-part">
        <p>Meta de 6 meses, parte {part} de 3</p>
        <span className="matriz__segments" data-count={3} aria-hidden>
          {([1, 2, 3] as const).map((n) => (
            <span key={n} data-state={n < part ? 'done' : n === part ? 'current' : 'todo'} />
          ))}
        </span>
      </div>
      <header key={part} className="matriz__header matriz__enter">
        <h1>{GOAL_COPY[part].title}</h1>
        <p className="matriz__hint">{GOAL_COPY[part].hint}</p>
      </header>

      <div className="matriz__goal-grid">
        <div className="matriz__goal-main">
          {part < 3 ? (
            <>
              <Card key={part} className="matriz__pick matriz__enter">
                <CardHeader>
                  <h2>{group.title}</h2>
                  <span className="matriz__pick-count">
                    <span className="matriz__pick-dots" aria-hidden>
                      {Array.from({ length: PRIORITIES }, (_, i) => (
                        <span key={i} data-done={i < group.chosen.length || undefined} />
                      ))}
                    </span>
                    {group.chosen.length} de {PRIORITIES} escolhidas
                  </span>
                </CardHeader>
                <p className="matriz__hint">Marque 3 habilidades. Em cada uma, escolha até onde quer chegar.</p>
                <div className="matriz__pick-list">
                  {group.skills.map((skill) => (
                    <PriorityRow
                      key={skill.key}
                      skill={skill}
                      today={today[skill.key]}
                      target={priorities[skill.key] ?? null}
                      suggested={suggested.includes(skill.key)}
                      locked={group.chosen.length >= PRIORITIES}
                      onSelect={(selected) => select(skill.key, selected)}
                      onChange={(level) => setPriorities((prev) => ({ ...prev, [skill.key]: level }))}
                    />
                  ))}
                </div>
              </Card>
              <p className="matriz__hint">Em 6 meses, subir de 1 a 3 pontos numa habilidade é um bom ritmo. Por isso a meta vai até +3.</p>
              <div className="matriz__actions matriz__goal-actions">
                <Button type="button" variant="secondary" onClick={part === 1 ? onBack : () => goPart(1)}>
                  Voltar
                </Button>
                <Button
                  type="button"
                  className="matriz__next"
                  aria-disabled={group.missing > 0}
                  onClick={() => {
                    if (!group.missing) goPart(part === 1 ? 2 : 3)
                  }}
                >
                  {group.missing ? `Escolha mais ${group.missing}` : part === 1 ? 'Escolher interpessoais' : 'Revisar meta'}
                </Button>
              </div>
            </>
          ) : (
            <Card className="matriz__review matriz__enter">
              {groups.map((g) => (
                <section key={g.part} className="matriz__review-group">
                  <div className="matriz__review-head">
                    <h2>{g.title}</h2>
                    <Button type="button" variant="ghost" size="sm" onClick={() => goPart(g.part)} aria-label={`Editar ${g.title.toLowerCase()}`}>
                      Editar
                    </Button>
                  </div>
                  <ul className="matriz__goals">
                    {g.chosen.map((skill) => (
                      <li key={skill.key}>
                        <span title={skill.label}>{skill.label}</span>
                        <span className="matriz__goal-levels">
                          de {today[skill.key]} para <strong>{priorities[skill.key]}</strong>
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </Card>
          )}
        </div>

        <div className="matriz__goal-side">
          {part === 3 && (
            <Card className="matriz__save matriz__enter">
              <form action={submit} className="matriz__save-form">
                <AchievementArt kind="rumo" size={96} />
                <p className="matriz__milestone-note">Conquista {ACHIEVEMENTS.rumo.name}</p>
                <Button type="submit" loading={pending}>
                  Salvar minha meta
                </Button>
                <p className="matriz__hint">
                  Ao salvar, {XP_GOAL + XP_COMPLETE} XP de reconhecimento: {XP_GOAL} pela meta e {XP_COMPLETE} por concluir a matriz. Dá para
                  mudar a meta depois.
                </p>
                <FormMessage tone="error">{error}</FormMessage>
              </form>
            </Card>
          )}
          <Card className="matriz__forecast">
            <CardHeader>
              <h2>Hoje e daqui a 6 meses</h2>
            </CardHeader>
            <MatrixRadar skills={skills} current={today} target={target} values={false} guided />
            <Legend />
          </Card>
          <Link to="/app/matriz?etapa=hoje" className="matriz__back-link">
            Voltar para as respostas
          </Link>
        </div>
      </div>
    </div>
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
