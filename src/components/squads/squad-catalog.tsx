import type { CSSProperties } from 'react'
import { SquadCrest } from '@/components/squads/squad-crest'
import { Link, useSearchParams } from 'react-router'
import { StateChip } from '@/components/state-chip'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useNow } from '@/hooks/use-now'
import type { MockDb, Project, Squad } from '@/mocks/db'
import { activeMemberships, activeProject, applicationWindow, formatDate, freeSeats, roleFreeSeats, SQUAD_ROLE_LABELS } from '@/mocks/squads'
import './squad-catalog.css'

const OPEN = ['open', 'closing-today']

/** The roles that still take people; a full role is left out of the card. */
function freeRoles(state: MockDb, project: Project) {
  return project.roles
    .map((role) => ({ role, free: roleFreeSeats(state, project, role.id) }))
    .filter(({ free }) => free > 0)
}

/**
 * The squads of the community, for a visitor on the landing and for a member in the Hub. Squads open
 * to applications come first, then the other active ones, then the inactive ones in their own group.
 */
/** `publicPage` leaves out what only the community needs to know, such as a squad without a captain. */
export function SquadCatalog({ state, publicPage = false }: { state: MockDb; publicPage?: boolean }) {
  const [params, setParams] = useSearchParams()
  const onlyOpen = params.get('filtro') === 'abertas'
  const now = useNow()

  const rows = state.squads.map((squad) => {
    const project = activeProject(state, squad.id)
    const window = project ? applicationWindow(state, project, now) : null
    return { squad, project, window, open: !!window && OPEN.includes(window.status) }
  })
  const active = rows
    .filter((r) => r.squad.status === 'active' && (!onlyOpen || r.open))
    .sort((a, b) => Number(b.open) - Number(a.open))
  const inactive = onlyOpen ? [] : rows.filter((r) => r.squad.status === 'inactive')

  return (
    <div className="squad-catalog">
      <ToggleGroup
        type="single"
        value={onlyOpen ? 'open' : 'all'}
        aria-label="Filtrar squads"
        className="squad-catalog__filter"
        onValueChange={(value) => {
          if (!value) return
          setParams(value === 'open' ? { filtro: 'abertas' } : {}, { replace: true })
        }}
      >
        <ToggleGroupItem value="all">Todos</ToggleGroupItem>
        <ToggleGroupItem value="open">Com candidaturas abertas</ToggleGroupItem>
      </ToggleGroup>

      {active.length === 0 && inactive.length === 0 ? (
        <Card>
          <p className="squad-catalog__muted">
            {onlyOpen ? 'Nenhum squad com candidaturas abertas agora.' : 'Nenhum squad ainda.'}
          </p>
        </Card>
      ) : (
        <>
          {active.length > 0 && (
            <ul className="squad-catalog__list">
              {active.map((r) => (
                <li key={r.squad.id}>
                  <SquadCard state={state} publicPage={publicPage} {...r} />
                </li>
              ))}
            </ul>
          )}
          {inactive.length > 0 && (
            <section className="squad-catalog__group" aria-labelledby="squad-catalog-inactive">
              <h2 id="squad-catalog-inactive">Inativos</h2>
              <ul className="squad-catalog__list">
                {inactive.map((r) => (
                  <li key={r.squad.id}>
                    <SquadCard state={state} publicPage={publicPage} {...r} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  )
}

function SquadCard({
  state,
  squad,
  project,
  window,
  publicPage,
}: {
  state: MockDb
  publicPage: boolean
  squad: Squad
  project: ReturnType<typeof activeProject>
  window: ReturnType<typeof applicationWindow>
}) {
  const captain = state.users.find((u) => u.id === squad.captainId)
  const people = project ? activeMemberships(state, project.id) : []
  const lastProject = state.projects
    .filter((p) => p.squadId === squad.id && p.status === 'ended')
    .sort((a, b) => (b.endedAt ?? '').localeCompare(a.endedAt ?? ''))[0]

  return (
    <Link
      to={`/squads/${squad.slug}`}
      className="squad-catalog__card"
      data-inactive={!project || undefined}
      style={squad.crest ? ({ '--squad-color': `var(--lane-${squad.crest.color})` } as CSSProperties) : undefined}
    >
      <div className="squad-catalog__title">
        {squad.crest && <SquadCrest crest={squad.crest} size="sm" />}
        <h3 title={squad.name}>{squad.name}</h3>
        {window ? (
          <StateChip entity="application-window" state={window.status} />
        ) : (
          <StateChip entity="squad" state={squad.status} />
        )}
        {!captain && !window && !publicPage && <StateChip entity="squad" state="vacancy" />}
      </div>

      {project ? (
        <>
          <div className="squad-catalog__project">
            <p className="squad-catalog__label">Projeto atual: {project.name}</p>
            <p className="squad-catalog__goal">{project.goal}</p>
          </div>
          {project.roles.length > 0 ? (
            freeRoles(state, project).length > 0 ? (
              <ul className="squad-catalog__roles" aria-label="Funções com lugar livre">
                {freeRoles(state, project).map(({ role, free }) => (
                  <li key={role.id}>
                    <span>{SQUAD_ROLE_LABELS[role.id]}</span>
                    <span className="squad-catalog__seats">{free === 1 ? '1 lugar livre' : `${free} lugares livres`}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="squad-catalog__muted">Sem lugar livre agora.</p>
            )
          ) : (
            <p className="squad-catalog__muted squad-catalog__num">
              {freeSeats(state, project) === 1 ? '1 lugar livre' : `${freeSeats(state, project)} lugares livres`}
            </p>
          )}
          <div className="squad-catalog__tags">
            {project.stack.map((tech) => (
              <Badge key={tech}>{tech}</Badge>
            ))}
          </div>
        </>
      ) : (
        <div className="squad-catalog__project">
          <p className="squad-catalog__goal">{squad.description}</p>
          {lastProject && (
            <p className="squad-catalog__muted">
              Último projeto: {lastProject.name}, encerrado em {formatDate(lastProject.endedAt)}.
            </p>
          )}
        </div>
      )}

      <div className="squad-catalog__foot">
        {captain && (
          <span className="squad-catalog__captain">
            <Avatar name={captain.name} src={captain.photoUrl} size="xs" />
            <span title={captain.name}>Capitão: {captain.name}</span>
          </span>
        )}
        {window && OPEN.includes(window.status) && (
          <span className="squad-catalog__muted">Até {formatDate(window.closesAt)}</span>
        )}
        {people.length > 0 && !(window && OPEN.includes(window.status)) && (
          <span className="squad-catalog__muted squad-catalog__num">
            {people.length === 1 ? '1 pessoa' : `${people.length} pessoas`} no projeto
          </span>
        )}
      </div>
    </Link>
  )
}
