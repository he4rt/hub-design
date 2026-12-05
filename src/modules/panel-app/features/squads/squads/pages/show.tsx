import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { ProjectSummary } from '@/components/squads/project-summary'
import { SquadCrest } from '@/components/squads/squad-crest'
import { StateChip } from '@/components/state-chip'
import { Button } from '@/components/ui/button'
import { Avatar } from '@/components/ui/avatar'
import { Card } from '@/components/ui/card'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { HelpPopover } from '@/components/ui/help-popover'
import { HelpLink } from '@/modules/panel-app/components/help-link'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { useNow } from '@/hooks/use-now'
import { activityRecorded } from '@/mocks/github'
import { db, newId } from '@/mocks/db'
import {
  canDeclineContinuation,
  closeProjectState,
  formatDate,
  formatDateTime,
  awaitsInactivityAnswer,
  INVITE_DAYS,
  isInactivityRepeat,
  isStalled,
  openLeave,
  myCaptainInvitations,
  pendingEndRequest,
  pendingExtension,
  projectEndsAt,
  ruleValue,
  SQUAD_ROLE_LABELS,
  suggestedInactivityMessage,
} from '@/mocks/squads'
import { RequestValidationButton } from '@/modules/panel-app/components/request-validation-button'
import { CaptainInvitationCard, CaptainInvitationMain } from '../components/captain-invitation-card'
import { CrestDialog } from '../components/crest-dialog'
import { DecideNow } from '../components/decide-now'
import { SquadTabs } from '../components/squad-tabs'
import { useSquadPage } from '../hooks/use-squad-page'
import { answerInactivityMessage, canLeave, cancelLeaveSquad, freeInactiveSeat, leaveCaptaincy, leaveSquad, openSubcaptainVote, returnFromCaptainLeave, sendInactivityMessage, startCaptainLeave } from '../members/actions'
import { CaptainExitCard } from '../members/components/captain-exit-card'
import { CaptainLeaveCard } from '../members/components/captain-leave-card'
import { SubcaptainCard } from '../members/components/subcaptain-card'
import { declineContinuation, requestProjectEnd } from '../projects/actions'
import { ExtendProject } from '../projects/components/extend-project'
import '../components/squad-page.css'
import './show.css'

/**
 * "Meu squad", in the shape of the squad's public page: who is in the project and what it delivers on the
 * left; the project and its actions on the right. The board and the history have their own tabs.
 */
