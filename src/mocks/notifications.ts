import { db, type MockDb, type NotificationData, type NotificationType } from './db'

/**
 * Sends a notification to a user, like Laravel's `$user->notify()` with the database channel. Call it
 * inside an action's handler, after the change it tells about: it runs on the API, in the same write.
 * `data.title` is the pt-BR sentence the bell shows and `data.url` the screen it opens.
 */
export function notify(userId: string, type: NotificationType, data: NotificationData) {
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
      title: `Sua candidatura ao ${project?.name ?? 'projeto'} foi encerrada: o projeto acabou.`,
      url: '/app/squads/applications',
    })
  }
}
