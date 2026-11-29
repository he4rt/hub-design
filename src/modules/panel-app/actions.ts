import { track } from '@/mocks/analytics'
import { db, type MuralReactionType } from '@/mocks/db'
import { assertProfileOwner } from '@/mocks/member-profile'
import { MockError, mockAction } from '@/mocks/mock-action'
import { canPublishMural, isPublished, MURAL_REACTIONS } from '@/modules/panel-app/lib/mural'

/*
 * Actions of the mural that its cards run wherever they show: the mural and the Feed's pinned notice.
 */

/** Shared by account settings and the mural's notification popover. */
/** Refuses an action on the mural from anyone who does not publish on it. */
function assertMuralStaff(userId: string) {
  if (!canPublishMural(db.get().users.find((u) => u.id === userId))) throw new MockError('Só a administração publica no mural.')
}

export function updateMuralNotifications(userId: string, input: { event: boolean; application: boolean }) {
  return mockAction('panel-app.settings.mural-notifications.update', { userId, input }, () => {
    assertProfileOwner(userId)
    db.set((s) => ({ ...s, muralNotificationOptOuts: [
      ...s.muralNotificationOptOuts.filter((o) => o.userId !== userId),
      ...(['event', 'application'] as const).filter((kind) => !input[kind]).map((kind) => ({ userId, kind })),
    ] }))
  })
}

/** Takes a post off the mural; it stays in the internal record, with who did it. */
export function unpublishMuralPost(userId: string, postId: string) {
  return mockAction('panel-app.mural.posts.publication.destroy', { userId, postId }, () => {
    assertMuralStaff(userId)
    const post = db.get().muralPosts.find((p) => p.id === postId)
    if (!post) throw new MockError('Este post não existe mais.')
    if (post.unpublishedAt) throw new MockError('Este post já foi despublicado.')
    const now = new Date().toISOString()
    db.set((state) => ({
      ...state,
      muralPosts: state.muralPosts.map((p) => (p.id === postId ? { ...p, pinnedAt: null, unpublishedAt: now, unpublishedBy: userId } : p)),
    }))
    track('mural_post_unpublished', { postId, kind: post.kind })
    return { unpublishedAt: now }
  })
}

/** Only notices are pinned: they open the mural and the Feed. */
export function setMuralPostPinned(userId: string, postId: string, pinned: boolean) {
  return mockAction(pinned ? 'panel-app.mural.posts.pin.store' : 'panel-app.mural.posts.pin.destroy', { userId, postId }, () => {
    assertMuralStaff(userId)
    const post = db.get().muralPosts.find((p) => p.id === postId)
    if (!post) throw new MockError('Este post não existe mais.')
    if (post.kind !== 'notice') throw new MockError('Só comunicados ficam fixados.')
    if (pinned && !isPublished(post, Date.now())) throw new MockError('Publique o comunicado antes de fixá-lo.')
    const pinnedAt = pinned ? new Date().toISOString() : null
    db.set((state) => ({ ...state, muralPosts: state.muralPosts.map((p) => (p.id === postId ? { ...p, pinnedAt } : p)) }))
    track('mural_post_pinned', { postId, pinned })
    return { pinnedAt }
  })
}

/** Marks a reaction or takes it back; a member may mark more than one on the same post. */
export function toggleMuralReaction(userId: string, postId: string, type: MuralReactionType) {
  return mockAction('panel-app.mural.posts.reactions.store', { userId, postId, type }, () => {
    if (!MURAL_REACTIONS.some((r) => r.value === type)) throw new MockError('Escolha uma reação válida.')
    const post = db.get().muralPosts.find((p) => p.id === postId)
    if (!post || !isPublished(post, Date.now())) throw new MockError('Este post não está mais no mural.')
    const had = post.reactions.some((r) => r.userId === userId && r.type === type)
    const reactions = had
      ? post.reactions.filter((r) => !(r.userId === userId && r.type === type))
      : [...post.reactions, { userId, type, createdAt: new Date().toISOString() }]
    db.set((state) => ({ ...state, muralPosts: state.muralPosts.map((p) => (p.id === postId ? { ...p, reactions } : p)) }))
    track('mural_reaction_toggled', { postId, type, on: !had })
    return { on: !had }
  })
}

export function addEventToCalendar(userId: string, postId: string, app: CalendarApp) {
  return mockAction('panel-app.mural.posts.calendar.store', { userId, postId, app }, () => {
    const post = db.get().muralPosts.find((p) => p.id === postId)
    if (!post || post.kind !== 'event' || !isPublished(post, Date.now())) throw new MockError('Este evento não está disponível.')
    if (!['google', 'outlook', 'office365', 'apple', 'ics'].includes(app)) throw new MockError('Escolha uma agenda válida.')
    track('mural_event_added_to_calendar', { postId, app })
    return null
  })
}

/** Which calendar the member chose for an event. */
export type CalendarApp = 'google' | 'outlook' | 'office365' | 'apple' | 'ics'
