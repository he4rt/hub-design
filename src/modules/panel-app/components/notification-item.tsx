import { Link } from 'react-router'
import { formatRelative } from '@/lib/dates'
import type { UserNotification } from '@/mocks/db'
import { isPending } from '@/mocks/notifications'
import './notification-item.css'

/**
 * One notification, a link to the screen it tells about. Unread: a dot and stronger text, never a
 * colored border; one whose subject is gone is dimmed. `onOpen` marks it read; the bell and the
 * notifications page share it.
 */
export function NotificationItem({ notification, now, onOpen }: { notification: UserNotification; now: number; onOpen: () => void }) {
  const unread = isPending(notification)
  const expired = !!notification.data.expiredAt
  return (
    <li className="notification-item" data-unread={unread || undefined} data-expired={expired || undefined}>
      <Link to={notification.data.url} className="notification-item__link" onClick={onOpen}>
        <span className="notification-item__dot" aria-hidden />
        <span className="notification-item__body">
          <span className="notification-item__title">
            {unread && <span className="notification-item__sr">Não lida: </span>}
            {notification.data.title}
          </span>
          {/* What a validation notification announced may be gone, such as an offer that went to someone else. */}
          {expired && <span className="notification-item__time">Não está mais disponível.</span>}
          <time className="notification-item__time" dateTime={notification.createdAt}>
            {formatRelative(notification.createdAt, now)}
          </time>
        </span>
      </Link>
    </li>
  )
}
