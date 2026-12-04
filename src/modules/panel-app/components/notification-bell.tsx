import { Bell } from 'lucide-react'
import { useState, useTransition } from 'react'
import { Link } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useNow } from '@/hooks/use-now'
import { useDb } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { isPending } from '@/mocks/notifications'
import { BELL_SIZE, readAllNotifications, readNotification } from '@/modules/panel-app/features/account/notifications/actions'
import { NotificationItem } from './notification-item'
import './notification-bell.css'

/**
 * The bell of the sidebar's footer (at the top on a phone): the unread count, and a popover with the
 * latest notifications. Opening one marks it read and goes to its screen.
 */
export function NotificationBell({ userId }: { userId: string }) {
  const all = useDb((s) => s.notifications)
  const now = useNow()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const mine = (all ?? []).filter((n) => n.notifiableId === userId).toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
  const unread = mine.filter(isPending).length
  const label = unread > 0 ? `Notificações, ${unread} não ${unread === 1 ? 'lida' : 'lidas'}` : 'Notificações'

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
    <Popover open={open} onOpenChange={(next) => { setOpen(next); setError(null) }}>
      <PopoverTrigger asChild>
        {/* Same native icon button as the other controls of the side navigation. */}
        <button type="button" className="sidebar-nav__icon notification-bell" aria-label={label} title="Notificações">
          <Bell size={18} aria-hidden />
          {unread > 0 && (
            <Badge variant="count" className="notification-bell__count" aria-hidden>
              {unread > 99 ? '99+' : unread}
            </Badge>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent side="top" align="start" className="notification-bell__popover" aria-label="Notificações">
        <header className="notification-bell__head">
          <h2 className="notification-bell__title">Notificações</h2>
          {unread > 0 && <span className="notification-bell__unread">{unread} não {unread === 1 ? 'lida' : 'lidas'}</span>}
        </header>
        {mine.length === 0 ? (
          <p className="notification-bell__empty">Nada novo por aqui. Quando um capitão, um validador ou a staff responder algo seu, aparece aqui.</p>
        ) : (
          <ul className="notification-bell__list">
            {mine.slice(0, BELL_SIZE).map((n) => (
              <NotificationItem
                key={n.id}
                notification={n}
                now={now}
                onOpen={() => {
                  setOpen(false)
                  if (!n.readAt) readNotification(userId, n.id).catch(() => undefined)
                }}
              />
            ))}
          </ul>
        )}
        {error && <FormMessage tone="error">{error}</FormMessage>}
        <footer className="notification-bell__foot">
          <Button variant="ghost" size="sm" loading={pending} disabled={unread === 0} onClick={readAll}>
            Marcar todas como lidas
          </Button>
          <Button asChild variant="secondary" size="sm">
            <Link to="/app/notifications" onClick={() => setOpen(false)}>
              Ver todas
            </Link>
          </Button>
        </footer>
      </PopoverContent>
    </Popover>
  )
}
