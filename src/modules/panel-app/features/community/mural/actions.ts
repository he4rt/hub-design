import { track } from '@/mocks/analytics'
import { db, newId, type MuralPost, type MuralPostContent } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { canPublishMural, isPublished } from '@/modules/panel-app/lib/mural'
import { findBlockedTerm } from '@/lib/moderation'

/** Refuses an action on the mural from anyone who does not publish on it. */
function assertMuralStaff(userId: string) {
  if (!canPublishMural(db.get().users.find((u) => u.id === userId))) throw new MockError('Só a administração publica no mural.')
}

export const TITLE_MAX = 120
export const BODY_MAX = 2000

/** How the staff sends a post: to members now, at a set time, or kept as a draft. */
export type Publication = { mode: 'now' } | { mode: 'schedule'; publishAt: string } | { mode: 'draft' }

const isUrl = (value: string) => /^https?:\/\/\S+$/.test(value)
const isLink = (value: string) => /^\/(?![/\\])[^\s\\]*$/.test(value) || isUrl(value)
const validDate = (iso: string | null) => !!iso && !Number.isNaN(Date.parse(iso))

/** The first problem of a post's content, with the field it belongs to; null when it can be published. */
export function validateContent(content: MuralPostContent): { message: string; field: string } | null {
  if (!['news', 'notice', 'application', 'event'].includes(content.kind)) return { message: 'Escolha um tipo válido.', field: 'kind' }
  const title = content.title.trim()
  if (!title) return { message: 'Escreva um título.', field: 'title' }
  if (title.length > TITLE_MAX) return { message: `O título passa de ${TITLE_MAX} caracteres.`, field: 'title' }
  const body = content.body.trim()
  if (!body) {
    const what = content.kind === 'application' ? 'Escreva os critérios.' : content.kind === 'event' ? 'Escreva a descrição.' : 'Escreva o texto.'
    return { message: what, field: 'body' }
  }
  if (body.length > BODY_MAX) return { message: `O texto passa de ${BODY_MAX} caracteres.`, field: 'body' }
  if (findBlockedTerm(`${title} ${body}`)) return { message: 'Revise o texto: ele contém linguagem ofensiva.', field: 'body' }
  if (content.kind === 'news' && content.linkUrl && !isLink(content.linkUrl)) {
    return { message: 'O link precisa começar com https:// ou ser um caminho do Hub.', field: 'linkUrl' }
  }
  if (content.kind === 'application') {
    const project = db.get().projects.find((p) => p.id === content.projectId)
    if (!project) return { message: 'Escolha o projeto.', field: 'projectId' }
    if (!validDate(content.opensAt)) return { message: 'Informe a abertura.', field: 'opensAt' }
    if (!validDate(content.closesAt)) return { message: 'Informe o encerramento.', field: 'closesAt' }
    if (Date.parse(content.closesAt!) <= Date.parse(content.opensAt!)) return { message: 'O encerramento vem depois da abertura.', field: 'closesAt' }
  }
  if (content.kind === 'event') {
    if (!validDate(content.startsAt)) return { message: 'Informe a data e a hora.', field: 'startsAt' }
    const minutes = content.durationMinutes ?? 0
    if (!Number.isInteger(minutes) || minutes < 15 || minutes > 720) return { message: 'A duração vai de 15 minutos a 12 horas.', field: 'durationMinutes' }
    const place = content.place
    if (!place || !['online', 'in-person'].includes(place.mode)) return { message: 'Informe onde acontece.', field: 'place' }
    if (place.mode === 'online' && !isUrl(place.url)) return { message: 'O link do evento precisa começar com https://.', field: 'placeUrl' }
    if (place.mode === 'in-person' && (!place.venue.trim() || !place.address.trim() || !place.city.trim() || !/^[A-Z]{2}$/.test(place.uf))) {
      return { message: 'Informe o local, o endereço, a cidade e a UF.', field: 'place' }
    }
    if (content.recordingUrl && !isUrl(content.recordingUrl)) return { message: 'O link da gravação precisa começar com https://.', field: 'recordingUrl' }
  }
  return null
}

/** Keeps only the fields of the post's kind, trimmed. */
function clean(content: MuralPostContent): MuralPostContent {
  const { kind } = content
  return {
    kind,
    title: content.title.trim(),
    body: content.body.trim(),
    linkUrl: kind === 'news' ? content.linkUrl?.trim() || null : null,
    projectId: kind === 'application' ? content.projectId : null,
    opensAt: kind === 'application' ? new Date(content.opensAt!).toISOString() : null,
    closesAt: kind === 'application' ? new Date(content.closesAt!).toISOString() : null,
    startsAt: kind === 'event' ? new Date(content.startsAt!).toISOString() : null,
    durationMinutes: kind === 'event' ? content.durationMinutes : null,
    place: kind === 'event' ? content.place : null,
    recordingUrl: kind === 'event' ? content.recordingUrl?.trim() || null : null,
  }
}

function checked(content: MuralPostContent): MuralPostContent {
  const problem = validateContent(content)
  if (problem) throw new MockError(problem.message, problem.field)
  return clean(content)
}

