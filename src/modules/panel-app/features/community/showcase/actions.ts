import { findBlockedTerm } from '@/lib/moderation'
import { track } from '@/mocks/analytics'
import { db, newId, type ShowcaseArea, type ShowcaseFeedback, type ShowcaseProject } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { REPOSITORIES, REPOSITORY_STATS } from '@/mocks/repositories'
import { githubHandle } from '@/mocks/squads'
import {
  citedQuestions,
  ABOUT_TEMPLATES,
  AREAS,
  HELP_TOPICS,
  isAboutWritten,
  LIMITS,
  missingRequirements,
  SHOWCASE_KINDS,
  slugify,
  type ShowcaseDraftChanges,
} from './lib/showcase'

function signedIn(userId: string) {
  if (db.get().session?.userId !== userId) throw new MockError('Entre na sua conta para apresentar um projeto.')
}

/** The member's draft: the one project of theirs not published yet. */
function draftOf(userId: string): ShowcaseProject | undefined {
  return db.get().showcaseProjects.find((p) => p.authorId === userId && p.publishedAt === null)
}

function saveProject(project: ShowcaseProject) {
  db.set((state) => ({
    ...state,
    showcaseProjects: state.showcaseProjects.some((p) => p.id === project.id)
      ? state.showcaseProjects.map((p) => (p.id === project.id ? project : p))
      : [...state.showcaseProjects, project],
  }))
}

/** What stops meaning anything when the area changes: its kind, its own fields, topics of another list. */
function forArea(project: ShowcaseProject, area: ShowcaseArea): ShowcaseProject {
  if (project.area === area) return project
  return {
    ...project,
    area,
    kind: null,
    dataSource: area === 'data' ? project.dataSource : null,
    areaName: area === 'other' ? project.areaName : null,
    article: null,
    github: area === 'development' ? project.github : null,
    // The script follows the area until the author writes their own text.
    about: isAboutWritten(project) ? project.about : ABOUT_TEMPLATES[area],
    helpRequests: project.helpRequests.map((r) => (r.topic && !HELP_TOPICS[area].includes(r.topic) ? { ...r, topic: null } : r)),
  }
}

/** Reads and accepts the Showcase guidelines, once: the next publications go straight to the form. */
export function acceptShowcaseGuidelines(userId: string) {
  return mockAction('panel-app.showcase.guidelines.acceptance.store', { userId }, () => {
    signedIn(userId)
    const user = db.get().users.find((u) => u.id === userId)
    if (!user) throw new MockError('Entre na sua conta para apresentar um projeto.')
    if (user.showcaseGuidelinesAcceptedAt) return { acceptedAt: user.showcaseGuidelinesAcceptedAt }
    const acceptedAt = new Date().toISOString()
    db.set((state) => ({ ...state, users: state.users.map((u) => (u.id === userId ? { ...u, showcaseGuidelinesAcceptedAt: acceptedAt } : u)) }))
    track('showcase_guidelines_accepted', {})
    return { acceptedAt }
  })
}

/**
 * Starts presenting a project in an area, or changes the area of the member's draft. The draft is
 * saved on the server from here on, so it is there when the member comes back.
 */
export function startShowcaseDraft(userId: string, area: ShowcaseArea) {
  return mockAction('panel-app.showcase.store', { userId, area }, () => {
    signedIn(userId)
    if (!AREAS.includes(area)) throw new MockError('Escolha uma área.', 'area')
    const now = new Date().toISOString()
    const current = draftOf(userId)
    if (current) {
      saveProject({ ...forArea(current, area), updatedAt: now })
      return { id: current.id }
    }
    const draft: ShowcaseProject = {
      id: newId(),
      slug: null,
      title: '',
      summary: '',
      area,
      authorId: userId,
      link: '',
      kind: null,
      dataSource: null,
      areaName: null,
      tools: [],
      images: [],
      article: null,
      about: ABOUT_TEMPLATES[area],
      aboutSource: 'written',
      github: null,
      helpRequests: [],
      commercial: false,
      sharedOnFeed: false,
      shownOnProfile: true,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
      publishedAt: null,
    }
    saveProject(draft)
    track('showcase_draft_started', { area })
    return { id: draft.id }
  })
}

