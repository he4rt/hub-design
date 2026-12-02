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
import { Card, CardHeader } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDebugActions } from '@/debug/use-debug-actions'
import { db, useDb, type MockDb, type Project, type SquadApplication } from '@/mocks/db'
import {
  SQUAD_ROLE_LABELS,
  activeMemberships,
  activeProject,
  criteriaNeeded,
  findSquadBySlug,
  formatDate,
  roleFreeSeats,
} from '@/mocks/squads'
import { ApplyCall } from '../components/apply-call'
import './show.css'

const day = 86_400_000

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
 * roles that have free seats, the people who published their profile and the past projects. Criteria,
 * the staff's floor, the admission steps, what each person answers for and the log need a sign-in.
 */
export default function Show() {
  const { squad: slug } = useParams()
  const navigate = useNavigate()
  const state = useDb((s) => s)
  const squad = findSquadBySlug(state, slug)

  useDebugActions('Detalhe do squad', [
    { label: 'Abrir squad inativo', run: () => navigate('/squads/agenda-he4rt') },
    { label: 'Abrir vacancy', run: () => navigate('/squads/bot-do-discord') },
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
  const tab = project ? 'people' : pastProjects.length > 0 ? 'past' : visitor ? null : 'log'

  return (
    <main className="squad-show" data-wide={project ? true : undefined}>
      <PageHeader
        path={[{ to: '/squads', label: 'Squads' }]}
        kind="Página do squad"
        title={squad.name}
        description={squad.description}
        status={
          <>
            <StateChip entity="squad" state={squad.status} />
            {!captain && <StateChip entity="squad" state="vacancy" />}
          </>
        }
      >
        {captain ? (
          <p className="squad-show__captain">
            <Avatar name={captain.name} src={captain.photoUrl} size="xs" />
            <span>Capitão: {captain.name}</span>
          </p>
        ) : (
          <p className="squad-show__muted">Este squad está sem capitão.</p>
        )}
      </PageHeader>

      {project ? (
        <div className="squad-show__grid">
          <div className="squad-show__main">
            <Card>
              <CardHeader>
                <h2>{project.name}</h2>
                <StateChip entity="project" state={project.status} />
              </CardHeader>
              <p className="squad-show__muted">Projeto atual, desde {formatDate(project.startedAt)}.</p>
              <ProjectSummary project={project} brief={visitor} />
              {project.roles.length > 0 && <Roles state={state} project={project} visitor={visitor} />}
            </Card>
          </div>
          <aside className="squad-show__aside">
            <ApplyCall squad={squad} project={project} />
          </aside>
        </div>
      ) : (
        <Callout>
          Este squad está inativo: não há projeto encaminhado agora. Um squad nunca é encerrado, e o log e o histórico
          dos membros continuam aqui.
        </Callout>
      )}

      {tab && (
        <Tabs defaultValue={tab} className="squad-show__tabs">
          <TabsList aria-label="Sobre o squad">
            {project && <TabsTrigger value="people">Pessoas</TabsTrigger>}
            {pastProjects.length > 0 && <TabsTrigger value="past">Projetos anteriores ({pastProjects.length})</TabsTrigger>}
            {!visitor && <TabsTrigger value="log">Histórico</TabsTrigger>}
          </TabsList>
          {project && (
            <TabsContent value="people">
              <Card>
                <MemberList
                  memberships={activeMemberships(state, project.id)}
                  users={state.users}
                  captainId={squad.captainId}
                  visitor={visitor}
                />
              </Card>
            </TabsContent>
          )}
          {pastProjects.length > 0 && (
            <TabsContent value="past">
              <Card>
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
              </Card>
            </TabsContent>
          )}
          {!visitor && (
            <TabsContent value="log">
              <Card>
                <SquadLog entries={log} projects={state.projects} users={state.users} />
              </Card>
            </TabsContent>
          )}
        </Tabs>
      )}
    </main>
  )
}

/**
 * Second section of the project card: each role with its free seats and entry criteria, then the staff's
 * floor. A full role takes no application. A visitor sees only the roles with free seats.
 */
function Roles({ state, project, visitor }: { state: MockDb; project: Project; visitor: boolean }) {
  const roles = project.roles
    .map((role) => ({ role, free: roleFreeSeats(state, project, role.id) }))
    .filter(({ free }) => !visitor || free > 0)
  if (roles.length === 0) return null
  const roleIds = project.roles.map((r) => r.id)
  const fullStackNote = !roleIds.includes('full-stack') && (roleIds.includes('front-end') || roleIds.includes('back-end'))
  return (
    <section className="squad-show__section">
      <h2>{visitor ? 'Funções com lugar livre' : 'Funções e critérios de entrada'}</h2>
      <ul className="squad-show__roles">
        {roles.map(({ role, free }) => {
          return (
            <li key={role.id}>
              <div className="squad-show__role-head">
                <h3>{SQUAD_ROLE_LABELS[role.id]}</h3>
                <Badge variant={free === 0 ? 'neutral' : 'success'} className="squad-show__seats">
                  {free === 0 ? 'Sem lugar livre agora' : free === 1 ? '1 lugar livre' : `${free} lugares livres`}
                </Badge>
              </div>
              {!visitor && (
                <>
                  <p className="squad-show__muted">
                    Você está apta ou apto com {criteriaNeeded(role)} de {role.criteria.length} critérios.
                  </p>
                  <ul className="squad-show__criteria">
                    {role.criteria.map((c) => (
                      <li key={c.id}>{c.text}</li>
                    ))}
                  </ul>
                </>
              )}
            </li>
          )
        })}
      </ul>
      {!visitor && fullStackNote && (
        <p className="squad-show__muted">
          Full-stack pode ocupar um lugar de Back-end ou Front-end quando a fila dessa função está vazia, conferido pelos
          critérios do lugar.
        </p>
      )}
      {!visitor && (
        <div className="squad-show__floor">
          <h3>Piso da staff, para todos os squads</h3>
          <p className="squad-show__muted">Teste de entrada aprovado, GitHub vinculado e código de conduta aceito. O Hub confere sozinho.</p>
        </div>
      )}
    </section>
  )
}
