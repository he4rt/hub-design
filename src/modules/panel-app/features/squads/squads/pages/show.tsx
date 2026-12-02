import { Link, Navigate, useNavigate } from 'react-router'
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
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { db, type BoardStatus } from '@/mocks/db'
import { boardItemMoved, sweep } from '@/mocks/github'
import { formatDate, SQUAD_ROLE_LABELS } from '@/mocks/squads'
import { SquadTabs } from '../components/squad-tabs'
import { useSquadPage } from '../hooks/use-squad-page'
import { canLeave, leaveSquad } from '../members/actions'
import '../components/squad-page.css'
import './show.css'

const COLUMNS: { status: BoardStatus; label: string }[] = [
  { status: 'backlog', label: 'Backlog' },
  { status: 'ready', label: 'Pronto' },
  { status: 'in-progress', label: 'Em andamento' },
  { status: 'in-review', label: 'Em revisão' },
  { status: 'done', label: 'Feito' },
]

/**
 * "Meu squad", in the shape of the squad's public page: the board mirrored from GitHub, my deliveries,
 * what the project delivers and the history on the left; the project and its actions fixed on the right.
 */
export default function Show() {
  const navigate = useNavigate()
  const { state, userId, squad, project, manager, member, counts } = useSquadPage()
  const { run, pending, error } = useActionRunner()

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
  ])

  if (!squad) return <NotFound />
  // Who is not in the squad reads its public page.
  if (!member && !manager) return <Navigate to={`/squads/${squad.slug}`} replace />

  const board = state.boardItems.filter((i) => i.projectId === project?.id)
  const projectIds = new Set(state.projects.filter((p) => p.squadId === squad.id).map((p) => p.id))
  const myDeliveries = state.deliveries.filter((d) => projectIds.has(d.projectId) && d.credits.some((c) => c.userId === userId))
  const log = state.squadLog.filter((e) => e.squadId === squad.id)
  const membership = state.memberships.find((m) => m.squadId === squad.id && m.userId === userId && m.leftAt === null)
  const captain = state.users.find((u) => u.id === squad.captainId)
  const name = (id: string) => state.users.find((u) => u.id === id)?.name ?? '?'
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

      {/* The board needs the full width: five columns side by side, like on GitHub. */}
      {project && (
        <section className="my-squad__section my-squad__board-section" aria-labelledby="board-title">
          <div className="my-squad__heading">
            <h2 id="board-title">Board</h2>
            <p className="squad-page__muted">Cópia do GitHub, atualizada em {formatDate(state.githubSync.lastWebhookAt)}.</p>
          </div>
          <div className="my-squad__board">
            {COLUMNS.map((col) => {
              const items = board.filter((i) => i.status === col.status)
              return (
                <section key={col.status} className="my-squad__column" aria-label={col.label}>
                  <h3>
                    {col.label} <span>{items.length}</span>
                  </h3>
                  {items.length === 0 && <p className="my-squad__empty">Nada aqui.</p>}
                  {items.map((item) => {
                    const who = item.assigneeIds.map(name).join(', ') || 'Sem responsável'
                    return (
                      <a key={item.id} href={item.issue.url} target="_blank" rel="noreferrer" className="my-squad__item" title={item.issue.title}>
                        <span className="my-squad__item-ref">#{item.issue.number}</span>
                        <span className="my-squad__item-title">{item.issue.title}</span>
                        <span className="my-squad__item-who" title={who}>
                          {who}
                        </span>
                        <Badge variant={item.kind === 'technical' ? 'comp' : 'neutral'}>
                          {item.kind === 'technical' ? 'Técnica' : 'Não técnica'}
                        </Badge>
                      </a>
                    )
                  })}
                </section>
              )
            })}
          </div>
        </section>
      )}

      <div className="my-squad">
        {/* The reading column: sections apart by a hairline, the same as the squad's public page. */}
        <main className="my-squad__main">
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
            <div className="my-squad__actions">
              {canAskValidation && (
                <Button asChild>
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
