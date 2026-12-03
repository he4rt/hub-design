import { db, newId, type MockDb } from './db'

/**
 * Notices inside the Hub (R4): one per event and recipient. `key` names the event and its target,
 * so repeating an action never notifies twice. Reading does not accept nor finish anything.
 */
export function notify(userId: string, key: string, title: string, body: string, href: string) {
  db.set((s) => {
    if (s.notices.some((n) => n.userId === userId && n.key === key)) return s
    const notice = { id: newId(), userId, key, title, body, href, createdAt: new Date().toISOString(), readAt: null, expiredAt: null }
    return { ...s, notices: [...s.notices, notice] }
  })
}

/** What a notice announced is gone (an offer that went to someone else): keep it, but not as pending. */
export function expireNotices(match: (key: string) => boolean) {
  const at = new Date().toISOString()
  db.set((s) => ({ ...s, notices: s.notices.map((n) => (match(n.key) && !n.expiredAt ? { ...n, expiredAt: at } : n)) }))
}

/** The staff that decides validator requests: the super admin and whoever they qualified. */
export function approvers(state: MockDb): string[] {
  return state.users.filter((u) => u.role === 'super-admin' || (u.role === 'admin' && u.approvesValidators)).map((u) => u.id)
}

export function unreadNotices(state: MockDb, userId: string | undefined): number {
  return state.notices.filter((n) => n.userId === userId && !n.readAt && !n.expiredAt).length
}