const optional = (text: string | null | undefined) => text?.trim() || null

/** The member's draft by id; nobody edits someone else's, and a published project is not a draft. */
function ownDraft(userId: string, draftId: string): ShowcaseProject {
  signedIn(userId)
  const draft = db.get().showcaseProjects.find((p) => p.id === draftId)
  if (!draft || draft.authorId !== userId || draft.publishedAt !== null) throw new MockError('Este rascunho não está disponível.')
  return draft
}

/** The draft with the changes applied, or a MockError naming the field that does not fit. */
function applyChanges(draft: ShowcaseProject, changes: ShowcaseDraftChanges): ShowcaseProject {
  const next = { ...draft, ...changes }
  if (next.title.length > LIMITS.title) throw new MockError(`O nome cabe em ${LIMITS.title} caracteres.`, 'title')
  if (next.summary.length > LIMITS.summary) throw new MockError(`A frase cabe em ${LIMITS.summary} caracteres.`, 'summary')
  const kinds = SHOWCASE_KINDS[next.area]
  if (next.kind !== null && !(kinds && next.kind in kinds)) throw new MockError('Escolha uma das opções da área.', 'kind')
  if (next.images.length > LIMITS.images) throw new MockError(`Envie até ${LIMITS.images} imagens.`, 'images')
  if (next.images.some((url) => !/^(data:image\/|https:\/\/|\/)/.test(url))) throw new MockError('Envie as imagens como arquivo.', 'images')
  if (next.images.some((url) => url.length > 3_000_000)) throw new MockError('Cada imagem cabe em 2 MB.', 'images')
  const tools = next.tools.map((tool) => tool.trim()).filter(Boolean)
  if (tools.length > LIMITS.tools) throw new MockError(`Liste até ${LIMITS.tools} itens.`, 'tools')
  if (next.article && next.article.fileName !== null && !next.article.fileName.toLowerCase().endsWith('.md')) {
    throw new MockError('Envie um arquivo .md.', 'article')
  }
  // A question without text is not asked: its context and topic go with it.
  const helpRequests = next.helpRequests
    .filter((r) => r.question.trim())
    // A new question gets its id here; an edited one keeps it, so feedbacks stay on it.
    .map((r) => ({ id: r.id || newId(), question: r.question.trim(), context: optional(r.context), topic: r.topic }))
  if (helpRequests.length > LIMITS.helpRequests) throw new MockError(`Faça até ${LIMITS.helpRequests} perguntas.`, 'helpRequests')
  if (helpRequests.some((r) => r.question.length > LIMITS.question)) {
    throw new MockError(`Cada pergunta cabe em ${LIMITS.question} caracteres.`, 'helpRequests')
  }
  if (helpRequests.some((r) => (r.context?.length ?? 0) > LIMITS.context)) {
    throw new MockError(`O contexto cabe em ${LIMITS.context} caracteres.`, 'helpRequests')
  }
  if (helpRequests.some((r) => r.topic !== null && !HELP_TOPICS[next.area].includes(r.topic))) {
    throw new MockError('Escolha um assunto da lista da área.', 'helpRequests')
  }
  const link = next.link.trim()
  // The repository, and the README it brought, go with the link they came from.
  const github = next.github && link === `https://github.com/${next.github.fullName}` ? next.github : null
  return {
    ...next,
    helpRequests,
    link,
    github,
    aboutSource: github ? next.aboutSource : 'written',
    // Fields of another area never stay on the draft.
    dataSource: next.area === 'data' ? optional(next.dataSource) : null,
    areaName: next.area === 'other' ? optional(next.areaName) : null,
    article: next.area === 'content' ? next.article : null,
    tools,
    commercial: !!next.commercial,
  }
}

/** Saves what the member typed on the draft, without asking for what is required: publishing does that. */
export function updateShowcaseDraft(userId: string, draftId: string, changes: ShowcaseDraftChanges) {
  return mockAction('panel-app.showcase.update', { userId, draftId, changes }, () => {
    const draft = ownDraft(userId, draftId)
    saveProject({ ...applyChanges(draft, changes), updatedAt: new Date().toISOString() })
  })
}

