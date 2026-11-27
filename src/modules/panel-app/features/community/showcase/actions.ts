import { track } from '@/mocks/analytics'
import { db, newId, type ShowcaseArea, type ShowcaseProject } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { AREAS, HELP_TOPICS } from './lib/showcase'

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
    helpRequests: project.helpRequests.map((r) => (r.topic && !HELP_TOPICS[area].includes(r.topic) ? { ...r, topic: null } : r)),
  }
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
      about: '',
      helpRequests: [],
      createdAt: now,
      updatedAt: now,
      publishedAt: null,
    }
    saveProject(draft)
    track('showcase_draft_started', { area })
    return { id: draft.id }
  })
}
