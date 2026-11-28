import { afterEach, beforeEach, expect, test } from 'bun:test'

// The project page's rules and actions against an isolated in-memory store, never SQLite or HTTP.
Object.assign(globalThis, { __HUB_SERVER__: true, window: { matchMedia: () => ({ matches: false }) } })
const { db, seedState } = await import('../src/mocks/db')
const actions = await import('../src/modules/panel-app/features/community/showcase/actions')
const lib = await import('../src/modules/panel-app/features/community/showcase/lib/showcase')
const { MockError } = await import('../src/mocks/mock-action')

const bySlug = (slug: string) => seedState.showcaseProjects.find((p) => p.slug === slug)!

beforeEach(() => {
  const state = structuredClone(seedState)
  state.session = { userId: 'u2' }
  state.events = []
  db.set(() => state)
})
afterEach(() => db.reset())

test('each project shows the blocks of what was presented: GitHub or a plain link, the article or the images', () => {
  // Pulled from GitHub, with questions: what GitHub says, and the languages under the tools.
  expect(lib.pageBlocks(bySlug('fila-zero'))).toEqual({ demos: 'images', side: ['help', 'github', 'built-with'] })
  // Code outside an import, even on github.com: only where to see it and its details.
  expect(lib.pageBlocks(bySlug('acessa-form'))).toEqual({ demos: null, side: ['help', 'where', 'details'] })
  // An article is read in the page, in place of its cover image.
  expect(lib.pageBlocks(bySlug('filas-no-laravel-sem-misterio')).demos).toBe('article')
  // The same project as a video shows its images instead.
  expect(lib.pageBlocks({ ...bySlug('filas-no-laravel-sem-misterio'), kind: 'video' }).demos).toBe('images')
  // No questions: the general feedback panel.
  expect(lib.pageBlocks(bySlug('identidade-do-meetup-front-end-bh')).side[0]).toBe('general')
})

test('the top button and the detail of the area follow the area and the link', () => {
  const label = (slug: string, extra = {}) => lib.projectLink({ ...bySlug(slug), ...extra })?.label
  expect(label('fila-zero')).toBe('Abrir repositório')
  expect(label('acessa-form')).toBe('Abrir código')
  expect(label('biblioteca-de-bolso')).toBe('Abrir no Figma')
  expect(label('identidade-do-meetup-front-end-bh')).toBe('Abrir no Behance')
  expect(label('biblioteca-de-bolso', { link: 'https://marina.design/biblioteca' })).toBe('Abrir projeto')
  expect(label('filas-no-laravel-sem-misterio')).toBe('Ler o artigo')
  expect(label('chuvas-em-sp-com-dados-abertos')).toBe('Abrir notebook')
  expect(label('chuvas-em-sp-com-dados-abertos', { link: 'https://lookerstudio.google.com/x' })).toBe('Abrir dashboard')
  expect(label('roteiro-de-mentoria-para-iniciantes')).toBe('Abrir link')
  // An article read only in the page has no button.
  expect(label('filas-no-laravel-sem-misterio', { link: '' })).toBeUndefined()

  expect(lib.areaDetail(bySlug('fila-zero'))).toBeNull()
  expect(lib.areaDetail(bySlug('biblioteca-de-bolso'))).toBe('Interface (UI)')
  expect(lib.areaDetail(bySlug('filas-no-laravel-sem-misterio'))).toBe('Artigo')
  expect(lib.areaDetail(bySlug('chuvas-em-sp-com-dados-abertos'))).toBe('Notebook')
  expect(lib.areaDetail(bySlug('roteiro-de-mentoria-para-iniciantes'))).toBe('Educação')
})

test('a question goes by its topic, or by its place when it has none; reading time counts words', () => {
  expect(lib.helpLabel({ topic: 'Arquitetura' }, 0)).toBe('Arquitetura')
  expect(lib.helpLabel({ topic: null }, 1)).toBe('Pergunta 2')
  expect(lib.readingMinutes(Array(400).fill('palavra').join(' '))).toBe(2)
  expect(lib.readingMinutes('# Curto')).toBe(1)
})

