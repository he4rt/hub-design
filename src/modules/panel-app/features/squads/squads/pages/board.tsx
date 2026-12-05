import { Navigate, useSearchParams } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { DeliveryHistory } from '@/components/squads/delivery-history'
import { SquadCrest } from '@/components/squads/squad-crest'
import { StateChip } from '@/components/state-chip'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { db, type BoardStatus } from '@/mocks/db'
import { boardItemMoved, sweep } from '@/mocks/github'
import { formatDate } from '@/mocks/squads'
import { SquadTabs } from '../components/squad-tabs'
import { useSquadPage } from '../hooks/use-squad-page'
import '../components/squad-page.css'
import './board.css'

/** The board's columns, left to right as work moves: from the backlog to done. */
const GROUPS: { status: BoardStatus; label: string }[] = [
  { status: 'backlog', label: 'Backlog' },
  { status: 'ready', label: 'Pronto para começar' },
  { status: 'in-progress', label: 'Em andamento' },
  { status: 'in-review', label: 'Em revisão' },
  { status: 'done', label: 'Feito' },
]

/** Cards a column shows before "Ver mais", so a long backlog does not push the other columns away. */
const COLUMN_LIMIT = 5

/**
 * The "Board" tab of Meu squad: the GitHub board as kanban on the page's whole width, then my deliveries,
 * which are what reaching Feito turns into.
 */
