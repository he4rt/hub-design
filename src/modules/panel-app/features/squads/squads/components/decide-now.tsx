import { Link } from 'react-router'
import { Card } from '@/components/ui/card'
import type { MockDb, Project, Squad } from '@/mocks/db'
import { formatDate, offerEndsAt, waitingList } from '@/mocks/squads'
import { canOffer } from '../applications/actions'
import './decide-now.css'

type Item = { key: string; text: React.ReactNode; to?: string }

/**
 * The captain's decisions in one place, on top of Meu squad: what waits for them now and what has a date.
 * The rest of the page is reading; this is the only block that asks for action. Hidden when nothing waits.
 */
export function DecideNow({ state, squad, project, userId }: { state: MockDb; squad: Squad; project: Project | undefined; userId: string }) {
  const name = (id: string) => state.users.find((u) => u.id === id)?.name ?? 'Alguém'
  const base = `/app/squads/${squad.slug}`
  const apps = state.applications.filter((a) => a.projectId === project?.id)
  const pendingApps = apps.filter((a) => a.status === 'pending')
  const toOffer = project ? waitingList(state, project.id).filter((a) => canOffer(state, a.id)) : []
  const offers = apps.filter((a) => a.status === 'offered' && a.offeredAt)
  const deliveries = state.deliveries.filter((d) => d.projectId === project?.id && d.status === 'pending')
  const leaving = state.memberships.filter((m) => m.squadId === squad.id && m.leftAt === null && m.leavesAt && m.userId !== userId)

  const items: Item[] = [
    ...toOffer.map((a) => ({ key: `offer-${a.id}`, text: <>Um lugar abriu: ofereça a <strong>{name(a.userId)}</strong>, a próxima da lista de espera.</>, to: `${base}/applications?application=${a.id}` })),
    ...(pendingApps.length > 0
      ? [{ key: 'apps', text: <>{pendingApps.length === 1 ? '1 candidatura para conferir.' : `${pendingApps.length} candidaturas para conferir.`}</>, to: `${base}/applications` }]
      : []),
    ...(deliveries.length > 0
      ? [{ key: 'deliveries', text: <>{deliveries.length === 1 ? '1 entrega para completar.' : `${deliveries.length} entregas para completar.`}</>, to: `${base}/deliveries` }]
      : []),
    ...offers.map((a) => ({ key: `offered-${a.id}`, text: <><strong>{name(a.userId)}</strong> tem até {formatDate(offerEndsAt(a.offeredAt!))} para confirmar o lugar.</> })),
    ...leaving.map((m) => ({ key: `leaving-${m.id}`, text: <><strong>{name(m.userId)}</strong> sai em {formatDate(m.leavesAt)}. Até lá, o lugar continua ocupado.</> })),
  ]
  if (items.length === 0) return null

  return (
    <Card className="decide-now" aria-label="Decidir agora">
      <h2>Decidir agora</h2>
      <ul>
        {items.map((item) => (
          <li key={item.key}>
            {item.to ? (
              <Link viewTransition to={item.to} className="decide-now__link">
                {item.text}
              </Link>
            ) : (
              <span className="decide-now__text">{item.text}</span>
            )}
          </li>
        ))}
      </ul>
    </Card>
  )
}
