import { Check } from 'lucide-react'
import { Link } from 'react-router'
import { StateChip } from '@/components/state-chip'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useNow } from '@/hooks/use-now'
import { useDb, type Squad, type Project } from '@/mocks/db'
import {
  SQUAD_ROLE_LABELS,
  activeMemberships,
  applicationWindow,
  applyBlocker,
  floorChecks,
  roleFreeSeats,
} from '@/mocks/squads'
import './apply-call.css'

const STEPS = [
  ['O Hub confere o piso da staff', 'Teste de entrada, GitHub vinculado e código de conduta. Sem eles, a candidatura não segue.'],
  ['O capitão confere os critérios da função', 'Com metade deles, você está apta ou apto.'],
  ['Entre quem atende, o capitão escolhe', 'E explica o motivo. Quem atende e não foi escolhido fica na lista de espera.'],
  ['Todo mundo recebe retorno', 'Antes de o projeto começar.'],
] as const

const longDate = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })

/**
 * The side card of the squad page. Whoever is in the project gets “Seu squad”: the way into it and its
 * GitHub. Everyone else gets the window: free seats per role, the deadline, and how to take part, in the
 * three steps of the staff's floor, each checked for a member who already did it, with one next step.
 * Projects from before roles keep the old call.
 */
export function ApplyCall({ squad, project }: { squad: Squad; project: Project }) {
  const state = useDb((s) => s)
  const now = useNow()
  const userId = state.session?.userId
  const apply = `/app/squads/${squad.slug}/projects/${project.slug}/applications/create`

  if (project.status !== 'active') return null
  if (userId && activeMemberships(state, project.id).some((m) => m.userId === userId)) return <OwnSquad squad={squad} project={project} />
  if (project.roles.length === 0) return <LegacyCall squad={squad} project={project} />

  const window = applicationWindow(state, project, now)
  if (!window) return null
  const open = window.status === 'open' || window.status === 'closing-today'

  const deadline = {
    upcoming: { main: `Inscrições a partir de ${longDate(window.opensAt)}`, note: null },
    open: { main: `Inscrições até ${longDate(window.closesAt)}`, note: 'Fecham antes se os lugares acabarem.' },
    'closing-today': { main: 'Inscrições fecham hoje', note: 'Fecham antes se os lugares acabarem.' },
    closed: { main: window.full ? 'Os lugares acabaram' : `Inscrições encerradas em ${longDate(window.closesAt)}`, note: null },
    paused: { main: 'Inscrições pausadas por enquanto', note: 'Volte mais tarde.' },
  }[window.status]

  const pending = !!userId && state.applications.some(
    (a) => a.projectId === project.id && a.userId === userId && (a.status === 'pending' || (a.status === 'accepted' && a.githubInvite === 'pending')),
  )
  const floor = userId ? floorChecks(state, userId) : null
  const blocker = userId ? applyBlocker(state, userId, project) : null
  // The staff's floor, in the order a newcomer meets it. A visitor sees the steps without checks.
  const steps = [
    { label: 'Crie sua conta e vincule o GitHub', done: !!floor?.github },
    { label: 'Faça o teste de entrada: um PR aceito num repositório da He4rt', done: !!floor?.entryTest },
    { label: 'Escolha uma função e se candidate', done: pending },
  ]

  let action: { label: string; to: string } | null = null
  let note: string | null = null
  // A visitor: sign-up first, sign-in under it; both come back to this page.
  const here = `/squads/${squad.slug}`
  const signIn = !userId && window.status !== 'closed' ? `/app/login?redirect=${encodeURIComponent(here)}` : null
  if (!userId && window.status !== 'closed') {
    action = { label: 'Criar conta para participar', to: `/app/register?redirect=${encodeURIComponent(here)}` }
  } else if (pending) {
    action = { label: 'Acompanhar candidatura', to: '/app/squads/applications' }
  } else if (userId && floor && (open || window.status === 'upcoming')) {
    if (!floor.github) action = { label: 'Vincular o GitHub', to: '/app/settings/profile' }
    else if (!floor.entryTest) action = { label: 'Fazer o teste de entrada', to: '/app/squads/entry-test' }
    else if (open && blocker) note = blocker
    else if (open) action = { label: 'Candidatar-se', to: apply }
  }

  const seats = open
    ? project.roles.map((role) => ({ role, free: roleFreeSeats(state, project, role.id) })).filter(({ free }) => free > 0)
    : []

  return (
    <Card className="apply-call" aria-labelledby="apply-call-title">
      <div className="apply-call__title">
        <h2 id="apply-call-title">Candidaturas</h2>
        <StateChip entity="application-window" state={window.status} />
      </div>
      {seats.length > 0 && (
        <dl className="apply-call__seats" aria-label="Lugares livres">
          {seats.map(({ role, free }) => (
            <div key={role.id} className="apply-call__seat">
              <dt>{SQUAD_ROLE_LABELS[role.id]}</dt>
              <dd>{free === 1 ? '1 lugar livre' : `${free} lugares livres`}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="apply-call__deadline">
        <p className="apply-call__deadline-main">{deadline.main}</p>
        {deadline.note && <p className="apply-call__muted">{deadline.note}</p>}
      </div>
      {window.status !== 'closed' && (
        <section className="apply-call__how" aria-labelledby="apply-call-how">
          <h3 id="apply-call-how">Como participar</h3>
          <ol className="apply-call__checklist">
            {steps.map((step, index) => (
              <li key={step.label} data-done={step.done || undefined}>
                <span className="apply-call__mark" aria-hidden>
                  {step.done ? <Check size={12} /> : index + 1}
                </span>
                <span>
                  {step.label}
                  {step.done && <span className="apply-call__hidden"> (feito)</span>}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
      {note && <p className="apply-call__muted">{note}</p>}
      {action && (
        <Button asChild className="apply-call__button">
          <Link to={action.to}>{action.label}</Link>
        </Button>
      )}
      {signIn && (
        <p className="apply-call__muted apply-call__signin">
          Já tem conta? <Link to={signIn}>Entrar</Link>
        </p>
      )}
    </Card>
  )
}

/** For whoever is in the project: the way into the squad and its GitHub. */
function OwnSquad({ squad, project }: { squad: Squad; project: Project }) {
  return (
    <Card className="apply-call" aria-labelledby="own-squad-title">
      <div className="apply-call__title">
        <h2 id="own-squad-title">Seu squad</h2>
      </div>
      <p className="apply-call__muted">Você faz parte do projeto {project.name}.</p>
      {project.repository && (
        <dl className="apply-call__seats">
          <div className="apply-call__seat">
            <dt>Repositório</dt>
            <dd className="apply-call__ref">
              <a href={project.repository.url} target="_blank" rel="noreferrer" title={project.repository.fullName}>
                {project.repository.fullName}
              </a>
            </dd>
          </div>
          {project.board && (
            <div className="apply-call__seat">
              <dt>Board</dt>
              <dd className="apply-call__link">
                <a href={project.board.url} target="_blank" rel="noreferrer">Quadro de tarefas</a>
              </dd>
            </div>
          )}
        </dl>
      )}
      <Button asChild className="apply-call__button">
        <Link to={`/app/squads/${squad.slug}`}>Abrir meu squad</Link>
      </Button>
    </Card>
  )
}

/** How the captain chooses, in four steps side by side. For a member who can still apply. */
export function AdmissionSteps() {
  return (
    <section className="squad-show__section" aria-labelledby="admission-steps-title">
      <h2 id="admission-steps-title">Como funciona a candidatura</h2>
      <ol className="apply-call__steps">
        {STEPS.map(([title, detail]) => (
          <li key={title}>
            <span className="apply-call__step">{title}</span>
            <span className="apply-call__muted">{detail}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** Projects from before roles: the captain reads each application and answers all of them. */
function LegacyCall({ squad, project }: { squad: Squad; project: Project }) {
  const state = useDb((s) => s)
  const userId = state.session?.userId
  const here = `/squads/${squad.slug}`

  let text: string
  let action: { label: string; to: string } | null = null
  if (!userId) {
    text = 'Entre no Hub para se candidatar a este projeto.'
    action = { label: 'Entrar para se candidatar', to: `/app/login?redirect=${encodeURIComponent(here)}` }
  } else if (activeMemberships(state, project.id).some((m) => m.userId === userId)) {
    text = 'Você faz parte deste projeto.'
    action = { label: 'Abrir meu squad', to: `/app/squads/${squad.slug}` }
  } else {
    const floor = floorChecks(state, userId)
    const blocker = applyBlocker(state, userId, project)
    if (!floor.github || !floor.entryTest) {
      text = 'Para se candidatar, faça antes o teste de entrada: um PR merged num repositório da He4rt.'
      action = { label: 'Fazer o teste de entrada', to: '/app/squads/entry-test' }
    } else if (blocker) {
      text = blocker
      if (blocker.includes('aguardando')) action = { label: 'Ver minhas candidaturas', to: '/app/squads/applications' }
    } else {
      text = 'O capitão lê cada candidatura e responde a todas, com retorno.'
      action = { label: 'Candidatar-se', to: `/app/squads/${squad.slug}/projects/${project.slug}/applications/create` }
    }
  }

  return (
    <Card className="apply-call">
      <p className="apply-call__text">{text}</p>
      {action && (
        <Button asChild>
          <Link to={action.to}>{action.label}</Link>
        </Button>
      )}
    </Card>
  )
}
