import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { PastProjects } from '@/components/squads/past-projects'
import { ProjectSummary } from '@/components/squads/project-summary'
import { SquadLog } from '@/components/squads/squad-log'
import { StateChip } from '@/components/state-chip'
import { Button } from '@/components/ui/button'
import { Avatar } from '@/components/ui/avatar'
import { Card } from '@/components/ui/card'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { HelpPopover } from '@/components/ui/help-popover'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { useNow } from '@/hooks/use-now'
import { db } from '@/mocks/db'
import {
  canDeclineContinuation,
  closeProjectState,
  dayOf,
  formatDate,
  INVITE_DAYS,
  isStalled,
  pendingEndRequest,
  ruleValue,
  SQUAD_ROLE_LABELS,
} from '@/mocks/squads'
import { DecideNow } from '../components/decide-now'
import { SquadTabs } from '../components/squad-tabs'
import { useSquadPage } from '../hooks/use-squad-page'
import { announceCaptainExit, canLeave, cancelLeaveSquad, leaveSquad } from '../members/actions'
import { CaptainExitCard } from '../members/components/captain-exit-card'
import { declineContinuation, requestProjectEnd } from '../projects/actions'
import '../components/squad-page.css'
import './show.css'

/**
 * "Meu squad", in the shape of the squad's public page: who is in the project, what it delivers and the
 * history on the left; the project and its actions on the right. The board and my deliveries have their own tab.
 */