/**
 * Publishes the member's draft once every required item is there; it gets its slug and enters the
 * gallery. When the author asks, it is shared in the Feed too.
 */
export function publishShowcaseProject(userId: string, draftId: string, sharedOnFeed: boolean) {
  return mockAction('panel-app.showcase.publication.store', { userId, draftId, sharedOnFeed }, () => {
    const draft = ownDraft(userId, draftId)
    const [missing] = missingRequirements(draft)
    if (missing) throw new MockError(missing.message, missing.key)
    const taken = new Set(db.get().showcaseProjects.map((p) => p.slug))
    const base = slugify(draft.title)
    let slug = base
    for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`
    const now = new Date().toISOString()
    saveProject({ ...draft, slug, sharedOnFeed, publishedAt: now, updatedAt: now })
    track('showcase_project_published', { area: draft.area, helpRequests: draft.helpRequests.length, sharedOnFeed })
    return { slug }
  })
}

/** The author chooses whether a published project shows on their profile; it stays in the Showcase. */
export function setShowcaseShownOnProfile(userId: string, projectId: string, shown: boolean) {
  return mockAction('panel-app.showcase.profile.update', { userId, projectId, shown }, () => {
    const project = db.get().showcaseProjects.find((p) => p.id === projectId && p.publishedAt && !p.deletedAt)
    if (!project) throw new MockError('Este projeto não está publicado.')
    if (project.authorId !== userId) throw new MockError('Só quem publicou escolhe se o projeto aparece no perfil.')
    saveProject({ ...project, shownOnProfile: shown })
    return { shown }
  })
}

/** The GitHub account linked to the member, or a MockError sending them to link one. */
function linkedHandle(userId: string): string {
  const handle = githubHandle(db.get().users.find((u) => u.id === userId))
  if (!handle) throw new MockError('Conecte sua conta do GitHub para puxar um repositório.')
  return handle.toLowerCase()
}

/** The public repositories of the member's linked GitHub account, to pick the one to present. */
export function listShowcaseRepositories(userId: string) {
  return mockAction('panel-app.showcase.repositories.index', { userId }, () => {
    signedIn(userId)
    const handle = linkedHandle(userId)
    return Object.entries(REPOSITORIES)
      .filter(([fullName]) => fullName.split('/')[0] === handle)
      .map(([fullName, read]) => ({ fullName, name: read.name, description: read.description, language: read.language }))
  })
}

/**
 * Puts one of the member's repositories on a Desenvolvimento draft: its link, and the name, the
 * description, the language and the README where the member has not written their own yet. The
 * repository is read on the API, never trusted from the form.
 */
export function importShowcaseRepository(userId: string, draftId: string, fullName: string) {
  return mockAction('panel-app.showcase.repository.store', { userId, draftId, fullName }, () => {
    const draft = ownDraft(userId, draftId)
    if (draft.area !== 'development') throw new MockError('Só projetos de Desenvolvimento puxam um repositório.')
    const key = fullName.toLowerCase()
    if (key.split('/')[0] !== linkedHandle(userId)) throw new MockError('Use um repositório da sua conta do GitHub vinculada.')
    const read = REPOSITORIES[key]
    if (!read) throw new MockError('Repositório não encontrado.')
    const stats = REPOSITORY_STATS[key]
    const now = new Date().toISOString()
    const readme = !isAboutWritten(draft) && read.files.readme
    saveProject({
      ...draft,
      link: `https://github.com/${key}`,
      title: draft.title || read.name.slice(0, LIMITS.title),
      summary: draft.summary || (read.description ?? '').slice(0, LIMITS.summary),
      tools: draft.tools.length || !read.language ? draft.tools : [read.language],
      about: readme || draft.about,
      aboutSource: readme ? 'readme' : draft.aboutSource,
      github: {
        fullName: key,
        archived: stats?.archived ?? false,
        pushedAt: read.pushedAt,
        openIssues: stats?.openIssues ?? 0,
        license: read.license,
        languages: stats?.languages ?? (read.language ? [read.language] : []),
        readAt: now,
      },
      updatedAt: now,
    })
  })
}

