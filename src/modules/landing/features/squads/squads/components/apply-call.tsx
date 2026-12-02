import { Link } from 'react-router'
import { StateChip } from '@/components/state-chip'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { useNow } from '@/hooks/use-now'
import { useDb, type Squad, type Project } from '@/mocks/db'
import { activeMemberships, applicationWindow, applyBlocker, floorChecks, formatDate } from '@/mocks/squads'
import './apply-call.css'

const STEPS = [
  ['O Hub confere o piso da staff', 'Teste de entrada, GitHub vinculado e código de conduta. Sem eles, a candidatura não segue.'],
  ['O capitão confere os critérios da função', 'Com metade deles, você está apta ou apto.'],
  ['Entre quem atende, o capitão escolhe', 'E explica o motivo. Quem atende e não foi escolhido fica na lista de espera.'],
  ['Todo mundo recebe retorno', 'Antes de o projeto começar.'],
] as const

/**
 * The application window of the current project and the one next step for whoever reads: sign in,
 * finish the floor, apply, follow the application or open the squad. Projects from before roles keep
 * the old call.
 */
export function ApplyCall({ squad, project }: { squad: Squad; project: Project }) {
  const state = useDb((s) => s)
  const now = useNow()
  const userId = state.session?.userId
  const here = `/squads/${squad.slug}`
  const apply = `/app/squads/${squad.slug}/projects/${project.slug}/applications/create`

  if (project.status !== 'active') return null
  if (project.roles.length === 0) return <LegacyCall squad={squad} project={project} />

  const window = applicationWindow(state, project, now)
  if (!window) return null
  const open = window.status === 'open' || window.status === 'closing-today'

  const text = {
    upcoming: `Abrem em ${formatDate(window.opensAt)}.`,
    open: `Até ${formatDate(window.closesAt)}. Podem fechar antes, se encherem.`,
    'closing-today': 'Fecham hoje. Podem fechar antes, se encherem.',
    closed: window.full ? 'Fecharam ao completar.' : `Fecharam em ${formatDate(window.closesAt)}.`,
    paused: 'Volte mais tarde.',
  }[window.status]

  let action: { label: string; to: string; note?: string } | null = null
  if (userId && activeMemberships(state, project.id).some((m) => m.userId === userId)) {
    action = { label: 'Abrir meu squad', to: `/app/squads/${squad.slug}`, note: 'Você faz parte deste projeto.' }
  } else if (
    userId &&
    state.applications.some(
      (a) => a.projectId === project.id && a.userId === userId && (a.status === 'pending' || (a.status === 'accepted' && a.githubInvite === 'pending')),
    )
  ) {
    action = { label: 'Acompanhar candidatura', to: '/app/squads/applications', note: 'Você já se candidatou a este projeto.' }
  } else if (open && !userId) {
    action = { label: 'Entrar para se candidatar', to: `/app/login?redirect=${encodeURIComponent(here)}` }
  } else if (open && userId) {
    const floor = floorChecks(state, userId)
    const blocker = applyBlocker(state, userId, project)
    if (!floor.github) action = { label: 'Vincular o GitHub', to: '/app/settings/profile', note: 'Falta vincular o GitHub, que faz parte do piso.' }
    else if (!floor.entryTest) action = { label: 'Fazer o teste de entrada', to: '/app/squads/entry-test', note: 'Falta o teste de entrada, que faz parte do piso.' }
    else if (blocker) action = null
    else action = { label: 'Candidatar-se', to: apply }
  }

  return (
    <Card className="apply-call" aria-labelledby="apply-call-title">
      <CardHeader>
        <h2 id="apply-call-title">Candidaturas</h2>
        <StateChip entity="application-window" state={window.status} />
      </CardHeader>
      <p className="apply-call__text">{text}</p>
      {action && (
        <div className="apply-call__action">
          {action.note && <p className="apply-call__muted">{action.note}</p>}
          <Button asChild>
            <Link to={action.to}>{action.label}</Link>
          </Button>
        </div>
      )}
      {userId && (
        <ol className="apply-call__steps" aria-label="Como a admissão funciona">
          {STEPS.map(([title, detail]) => (
            <li key={title}>
              <span className="apply-call__step">{title}</span>
              <span className="apply-call__muted">{detail}</span>
            </li>
          ))}
        </ol>
      )}
    </Card>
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
