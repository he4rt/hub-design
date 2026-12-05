import { logActivity } from '@/mocks/activity'
import { track } from '@/mocks/analytics'
import { db, type MockDb, type Removal } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { notify } from '@/mocks/notifications'
import { isStaff, requireText } from '@/mocks/squads'

function staff(actorId: string) {
  if (!isStaff(db.get().users.find((u) => u.id === actorId))) throw new MockError('Só a staff faz isso.')
}

/** The author reads the reason, so it is required, long enough to explain and moderated like any text. */
function removal(actorId: string, reason: string): Removal {
  const text = requireText(reason, 20, 'Explique o motivo em pelo menos 20 caracteres. O autor vai ler.', 'reason')
  return { reason: text, removedBy: actorId, removedAt: new Date().toISOString() }
}

/** The staff takes a publication down: gone for every member; the author sees it removed, with the reason. */
export function removePost(actorId: string, postId: string, reason: string) {
  return mockAction('panel-admin.posts.destroy', { actorId, postId, reason }, () => {
    staff(actorId)
    const post = db.get().feedPosts.find((p) => p.id === postId)
    if (!post || post.deletedAt) throw new MockError('Esta publicação já saiu do Feed.')
    const removed = removal(actorId, reason)
    db.set((s) => ({
      ...s,
      feedPosts: s.feedPosts.map((p) => (p.id === postId ? { ...p, deletedAt: removed.removedAt, removal: removed } : p)),
    }))
    logActivity(actorId, 'feed.post-removed', 'feed_post', postId, removed.reason)
    track('feed_post_removed', { postId })
    return removed
  })
}

/** Same for a comment: it leaves the conversation; its author sees it removed, with the reason. */
export function removeComment(actorId: string, commentId: string, reason: string) {
  return mockAction('panel-admin.posts.comments.destroy', { actorId, commentId, reason }, () => {
    staff(actorId)
    const comment = db.get().feedComments.find((c) => c.id === commentId)
    if (!comment || comment.deletedAt) throw new MockError('Este comentário já saiu do Feed.')
    const removed = removal(actorId, reason)
    db.set((s) => ({
      ...s,
      feedComments: s.feedComments.map((c) => (c.id === commentId ? { ...c, deletedAt: removed.removedAt, removal: removed } : c)),
    }))
    logActivity(actorId, 'feed.comment-removed', 'feed_comment', commentId, removed.reason)
    track('feed_comment_removed', { commentId })
    return removed
  })
}

/** Why a removed publication or comment cannot come back, or null. Shared with the screen, which hides the button. */
export function restoreBlocker(state: MockDb, target: { kind: 'post' | 'comment'; id: string }): string | null {
  const item = target.kind === 'post' ? state.feedPosts.find((p) => p.id === target.id) : state.feedComments.find((c) => c.id === target.id)
  if (!item || !item.removal) return 'Só volta o que a moderação removeu.'
  const author = state.users.find((u) => u.id === item.userId)
  if (!author || author.deletedAt) return 'A conta de quem escreveu foi excluída. O texto não volta.'
  if ('postId' in item) {
    const post = state.feedPosts.find((p) => p.id === item.postId)
    if (!post || post.deletedAt) return 'A publicação deste comentário não está mais no Feed.'
  }
  return null
}

/**
 * The staff gives back what it removed, as it was. The removal and its reason stay in the activity log, and the
 * author hears it in the bell (a decision about them, so it never turns off).
 */
function restore(actorId: string, target: { kind: 'post' | 'comment'; id: string }) {
  staff(actorId)
  const state = db.get()
  const blocker = restoreBlocker(state, target)
  if (blocker) throw new MockError(blocker)
  if (target.kind === 'post') {
    const post = state.feedPosts.find((p) => p.id === target.id)!
    db.set((s) => ({ ...s, feedPosts: s.feedPosts.map((p) => (p.id === target.id ? { ...p, deletedAt: null, removal: null } : p)) }))
    logActivity(actorId, 'feed.post-restored', 'feed_post', target.id, post.removal!.reason)
    notify(post.userId, 'moderation-restored', { title: 'Sua publicação voltou ao Feed. A moderação desfez a remoção.', url: '/app' })
    track('feed_post_restored', { postId: target.id })
  } else {
    const comment = state.feedComments.find((c) => c.id === target.id)!
    db.set((s) => ({ ...s, feedComments: s.feedComments.map((c) => (c.id === target.id ? { ...c, deletedAt: null, removal: null } : c)) }))
    logActivity(actorId, 'feed.comment-restored', 'feed_comment', target.id, comment.removal!.reason)
    notify(comment.userId, 'moderation-restored', { title: 'Seu comentário voltou ao Feed. A moderação desfez a remoção.', url: '/app' })
    track('feed_comment_restored', { commentId: target.id })
  }
}

export function restorePost(actorId: string, postId: string) {
  return mockAction('panel-admin.posts.restoration.store', { actorId, postId }, () => restore(actorId, { kind: 'post', id: postId }))
}

export function restoreComment(actorId: string, commentId: string) {
  return mockAction('panel-admin.posts.comments.restoration.store', { actorId, commentId }, () => restore(actorId, { kind: 'comment', id: commentId }))
}
