import { db, type MockDb, type NotificationData, type NotificationType, type UserNotification } from './db'

/**
 * What a member can turn off in Configurações › Notificações (docs/notificacoes-e-ajuda.md). Every type not listed
 * here is mandatory: a decision of the staff about the person, and the validation notices, never turn off.
 */
export const NOTIFICATION_PREFERENCES = [
  { key: 'invitation', label: 'Convite para ser capitão', description: 'Quando a staff convida você para conduzir um squad.', types: ['captain-invited'] },
  { key: 'application', label: 'Candidaturas', description: 'Respostas às suas candidaturas, lugar oferecido e continuação no projeto novo.', types: ['application-decided', 'seat-offered', 'project-continued'] },
  { key: 'inactivity', label: 'Inatividade', description: 'A mensagem do capitão quando você está sem atividade no projeto.', types: ['inactivity-message'] },
  { key: 'delivery', label: 'Entregas', description: 'Quando uma entrega sua é aceita ou devolvida.', types: ['delivery-decided'] },
  { key: 'staff-request', label: 'Pedidos à staff', description: 'A resposta da staff aos pedidos de encerramento e de prazo do seu projeto.', types: ['request-decided'] },
] as const satisfies readonly { key: string; label: string; description: string; types: readonly NotificationType[] }[]

export type NotificationPreference = (typeof NOTIFICATION_PREFERENCES)[number]['key']

/** The notices that never turn off, with the reason the screen gives. */
export const MANDATORY_NOTICES = [
  'Decisões da staff sobre você: mudança de squad, papel, moderação do que você publicou.',
  'Avisos da validação: pedidos, prazos e decisões.',
  'Segurança da conta.',
] as const

/** Whether the member turned the notice of this type off. A mandatory type never does. */
export function isTurnedOff(state: MockDb, userId: string, type: NotificationType): boolean {
  const preference = NOTIFICATION_PREFERENCES.find((p) => (p.types as readonly string[]).includes(type))
  return !!preference && (state.notificationOptOuts ?? []).some((o) => o.userId === userId && o.preference === preference.key)
}

/**
 * Sends a notification to a user, like Laravel's `$user->notify()` with the database channel. Call it
 * inside an action's handler, after the change it tells about: it runs on the API, in the same write.
 * `data.title` is the pt-BR sentence the bell shows and `data.url` the screen it opens.
 */
export function notify(userId: string, type: NotificationType, data: NotificationData) {
  if (isTurnedOff(db.get(), userId, type)) return
  const notification = { id: crypto.randomUUID(), type, notifiableId: userId, data, readAt: null, createdAt: new Date().toISOString() }
  db.set((s) => ({ ...s, notifications: [...(s.notifications ?? []), notification] }))
}

/**
 * A delivery accepted or returned: everyone credited in it hears it, except whoever decided. The link
 * is Meu squad, where the member reads their deliveries (the delivery page is the captain's).
 */
export function notifyDeliveryDecided(deliveryId: string, actorId: string) {
  const state = db.get()
  const delivery = state.deliveries.find((d) => d.id === deliveryId)
  const project = state.projects.find((p) => p.id === delivery?.projectId)
  const squad = state.squads.find((s) => s.id === project?.squadId)
  if (!delivery || !squad || delivery.status === 'pending') return
  const title = delivery.status === 'accepted'
    ? `Sua entrega "${delivery.title}" foi aceita.`
    : `Sua entrega "${delivery.title}" foi devolvida. Leia o motivo.`
  for (const userId of new Set(delivery.credits.map((c) => c.userId))) {
    if (userId !== actorId) notify(userId, 'delivery-decided', { title, url: `/app/squads/${squad.slug}` })
  }
}

/**
 * Ending a project ends its open applications without a decision: each applicant hears it. Call it
 * with the state from before the project closed.
 */
export function notifyEndedApplications(before: MockDb, projectId: string) {
  const project = before.projects.find((p) => p.id === projectId)
  const ended = new Set(db.get().applications.filter((a) => a.projectId === projectId && a.status === 'ended').map((a) => a.id))
  for (const app of before.applications) {
    if (app.status === 'ended' || !ended.has(app.id)) continue
    notify(app.userId, 'application-decided', {
      title: `Sua candidatura ao ${project?.name ?? 'projeto'} virou "Projeto encerrado": o projeto terminou antes da decisão. O seu teste de entrada continua valendo.`,
      url: '/app/squads/applications',
    })
  }
}

/**
 * A validation notification (R4), sent once per event and recipient: `key` names the event and its
 * target, so repeating an action never notifies twice. Reading it does not accept nor finish anything.
 */
export function notifyOnce(userId: string, key: string, title: string, body: string, url: string) {
  if (db.get().notifications.some((n) => n.notifiableId === userId && n.data.key === key)) return
  notify(userId, 'validation', { title, body, url, key })
}

/** What a notification announced is gone (an offer that went to someone else): keep it, but not as pending. */
export function expireNotifications(match: (key: string) => boolean) {
  const at = new Date().toISOString()
  db.set((s) => ({
    ...s,
    notifications: s.notifications.map((n) => (n.data.key && match(n.data.key) && !n.data.expiredAt ? { ...n, data: { ...n.data, expiredAt: at } } : n)),
  }))
}

/** Unread and still about something that exists: what the bell counts. */
export function isPending(notification: UserNotification) {
  return !notification.readAt && !notification.data.expiredAt
}

/** The staff that decides validator requests: the super admin and whoever they qualified. */
export function approvers(state: MockDb): string[] {
  return state.users.filter((u) => u.role === 'super-admin' || (u.role === 'admin' && u.approvesValidators)).map((u) => u.id)
}