export default function Show() {
  const { state, userId, squad, project, manager, member } = useSquadPage()
  const { run, pending, error } = useActionRunner()
  const [confirmingLeave, setConfirmingLeave] = useState(false)
  const [confirmingDecline, setConfirmingDecline] = useState(false)
  const [confirmingAnswerLeave, setConfirmingAnswerLeave] = useState(false)
  const now = useNow()
  const mine = state.memberships.find((m) => m.squadId === squad?.id && m.userId === userId && m.leftAt === null)
  const endRequest = pendingEndRequest(state, project?.id)
  const DAY = 86_400_000
  /** Ana's participation in the current project, the one the inactivity debug actions use. */
  const anaMembership = () => db.get().memberships.find((m) => m.projectId === project?.id && m.userId === 'u2' && m.leftAt === null)
  /**
   * Moves the person's last activity in the project back, as if they had done nothing on GitHub for `days`: the join date and
   * what GitHub recorded (commits, reviews, comments, PRs) go back together. The board does not count, so it is left alone.
   */
  const ageActivity = (days: number, who: string) =>
    db.set((s) => {
      const m = s.memberships.find((x) => x.projectId === project?.id && x.userId === who && x.leftAt === null)
      if (!m) return s
      const at = new Date(Date.now() - days * DAY).toISOString()
      return {
        ...s,
        memberships: s.memberships.map((x) =>
          x.id === m.id ? { ...x, lastActiveAt: at, inactivityMessage: null, inactivityMessageAt: null, inactivityMessageBy: null, inactivityAnswer: null, inactivityAnsweredAt: null, inactivityRepeats: 0 } : x,
        ),
        projectActivities: s.projectActivities.map((a) => (a.projectId === m.projectId && a.userId === m.userId && a.at > at ? { ...a, at } : a)),
      }
    })

  /** Ana `idleDays` without activity, with the captain's message `messageDaysAgo` ago, still unanswered. */
  const anaUnanswered = (idleDays: number, messageDaysAgo: number) => {
    ageActivity(idleDays, 'u2')
    const at = new Date(Date.now() - messageDaysAgo * DAY).toISOString()
    db.set((s) => ({
      ...s,
      memberships: s.memberships.map((x) =>
        x.id === anaMembership()?.id
          ? { ...x, inactivityMessage: suggestedInactivityMessage('Ana', project?.name ?? 'projeto'), inactivityMessageAt: at, inactivityMessageBy: squad?.captainId ?? null }
          : x,
      ),
    }))
  }

  useDebugActions('Meu squad', [
    { label: 'Entrar como Ana (membro)', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' } })) },
    { label: 'Entrar como Rafael (capitão)', run: () => db.set((s) => ({ ...s, session: { userId: 'u6' } })) },
    {
      label: 'Capitão sai da capitania (o subcapitão assume na hora)',
      description: 'Como Rafael. Sem subcapitão, a staff aloca; use o próximo atalho para convidar Ana.',
      run: () => squad && run(() => leaveCaptaincy(userId, squad.id, { reason: 'Mudei de emprego e não tenho mais tempo para conduzir o squad.' })),
    },
    {
      label: 'Capitão sai da capitania e convida Ana',
      run: () => squad && run(() => leaveCaptaincy(userId, squad.id, { reason: 'Mudei de emprego e não tenho mais tempo para conduzir o squad.', inviteeId: 'u2' })),
    },
    {
      label: 'Capitão sai sem motivo (erro esperado)',
      run: () => squad && run(() => leaveCaptaincy(userId, squad.id, { reason: '' })),
    },
    {
      label: 'Passar o prazo do convite da sucessão (vai para a staff)',
      run: () => db.set((s) => ({ ...s, captainInvitations: s.captainInvitations.map((i) => (i.squadId === squad?.id && i.status === 'pending' && i.expiresAt ? { ...i, expiresAt: new Date(Date.now() - 60_000).toISOString() } : i)) })),
    },
    {
      label: 'Capitão se afasta por um tempo',
      description: 'Como Rafael. O subcapitão assume como interino; sem ele, a staff convida um interino.',
      run: () => squad && run(() => startCaptainLeave(userId, squad.id, 'Vou viajar a trabalho e fico sem tempo por algumas semanas.')),
    },
    {
      label: 'Capitão volta do afastamento',
      description: 'Como Rafael, que continua sendo o capitão afastado.',
      run: () => squad && run(() => returnFromCaptainLeave(userId, squad.id)),
    },
    {
      label: 'Chegar o fim do afastamento',
      run: () => db.set((s) => ({ ...s, captainLeaves: s.captainLeaves.map((l) => (l.squadId === squad?.id && l.status === 'open' ? { ...l, endsAt: new Date(Date.now() - 60_000).toISOString() } : l)) })),
    },
    {
      label: 'Membro avisa a saída (24 horas para desfazer)',
      run: () => squad && run(() => leaveSquad(userId, squad.id)),
    },
    {
      label: 'Chegar o dia da saída do membro (lugar fica livre)',
      run: () => db.set((s) => ({ ...s, memberships: s.memberships.map((m) => (m.squadId === squad?.id && m.userId === userId && m.leftAt === null ? { ...m, leavesAt: new Date().toISOString() } : m)) })),
    },
    ...state.applications
      .filter((a) => a.projectId === project?.id && a.status === 'accepted' && a.githubInvite === 'pending')
      .map((a) => ({
        label: `Vencer o convite de ${state.users.find((u) => u.id === a.userId)?.name ?? 'alguém'}`,
        run: () => db.set((s) => ({ ...s, applications: s.applications.map((x) => (x.id === a.id ? { ...x, invitedAt: new Date(Date.now() - (INVITE_DAYS + 1) * 86_400_000).toISOString() } : x)) })),
      })),
    {
      label: 'Capitão pede o encerramento à staff',
      run: () => project && run(() => requestProjectEnd(userId, project.id, { reason: 'O checkout está pronto e entregue.', criteriaMet: project.acceptanceCriteria.map((c) => c.id), archiveRepository: false })),
    },
    {
      label: 'Staff devolve o pedido de encerramento',
      description: 'O que decideProjectEnd grava; o capitão lê o que falta e pede de novo quando quiser.',
      run: () =>
        db.set((s) => ({
          ...s,
          projectEndRequests: s.projectEndRequests.map((r) =>
            r.id === endRequest?.id ? { ...r, status: 'refused' as const, decidedBy: 'u1', decidedAt: new Date().toISOString(), refusalReason: 'Ainda falta o critério de testes do cupom: o PR não cobre cupom vencido.' } : r,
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
      label: '8 dias sem atividade de Ana (o capitão é avisado aos 7)',
      description: 'Muda a última atividade de Ana no projeto. Entre como Rafael para ver em Decidir agora.',
      run: () => ageActivity(8, 'u2'),
    },
    {
      label: 'Capitão manda a mensagem a Ana',
      description: 'Como Rafael, com o texto sugerido (o de repetição depois de um "Vou continuar").',
      run: () => {
        const target = anaMembership()
        if (target && project) run(() => sendInactivityMessage(userId, target.id, suggestedInactivityMessage('Ana', project.name, isInactivityRepeat(target))))
      },
    },
    {
      label: 'Ana comenta num PR (conta como atividade)',
      description: 'O que o webhook de comentário grava. Recomeça a contagem de Ana.',
      run: () => project && run(() => activityRecorded(project.id, 'u2', 'comment', `loja-checkout#38:comment:${Date.now()}`)),
    },
    {
      label: 'Ana mexe num card do board (não conta)',
      description: 'Só muda o card. A atividade de Ana continua a mesma.',
      run: () => project && db.set((s) => ({ ...s, boardItems: s.boardItems.map((b) => (b.projectId === project.id ? { ...b, updatedAt: new Date().toISOString() } : b)) })),
    },
    {
      label: 'Ana responde "Vou continuar"',
      description: 'Como Ana. A contagem recomeça.',
      run: () => squad && run(() => answerInactivityMessage(userId, squad.id, 'continue')),
    },
    {
      label: 'Ana responde "Quero sair"',
      description: 'Como Ana. Começa o aviso de saída do membro.',
      run: () => squad && run(() => answerInactivityMessage(userId, squad.id, 'leave')),
    },
    {
      label: '15 dias sem atividade, mensagem de ontem (ainda não pode liberar)',
      description: 'Ana tem 3 dias para responder: Decidir agora mostra a data em que o lugar pode ser liberado.',
      run: () => anaUnanswered(15, 1),
    },
    {
      label: '15 dias sem atividade, mensagem de 3+ dias sem resposta (capitão pode liberar)',
      description: 'Mensagem de 11 dias atrás, sem resposta, e a última atividade de Ana a 15 dias.',
      run: () => anaUnanswered(15, 11),
    },
    {
      label: 'Ana disse "Vou continuar" e parou de novo (segunda mensagem)',
      description: 'Ana respondeu há 8 dias e nada fez depois. Como Rafael, Decidir agora pede a segunda mensagem: o texto muda, os botões e os prazos são os mesmos.',
      run: () => {
        ageActivity(8, 'u2')
        const at = new Date(Date.now() - 8 * DAY).toISOString()
        db.set((s) => ({
          ...s,
          memberships: s.memberships.map((x) =>
            x.id === anaMembership()?.id
              ? { ...x, lastActiveAt: at, inactivityMessage: suggestedInactivityMessage('Ana', project?.name ?? 'projeto'), inactivityMessageAt: new Date(Date.now() - 10 * DAY).toISOString(), inactivityMessageBy: squad?.captainId ?? null, inactivityAnswer: 'continue' as const, inactivityAnsweredAt: at, inactivityRepeats: 1 }
              : x,
          ),
        }))
      },
    },
    {
      label: 'Liberar o lugar de Ana antes de 14 dias (erro esperado)',
      description: 'Como Rafael. A ação recusa antes dos 14 dias sem atividade.',
      run: () => {
        const target = anaMembership()
        if (target) run(() => freeInactiveSeat(userId, target.id, 'Liberei o lugar porque não tivemos notícia. Quando der, candidate-se de novo.'))
      },
    },
    {
      label: 'Staff convida você para capitão de outro squad',
      run: () =>
        db.set((s) => {
          const other = s.squads.find((q) => q.id !== squad?.id && !q.captainId) ?? s.squads.find((q) => q.id !== squad?.id)
          if (!other) return s
          const at = new Date().toISOString()
          return {
            ...s,
            captainInvitations: [
              ...s.captainInvitations.map((i) => (i.squadId === other.id && i.status === 'pending' ? { ...i, status: 'cancelled' as const } : i)),
              { id: newId(), squadId: other.id, userId, invitedBy: 'u1', reason: 'Queremos você conduzindo este squad.', status: 'pending' as const, createdAt: at, decidedAt: null },
            ],
          }
        }),
    },
    {
      label: 'Capitão abre a votação de subcapitão',
      run: () => squad && run(() => openSubcaptainVote(userId, squad.id)),
    },
    {
      label: 'Ana se inscreve e as inscrições acabam (vota-se)',
      run: () =>
        db.set((s) => ({
          ...s,
          subcaptainVotes: s.subcaptainVotes.map((v) =>
            v.squadId === squad?.id && v.status === 'open'
              ? {
                  ...v,
                  candidates: v.candidates.some((c) => c.userId === 'u2') ? v.candidates : [...v.candidates, { userId: 'u2', signedAt: new Date().toISOString() }],
                  signupEndsAt: new Date(Date.now() - 60_000).toISOString(),
                  votingEndsAt: new Date(Date.now() + 7 * DAY).toISOString(),
                }
              : v,
          ),
        })),
    },
    {
      label: 'Acabar a votação (apura sim e não)',
      run: () => db.set((s) => ({ ...s, subcaptainVotes: s.subcaptainVotes.map((v) => (v.squadId === squad?.id && v.status === 'open' ? { ...v, signupEndsAt: new Date(Date.now() - 2 * 60_000).toISOString(), votingEndsAt: new Date(Date.now() - 60_000).toISOString() } : v)) })),
    },
    {
      label: 'Passar o prazo de abrir a votação (abre sozinha)',
      run: () => db.set((s) => ({ ...s, squads: s.squads.map((q) => (q.id === squad?.id ? { ...q, captainSince: new Date(Date.now() - 8 * DAY).toISOString(), subcaptainId: null } : q)), subcaptainVotes: s.subcaptainVotes.filter((v) => v.squadId !== squad?.id) })),
    },
    {
      label: 'Ana vira subcapitã',
      run: () => db.set((s) => ({ ...s, squads: s.squads.map((q) => (q.id === squad?.id ? { ...q, subcaptainId: 'u2', subcaptainInviteeId: null } : q)) })),
    },
    {
      label: 'Capitão usa as extensões sem a staff',
      description: 'A próxima extensão vira pedido à staff, em Pedidos.',
      run: () =>
        db.set((s) => {
          const at = new Date().toISOString()
          const used = s.projectExtensions.filter((e) => e.projectId === project?.id && e.status === 'approved').length
          const missing = Math.max(0, ruleValue(s, 'extensions_without_staff') - used)
          return {
            ...s,
            projectExtensions: [
              ...s.projectExtensions,
              ...Array.from({ length: missing }, () => ({ id: newId(), projectId: project?.id ?? '', weeks: 1, reason: 'Extensão de exemplo do debug.', requestedBy: squad?.captainId ?? userId, status: 'approved' as const, decidedBy: squad?.captainId ?? userId, decidedAt: at, refusalReason: null, createdAt: at })),
            ],
          }
        }),
    },
    {
      label: 'Acabar o prazo do "Não vou continuar"',
      run: () => db.set((s) => ({ ...s, memberships: s.memberships.map((m) => (m.id === mine?.id ? { ...m, continueUntil: new Date(Date.now() - 60_000).toISOString() } : m)) })),
    },
  ])

  if (!squad) return <NotFound />
  // Who is not in the squad reads its public page.
  // The person invited as captain reads Meu squad to answer the invitation.
  const invitation = myCaptainInvitations(state, userId).find((i) => i.squadId === squad.id)
  if (!member && !manager && !invitation) return <Navigate to={`/squads/${squad.slug}`} replace />
  // Only invited, not in the squad: the invitation is the whole page, without the project's side column.
  if (!member && !manager && invitation) {
    return (
      <div className="squad-page">
        <PageHeader kind="Meu squad" title={`Convite para capitão do ${squad.name}`} />
        <CaptainInvitationMain state={state} userId={userId} invitation={invitation} />
      </div>
    )
  }

  const projectIds = new Set(state.projects.filter((p) => p.squadId === squad.id).map((p) => p.id))
  const myDeliveries = state.deliveries.filter((d) => projectIds.has(d.projectId) && d.credits.some((c) => c.userId === userId))
  const membership = mine
  const canAskValidation = myDeliveries.some((d) => d.status === 'accepted')
  const endsAt = project ? projectEndsAt(state, project) : null
  // The captain left and the succession is under way (not a leave, not a pause): the squad waits for one.
  const awaitingCaptain = isStalled(state, squad.id) && !openLeave(state, squad.id) && project?.status !== 'paused'
  const extension = pendingExtension(state, project?.id)
  // The captain's message about inactivity, waiting for the person's answer.
  const inactivityMessage = membership && awaitsInactivityAnswer(state, membership) ? membership : null
  const messageAuthor = state.users.find((u) => u.id === inactivityMessage?.inactivityMessageBy)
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
          status={
            <>
              {squad.crest && <SquadCrest crest={squad.crest} size="sm" />}
              <StateChip entity="squad" state={awaitingCaptain ? 'awaiting-captain' : squad.status} />
              {member && squad.captainId !== userId && (
                <HelpPopover
                  label="Dúvidas sobre o squad"
                  items={[
                    {
                      question: 'Como saio do squad?',
                      answer: `Em "Sair do squad". Você tem ${ruleValue(state, 'member_exit_undo_hours')} horas para desfazer; até lá, continua no squad e com acesso ao repositório. O que você fez continua no histórico.`,
                    },
                    {
                      question: 'O que acontece se eu ficar sem atividade?',
                      answer: `Aos ${ruleValue(state, 'inactivity_warning_days')} dias sem atividade no GitHub, o capitão fala com você aqui no Hub. Você responde "Vou continuar" ou "Quero sair". Se não responder, o capitão decide o que fazer. Nada sai do seu histórico.`,
                    },
                    {
                      question: 'Como funciona a votação de subcapitão?',
                      answer: `O capitão abre a votação em até ${ruleValue(state, 'subcaptain_vote_open_days')} dias depois de assumir; sem isso, ela abre sozinha. Quem quer o papel se inscreve em ${ruleValue(state, 'subcaptain_signup_days')} dias, e o squad vota sim ou não em cada inscrito por ${ruleValue(state, 'subcaptain_vote_days')} dias, sem placar. Sem ninguém eleito, o capitão convida alguém do squad.`,
                    },
                  ]}
                >
                  <HelpLink question="in-aviso" />
                </HelpPopover>
              )}
            </>
          }
        />
        <SquadTabs squad={squad} />
      </div>

      {/* The captain's message is the one thing that waits for this person: full width, above the squad. */}
      {inactivityMessage && (
        <Card className="my-squad__inbox" aria-labelledby="inactivity-message-title">
          <div className="my-squad__message-head">
            <Avatar name={messageAuthor?.name ?? 'Capitão'} src={messageAuthor?.photoUrl ?? null} size="sm" />
            <div className="my-squad__message-author">
              <h2 id="inactivity-message-title" title={messageAuthor?.name}>Mensagem de {messageAuthor?.name ?? 'Capitão'}</h2>
              <span>
                {messageAuthor?.id === squad.captainId ? 'Capitão' : 'Staff'}, em {formatDate(inactivityMessage.inactivityMessageAt)}
              </span>
            </div>
          </div>
          <p className="my-squad__message">{inactivityMessage.inactivityMessage}</p>
          {/* Only the captain's words and the two answers: no deadline here, the captain decides what comes next. */}
          <div className="my-squad__inbox-foot">
            <div className="my-squad__buttons">
              <Button size="sm" disabled={pending} onClick={() => run(() => answerInactivityMessage(userId, squad.id, 'continue'))}>
                Vou continuar
              </Button>
              <Button variant="secondary" size="sm" disabled={pending} onClick={() => setConfirmingAnswerLeave(true)}>
                Quero sair
              </Button>
            </div>
          </div>
          <Dialog open={confirmingAnswerLeave} onOpenChange={(open) => !pending && setConfirmingAnswerLeave(open)}>
            <DialogContent
              title={`Sair de ${squad.name}?`}
              description={`O capitão lê a sua resposta. Você tem ${ruleValue(state, 'member_exit_undo_hours')} horas para desfazer. Até lá, continua no squad e com acesso ao repositório. O que você fez continua no histórico.`}
              footer={
                <>
                  <DialogClose asChild>
                    <Button variant="secondary" disabled={pending}>
                      Cancelar
                    </Button>
                  </DialogClose>
                  <Button variant="danger" loading={pending} onClick={() => run(() => answerInactivityMessage(userId, squad.id, 'leave').finally(() => setConfirmingAnswerLeave(false)))}>
                    Quero sair
                  </Button>
                </>
              }
            />
          </Dialog>
        </Card>
      )}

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
        </main>

        {/* The project at a glance and the actions on it, fixed beside the reading column. */}
        <aside className="my-squad__side" aria-label="Projeto">
          <CaptainInvitationCard state={state} userId={userId} />
          {manager && <DecideNow state={state} squad={squad} project={project} userId={userId} />}
          {membership && canDeclineContinuation(membership, now) && (
            <Card className="my-squad__continue" aria-label="Projeto novo">
              <p className="my-squad__notice">
                Você segue no {project?.name}, com a mesma função. Sem resposta até {formatDate(membership.continueUntil)}, continua.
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
              {project?.durationWeeks && (
                <div>
                  <dt>Duração prevista</dt>
                  <dd>{project.durationWeeks} semanas</dd>
                </div>
              )}
              {endsAt && (
                <div>
                  <dt>Termina em</dt>
                  <dd>{formatDate(endsAt)}</dd>
                </div>
              )}
            </dl>
            {project?.status === 'paused' && (
              <p className="squad-page__muted">
                Projeto pausado{project.pauseReason ? `: ${project.pauseReason}` : ''}. Segue sendo o projeto do squad, e a staff avisa quando for retomado.
              </p>
            )}
            {awaitingCaptain && project?.status !== 'paused' && (
              <p className="squad-page__muted">O squad aguarda um capitão. O time segue trabalhando, e a staff cobre as entregas e as candidaturas.</p>
            )}
            {!project && (
              <p className="my-squad__notice">
                Squad inativo, sem projeto agora.
              </p>
            )}
            {endRequest && <p className="squad-page__muted">Encerramento pedido, esperando a staff.</p>}
            {extension && <p className="squad-page__muted">Extensão de {extension.weeks} {extension.weeks === 1 ? 'semana' : 'semanas'} pedida, esperando a staff.</p>}
            <div className="my-squad__actions">
              {manager && !project && (
                <Button asChild>
                  <Link to={`/app/squads/${squad.slug}/projects/create`}>Novo projeto</Link>
                </Button>
              )}
              {canAskValidation && (
                // One purple action per screen: without a project, it is the captain's "Novo projeto".
                <RequestValidationButton squadSlug={squad.slug} variant={manager && !project ? 'secondary' : undefined} />
              )}
              {manager && project && (
                <Button asChild variant="secondary">
                  <Link to={`/app/squads/${squad.slug}/projects/${project.slug}/edit`}>Formulário de candidatura</Link>
                </Button>
              )}
              {project && squad.captainId === userId && <ExtendProject state={state} project={project} userId={userId} />}
              {manager && <CrestDialog squad={squad} userId={userId} />}
              <Button asChild variant="secondary">
                <Link to={`/squads/${squad.slug}`}>Página pública</Link>
              </Button>
            </div>
          </Card>
          {member && <SubcaptainCard state={state} squad={squad} userId={userId} />}
          {member && <CaptainExitCard squad={squad} userId={userId} />}
          {member && <CaptainLeaveCard squad={squad} userId={userId} />}
          {membership && canLeave(squad.captainId, userId) && membership.leavesAt && (
            <div className="my-squad__leave">
              <p className="squad-page__muted">
                Você sai em {formatDateTime(membership.leavesAt)}. Até lá, continua no squad e com acesso ao repositório. Depois, o lugar fica livre.
              </p>
              <Button variant="secondary" size="sm" loading={pending} onClick={() => run(() => cancelLeaveSquad(userId, squad.id))}>
                Cancelar saída
              </Button>
            </div>
          )}
          {membership && canLeave(squad.captainId, userId) && !membership.leavesAt && (
            <div className="my-squad__leave">
              <p className="squad-page__muted">Ao sair, você tem {ruleValue(state, 'member_exit_undo_hours')} horas para desfazer. O que você fez continua no histórico.</p>
              <Button variant="danger" size="sm" disabled={pending} onClick={() => setConfirmingLeave(true)}>
                Sair do squad
              </Button>
              <Dialog open={confirmingLeave} onOpenChange={(open) => !pending && setConfirmingLeave(open)}>
                <DialogContent
                  title={`Sair de ${squad.name}?`}
                  description={`Você tem ${ruleValue(state, 'member_exit_undo_hours')} horas para desfazer. Até lá, continua no squad e com acesso ao repositório. Depois, perde o acesso e o lugar no projeto fica livre. O que você fez continua no histórico.`}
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
