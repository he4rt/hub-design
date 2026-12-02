import { BadgeCheck, Route, UsersRound } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { MemberList } from '@/components/squads/member-list'
import { ProjectSummary } from '@/components/squads/project-summary'
import { SquadLog } from '@/components/squads/squad-log'
import { StateChip } from '@/components/state-chip'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Callout } from '@/components/ui/callout'
import { useDebugActions } from '@/debug/use-debug-actions'
import { db, useDb, type Project, type SquadApplication, type SquadMembership } from '@/mocks/db'
import {
  LEVEL_LABELS,
  SQUAD_ROLE_LABELS,
  activeMemberships,
  activeProject,
  criteriaNeeded,
  findSquadBySlug,
  formatDate,
  roleFreeSeats,
} from '@/mocks/squads'
import { ScatterGrid } from '@/modules/landing/components/scatter-grid'
import { AdmissionSteps, ApplyCall } from '../components/apply-call'
import './show.css'

const day = 86_400_000

/** What taking part gives, as PRODUCT.md promises it; nothing here is a number or a new rule. */
const WHY = [
  { icon: UsersRound, title: 'Trabalho em time', text: 'Board, revisão de código e prazo, como num time de verdade.' },
  { icon: Route, title: 'Entra no seu perfil', text: 'Cada entrega aceita fica na sua trajetória.' },
  { icon: BadgeCheck, title: 'Validado por pessoas', text: 'Gente da comunidade pode validar o seu trabalho.' },
]

/** Debug: moves the current project's window of Loja Comunitária. */
function setWindow(opensIn: number, closesIn: number) {
  const now = Date.now()
  db.set((s) => ({
    ...s,
    projects: s.projects.map((p) =>
      p.id === 'p1'
        ? { ...p, applicationWindow: { opensAt: new Date(now + opensIn).toISOString(), closesAt: new Date(now + closesIn).toISOString() } }
        : p,
    ),
  }))
}

/** Debug: Front-end applications to the Checkout, sent now, so the API derives the counts from them. */
function addApplications(userIds: string[], patch: Pick<SquadApplication, 'status' | 'githubInvite'>) {
  const createdAt = new Date().toISOString()
  db.set((s) => ({
    ...s,
    applications: [
      ...s.applications,
      ...userIds.map((userId) => ({
        id: `debug-${crypto.randomUUID()}`,
        projectId: 'p1',
        userId,
        answers: [],
        roleId: 'front-end' as const,
        secondRoleId: null,
        evidence: [],
        notes: null,
        decision: null,
        createdAt,
        ...patch,
      })),
    ],
  }))
}

/**
 * Page of a squad. A visitor sees the squad, the current project's goal and stack, the window with the
 * roles that have free seats, the past projects and the log, where each published profile is a link.
 * Criteria, the staff's floor, the admission steps and what each person answers for need a sign-in.
 */
