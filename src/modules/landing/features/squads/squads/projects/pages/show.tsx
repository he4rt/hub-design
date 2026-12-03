import type { CSSProperties } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { ProjectSummary } from '@/components/squads/project-summary'
import { SquadCrest } from '@/components/squads/squad-crest'
import { StateChip } from '@/components/state-chip'
import { Avatar } from '@/components/ui/avatar'
import { useDebugActions } from '@/debug/use-debug-actions'
import { db, useDb } from '@/mocks/db'
import { SQUAD_ROLE_LABELS, findSquadBySlug, formatDate, projectCaptainIds } from '@/mocks/squads'
import { ScatterGrid } from '@/modules/landing/components/scatter-grid'
import '../../pages/show.css'
import './show.css'

const COLLABORATION = { individual: 'Feita individualmente', pair: 'Feita em dupla', group: 'Feita em grupo' } as const

/**
 * Public page of an ended project, in the squad page's pattern: the opening band, then sections on the
 * page. Pessoas lists each person with their role and what they delivered, kept for good.
 */
export default function Show() {
  const { squad: squadSlug, project: projectSlug } = useParams()
  const navigate = useNavigate()
  const state = useDb((s) => s)
  const squad = findSquadBySlug(state, squadSlug)
  const project = state.projects.find((p) => p.squadId === squad?.id && p.slug === projectSlug)

  useDebugActions('Projeto', [
    { label: 'Abrir projeto encerrado', run: () => navigate('/squads/loja-comunitaria/projects/catalogo') },
    { label: 'Abrir projeto atual (vai para o squad)', run: () => navigate('/squads/loja-comunitaria/projects/checkout') },
    { label: 'Ver como visitante', run: () => db.set((s) => ({ ...s, session: null })) },
    {
      label: 'Letícia com perfil privado',
      description: 'Para o visitante, ela vira "Um membro" e sai da lista de pessoas.',
      run: () => db.set((s) => ({ ...s, users: s.users.map((u) => (u.username === 'leticia-prado' ? { ...u, published: false } : u)) })),
    },
    {
      label: 'Sem entregas aceitas',
      run: () => db.set((s) => ({ ...s, deliveries: s.deliveries.filter((d) => d.projectId !== project?.id) })),
    },
  ])

  if (!squad || !project) return <NotFound />
  // The current project lives on the squad's page; this page keeps what an ended project left.
  if (project.status !== 'ended') return <Navigate to={`/squads/${squad.slug}`} replace />

  const visitor = state.session === null
  const captainIds = projectCaptainIds(state.squadLog, project.id)
  const memberships = state.memberships
    .filter((m) => m.projectId === project.id)
    .toSorted((a, b) => Number(captainIds.includes(b.userId)) - Number(captainIds.includes(a.userId)))
  const deliveries = state.deliveries.filter((d) => d.projectId === project.id && d.status === 'accepted')
  // Like the squad log: a visitor reads the name only of who published the profile; anyone else is "um membro".
  const user = (id: string) => state.users.find((u) => u.id === id)
  const name = (id: string) => {
    const u = user(id)
    if (!u) return 'Membro removido'
    return visitor && !u.published ? 'Um membro' : u.name
  }
  const listed = visitor ? memberships.filter((m) => user(m.userId)?.published) : memberships
  const hidden = memberships.length - listed.length
  const captain = state.users.find((u) => u.id === captainIds.at(-1))

  return (
    <div className="squad-show-page">
      <section className="squad-hero" data-band="ink" style={squad.crest ? ({ '--squad-color': `var(--lane-${squad.crest.color})` } as CSSProperties) : undefined}>
        <ScatterGrid />
        <div className="squad-hero__inner">
          <div className="squad-hero__identity">
            {squad.crest && <SquadCrest crest={squad.crest} size="lg" />}
            <PageHeader
              path={[
                { to: '/squads', label: 'Squads' },
                { to: `/squads/${squad.slug}`, label: squad.name },
              ]}
              kind="Página do projeto"
              title={project.name}
              description={project.goal}
              status={<StateChip entity="project" state={project.status} />}
            />
          </div>
          <dl className="squad-hero__facts">
            {captain && (!visitor || captain.published) && (
              <div>
                <dt>Capitão</dt>
                <dd>
                  <Avatar name={captain.name} src={captain.photoUrl} size="xs" />
                  <span title={captain.name}>{captain.name}</span>
                </dd>
              </div>
            )}
            <div>
              <dt>Pessoas</dt>
              <dd>{memberships.length === 1 ? '1 no projeto' : `${memberships.length} no projeto`}</dd>
            </div>
            <div>
              <dt>Período</dt>
              <dd>
                {formatDate(project.startedAt)} a {project.endedAt ? formatDate(project.endedAt) : 'hoje'}
              </dd>
            </div>
            {project.stack.length > 0 && (
              <div>
                <dt>Stack</dt>
                <dd>{project.stack.join(', ')}</dd>
              </div>
            )}
          </dl>
        </div>
      </section>

      <div className="squad-show project-show">
        <main className="squad-show__main">
          <section className="squad-show__section" aria-labelledby="project-goal-title">
            <h2 id="project-goal-title">Critérios e GitHub</h2>
            <ProjectSummary project={project} part="details" />
          </section>

          <section className="squad-show__section" aria-labelledby="people-title">
            <h2 id="people-title">Pessoas</h2>
            {memberships.length === 0 ? (
              <p className="squad-show__muted">Ninguém participou deste projeto.</p>
            ) : (
              <ul className="project-people" data-parts={deliveries.length > 0 || undefined}>
                {listed.map((m) => {
                  const u = user(m.userId)
                  const role = captainIds.includes(m.userId) ? 'Capitão' : m.roleId ? SQUAD_ROLE_LABELS[m.roleId] : null
                  const parts = deliveries.flatMap((d) =>
                    d.credits.filter((c) => c.userId === m.userId).map((c) => ({ id: d.id, title: d.title, part: c.part })),
                  )
                  return (
                    <li key={m.id} className="project-people__item">
                      <Avatar name={u?.name ?? '?'} src={u?.photoUrl ?? null} size="sm" />
                      <div className="project-people__who">
                        <p className="project-people__name">
                          {u?.published ? (
                            <Link to={`/members/${u.username}`} title={u.name}>
                              {u.name}
                            </Link>
                          ) : (
                            <span title={u?.name}>{u?.name ?? 'Membro removido'}</span>
                          )}
                        </p>
                        {role && <p className="project-people__role">{role}</p>}
                      </div>
                      {/* What each person delivered; a project with no accepted delivery says it once, below. */}
                      {deliveries.length > 0 && (
                        <div className="project-people__parts">
                          {parts.length === 0 ? (
                            <p className="squad-show__muted">Sem entrega aceita neste projeto.</p>
                          ) : (
                            <ul>
                              {parts.map((p) => (
                                <li key={p.id}>
                                  <span className="project-people__delivery">{p.title}</span>
                                  <span className="project-people__part">{p.part}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </li>
                  )
                })}
                {hidden > 0 && (
                  <li className="project-people__more">
                    {listed.length === 0
                      ? hidden === 1 ? '1 pessoa neste projeto.' : `${hidden} pessoas neste projeto.`
                      : hidden === 1 ? 'E mais 1 pessoa.' : `E mais ${hidden} pessoas.`}
                  </li>
                )}
              </ul>
            )}
          </section>

          <section className="squad-show__section" aria-labelledby="deliveries-title">
            <h2 id="deliveries-title">Entregas aceitas ({deliveries.length})</h2>
            {deliveries.length === 0 ? (
              <p className="squad-show__muted">Nenhuma entrega aceita neste projeto.</p>
            ) : (
              <ul className="squad-show__deliveries">
                {deliveries.map((d) => (
                  <li key={d.id}>
                    <p className="squad-show__delivery-title">{d.title}</p>
                    <p className="squad-show__muted">
                      {COLLABORATION[d.collaboration]}, aceita em {formatDate(d.decidedAt)}.
                    </p>
                    <ul className="squad-show__credits">
                      {d.credits.map((c) => (
                        <li key={c.userId}>
                          <strong>{name(c.userId)}:</strong> {c.part}
                        </li>
                      ))}
                    </ul>
                    {d.evidence.length > 0 && (
                      <ul className="squad-show__evidence" aria-label="Evidência no GitHub">
                        {d.evidence.map((e) => (
                          <li key={e.ref}>
                            <a href={e.url} target="_blank" rel="noreferrer" title={e.ref}>
                              {e.ref}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </main>
      </div>
    </div>
  )
}
