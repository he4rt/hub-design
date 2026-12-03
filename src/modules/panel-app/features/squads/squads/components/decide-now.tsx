import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { MockDb, Project, Squad } from '@/mocks/db'
import { useNow } from '@/hooks/use-now'
import { SQUAD_ROLE_LABELS, canDeclineContinuation, hasInactivityNotice, endRequestAgainAt, formatDate, inviteEndsAt, inviteExpired, lastEndRefusal, offerEndsAt, pendingEndRequest, recentRuleChanges, ruleDefinition, waitingList } from '@/mocks/squads'
import { canOffer } from '../applications/actions'
import './decide-now.css'

const listNames = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} e ${names.at(-1)}`)

/** A line of the block; `action` is the verb of the button that goes straight to the decision. */
type Item = { key: string; text: React.ReactNode; action?: { label: string; to: string } }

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
  const inactive = state.memberships.filter((m) => m.projectId === project?.id && m.userId !== userId && hasInactivityNotice(state, m))
  const continuing = state.memberships.filter((m) => m.projectId === project?.id && canDeclineContinuation(m, now))
  const endRequest = pendingEndRequest(state, project?.id)
  const refusal = lastEndRefusal(state, project?.id)
  const againAt = endRequestAgainAt(state, project?.id)
  const refusedRecently = !endRequest && refusal && againAt && new Date(againAt).getTime() > now

  // The squads' rules changed: the captain hears it here for 14 days. It reaches only processes started afterwards.
  const ruleChanges = recentRuleChanges(state, now)
  const items: Item[] = [
    ...ruleChanges.map((c) => {
      const rule = ruleDefinition(c.key)
      return { key: `rule-${c.id}`, text: <>Regra dos squads mudou em {formatDate(c.at)}: {rule?.label ?? c.key} agora é <strong>{c.to}</strong> {rule?.unit}.</> }
    }),
    ...(endRequest ? [{ key: `end-${endRequest.id}`, text: <>Você pediu o encerramento em {formatDate(endRequest.createdAt)}. Espera a staff.</> }] : []),
    ...(refusedRecently
      ? [{
          key: `refused-${refusal.id}`,
          text: (
            <>
              A staff recusou o encerramento: {refusal.refusalReason}
              <span className="decide-now__detail">Você pode pedir de novo em {formatDate(againAt)}.</span>
            </>
          ),
        }]
      : []),
    ...toOffer.map((a) => ({ key: `offer-${a.id}`, text: <>Um lugar abriu: ofereça a <strong>{name(a.userId)}</strong>, a próxima da lista de espera.</>, action: { label: 'Oferecer o lugar', to: `${base}/applications?application=${a.id}` } })),
    ...expiredInvites.map((a) => ({
      key: `invite-${a.id}`,
      text: <>O convite de <strong>{name(a.userId)}</strong> venceu em {formatDate(inviteEndsAt(a.invitedAt!))}.</>,
      action: { label: 'Ver o convite', to: `${base}/applications?application=${a.id}` },
    })),
    // One line per application, oldest first: who applied and to which role.
    ...pendingApps
      .toSorted((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((a) => ({
        key: `app-${a.id}`,
        text: <><strong>{name(a.userId)}</strong> se candidatou{a.roleId ? ` a ${SQUAD_ROLE_LABELS[a.roleId]}` : ''}.</>,
        action: { label: 'Conferir', to: `${base}/applications?application=${a.id}` },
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
    ...inactive.map((m) => ({ key: `inactive-${m.id}`, text: <><strong>{name(m.userId)}</strong> está sem atividade e recebeu o aviso para continuar ou sair.</> })),
    ...leaving.map((m) => ({ key: `leaving-${m.id}`, text: <><strong>{name(m.userId)}</strong> sai em {formatDate(m.leavesAt)}. Até lá, o lugar continua ocupado.</> })),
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