test('pulling a repository keeps what GitHub says about it, until the link changes', async () => {
  const { id } = await actions.startShowcaseDraft('u2', 'development')
  const get = () => db.get().showcaseProjects.find((p) => p.id === id)!
  await actions.importShowcaseRepository('u2', id, 'ana-souza/caderno-de-estudos')
  expect(get()).toMatchObject({
    aboutSource: 'readme',
    github: { fullName: 'ana-souza/caderno-de-estudos', archived: false, openIssues: 1, languages: ['TypeScript', 'CSS'] },
  })
  expect(lib.pageBlocks(get()).side).toContain('github')
  // A link from elsewhere is no longer that repository, and the README it brought is just text now.
  await actions.updateShowcaseDraft('u2', id, { link: 'https://gitlab.com/ana/caderno' })
  expect(get()).toMatchObject({ github: null, aboutSource: 'written' })
})

test('saving a project is the member’s own, once, and only for published projects', async () => {
  const saves = () => db.get().showcaseSaves.filter((s) => s.userId === 'u2').map((s) => s.projectId)
  await actions.saveShowcaseProject('u2', 'sp1')
  await actions.saveShowcaseProject('u2', 'sp1')
  expect(saves()).toEqual(['sp1'])
  await actions.unsaveShowcaseProject('u2', 'sp1')
  expect(saves()).toEqual([])
  // Diego's save of the article stays.
  expect(db.get().showcaseSaves).toEqual([{ projectId: 'sp3', userId: 'u9', createdAt: expect.any(String) }])
  const { id } = await actions.startShowcaseDraft('u2', 'design')
  await expect(actions.saveShowcaseProject('u2', id)).rejects.toBeInstanceOf(MockError)
  await expect(actions.saveShowcaseProject('u3', 'sp1')).rejects.toBeInstanceOf(MockError)
})

test('"Útil" toggles and counts once per member, never on your own feedback or on a reply', async () => {
  const count = () => db.get().showcaseFeedbackVotes.filter((v) => v.feedbackId === 'sp1-f5').length
  const before = count()
  // u2 has not marked sp1-f5 (written by u7).
  await actions.voteShowcaseFeedback('u2', 'sp1-f5')
  await actions.voteShowcaseFeedback('u2', 'sp1-f5')
  expect(count()).toBe(before + 1)
  await actions.unvoteShowcaseFeedback('u2', 'sp1-f5')
  expect(count()).toBe(before)
  // sp1-f1 is Ana's (u2) own feedback; sp1-f1-r1 is a reply.
  await expect(actions.voteShowcaseFeedback('u2', 'sp1-f1')).rejects.toBeInstanceOf(MockError)
  await expect(actions.voteShowcaseFeedback('u2', 'sp1-f1-r1')).rejects.toBeInstanceOf(MockError)
})

test('a reply answers a feedback of the same project, not another reply', async () => {
  const { id } = await actions.createShowcaseFeedback('u2', 'sp1', 'Também vi isso.', 'sp1-f3')
  expect(db.get().showcaseFeedbacks.find((f) => f.id === id)).toMatchObject({ parentId: 'sp1-f3', questionIds: [] })
  await expect(actions.createShowcaseFeedback('u2', 'sp1', 'Oi', 'sp1-f1-r1')).rejects.toThrow('Responda ao retorno')
  await expect(actions.createShowcaseFeedback('u2', 'sp3', 'Oi', 'sp1-f3')).rejects.toBeInstanceOf(MockError)
  await expect(actions.createShowcaseFeedback('u2', 'sp1', '   ', null)).rejects.toThrow('Escreva o seu retorno')
})

test('the question filters count what each question received; a project without questions has none', () => {
  const project = bySlug('fila-zero')
  const feedbacks = seedState.showcaseFeedbacks.filter((f) => f.projectId === project.id && !f.parentId)
  const filters = lib.feedbackFilters(project, feedbacks)
  expect(filters.map((f) => [f.value, f.count])).toEqual([['all', 5], ['sp1-q1', 2], ['sp1-q2', 0], ['other', 3]])
  // The question nobody answered shows no feedback: the page shows the warning empty state.
  expect(lib.filterFeedbacks(project, feedbacks, 'sp1-q2')).toEqual([])
  // An unknown filter falls back to all of them.
  expect(lib.filterFeedbacks(project, feedbacks, 'sp9-q1')).toHaveLength(5)
  // A feedback citing both questions counts in each one, never in "Outros assuntos".
  const both = { ...feedbacks[0], id: 'x', questionIds: ['sp1-q1', 'sp1-q2'] }
  expect(lib.filterFeedbacks(project, [both], 'sp1-q2')).toHaveLength(1)
  expect(lib.filterFeedbacks(project, [both], 'other')).toHaveLength(0)
  expect(lib.feedbackFilters(bySlug('identidade-do-meetup-front-end-bh'), feedbacks)).toEqual([])
})