/** A published project by id, for anything a member does on its page. */
function publishedProject(projectId: string): ShowcaseProject {
  const project = db.get().showcaseProjects.find((p) => p.id === projectId)
  if (!project?.publishedAt || project.deletedAt) throw new MockError('Este projeto não está disponível.')
  return project
}

/** What the author changes on a published project; the area, the images and the questions stay as they were presented. */
export type ShowcaseProjectChanges = Partial<Pick<ShowcaseProject, 'title' | 'summary' | 'link' | 'about' | 'tools' | 'commercial'>>

/** The author's own published project, or a MockError. */
function ownPublishedProject(userId: string, projectId: string): ShowcaseProject {
  signedIn(userId)
  const project = publishedProject(projectId)
  if (project.authorId !== userId) throw new MockError('Só quem publicou o projeto muda ou exclui a publicação.')
  return project
}

/**
 * The author edits a published project. The same limits as the publication form apply, and the position in the
 * gallery does not change: the order follows the publication date (docs/showcase.md, V3).
 */
export function updateShowcaseProject(userId: string, projectId: string, changes: ShowcaseProjectChanges) {
  return mockAction('panel-app.showcase.projects.update', { userId, projectId, changes }, () => {
    const project = ownPublishedProject(userId, projectId)
    const next = applyChanges(project, changes)
    const [missing] = missingRequirements(next)
    if (missing) throw new MockError(missing.message, missing.key)
    saveProject({ ...next, updatedAt: new Date().toISOString() })
    track('showcase_project_updated', { area: project.area })
    return { slug: project.slug }
  })
}

/**
 * The author deletes a published project: it leaves the Showcase, their profile and the Feed for everyone. The
 * feedback stays archived with the project and the author's saved lists drop it. No undo.
 */
export function deleteShowcaseProject(userId: string, projectId: string) {
  return mockAction('panel-app.showcase.projects.destroy', { userId, projectId }, () => {
    const project = ownPublishedProject(userId, projectId)
    const deletedAt = new Date().toISOString()
    saveProject({ ...project, deletedAt })
    track('showcase_project_deleted', { area: project.area, feedbacks: db.get().showcaseFeedbacks.filter((f) => f.projectId === projectId).length })
    return { deletedAt }
  })
}

/** Keeps a project in the member's saved list. Saving twice changes nothing. */
export function saveShowcaseProject(userId: string, projectId: string) {
  return mockAction('panel-app.showcase.saves.store', { userId, projectId }, () => {
    signedIn(userId)
    publishedProject(projectId)
    if (db.get().showcaseSaves.some((s) => s.userId === userId && s.projectId === projectId)) return
    const save = { projectId, userId, createdAt: new Date().toISOString() }
    db.set((state) => ({ ...state, showcaseSaves: [...state.showcaseSaves, save] }))
  })
}

/** Takes a project out of the member's saved list. */
export function unsaveShowcaseProject(userId: string, projectId: string) {
  return mockAction('panel-app.showcase.saves.destroy', { userId, projectId }, () => {
    signedIn(userId)
    db.set((state) => ({ ...state, showcaseSaves: state.showcaseSaves.filter((s) => !(s.userId === userId && s.projectId === projectId)) }))
  })
}

/**
 * A feedback on a published project, or a reply to one (`parentId`). A reply answers a feedback, not
 * another reply, and only who published the project writes it: everyone else joins the conversation
 * with a feedback of their own. The body passes the automatic moderation.
 */
