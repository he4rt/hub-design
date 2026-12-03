import { db } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'

/** Reading a notice only marks it read; it never accepts nor finishes what it links to. */
export function markNoticeRead(userId: string, noticeId: string) {
  return mockAction('panel-app.notices.reading.store', { noticeId }, () => {
    const notice = db.get().notices.find((n) => n.id === noticeId && n.userId === userId)
    if (!notice) throw new MockError('Aviso não encontrado.')
    if (notice.readAt) return
    const at = new Date().toISOString()
    db.set((s) => ({ ...s, notices: s.notices.map((n) => (n.id === noticeId ? { ...n, readAt: at } : n)) }))
  })
}

export function markAllNoticesRead(userId: string) {
  return mockAction('panel-app.notices.reading.update', {}, () => {
    const at = new Date().toISOString()
    db.set((s) => ({ ...s, notices: s.notices.map((n) => (n.userId === userId && !n.readAt ? { ...n, readAt: at } : n)) }))
  })
}
