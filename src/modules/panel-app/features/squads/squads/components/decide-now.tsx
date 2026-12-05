import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { MockDb, Project, Squad } from '@/mocks/db'
import { useNow } from '@/hooks/use-now'
import {
  SQUAD_ROLE_LABELS,
  awaitsInactivityAnswer,
  canDeclineContinuation,
  freeSeatBlocker,
  INACTIVITY_ANSWER_SHOWN_DAYS,
  inactiveDays,
  inactivityFreeAt,
  isInactivityRepeat,
  needsInactivityMessage,
  formatDate, formatDateTime,
  inviteEndsAt,
  inviteExpired,
  lastEndReturn,
  projectReviewOf,
  reviewOverdue,
  offerEndsAt,
  pendingEndRequest,
  recentRuleChanges,
  ruleDefinition,
  waitingList,
} from '@/mocks/squads'
import { canOffer } from '../applications/actions'
import { FreeInactiveSeat, SendInactivityMessage } from '../members/components/inactivity-actions'
import './decide-now.css'

const listNames = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} e ${names.at(-1)}`)

/**
 * A line of the block; `action` is the verb of the button that goes straight to the decision, or `control`
 * a button that decides right here (a dialog).
 */
type Item = { key: string; text: React.ReactNode; action?: { label: string; to: string }; control?: React.ReactNode }

/**
 * The captain's decisions in one place, on top of Meu squad: what waits for them now and what has a date.
 * The rest of the page is reading; this is the only block that asks for action. Hidden when nothing waits.
 */
export function DecideNow({ state, squad, project, userId }: { state: MockDb; squad: Squad; project: Project | undefined; userId: string }) {
  const now = useNow()
  const name = (id: string) => state.users.find((u) => u.id === id)?.name ?? 'Alguém'
  const base = `/app/squads/${squad.slug}`
  const apps = state.applications.filter((a) => a.projectId === project?.id)
  const pendingApps = apps.filter((a) => a.status === 'pending')
  const toOffer = project ? waitingList(state, project.id).filter((a) => canOffer(state, a.id)) : []
  const offers = apps.filter((a) => a.status === 'offered' && a.offeredAt)
  const expiredInvites = apps.filter((a) => inviteExpired(a, now))
  const deliveries = state.deliveries.filter((d) => d.projectId === project?.id && d.status === 'pending')
  const leaving = state.memberships.filter((m) => m.squadId === squad.id && m.leftAt === null && m.leavesAt && m.userId !== userId)
  // Inactivity is the captain's to handle, and the super admin's, who follows every squad: the Hub tells them,
  // and only they write and free the seat. This block is shown only to them.
  const projectMembers = state.memberships.filter((m) => m.projectId === project?.id && m.leftAt === null && m.userId !== userId)
  const toMessage = projectMembers.filter((m) => needsInactivityMessage(state, m, now))
  const awaiting = projectMembers.filter((m) => awaitsInactivityAnswer(state, m))
  const answered = projectMembers.filter((m) => m.inactivityAnswer && m.inactivityAnsweredAt && now - new Date(m.inactivityAnsweredAt).getTime() < INACTIVITY_ANSWER_SHOWN_DAYS * 86_400_000)
  const continuing = state.memberships.filter((m) => m.projectId === project?.id && canDeclineContinuation(m, now))
  const endRequest = pendingEndRequest(state, project?.id)
  // The staff returned the request saying what is missing; it stays here until the captain asks again.
  const returned = !endRequest && project?.status === 'active' ? lastEndReturn(state, project.id) : undefined
  const review = project?.status === 'draft' ? projectReviewOf(state, project.id) : undefined

  // The squads' rules changed: the captain hears it here for 14 days. It reaches only processes started afterwards.
  const ruleChanges = recentRuleChanges(state, now)
  const items: Item[] = [
    ...ruleChanges.map((c) => {
      const rule = ruleDefinition(c.key)
      return { key: `rule-${c.id}`, text: <>Regra dos squads mudou em {formatDate(c.at)}: {rule?.label ?? c.key} agora é <strong>{c.to}</strong> {rule?.unit}.</> }
    }),
    ...(endRequest ? [{ key: `end-${endRequest.id}`, text: <>Você pediu o encerramento em {formatDate(endRequest.createdAt)}. Espera a staff.</> }] : []),
    ...(review?.status === 'pending'
      ? [{
          key: `review-${review.projectId}`,
          text: (
            <>
              O projeto <strong>{project?.name}</strong> espera a aprovação da staff desde {formatDate(review.createdAt)}.
              <span className="decide-now__detail">
                {reviewOverdue(state, project?.id, now) ? 'Passou do prazo da staff; o pedido está em destaque na fila dela.' : 'As candidaturas abrem depois da aprovação.'}
              </span>
            </>
          ),
        }]
      : []),
    ...(returned
      ? [{
          key: `returned-${returned.id}`,
          text: (
            <>
              A staff devolveu o pedido de encerramento. O que falta: {returned.refusalReason}
              <span className="decide-now__detail">Quando cumprir, peça de novo em Configurar projeto.</span>
            </>
          ),
        }]
      : []),
    ...toOffer.map((a) => ({ key: `offer-${a.id}`, text: <>Um lugar abriu: ofereça a <strong>{name(a.userId)}</strong>, a próxima da lista de espera.</>, action: { label: 'Oferecer o lugar', to: `${base}/applications/${a.id}` } })),
    ...expiredInvites.map((a) => ({
      key: `invite-${a.id}`,
      text: <>O convite de <strong>{name(a.userId)}</strong> venceu em {formatDate(inviteEndsAt(a.invitedAt!))}.</>,
      action: { label: 'Ver o convite', to: `${base}/applications/${a.id}` },
    })),
    // One line per application, oldest first: who applied and to which role.
    ...pendingApps
      .toSorted((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((a) => ({
        key: `app-${a.id}`,
        text: <><strong>{name(a.userId)}</strong> se candidatou{a.roleId ? ` a ${SQUAD_ROLE_LABELS[a.roleId]}` : ''}.</>,
        action: { label: 'Conferir', to: `${base}/applications/${a.id}` },
      })),
    // One line per delivery: which one, and what keeps it from being accepted.
    ...deliveries.map((d) => {
      const missing = d.credits.filter((c) => !c.part).map((c) => name(c.userId))
      const ref = d.evidence[0]?.ref
      return {
        key: `delivery-${d.id}`,
        text: (
          <>
            Entrega <strong>{d.title}</strong>
            {ref && <span className="decide-now__mono"> ({ref})</span>}
            <span className="decide-now__detail">
              {missing.length > 0
                ? `Recebeu merge, mas falta a parte de ${listNames(missing)} em "Quem fez o quê". Escreva a parte e aceite.`
                : 'Recebeu merge e espera o seu aceite.'}
            </span>
          </>
        ),
        action: { label: 'Abrir a entrega', to: `${base}/deliveries/${d.id}` },
      }
    }),
    ...offers.map((a) => ({ key: `offered-${a.id}`, text: <><strong>{name(a.userId)}</strong> tem até {formatDate(offerEndsAt(a.offeredAt!))} para confirmar o lugar.</> })),
    ...continuing.map((m) => ({ key: `continue-${m.id}`, text: <><strong>{name(m.userId)}</strong> segue no projeto novo e pode desistir até {formatDate(m.continueUntil)}.</> })),
    ...toMessage.map((m) => ({
      key: `inactive-${m.id}`,
      text: isInactivityRepeat(m)
        ? <><strong>{name(m.userId)}</strong> disse que ia continuar, mas está sem atividade de novo há {inactiveDays(state, m, now)} dias.</>
        : <><strong>{name(m.userId)}</strong> está sem atividade há {inactiveDays(state, m, now)} dias.</>,
      control: <SendInactivityMessage userId={userId} membershipId={m.id} name={name(m.userId)} projectName={project?.name ?? 'projeto'} repeat={isInactivityRepeat(m)} className="decide-now__action" />,
    })),
    ...awaiting.map((m) => {
      const canFree = !freeSeatBlocker(state, m, now)
      return {
        key: `inactive-message-${m.id}`,
        text: (
          <>
            <strong>{name(m.userId)}</strong> está sem atividade há {inactiveDays(state, m, now)} dias e não respondeu à mensagem de {formatDate(m.inactivityMessageAt)}.
            <span className="decide-now__detail">
              {canFree ? 'Você pode liberar o lugar; ele vai para a lista de espera.' : `Pode liberar o lugar a partir de ${formatDate(inactivityFreeAt(state, m))}.`}
            </span>
          </>
        ),
        control: canFree ? <FreeInactiveSeat userId={userId} membershipId={m.id} name={name(m.userId)} className="decide-now__action" /> : undefined,
      }
    }),
    ...answered.map((m) => ({
      key: `inactive-answer-${m.id}`,
      text:
        m.inactivityAnswer === 'continue'
          ? <><strong>{name(m.userId)}</strong> respondeu à mensagem em {formatDate(m.inactivityAnsweredAt)}: vai continuar.</>
          : <><strong>{name(m.userId)}</strong> respondeu à mensagem em {formatDate(m.inactivityAnsweredAt)}: quer sair.</>,
    })),
    ...leaving.map((m) => ({ key: `leaving-${m.id}`, text: <><strong>{name(m.userId)}</strong> sai em {formatDateTime(m.leavesAt)}. Até lá, o lugar continua ocupado.</> })),
  ]
  if (items.length === 0) return null

  return (
    <Card className="decide-now" aria-label="Decidir agora">
      <div>
        <h2>Decidir agora</h2>
        <p className="decide-now__note">Cada botão leva direto à decisão.</p>
      </div>
      <ul>
        {items.map((item) => (
          <li key={item.key}>
            <span className="decide-now__text">{item.text}</span>
            {item.control}
            {item.action && (
              <Button asChild variant="secondary" size="sm" className="decide-now__action">
                <Link viewTransition to={item.action.to}>
                  {item.action.label}
                </Link>
              </Button>
            )}
          </li>
        ))}
      </ul>
    </Card>
  )
}
