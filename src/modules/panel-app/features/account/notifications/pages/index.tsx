import { useState, useTransition } from 'react'
import { Link, useSearchParams } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useNow } from '@/hooks/use-now'
import { db, useDb, type UserNotification } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { isPending } from '@/mocks/notifications'
import { NotificationItem } from '@/modules/panel-app/components/notification-item'
import { useAccount } from '@/modules/panel-app/hooks/use-account'
import { readAllNotifications, readNotification } from '../actions'
import './index.css'

/** Notifications per page; "Carregar mais" brings the next ones. */
const PAGE_SIZE = 20

const SAMPLE_TITLES = [
  'Sua candidatura ao Checkout foi aceita. Leia o retorno do capitão.',
  'Sua entrega "Aplicar cupom no carrinho" foi devolvida. Leia o motivo.',
  'Abriu um lugar no Checkout para você. Confirme em Minhas candidaturas.',
  'A staff aprovou a extensão de 2 semanas do Checkout.',
]

/** A debug notification for the signed-in member, `minutesAgo` in the past. */
function sample(userId: string, index: number, minutesAgo: number, read: boolean): UserNotification {
  const at = new Date(Date.now() - minutesAgo * 60_000).toISOString()
  return {
    id: crypto.randomUUID(),
    type: 'application-decided',
    notifiableId: userId,
    data: { title: SAMPLE_TITLES[index % SAMPLE_TITLES.length], url: '/app/squads/applications' },
    readAt: read ? at : null,
    createdAt: at,
  }
}

/** The member's full history of notifications, newest first, with the unread ones apart. */
export default function Index() {
  const account = useAccount()
  const userId = account?.id ?? ''
  const all = useDb((s) => s.notifications)
  const now = useNow()
  const [params, setParams] = useSearchParams()
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const filter = params.get('filtro') === 'nao-lidas' ? 'unread' : params.get('filtro') === 'validacao' ? 'validation' : 'all'
  const unreadOnly = filter === 'unread'
  const limit = Math.max(PAGE_SIZE, Number(params.get('limit')) || PAGE_SIZE)

  const mine = (all ?? []).filter((n) => n.notifiableId === userId).toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
  const unread = mine.filter(isPending)
  const validation = mine.filter((n) => n.type === 'validation')
  const shown = unreadOnly ? unread : filter === 'validation' ? validation : mine
  const page = shown.slice(0, limit)
  const hasMore = shown.length > page.length

  useDebugActions('Notificações', [
    { label: 'Criar 1 notificação não lida', run: () => db.set((s) => ({ ...s, notifications: [...s.notifications, sample(userId, 0, 0, false)] })) },
    {
      label: 'Criar 30 notificações (lista longa)',
      run: () => db.set((s) => ({ ...s, notifications: [...s.notifications, ...Array.from({ length: 30 }, (_, i) => sample(userId, i, (i + 1) * 90, i % 3 !== 0))] })),
    },
    { label: 'Esvaziar minhas notificações', run: () => db.set((s) => ({ ...s, notifications: s.notifications.filter((n) => n.notifiableId !== userId) })) },
    { label: 'Marcar todas como lidas', run: () => readAllNotifications(userId) },
    { label: 'Marcar a de outra pessoa (erro esperado)', run: () => readNotification(userId, ['n1', 'n2', 'n3'].find((id) => !mine.some((m) => m.id === id)) ?? 'n1').catch((e) => setError(errorMessage(e))) },
  ])

  /** Changes one parameter in place: no new history entry, no reload, the same data. */
  function setParam(name: string, value: string | null) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value) next.set(name, value)
        else next.delete(name)
        if (name !== 'limit') next.delete('limit')
        return next
      },
      { replace: true, preventScrollReset: true },
    )
  }

  function readAll() {
    setError(null)
    startTransition(async () => {
      try {
        await readAllNotifications(userId)
      } catch (e) {
        setError(errorMessage(e))
      }
    })
  }

  return (
    <div className="notifications-page">
      <PageHeader
        title="Notificações"
        description="Respostas a candidaturas, entregas e pedidos seus."
        actions={
          <Button variant="secondary" loading={pending} disabled={unread.length === 0} onClick={readAll}>
            Marcar todas como lidas
          </Button>
        }
      />
      <FormMessage tone="error">{error}</FormMessage>
      <Tabs value={filter} onValueChange={(v) => setParam('filtro', v === 'unread' ? 'nao-lidas' : v === 'validation' ? 'validacao' : null)}>
        <TabsList variant="segmented" aria-label="Filtrar notificações">
          <TabsTrigger value="all">Todas ({mine.length})</TabsTrigger>
          <TabsTrigger value="unread">Não lidas ({unread.length})</TabsTrigger>
          <TabsTrigger value="validation">Validação ({validation.length})</TabsTrigger>
        </TabsList>
      </Tabs>
      <Card className="notifications-page__card">
        {page.length === 0 ? (
          <div className="notifications-page__empty">
            {filter !== 'all' && mine.length > 0 ? (
              <>
                <p>{unreadOnly ? 'Você leu todas as notificações.' : 'Nenhum aviso da validação por enquanto. Pedidos, prazos e decisões aparecem aqui.'}</p>
                <Button variant="secondary" size="sm" onClick={() => setParam('filtro', null)}>
                  Ver todas
                </Button>
              </>
            ) : (
              <>
                <p>Nenhuma notificação ainda. Quando um capitão ou a staff responder algo seu, aparece aqui.</p>
                <Button asChild variant="secondary" size="sm">
                  <Link to="/app/squads">Explorar squads</Link>
                </Button>
              </>
            )}
          </div>
        ) : (
          <ul className="notifications-page__list" data-more={hasMore || undefined}>
            {page.map((n) => (
              <NotificationItem
                key={n.id}
                notification={n}
                now={now}
                onOpen={() => {
                  if (!n.readAt) readNotification(userId, n.id).catch(() => undefined)
                }}
              />
            ))}
          </ul>
        )}
      </Card>
      {hasMore && (
        <div className="notifications-page__more">
          <Button variant="secondary" onClick={() => setParam('limit', String(limit + PAGE_SIZE))}>
            Carregar mais
          </Button>
        </div>
      )}
    </div>
  )
}
