import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { ProjectSummary } from '@/components/squads/project-summary'
import { DeliveryHistory } from '@/components/squads/delivery-history'
import { SquadLog } from '@/components/squads/squad-log'
import { StateChip } from '@/components/state-chip'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'
import { Card } from '@/components/ui/card'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { db, type BoardStatus } from '@/mocks/db'
import { boardItemMoved, sweep } from '@/mocks/github'
import { formatDate, SQUAD_ROLE_LABELS } from '@/mocks/squads'
import { SquadTabs } from '../components/squad-tabs'
import { useSquadPage } from '../hooks/use-squad-page'
import { canLeave, leaveSquad } from '../members/actions'
import { endProject } from '../projects/actions'
import '../components/squad-page.css'
import './show.css'

/** The board's columns as groups, what is moving first; Feito last. */
const GROUPS: { status: BoardStatus; label: string }[] = [
  { status: 'in-progress', label: 'Em andamento' },
  { status: 'in-review', label: 'Em revisão' },
  { status: 'ready', label: 'Pronto' },
  { status: 'backlog', label: 'Backlog' },
  { status: 'done', label: 'Feito' },
]

/**
 * "Meu squad", in the shape of the squad's public page: the board mirrored from GitHub as a list, my
 * deliveries, what the project delivers and the history on the left; the project and its actions on the right.
 */
