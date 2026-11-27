import { afterEach, beforeEach, expect, test } from 'bun:test'

// Run the real action handlers against an isolated in-memory store, never SQLite or HTTP.
Object.assign(globalThis, { __HUB_SERVER__: true, window: { matchMedia: () => ({ matches: false }) } })
const { db, seedState } = await import('../src/mocks/db')
const actions = await import('../src/modules/panel-app/features/community/showcase/actions')
const { showcaseCards } = await import('../src/modules/panel-app/features/community/showcase/lib/showcase-filters')
const { MockError } = await import('../src/mocks/mock-action')

const drafts = () => db.get().showcaseProjects.filter((p) => p.publishedAt === null)

beforeEach(() => {
  const state = structuredClone(seedState)
  state.session = { userId: 'u2' }
  state.events = []
  db.set(() => state)
})
afterEach(() => db.reset())

test('choosing an area saves one draft per member; choosing again moves it to the new area', async () => {
  const { id } = await actions.startShowcaseDraft('u2', 'design')
  expect(drafts()).toMatchObject([{ id, area: 'design', authorId: 'u2', slug: null, publishedAt: null }])
  // What only makes sense in Design goes when the area changes; the rest of the draft stays.
  db.set((state) => ({
    ...state,
    showcaseProjects: state.showcaseProjects.map((p) => (p.id === id ? {
      ...p, title: 'Meu projeto', kind: 'ui',
      helpRequests: [{ question: 'A tipografia está legível no celular?', context: null, topic: 'Tipografia' }],
    } : p)),
  }))
  const again = await actions.startShowcaseDraft('u2', 'other')
  expect(again.id).toBe(id)
  expect(drafts()).toMatchObject([{ id, area: 'other', title: 'Meu projeto', kind: null, helpRequests: [{ topic: null }] }])
  expect(db.get().events.map((e) => e.event)).toEqual(['showcase_draft_started'])
})

test('visitors and someone acting for another member cannot start a draft', async () => {
  for (const session of [null, { userId: 'u3' }]) {
    db.set((state) => ({ ...state, session }))
    const before = structuredClone(db.get())
    await expect(actions.startShowcaseDraft('u2', 'design')).rejects.toBeInstanceOf(MockError)
    expect(db.get()).toEqual(before)
  }
})

test('an unknown area is refused', async () => {
  await expect(actions.startShowcaseDraft('u2', 'games' as never)).rejects.toBeInstanceOf(MockError)
  expect(drafts()).toEqual([])
})

test('drafts never reach the listing', async () => {
  await actions.startShowcaseDraft('u2', 'data')
  expect(showcaseCards(db.get()).map((card) => card.id)).toEqual(seedState.showcaseProjects.map((p) => p.id))
})
