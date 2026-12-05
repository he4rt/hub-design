import { track } from '@/mocks/analytics'
import { db, type NotificationType } from '@/mocks/db'
import { assertProfileOwner } from '@/mocks/member-profile'
import { MockError, mockAction } from '@/mocks/mock-action'
import { NOTIFICATION_PREFERENCES } from '@/mocks/notifications'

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

/**
 * Turns the bell notice of each kind on or off (`true` is on, the default). Only the kinds in
 * NOTIFICATION_PREFERENCES change; the others, such as the staff's decisions about the person, never turn off.
 */
export function updateNotificationPreferences(userId: string, input: Record<string, boolean>) {
  return mockAction('panel-app.settings.notification-preferences.update', { userId, input }, () => {
    assertProfileOwner(userId)
    const known = new Set<string>(NOTIFICATION_PREFERENCES.map((p) => p.key))
    const unknown = Object.keys(input).find((key) => !known.has(key))
    if (unknown) throw new MockError('Este aviso é obrigatório e não pode ser desligado.')
    const off = new Set(db.get().notificationOptOuts.filter((o) => o.userId === userId).map((o) => o.preference))
    for (const [key, on] of Object.entries(input)) {
      if (on) off.delete(key)
      else off.add(key)
    }
    db.set((s) => ({
      ...s,
      notificationOptOuts: [...s.notificationOptOuts.filter((o) => o.userId !== userId), ...[...off].map((preference) => ({ userId, preference }))],
    }))
    track('notification_preferences_updated', { turnedOff: [...off].sort() })
    return { turnedOff: [...off] }
  })
}