export default function Board() {
  const { state, userId, squad, project, manager, member } = useSquadPage()
  const { run, error } = useActionRunner()
  const [params, setParams] = useSearchParams()

  useDebugActions('Board do squad', [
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
    {
      label: 'Gerar 30 tarefas no backlog',
      run: () =>
        db.set((s) => {
          const projectId = s.projects.find((p) => p.squadId === squad?.id && p.status === 'active')?.id
          if (!projectId) return s
          const now = new Date().toISOString()
          const items = Array.from({ length: 30 }, (_, i) => ({
            id: `debug-backlog-${crypto.randomUUID()}`,
            projectId,
            issue: { number: 100 + i, title: `Tarefa de exemplo ${i + 1}`, url: 'https://github.com/he4rt/loja-checkout/issues' },
            status: 'backlog' as const,
            kind: 'technical' as const,
            criterionId: null,
            assigneeIds: i % 3 === 0 ? [s.session?.userId ?? 'u2'] : [],
            pullRequests: [],
            updatedAt: now,
          }))
          return { ...s, boardItems: [...s.boardItems, ...items] }
        }),
    },
    { label: 'Entrar como Ana (membro)', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' } })) },
    { label: 'Entrar como Rafael (capitão)', run: () => db.set((s) => ({ ...s, session: { userId: 'u6' } })) },
  ])

  if (!squad) return <NotFound />
  if (!member && !manager) return <Navigate to={`/squads/${squad.slug}`} replace />

  const board = state.boardItems.filter((i) => i.projectId === project?.id)
  const onlyMine = params.get('board') === 'minhas'
  const openColumns = params.getAll('coluna')
  const toggleColumn = (status: BoardStatus) =>
    setParams(
      (p) => {
        const open = p.getAll('coluna')
        p.delete('coluna')
        for (const c of open.includes(status) ? open.filter((c) => c !== status) : [...open, status]) p.append('coluna', c)
        return p
      },
      { replace: true, preventScrollReset: true },
    )
  const shownBoard = onlyMine ? board.filter((i) => i.assigneeIds.includes(userId)) : board
  const projectIds = new Set(state.projects.filter((p) => p.squadId === squad.id).map((p) => p.id))
  const myDeliveries = state.deliveries.filter((d) => projectIds.has(d.projectId) && d.credits.some((c) => c.userId === userId))

  return (
    <div className="squad-page">
      <div className="squad-page__head">
        <PageHeader
          kind="Meu squad"
          title={squad.name}
          description={squad.description}
          status={
            <>
              {squad.crest && <SquadCrest crest={squad.crest} size="sm" />}
              <StateChip entity="squad" state={squad.status} />
            </>
          }
        />
        <SquadTabs squad={squad} />
      </div>

      <div className="squad-board">
        {project ? (
          <section className="squad-board__section" aria-labelledby="board-title">
            <div className="squad-board__heading">
              <p id="board-title" className="squad-page__muted">
                Cópia do board do GitHub, atualizada em {formatDate(state.githubSync.lastWebhookAt)}. As tarefas mudam de coluna lá.
              </p>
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
            {shownBoard.length === 0 ? (
              <p className="squad-page__muted">Nenhuma tarefa sua no board agora.</p>
            ) : (
              // Kanban: one column per GitHub status, in the board's order; a narrow screen scrolls the columns sideways.
              <div className="squad-board__board" role="list" aria-label="Board">
                {GROUPS.map((group) => {
                  const items = shownBoard.filter((i) => i.status === group.status)
                  const open = openColumns.includes(group.status)
                  const hidden = items.length - COLUMN_LIMIT
                  const visible = open || hidden <= 0 ? items : items.slice(0, COLUMN_LIMIT)
                  return (
                    <section key={group.status} className="squad-board__column" role="listitem" aria-label={group.label}>
                      <h3>
                        <span className="squad-board__dot" data-status={group.status} aria-hidden />
                        {group.label}
                        <span className="squad-board__count">{items.length}</span>
                      </h3>
                      {items.length === 0 ? (
                        <p className="squad-board__column-empty">Nenhuma tarefa</p>
                      ) : (
                        <ul data-clipped={!open && hidden > 0 ? '' : undefined}>
                          {visible.map((item) => {
                            const people = item.assigneeIds.map((id) => state.users.find((u) => u.id === id)).filter((u) => !!u)
                            return (
                              <li key={item.id}>
                                <a href={item.issue.url} target="_blank" rel="noreferrer" className="squad-board__task" title={item.issue.title}>
                                  {item.kind === 'non-technical' && (
                                    <span className="squad-board__task-tag">
                                      <Badge variant="neutral">Não técnica</Badge>
                                    </span>
                                  )}
                                  <span className="squad-board__task-title">{item.issue.title}</span>
                                  {item.doneWhen && (
                                    <span className="squad-board__task-done" title={item.doneWhen}>
                                      <strong>Pronto quando</strong> {item.doneWhen}
                                    </span>
                                  )}
                                  <span className="squad-board__task-foot">
                                    <span className="squad-board__task-ref">#{item.issue.number}</span>
                                    <span className="squad-board__task-people" title={people.map((u) => u.name).join(', ') || 'Sem responsável'}>
                                      {people.map((u) => <Avatar key={u.id} name={u.name} src={u.photoUrl} size="xs" />)}
                                    </span>
                                  </span>
                                </a>
                              </li>
                            )
                          })}
                        </ul>
                      )}
                      {hidden > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="squad-board__more"
                          aria-expanded={open}
                          onClick={() => toggleColumn(group.status)}
                        >
                          {open ? 'Ver menos' : `Ver mais ${hidden}`}
                        </Button>
                      )}
                    </section>
                  )
                })}
              </div>
            )}
          </section>
        ) : (
          <p className="squad-page__muted">O squad está sem projeto, então não há board agora.</p>
        )}

        <section className="squad-board__section" aria-labelledby="deliveries-title">
          <div className="squad-board__intro">
            <h2 id="deliveries-title">Minhas entregas</h2>
            <p className="squad-page__muted">
              Uma tarefa sua que chegou em Feito no board. Se é técnica, precisa de um PR com merge. O capitão confere e
              registra o que cada pessoa fez.
            </p>
          </div>
          {myDeliveries.length === 0 ? (
            <p className="squad-page__muted">Nenhuma entrega sua ainda.</p>
          ) : (
            <ul className="squad-board__deliveries">
              {myDeliveries.map((d) => {
                const item = state.boardItems.find((i) => i.id === d.boardItemId)
                const prs = item?.pullRequests.filter((pr) => pr.merged) ?? []
                const others = d.credits
                  .filter((c) => c.userId !== userId)
                  .map((c) => state.users.find((u) => u.id === c.userId)?.name)
                  .filter((n) => !!n)
                const mine = d.credits.find((c) => c.userId === userId)?.part
                return (
                  <li key={d.id}>
                    <div className="squad-page__row">
                      <span className="squad-page__name" title={d.title}>
                        {d.title}
                      </span>
                      <StateChip entity="delivery" state={d.status} />
                    </div>
                    <dl className="squad-board__facts">
                      <div>
                        <dt>No GitHub</dt>
                        <dd className="squad-board__refs">
                          {item && (
                            <a href={item.issue.url} target="_blank" rel="noreferrer">
                              Tarefa #{item.issue.number}
                            </a>
                          )}
                          {prs.map((pr) => (
                            <a key={pr.number} href={pr.url} target="_blank" rel="noreferrer">
                              PR #{pr.number} com merge
                            </a>
                          ))}
                          {d.kind === 'non-technical' && <span>Tarefa não técnica, sem PR</span>}
                        </dd>
                      </div>
                      <div>
                        <dt>Feita</dt>
                        <dd>{others.length === 0 ? 'Sozinha' : `Com ${others.join(', ').replace(/, ([^,]*)$/, ' e $1')}`}</dd>
                      </div>
                      {d.status === 'accepted' && mine && (
                        <div>
                          <dt>Sua parte</dt>
                          <dd>{mine}</dd>
                        </div>
                      )}
                      {d.status === 'accepted' && d.decidedAt && (
                        <div>
                          <dt>Aceita em</dt>
                          <dd>{formatDate(d.decidedAt)}</dd>
                        </div>
                      )}
                      {d.status === 'returned' && (
                        <div>
                          <dt>Motivo da devolução</dt>
                          <dd className="squad-page__text">{d.returnedReason}</dd>
                        </div>
                      )}
                      {d.status === 'pending' && (
                        <div>
                          <dt>Agora</dt>
                          <dd>Esperando o capitão conferir.</dd>
                        </div>
                      )}
                    </dl>
                    <DeliveryHistory delivery={d} users={state.users} />
                  </li>
                )
              })}
            </ul>
          )}
        </section>
        <FormMessage tone="error">{error}</FormMessage>
      </div>
    </div>
  )
}