export default function Show() {
  const navigate = useNavigate()
  const { state, userId, squad, project, manager, member, counts } = useSquadPage()
  const { run, pending, error } = useActionRunner()
  const [params, setParams] = useSearchParams()

  useDebugActions('Meu squad', [
    {
      label: 'Item "Testes do cupom" vai para Feito (sem PR, nada acontece)',
      run: () => run(() => boardItemMoved('b3', 'done')),
    },
    { label: 'Item "Documentar o fluxo" vai para Feito', run: () => run(() => boardItemMoved('b4', 'done')) },
    {
      label: 'Webhook perdido: varredura periódica',
      description: 'Move um item sem webhook e roda a varredura.',
      run: () => {
        db.set((s) => ({ ...s, boardItems: s.boardItems.map((i) => (i.id === 'b4' ? { ...i, status: 'done' as const } : i)) }))
        run(() => sweep())
      },
    },
    { label: 'Entrar como Ana (membro)', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' } })) },
    { label: 'Entrar como Rafael (capitão)', run: () => db.set((s) => ({ ...s, session: { userId: 'u6' } })) },
    {
      label: 'Encerrar o projeto (capitão cria o próximo)',
      run: () => project && run(() => endProject(userId, project.id)),
    },
  ])

  if (!squad) return <NotFound />
  // Who is not in the squad reads its public page.
  if (!member && !manager) return <Navigate to={`/squads/${squad.slug}`} replace />

  const board = state.boardItems.filter((i) => i.projectId === project?.id)
  const onlyMine = params.get('board') === 'minhas'
  const shownBoard = onlyMine ? board.filter((i) => i.assigneeIds.includes(userId)) : board
  const projectIds = new Set(state.projects.filter((p) => p.squadId === squad.id).map((p) => p.id))
  const myDeliveries = state.deliveries.filter((d) => projectIds.has(d.projectId) && d.credits.some((c) => c.userId === userId))
  const log = state.squadLog.filter((e) => e.squadId === squad.id)
  const membership = state.memberships.find((m) => m.squadId === squad.id && m.userId === userId && m.leftAt === null)
  const captain = state.users.find((u) => u.id === squad.captainId)
  const canAskValidation = myDeliveries.some((d) => d.status === 'accepted')

  return (
    <div className="squad-page">
      <div className="squad-page__head">
        <PageHeader
          kind="Meu squad"
          title={squad.name}
          description={squad.description}
          status={<StateChip entity="squad" state={squad.status} />}
        />
        <SquadTabs squad={squad} manager={manager} counts={counts} />
      </div>

      <div className="my-squad">
        {/* The reading column: sections apart by a hairline, the same as the squad's public page. */}
        <main className="my-squad__main">
          {project && (
            <section className="my-squad__section" aria-labelledby="board-title">
              <div className="my-squad__heading">
                <h2 id="board-title">Board</h2>
                <ToggleGroup
                  type="single"
                  aria-label="Tarefas do board"
                  value={onlyMine ? 'mine' : 'all'}
                  onValueChange={(value) => value && setParams((p) => { if (value === 'mine') p.set('board', 'minhas'); else p.delete('board'); return p }, { replace: true, preventScrollReset: true })}
                >
                  <ToggleGroupItem value="all">Todas</ToggleGroupItem>
                  <ToggleGroupItem value="mine">Minhas</ToggleGroupItem>
                </ToggleGroup>
              </div>
              {/* A list view of the GitHub board: what is moving first, each task one row that opens its issue. */}
              {shownBoard.length === 0 ? (
                <p className="squad-page__muted">Nenhuma tarefa sua no board agora.</p>
              ) : (
                <div className="my-squad__board">
                  {GROUPS.map((group) => {
                    const items = shownBoard.filter((i) => i.status === group.status)
                    if (items.length === 0) return null
                    return (
                      <section key={group.status} className="my-squad__group" aria-label={group.label}>
                        <h3>
                          <span className="my-squad__dot" data-status={group.status} aria-hidden />
                          {group.label}
                          <span className="my-squad__count">{items.length}</span>
                        </h3>
                        <ul>
                          {items.map((item) => {
                            const people = item.assigneeIds.map((id) => state.users.find((u) => u.id === id)).filter((u) => !!u)
                            return (
                              <li key={item.id}>
                                <a href={item.issue.url} target="_blank" rel="noreferrer" className="my-squad__task" title={item.issue.title}>
                                  <span className="my-squad__task-ref">#{item.issue.number}</span>
                                  <span className="my-squad__task-title">{item.issue.title}</span>
                                  {item.kind === 'non-technical' && <Badge variant="neutral">Não técnica</Badge>}
                                  <span className="my-squad__task-people" title={people.map((u) => u.name).join(', ') || 'Sem responsável'}>
                                    {people.length === 0 ? (
                                      <span className="squad-page__muted">Sem responsável</span>
                                    ) : (
                                      people.map((u) => <Avatar key={u.id} name={u.name} src={u.photoUrl} size="xs" />)
                                    )}
                                  </span>
                                </a>
                              </li>
                            )
                          })}
                        </ul>
                      </section>
                    )
                  })}
                </div>
              )}
              <p className="squad-page__muted">
                Cópia do board do GitHub, atualizada em {formatDate(state.githubSync.lastWebhookAt)}. As tarefas mudam de coluna lá.
              </p>
            </section>
          )}

          <section className="my-squad__section" aria-labelledby="deliveries-title">
            <h2 id="deliveries-title">Minhas entregas</h2>
            {myDeliveries.length === 0 ? (
              <p className="squad-page__muted">
                Quando um item seu chega em Feito no board, ele aparece aqui para o capitão aceitar.
              </p>
            ) : (
              <ul className="my-squad__deliveries">
                {myDeliveries.map((d) => (
                  <li key={d.id}>
                    <div className="squad-page__row">
                      <span className="squad-page__name" title={d.title}>
                        {d.title}
                      </span>
                      <StateChip entity="delivery" state={d.status} />
                    </div>
                    {d.status === 'accepted' && (
                      <p className="squad-page__muted">Sua parte: {d.credits.find((c) => c.userId === userId)?.part}</p>
                    )}
                    {d.status === 'returned' && <p className="squad-page__text">Motivo da devolução: {d.returnedReason}</p>}
                    <DeliveryHistory delivery={d} users={state.users} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          {project && (
            <section className="my-squad__section" aria-labelledby="criteria-title">
              <h2 id="criteria-title">O que o projeto entrega</h2>
              <ProjectSummary project={project} part="criteria" />
            </section>
          )}

          <section className="my-squad__section" aria-labelledby="log-title">
            <h2 id="log-title">Histórico</h2>
            <SquadLog entries={log} projects={state.projects} users={state.users} />
          </section>
        </main>

        {/* The project at a glance and the actions on it, fixed beside the reading column. */}
        <aside className="my-squad__side" aria-label="Projeto">
          <Card className="my-squad__card">
            <h2>{project ? project.name : 'Sem projeto ativo'}</h2>
            {project && <p className="squad-page__muted">{project.goal}</p>}
            <dl className="my-squad__facts">
              {membership?.roleId && (
                <div>
                  <dt>Sua função</dt>
                  <dd>{SQUAD_ROLE_LABELS[membership.roleId]}</dd>
                </div>
              )}
              {captain && (
                <div>
                  <dt>Capitão</dt>
                  <dd>
                    <Avatar name={captain.name} src={captain.photoUrl} size="xs" />
                    <span title={captain.name}>{captain.name}</span>
                  </dd>
                </div>
              )}
              {project?.repository && (
                <div>
                  <dt>Repositório</dt>
                  <dd>
                    <a className="my-squad__mono" href={project.repository.url} target="_blank" rel="noreferrer" title={project.repository.fullName}>
                      {project.repository.fullName}
                    </a>
                  </dd>
                </div>
              )}
              {project?.board && (
                <div>
                  <dt>Board</dt>
                  <dd>
                    <a className="my-squad__mono" href={project.board.url} target="_blank" rel="noreferrer">
                      Projeto #{project.board.number}
                    </a>
                  </dd>
                </div>
              )}
              {project && (
                <div>
                  <dt>Em andamento desde</dt>
                  <dd>{formatDate(project.startedAt)}</dd>
                </div>
              )}
            </dl>
            {/* Without a project, the captain creates the next one (ADR-0003). */}
            {manager && !project && (
              <p className="squad-page__muted">O squad está sem projeto. Crie o próximo e abra as candidaturas.</p>
            )}
            <div className="my-squad__actions">
              {manager && !project && (
                <Button asChild>
                  <Link to={`/app/squads/${squad.slug}/projects/create`}>Novo projeto</Link>
                </Button>
              )}
              {canAskValidation && (
                // One purple action per screen: without a project, it is the captain's "Novo projeto".
                <Button asChild variant={manager && !project ? 'secondary' : undefined}>
                  <Link to={`/app/validation/requests/create?squad=${squad.slug}`}>Pedir validação</Link>
                </Button>
              )}
              <Button asChild variant="secondary">
                <Link to={`/squads/${squad.slug}`}>Página pública</Link>
              </Button>
            </div>
          </Card>
          {membership && canLeave(squad.captainId, userId) && (
            <div className="my-squad__leave">
              <p className="squad-page__muted">Sair tira seu acesso ao repositório. O que você fez continua no histórico.</p>
              <Button
                variant="danger"
                size="sm"
                loading={pending}
                onClick={() => run(() => leaveSquad(userId, squad.id), () => navigate('/app/squads'))}
              >
                Sair do squad
              </Button>
            </div>
          )}
          <FormMessage tone="error">{error}</FormMessage>
        </aside>
      </div>
    </div>
  )
}