export default function Show() {
  const { state, userId, squad, project, manager, member } = useSquadPage()
  const { run, pending, error } = useActionRunner()
  const [confirmingLeave, setConfirmingLeave] = useState(false)
  const [confirmingDecline, setConfirmingDecline] = useState(false)
  const now = useNow()
  const mine = state.memberships.find((m) => m.squadId === squad?.id && m.userId === userId && m.leftAt === null)
  const endRequest = pendingEndRequest(state, project?.id)

  useDebugActions('Meu squad', [
    { label: 'Entrar como Ana (membro)', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' } })) },
    { label: 'Entrar como Rafael (capitão)', run: () => db.set((s) => ({ ...s, session: { userId: 'u6' } })) },
    {
      label: 'Capitão avisa a saída para amanhã',
      run: () => squad && run(() => announceCaptainExit(userId, squad.id, dayOf(Date.now() + 24 * 60 * 60 * 1000))),
    },
    {
      label: 'Chegar o dia da saída (squad fica inativo)',
      run: () => db.set((s) => ({ ...s, squads: s.squads.map((q) => (q.id === squad?.id && q.captainId ? { ...q, captainLeavesAt: dayOf(Date.now()) } : q)) })),
    },
    {
      label: 'Membro avisa a saída (3 dias para repensar)',
      run: () => squad && run(() => leaveSquad(userId, squad.id)),
    },
    {
      label: 'Chegar o dia da saída do membro (lugar fica livre)',
      run: () => db.set((s) => ({ ...s, memberships: s.memberships.map((m) => (m.squadId === squad?.id && m.userId === userId && m.leftAt === null ? { ...m, leavesAt: dayOf(Date.now()) } : m)) })),
    },
    ...state.applications
      .filter((a) => a.projectId === project?.id && a.status === 'accepted' && a.githubInvite === 'pending')
      .map((a) => ({
        label: `Vencer o convite de ${state.users.find((u) => u.id === a.userId)?.name ?? 'alguém'}`,
        run: () => db.set((s) => ({ ...s, applications: s.applications.map((x) => (x.id === a.id ? { ...x, invitedAt: new Date(Date.now() - (INVITE_DAYS + 1) * 86_400_000).toISOString() } : x)) })),
      })),
    {
      label: 'Capitão pede o encerramento à staff',
      run: () => project && run(() => requestProjectEnd(userId, project.id, { reason: 'O checkout está pronto e entregue.', archiveRepository: false })),
    },
    {
      label: 'Staff recusa o pedido de encerramento',
      description: 'O que decideProjectEnd grava; o capitão só pede de novo em 7 dias.',
      run: () =>
        db.set((s) => ({
          ...s,
          projectEndRequests: s.projectEndRequests.map((r) =>
            r.id === endRequest?.id ? { ...r, status: 'refused' as const, decidedBy: 'u1', decidedAt: new Date().toISOString(), refusalReason: 'Ainda falta o critério de testes do cupom.' } : r,
          ),
        })),
    },
    {
      label: 'Staff encerra o projeto (capitão cria o próximo)',
      run: () => project && db.set((s) => closeProjectState(s, project.id, 'u1', Date.now())),
    },
    {
      label: 'Segui no projeto novo (aviso por 3 dias)',
      description: 'Marca a participação atual como levada pelo capitão do projeto anterior.',
      run: () =>
        db.set((s) => ({
          ...s,
          memberships: s.memberships.map((m) =>
            m.id === mine?.id ? { ...m, carriedFromId: s.memberships.find((x) => x.userId === userId && x.squadId === m.squadId && x.leftAt)?.id ?? m.id, continueUntil: new Date(Date.now() + ruleValue(state, 'continue_days') * 86_400_000).toISOString() } : m,
          ),
        })),
    },
    {
      label: 'Acabar o prazo do "Não vou continuar"',
      run: () => db.set((s) => ({ ...s, memberships: s.memberships.map((m) => (m.id === mine?.id ? { ...m, continueUntil: new Date(Date.now() - 60_000).toISOString() } : m)) })),
    },
  ])

  if (!squad) return <NotFound />
  // Who is not in the squad reads its public page.
  if (!member && !manager) return <Navigate to={`/squads/${squad.slug}`} replace />

  const projectIds = new Set(state.projects.filter((p) => p.squadId === squad.id).map((p) => p.id))
  const myDeliveries = state.deliveries.filter((d) => projectIds.has(d.projectId) && d.credits.some((c) => c.userId === userId))
  const log = state.squadLog.filter((e) => e.squadId === squad.id)
  const membership = mine
  const captain = state.users.find((u) => u.id === squad.captainId)
  const canAskValidation = myDeliveries.some((d) => d.status === 'accepted')
  const pastProjects = state.projects
    .filter((p) => p.squadId === squad.id && p.status === 'ended')
    .sort((a, b) => (b.endedAt ?? '').localeCompare(a.endedAt ?? ''))
  // The captain first, then the others in the order they joined.
  const people = (project ? state.memberships.filter((m) => m.projectId === project.id && m.leftAt === null) : [])
    .flatMap((m) => {
      const user = state.users.find((u) => u.id === m.userId)
      return user ? [{ membership: m, user }] : []
    })
    .sort((x, y) => (y.user.id === squad.captainId ? 1 : 0) - (x.user.id === squad.captainId ? 1 : 0) || x.membership.joinedAt.localeCompare(y.membership.joinedAt))

  return (
    <div className="squad-page">
      <div className="squad-page__head">
        <PageHeader
          kind="Meu squad"
          title={squad.name}
          description={squad.description}
          status={<StateChip entity="squad" state={squad.status} />}
        />
        <SquadTabs squad={squad} />
      </div>

      <div className="my-squad">
        {/* The reading column: sections apart by a hairline, the same as the squad's public page. */}
        <main className="my-squad__main">
          {project && (
            <section className="my-squad__section" aria-labelledby="people-title">
              <h2 id="people-title">Pessoas</h2>
              {/* Who is in the project now: their role and what each one answers for, as the captain registered it. */}
              <ul className="my-squad__people">
                {people.map(({ membership: m, user: u }) => (
                  <li key={m.id}>
                    <Avatar name={u.name} src={u.photoUrl} size="sm" />
                    <div className="my-squad__person">
                      <span className="my-squad__person-head">
                        <Link to={`/members/${u.username}`} title={u.name}>{u.name}</Link>
                        <span className="my-squad__person-role">
                          {u.id === squad.captainId ? 'Capitão' : m.roleId ? SQUAD_ROLE_LABELS[m.roleId] : 'Sem função'}
                        </span>
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {project && (
            <section className="my-squad__section" aria-labelledby="criteria-title">
              <h2 id="criteria-title">O que o projeto entrega</h2>
              <ProjectSummary project={project} part="criteria" />
            </section>
          )}

          {pastProjects.length > 0 && (
            <section className="my-squad__section" aria-labelledby="past-title">
              <h2 id="past-title">Projetos anteriores</h2>
              <PastProjects squadSlug={squad.slug} projects={pastProjects} memberships={state.memberships} users={state.users} log={state.squadLog} />
            </section>
          )}

          <section className="my-squad__section" aria-labelledby="log-title">
            <h2 id="log-title">Histórico</h2>
            <SquadLog entries={log} projects={state.projects} users={state.users} />
          </section>
        </main>

        {/* The project at a glance and the actions on it, fixed beside the reading column. */}
        <aside className="my-squad__side" aria-label="Projeto">
          {manager && <DecideNow state={state} squad={squad} project={project} userId={userId} />}
          {membership && canDeclineContinuation(membership, now) && (
            <Card className="my-squad__continue" aria-label="Projeto novo">
              <p className="my-squad__notice">
                Você segue no {project?.name}, com a mesma função.
                <HelpPopover
                  label="Dúvidas sobre seguir no projeto novo"
                  items={[
                    { question: 'Preciso confirmar?', answer: `Não. Sem resposta até ${formatDate(membership.continueUntil)}, você continua.` },
                    { question: 'E se eu não quiser continuar?', answer: 'Use "Não vou continuar". O lugar fica livre e o que você fez continua no histórico.' },
                  ]}
                />
              </p>
              <Button variant="secondary" size="sm" disabled={pending} onClick={() => setConfirmingDecline(true)}>
                Não vou continuar
              </Button>
              <Dialog open={confirmingDecline} onOpenChange={(open) => !pending && setConfirmingDecline(open)}>
                <DialogContent
                  title={`Não continuar no ${project?.name}?`}
                  description="Você sai do projeto novo e o lugar fica livre. O que você fez continua no histórico."
                  footer={
                    <>
                      <DialogClose asChild>
                        <Button variant="secondary" disabled={pending}>
                          Cancelar
                        </Button>
                      </DialogClose>
                      <Button variant="danger" loading={pending} onClick={() => run(() => declineContinuation(userId, membership.id).finally(() => setConfirmingDecline(false)))}>
                        Não vou continuar
                      </Button>
                    </>
                  }
                />
              </Dialog>
            </Card>
          )}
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
            {isStalled(state, squad.id) && (
              <p className="squad-page__muted">O projeto está parado até um capitão novo assumir. Nada do que o time fez se perde.</p>
            )}
            {!project && (
              <p className="my-squad__notice">
                Squad inativo, sem projeto agora.
                <HelpPopover label="Dúvidas sobre squad inativo">
                  <p>Um squad nunca é encerrado, e o histórico continua aqui.</p>
                </HelpPopover>
              </p>
            )}
            {endRequest && <p className="squad-page__muted">Encerramento pedido, esperando a staff.</p>}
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
              {manager && project && (
                <Button asChild variant="secondary">
                  <Link to={`/app/squads/${squad.slug}/projects/${project.slug}/edit`}>Formulário de candidatura</Link>
                </Button>
              )}
              <Button asChild variant="secondary">
                <Link to={`/squads/${squad.slug}`}>Página pública</Link>
              </Button>
            </div>
          </Card>
          {captain && <CaptainExitCard squad={squad} userId={userId} captainName={captain.name} />}
          {membership && canLeave(squad.captainId, userId) && membership.leavesAt && (
            <div className="my-squad__leave">
              <p className="squad-page__muted">
                Você sai em {formatDate(membership.leavesAt)}. Até lá, continua no squad e com acesso ao repositório. Depois, o lugar fica livre.
              </p>
              <Button variant="secondary" size="sm" loading={pending} onClick={() => run(() => cancelLeaveSquad(userId, squad.id))}>
                Cancelar saída
              </Button>
            </div>
          )}
          {membership && canLeave(squad.captainId, userId) && !membership.leavesAt && (
            <div className="my-squad__leave">
              <p className="squad-page__muted">Ao sair, você tem {ruleValue(state, 'member_exit_notice_days')} dias para repensar. O que você fez continua no histórico.</p>
              <Button variant="danger" size="sm" disabled={pending} onClick={() => setConfirmingLeave(true)}>
                Sair do squad
              </Button>
              <Dialog open={confirmingLeave} onOpenChange={(open) => !pending && setConfirmingLeave(open)}>
                <DialogContent
                  title={`Sair de ${squad.name}?`}
                  description={`Você tem ${ruleValue(state, 'member_exit_notice_days')} dias para repensar e cancelar. Até lá, continua no squad e com acesso ao repositório. Depois, perde o acesso e o lugar no projeto fica livre. O que você fez continua no histórico.`}
                  footer={
                    <>
                      <DialogClose asChild>
                        <Button variant="secondary" disabled={pending}>
                          Cancelar
                        </Button>
                      </DialogClose>
                      <Button
                        variant="danger"
                        loading={pending}
                        // The dialog closes either way, so an error shows in the FormMessage below.
                        onClick={() => run(() => leaveSquad(userId, squad.id).finally(() => setConfirmingLeave(false)))}
                      >
                        Sair do squad
                      </Button>
                    </>
                  }
                />
              </Dialog>
            </div>
          )}
          <FormMessage tone="error">{error}</FormMessage>
        </aside>
      </div>
    </div>
  )
}