function publishAtOf(publication: Publication, now: string): string | null {
  if (publication.mode === 'draft') return null
  if (publication.mode === 'now') return now
  if (!validDate(publication.publishAt) || Date.parse(publication.publishAt) <= Date.parse(now)) {
    throw new MockError('Escolha uma data e hora no futuro para agendar.', 'publishAt')
  }
  return new Date(publication.publishAt).toISOString()
}

/** Publishes a post as He4rt Developers, schedules it or keeps it as a draft. */
export function storeMuralPost(userId: string, content: MuralPostContent, publication: Publication) {
  return mockAction('panel-app.mural.posts.store', { userId, content, publication }, () => {
    assertMuralStaff(userId)
    const fields = checked(content)
    const now = new Date().toISOString()
    const publishAt = publishAtOf(publication, now)
    const post: MuralPost = {
      ...fields,
      id: newId(),
      pinnedAt: null,
      createdBy: userId,
      createdAt: now,
      publishedBy: publishAt ? userId : null,
      publishAt,
      editedAt: null,
      unpublishedAt: null,
      unpublishedBy: null,
      revisions: [],
      reactions: [],
    }
    db.set((state) => ({ ...state, muralPosts: [...state.muralPosts, post] }))
    if (publishAt) track('mural_post_published', { postId: post.id, kind: post.kind, scheduled: publication.mode === 'schedule', notificationMode: 'simulation' })
    return { id: post.id, publishAt }
  })
}

/** Whether an edit moves an event or changes its link: then the staff decides whether to warn members. */
export function changesEventSchedule(before: MuralPostContent, after: MuralPostContent): boolean {
  if (before.kind !== 'event' || after.kind !== 'event') return false
  const location = (c: MuralPostContent) => (c.place?.mode === 'online' ? c.place.url : JSON.stringify([c.place?.venue, c.place?.address, c.place?.city, c.place?.uf]))
  return Date.parse(before.startsAt ?? '') !== Date.parse(after.startsAt ?? '') || before.durationMinutes !== after.durationMinutes || location(before) !== location(after)
}

/**
 * Edits a post and keeps the text it replaced. A published post shows "editado"; when a published
 * event changes its date, time or link, `notifyMembers` says whether members are warned.
 */
export function updateMuralPost(userId: string, postId: string, content: MuralPostContent, notifyMembers: boolean | null) {
  return mockAction('panel-app.mural.posts.update', { userId, postId, content, notifyMembers }, () => {
    assertMuralStaff(userId)
    const post = db.get().muralPosts.find((p) => p.id === postId)
    if (!post) throw new MockError('Este post não existe mais.')
    if (content.kind !== post.kind) throw new MockError('O tipo de um post não muda. Crie um post novo.')
    const fields = checked(content)
    const now = new Date().toISOString()
    const published = isPublished(post, Date.now())
    const moved = published && changesEventSchedule(post, fields)
    if (moved && notifyMembers === null) throw new MockError('Escolha se quem recebeu o evento será avisado da mudança.', 'notifyMembers')
    const { revisions, reactions, ...rest } = post
    const previous: MuralPostContent = {
      kind: rest.kind, title: rest.title, body: rest.body, linkUrl: rest.linkUrl, projectId: rest.projectId,
      opensAt: rest.opensAt, closesAt: rest.closesAt, startsAt: rest.startsAt, durationMinutes: rest.durationMinutes,
      place: rest.place, recordingUrl: rest.recordingUrl,
    }
    const next: MuralPost = {
      ...post,
      ...fields,
      reactions,
      editedAt: published ? now : post.editedAt,
      revisions: [...revisions, { content: previous, editedBy: userId, replacedAt: now, notifiedMembers: moved ? notifyMembers : null }],
    }
    db.set((state) => ({ ...state, muralPosts: state.muralPosts.map((p) => (p.id === postId ? next : p)) }))
    track('mural_post_updated', { postId, kind: post.kind, notifiedMembers: moved ? notifyMembers : null })
    return { editedAt: next.editedAt }
  })
}

/** Publishes a draft or an unpublished post now, or schedules it. */
export function publishMuralPost(userId: string, postId: string, publication: Publication) {
  return mockAction('panel-app.mural.posts.publication.store', { userId, postId, publication }, () => {
    assertMuralStaff(userId)
    const post = db.get().muralPosts.find((p) => p.id === postId)
    if (!post) throw new MockError('Este post não existe mais.')
    if (isPublished(post, Date.now())) throw new MockError('Este post já está no mural.')
    const fields = checked(post)
    const now = new Date().toISOString()
    const publishAt = publishAtOf(publication, now)
    db.set((state) => ({
      ...state,
      muralPosts: state.muralPosts.map((p) =>
        p.id === postId ? { ...p, ...fields, publishAt, publishedBy: publishAt ? userId : null, unpublishedAt: null, unpublishedBy: null } : p,
      ),
    }))
    if (publishAt) track('mural_post_published', { postId, kind: post.kind, scheduled: publication.mode === 'schedule', notificationMode: 'simulation' })
    return { publishAt }
  })
}

/** The member opened the mural: the dot on its sidebar item goes away. */
export function markMuralSeen(userId: string) {
  return mockAction('panel-app.mural.reads.update', { userId }, () => {
    const seenAt = new Date().toISOString()
    db.set((state) => ({
      ...state,
      muralReads: [...state.muralReads.filter((r) => r.userId !== userId), { userId, seenAt }],
    }))
    track('mural_viewed', {})
    return { seenAt }
  })
}

