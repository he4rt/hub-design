import { Link } from 'react-router'
import { formatRelative } from '@/lib/dates'
import type { UserNotification } from '@/mocks/db'
import './notification-item.css'

/**
 * One notification, a link to the screen it tells about. Unread: a dot and stronger text, never a
 * colored border. `onOpen` marks it read; the bell and the notifications page share it.
 */
export function NotificationItem({ notification, now, onOpen }: { notification: UserNotification; now: number; onOpen: () => void }) {
  const unread = !notification.readAt
  return (
    <li className="notification-item" data-unread={unread || undefined}>
      <Link to={notification.data.url} className="notification-item__link" onClick={onOpen}>
        <span className="notification-item__dot" aria-hidden />
        <span className="notification-item__body">
          <span className="notification-item__title">
            {unread && <span className="notification-item__sr">Não lida: </span>}
            {notification.data.title}
          </span>
          <time className="notification-item__time" dateTime={notification.createdAt}>
            {formatRelative(notification.createdAt, now)}
          </time>
        </span>
      </Link>
    </li>
  )
}
