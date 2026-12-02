import { Navigate, useParams } from 'react-router'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { Card } from '@/components/ui/card'
import { useDebugActions } from '@/debug/use-debug-actions'
import { db } from '@/mocks/db'
import { SquadTabs } from '../../components/squad-tabs'
import { useSquadPage } from '../../hooks/use-squad-page'
import { DeliveryReview } from '../components/delivery-review'
import { DeliverySummary } from '../components/delivery-summary'
import '../../components/squad-page.css'

/** One delivery: the pending one for the captain to complete, a decided one to read. */
export default function Show() {
  const { delivery: deliveryId } = useParams()
  const { state, userId, squad, manager, counts } = useSquadPage()
  const delivery = state.deliveries.find((d) => d.id === deliveryId)
  const project = state.projects.find((p) => p.id === delivery?.projectId)
  const issue = state.boardItems.find((i) => i.id === delivery?.boardItemId)?.issue

  useDebugActions('Entrega', [
    { label: 'Entrar como Rafael (capitão)', run: () => db.set((s) => ({ ...s, session: { userId: 'u6' } })) },
    { label: 'Entrar como Ana (não é capitã)', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' } })) },
  ])

  if (!squad || !delivery || project?.squadId !== squad.id) return <NotFound />
  if (!manager) return <Navigate to={`/app/squads/${squad.slug}`} replace />

  return (
    <div className="squad-page">
      <div className="squad-page__head">
        <PageHeader
          path={[{ to: `/app/squads/${squad.slug}`, label: squad.name }, { to: `/app/squads/${squad.slug}/deliveries`, label: 'Entregas' }]}
          kind={issue ? `Tarefa #${issue.number}` : 'Entrega'}
          title={delivery.title}
          status={<StateChip entity="delivery" state={delivery.status} />}
        />
        <SquadTabs squad={squad} manager={manager} counts={counts} />
      </div>
      <Card>
        {delivery.status === 'pending' ? (
          <DeliveryReview key={delivery.id} state={state} delivery={delivery} actorId={userId} />
        ) : (
          <DeliverySummary state={state} delivery={delivery} />
        )}
      </Card>
    </div>
  )
}