export function createShowcaseFeedback(userId: string, projectId: string, body: string, parentId: string | null = null) {
  return mockAction('panel-app.showcase.feedbacks.store', { userId, projectId, body, parentId }, () => {
    signedIn(userId)
    const project = publishedProject(projectId)
    const text = body.trim()
    if (!text) throw new MockError('Escreva o seu retorno antes de publicar.', 'body')
    const limit = parentId ? LIMITS.reply : LIMITS.feedback
    if (text.length > limit) throw new MockError(`O texto cabe em ${limit} caracteres.`, 'body')
    const term = findBlockedTerm(text)
    if (term) throw new MockError(`Barrado pela moderação automática: linguagem ofensiva ("${term}").`, 'body')
    if (parentId) {
      const parent = db.get().showcaseFeedbacks.find((f) => f.id === parentId)
      if (!parent || parent.projectId !== projectId) throw new MockError('Este retorno não está disponível.')
      if (parent.parentId) throw new MockError('Responda ao retorno, não a uma resposta.')
      if (project.authorId !== userId)
        throw new MockError('Só quem publicou o projeto responde aos retornos. Para entrar na conversa, escreva o seu retorno.')
    }
    const feedback: ShowcaseFeedback = {
      id: newId(),
      projectId,
      authorId: userId,
      parentId,
      body: text,
      // What it answers comes from the questions it quotes; a reply answers the feedback instead.
      questionIds: parentId ? [] : citedQuestions(project, text),
      createdAt: new Date().toISOString(),
    }
    db.set((state) => ({ ...state, showcaseFeedbacks: [...state.showcaseFeedbacks, feedback] }))
    track(parentId ? 'showcase_feedback_replied' : 'showcase_feedback_published', { questions: feedback.questionIds.length })
    return { id: feedback.id }
  })
}

/** Only who wrote a feedback or a reply can delete it. */
export function canDeleteShowcaseFeedback(feedback: Pick<ShowcaseFeedback, 'authorId'>, userId: string): boolean {
  return feedback.authorId === userId
}

/**
 * Deletes a feedback or a reply the member wrote. A feedback takes its replies and its "Útil" with
 * it, as the foreign keys cascade in the database.
 */
export function deleteShowcaseFeedback(userId: string, feedbackId: string) {
  return mockAction('panel-app.showcase.feedbacks.destroy', { userId, feedbackId }, () => {
    signedIn(userId)
    const feedback = db.get().showcaseFeedbacks.find((f) => f.id === feedbackId)
    if (!feedback) throw new MockError('Este retorno não existe mais.')
    if (!canDeleteShowcaseFeedback(feedback, userId)) throw new MockError('Só quem escreveu pode apagar este retorno.')
    const gone = new Set([feedbackId, ...db.get().showcaseFeedbacks.filter((f) => f.parentId === feedbackId).map((f) => f.id)])
    db.set((state) => ({
      ...state,
      showcaseFeedbacks: state.showcaseFeedbacks.filter((f) => !gone.has(f.id)),
      showcaseFeedbackVotes: state.showcaseFeedbackVotes.filter((v) => !gone.has(v.feedbackId)),
    }))
    track('showcase_feedback_deleted', { reply: feedback.parentId !== null, replies: gone.size - 1 })
  })
}

/** The feedback a member can mark "Útil": someone else's, on a published project, not a reply. */
function votable(userId: string, feedbackId: string) {
  signedIn(userId)
  const feedback = db.get().showcaseFeedbacks.find((f) => f.id === feedbackId)
  if (!feedback || feedback.parentId) throw new MockError('Este retorno não está disponível.')
  publishedProject(feedback.projectId)
  if (feedback.authorId === userId) throw new MockError('Seu próprio retorno não recebe o seu "Útil".')
}

/** "Útil" on a feedback: once per member; it never reorders the conversation. */
export function voteShowcaseFeedback(userId: string, feedbackId: string) {
  return mockAction('panel-app.showcase.feedbacks.votes.store', { userId, feedbackId }, () => {
    votable(userId, feedbackId)
    if (db.get().showcaseFeedbackVotes.some((v) => v.userId === userId && v.feedbackId === feedbackId)) return
    const vote = { feedbackId, userId, createdAt: new Date().toISOString() }
    db.set((state) => ({ ...state, showcaseFeedbackVotes: [...state.showcaseFeedbackVotes, vote] }))
  })
}

/** Takes the member's "Útil" back. */
export function unvoteShowcaseFeedback(userId: string, feedbackId: string) {
  return mockAction('panel-app.showcase.feedbacks.votes.destroy', { userId, feedbackId }, () => {
    signedIn(userId)
    db.set((state) => ({
      ...state,
      showcaseFeedbackVotes: state.showcaseFeedbackVotes.filter((v) => !(v.userId === userId && v.feedbackId === feedbackId)),
    }))
  })
}