export default function Show() {
  const { squad: slug } = useParams()
  const navigate = useNavigate()
  const state = useDb((s) => s)
  const squad = findSquadBySlug(state, slug)

  useDebugActions('Detalhe do squad', [
    { label: 'Abrir squad inativo', run: () => navigate('/squads/agenda-he4rt') },
    { label: 'Abrir squad sem capitão', run: () => navigate('/squads/bot-do-discord') },
    { label: 'Ver como visitante', run: () => db.set((s) => ({ ...s, session: null })) },
    { label: 'Entrar como Pedro (pode se candidatar)', run: () => db.set((s) => ({ ...s, session: { userId: 'u5' } })) },
    { label: 'Entrar como Letícia (teste aprovado)', run: () => db.set((s) => ({ ...s, session: { userId: 'u10' } })) },
    { label: 'Entrar como Gustavo (teste aberto)', run: () => db.set((s) => ({ ...s, session: { userId: 'u11' } })) },
    { label: 'Entrar como Ana (no squad)', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' } })) },
    { label: 'Janela: em breve', run: () => setWindow(2 * day, 9 * day) },
    { label: 'Janela: aberta', run: () => setWindow(-2 * day, 3 * day) },
    { label: 'Janela: fecha hoje', run: () => setWindow(-5 * day, 60_000 * 30) },
    { label: 'Janela: encerrada', run: () => setWindow(-9 * day, -day) },
    {
      label: 'Janela: encheu',
      description: '6 candidaturas para 2 lugares livres.',
      run: () => addApplications(['u1', 'u3', 'u4', 'u8', 'u9', 'u11'], { status: 'pending', githubInvite: 'not-needed' }),
    },
    {
      label: 'Janela: pausada (squad sem capitão)',
      run: () => db.set((s) => ({ ...s, squads: s.squads.map((q) => (q.id === 's1' ? { ...q, captainId: null } : q)) })),
    },
    {
      label: 'Júlia com perfil privado',
      description: 'Para o visitante, ela sai da lista de pessoas e entra na contagem.',
      run: () => db.set((s) => ({ ...s, users: s.users.map((u) => (u.username === 'julia-martins' ? { ...u, published: false } : u)) })),
    },
    {
      label: 'Front-end sem lugar livre',
      description: 'Os 2 lugares reservados, com convite do GitHub pendente.',
      run: () => addApplications(['u3', 'u4'], { status: 'accepted', githubInvite: 'pending' }),
    },
  ])

  if (!squad) return <NotFound />

  const project = activeProject(state, squad.id)
  const captain = state.users.find((u) => u.id === squad.captainId)
  const pastProjects = state.projects
    .filter((p) => p.squadId === squad.id && p.status === 'ended')
    .sort((a, b) => (b.endedAt ?? '').localeCompare(a.endedAt ?? ''))
  const log = state.squadLog.filter((e) => e.squadId === squad.id)
  const visitor = state.session === null

  const userId = state.session?.userId
  const openRoles = project
    ? project.roles.map((role) => ({ role, free: roleFreeSeats(state, project, role.id) })).filter(({ free }) => free > 0)
    : []
  const memberships = project ? activeMemberships(state, project.id) : []
  const participant = !!userId && memberships.some((m) => m.userId === userId)
  // Who can still apply: signed in, outside the project, and not already waiting on an application.
  const pending = !!userId && state.applications.some((a) => a.projectId === project?.id && a.userId === userId && a.status === 'pending')
  const canApply = !visitor && !participant && !pending && !!project && project.roles.length > 0
  return (
    <div className="squad-show-page">
      {/* The opening: who the squad is, its captain and the people in it. The call sits in the side column. */}
      <section className="squad-hero" data-band="ink">
        <ScatterGrid />
        <div className="squad-hero__inner">
          <PageHeader
            path={[{ to: '/squads', label: 'Squads' }]}
            kind="Página do squad"
            title={squad.name}
            description={squad.description}
            status={<StateChip entity="squad" state={squad.status} />}
          />
          {/* The squad at a glance, like the side facts of a repository: a label over each value. */}
          {project && (
            <dl className="squad-hero__facts">
              {/* A public page: a squad between captains says nothing about it. */}
              {captain && (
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
                <dd>
                  <span>{memberships.length === 1 ? '1 no projeto' : `${memberships.length} no projeto`}</span>
                </dd>
              </div>
              <div>
                <dt>Em andamento desde</dt>
                <dd>{formatDate(project.startedAt)}</dd>
              </div>
            </dl>
          )}
        </div>
      </section>

      <div className="squad-show" data-side={project?.status === 'active' || undefined}>
        <main className="squad-show__main">
          {project ? (
            <>
              <section className="squad-show__section" aria-labelledby="why-title">
                <h2 id="why-title">Por que participar</h2>
                <ul className="squad-show__why">
                  {WHY.map(({ icon: Icon, title, text }) => (
                    <li key={title}>
                      <Icon size={20} aria-hidden />
                      <h3>{title}</h3>
                      <p>{text}</p>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="squad-show__section" aria-labelledby="project-title">
                <h2 id="project-title">Projeto atual: {project.name}</h2>
                {/* The project at a glance, a label beside each value, like the facts of a repository. */}
                <dl className="squad-show__facts">
                  <div>
                    <dt>Objetivo</dt>
                    <dd>{project.goal}</dd>
                  </div>
                  {/* Only roles that still take people: a full role shows on no screen. */}
                  {openRoles.length > 0 && (
                    <div>
                      <dt>Funções abertas</dt>
                      <dd>
                        <ul className="squad-show__open-roles">
                          {openRoles.map(({ role, free }) => (
                            <li key={role.id}>
                              <span>{SQUAD_ROLE_LABELS[role.id]}</span>
                              <span className="squad-show__seats">{free === 1 ? '1 lugar livre' : `${free} lugares livres`}</span>
                            </li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt>Stack</dt>
                    <dd className="squad-show__tags">
                      {project.stack.map((tech) => (
                        <Badge key={tech}>{tech}</Badge>
                      ))}
                    </dd>
                  </div>
                  {project.expectedLevel.length > 0 && (
                    <div>
                      <dt>Nível esperado</dt>
                      <dd className="squad-show__tags">
                        {project.expectedLevel.map((level) => (
                          <Badge key={level}>{LEVEL_LABELS[level]}</Badge>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
              </section>
              {canApply && <Roles project={project} />}
              {canApply && <AdmissionSteps />}
              {!visitor && (
                <section className="squad-show__section" aria-labelledby="delivers-title">
                  <h2 id="delivers-title">O que o projeto entrega</h2>
                  <ProjectSummary project={project} part="criteria" />
                </section>
              )}
              {participant && (
                <section className="squad-show__section" aria-labelledby="people-title">
                  <h2 id="people-title">Pessoas</h2>
                  {/* By role, the captain first: who answers for what in the team. */}
                  <dl className="squad-show__facts squad-show__people">
                    {peopleByRole(project, memberships, squad.captainId).map((group) => (
                      <div key={group.key}>
                        <dt>
                          <span className="squad-show__people-role">{group.label}</span>
                          {group.seats !== null && (
                            <span className="squad-show__people-seats">
                              {group.members.length} de {group.seats} {group.seats === 1 ? 'lugar' : 'lugares'}
                            </span>
                          )}
                        </dt>
                        <dd>
                          {group.members.length > 0 ? (
                            <MemberList memberships={group.members} users={state.users} captainId={null} responsibilities={false} />
                          ) : (
                            <p className="squad-show__muted">Ninguém nesta função ainda.</p>
                          )}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}
            </>
          ) : (
            <Callout>
              Este squad está inativo: não há projeto encaminhado agora. Um squad nunca é encerrado, e o log e o histórico
              dos membros continuam aqui.
            </Callout>
          )}
          {pastProjects.length > 0 && (
            <section className="squad-show__section" aria-labelledby="past-title">
              <h2 id="past-title">Projetos anteriores</h2>
              <ul className="squad-show__projects">
                {pastProjects.map((p) => (
                  <li key={p.id}>
                    <Link to={`/squads/${squad.slug}/projects/${p.slug}`}>{p.name}</Link>
                    <span className="squad-show__dates">
                      {formatDate(p.startedAt)} a {formatDate(p.endedAt)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {/* Who built the squad and when, open to everyone: each name leads to a published profile. */}
          {log.length > 0 && (
            <section className="squad-show__section" aria-labelledby="log-title">
              <h2 id="log-title">Histórico</h2>
              <SquadLog entries={log} projects={state.projects} users={state.users} visitor={visitor} />
            </section>
          )}
        </main>
        {project?.status === 'active' && (
          <aside className="squad-show__side" aria-label="Candidaturas">
            <ApplyCall squad={squad} project={project} />
          </aside>
        )}
      </div>
    </div>
  )
}

/** The project's people grouped by role: the captain, each role of the project, then seats without one. */
function peopleByRole(project: Project, memberships: SquadMembership[], captainId: string | null) {
  const captain = memberships.filter((m) => m.userId === captainId)
  const rest = memberships.filter((m) => m.userId !== captainId)
  const roleIds = [...new Set([...project.roles.map((r) => r.id), ...rest.flatMap((m) => (m.roleId ? [m.roleId] : []))])]
  return [
    ...(captain.length > 0 ? [{ key: 'captain', label: 'Capitão', seats: null, members: captain }] : []),
    ...roleIds.map((id) => ({
      key: id,
      label: SQUAD_ROLE_LABELS[id],
      seats: project.roles.find((r) => r.id === id)?.seats ?? null,
      members: rest.filter((m) => m.roleId === id),
    })),
    ...(rest.some((m) => !m.roleId) ? [{ key: 'none', label: 'Sem função definida', seats: null, members: rest.filter((m) => !m.roleId) }] : []),
  ]
}

/**
 * What the captain checks in each role that still has a free seat; the seats themselves are in the side
 * card. A full role takes no application, so it is not listed.
 */
function Roles({ project }: { project: Project }) {
  const state = useDb((s) => s)
  const roles = project.roles.filter((role) => roleFreeSeats(state, project, role.id) > 0)
  if (roles.length === 0) return null
  const roleIds = project.roles.map((r) => r.id)
  const fullStackNote = !roleIds.includes('full-stack') && (roleIds.includes('front-end') || roleIds.includes('back-end'))
  return (
    <section className="squad-show__section" aria-labelledby="roles-title">
      <h2 id="roles-title">O que o capitão confere</h2>
      <ul className="squad-show__roles">
        {roles.map((role) => (
          <li key={role.id}>
            <div className="squad-show__role-head">
              <h3>{SQUAD_ROLE_LABELS[role.id]}</h3>
              <p className="squad-show__muted">
                Apta ou apto com {criteriaNeeded(role)} de {role.criteria.length} critérios
              </p>
            </div>
            <ul className="squad-show__criteria">
              {role.criteria.map((c) => (
                <li key={c.id}>{c.text}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      {fullStackNote && (
        <p className="squad-show__muted">
          Full-stack pode ocupar um lugar de Back-end ou Front-end quando a fila dessa função está vazia, conferido pelos
          critérios do lugar.
        </p>
      )}
    </section>
  )
}
