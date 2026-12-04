import { db, type NotificationType } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'

/** How many notifications the bell lists; the page has the full history. */
export const BELL_SIZE = 3

/** Opening a notification marks it read. Only its own user reads it. */
export function readNotification(userId: string, notificationId: string) {
  return mockAction('panel-app.notifications.update', { notificationId }, () => {
    const notification = db.get().notifications.find((n) => n.id === notificationId)
    if (!notification || notification.notifiableId !== userId) throw new MockError('Notificação não encontrada.')
    if (notification.readAt) return
    const now = new Date().toISOString()
    db.set((s) => ({ ...s, notifications: s.notifications.map((n) => (n.id === notificationId ? { ...n, readAt: now } : n)) }))
  })
}

/** "Marcar todas como lidas": every unread notification of the user, or only those of one `type`. */
export function readAllNotifications(userId: string, type?: NotificationType) {
  return mockAction('panel-app.notifications.read-all.store', { type }, () => {
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      notifications: s.notifications.map((n) => (n.notifiableId === userId && !n.readAt && (!type || n.type === type) ? { ...n, readAt: now } : n)),
    }))
  })
}
