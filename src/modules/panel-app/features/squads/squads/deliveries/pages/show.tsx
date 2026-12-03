import { ChevronLeft } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { useDebugActions } from '@/debug/use-debug-actions'
import { db } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import { useSquadPage } from '../../hooks/use-squad-page'
import { onlyCaptain } from '../actions'
import { names } from '../lib/people'
import { DeliveryReview } from '../components/delivery-review'
import { DeliverySummary } from '../components/delivery-summary'
import '../../components/squad-page.css'
import '../components/delivery-review.css'

/** One delivery: the pending one for the captain to complete, a decided one to read. */
export default function Show() {
  const { delivery: deliveryId } = useParams()
  const { state, userId, squad, manager } = useSquadPage()
  const delivery = state.deliveries.find((d) => d.id === deliveryId)
  const project = state.projects.find((p) => p.id === delivery?.projectId)
  const issue = state.boardItems.find((i) => i.id === delivery?.boardItemId)?.issue

  useDebugActions('Entrega', [
    { label: 'Entrar como Rafael (capitão)', run: () => db.set((s) => ({ ...s, session: { userId: 'u6' } })) },
    { label: 'Entrar como Ana (não é capitã)', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' } })) },
    ...(delivery
      ? [
          {
            label: 'Pôr esta entrega como pendente, sem a parte de ninguém',
            run: () => db.set((s) => ({ ...s, deliveries: s.deliveries.map((d) => (d.id === delivery.id ? { ...d, status: 'pending' as const, decidedAt: null, decidedBy: null, credits: d.credits.map((c) => ({ ...c, part: '' })) } : d)) })),
          },
          {
            label: 'Pôr esta entrega como pendente, faltando só a última parte',
            run: () => db.set((s) => ({ ...s, deliveries: s.deliveries.map((d) => (d.id === delivery.id ? { ...d, status: 'pending' as const, decidedAt: null, decidedBy: null, credits: d.credits.map((c, i, all) => ({ ...c, part: i === all.length - 1 ? '' : c.part || 'Implementou a regra do cupom e os testes.' })) } : d)) })),
          },
          {
            label: 'Pôr esta entrega como pendente, com todas as partes (merge de outra pessoa)',
            run: () => db.set((s) => ({ ...s, deliveries: s.deliveries.map((d) => (d.id === delivery.id ? { ...d, status: 'pending' as const, decidedAt: null, decidedBy: null, credits: d.credits.map((c) => ({ ...c, part: c.part || 'Implementou a regra do cupom e os testes.' })) } : d)) })),
          },
          {
            label: 'Pôr uma devolução anterior no histórico',
            run: () => db.set((s) => ({ ...s, deliveries: s.deliveries.map((d) => (d.id === delivery.id ? { ...d, returnedReason: 'Faltaram os testes do cupom expirado.', decisions: [...(d.decisions ?? []), { id: crypto.randomUUID(), decision: 'returned' as const, actorId: 'u6', reason: 'Faltaram os testes do cupom expirado.', at: new Date(Date.now() - 86_400_000).toISOString() }] } : d)) })),
          },
        ]
      : []),
  ])

  if (!squad || !delivery || project?.squadId !== squad.id) return <NotFound />
  if (!manager) return <Navigate to={`/app/squads/${squad.slug}`} replace />

  // One line with why the delivery waits, or when it was decided.
  const captainId = squad.captainId
  const missing = delivery.credits.filter((c) => !c.part).map((c) => state.users.find((u) => u.id === c.userId)?.name ?? '?')
  const status = delivery.status !== 'pending'
    ? `${delivery.status === 'accepted' ? 'Aceita' : 'Devolvida'} em ${formatDate(delivery.decidedAt ?? delivery.createdAt)}.`
    : project?.status !== 'active'
      ? 'O projeto não está ativo.'
      : missing.length > 0
        ? `Falta a parte de ${names(missing)}.`
        : onlyCaptain(captainId, delivery.credits)
          ? 'PR seu, ainda sem a aprovação de outra pessoa do time.'
          : 'O merge não foi feito por você. Confira e decida.'

  return (
    <div className="squad-page">
      <div className="squad-page__head">
        <Link viewTransition to={`/app/squads/${squad.slug}/deliveries`} className="delivery-back">
          <ChevronLeft size={16} aria-hidden />
          Entregas para revisar
        </Link>
        <PageHeader
          kind={`${issue ? `Tarefa #${issue.number}` : 'Entrega'}${project ? ` do projeto ${project.name}` : ''}`}
          title={delivery.title}
          status={<StateChip entity="delivery" state={delivery.status} />}
          description={status}
        />
      </div>
      {delivery.status === 'pending' ? (
        <DeliveryReview key={delivery.id} state={state} delivery={delivery} actorId={userId} />
      ) : (
        <DeliverySummary state={state} delivery={delivery} />
      )}
    </div>
  )
}
