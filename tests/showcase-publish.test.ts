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

const lib = await import('../src/modules/panel-app/features/community/showcase/lib/showcase')

async function draftIn(area: Parameters<typeof actions.startShowcaseDraft>[1]) {
  const { id } = await actions.startShowcaseDraft('u2', area)
  const get = () => db.get().showcaseProjects.find((p) => p.id === id)!
  return { id, get }
}

test('the draft saves what is typed, trims tools and drops fields of other areas', async () => {
  const { id, get } = await draftIn('data')
  await actions.updateShowcaseDraft('u2', id, {
    title: 'Chuvas', summary: 'Análise', link: '  https://kaggle.com/x  ', dataSource: '  INMET ', areaName: 'Eventos',
    tools: [' Python', '', ' pandas '],
  })
  expect(get()).toMatchObject({ title: 'Chuvas', link: 'https://kaggle.com/x', dataSource: 'INMET', areaName: null, tools: ['Python', 'pandas'] })
})

test('the draft refuses what does not fit, and nobody else edits it', async () => {
  const { id } = await draftIn('design')
  const before = structuredClone(db.get())
  for (const changes of [
    { title: 'x'.repeat(lib.LIMITS.title + 1) },
    { summary: 'x'.repeat(lib.LIMITS.summary + 1) },
    { kind: 'article' }, // a Conteúdo format, not a Design kind
    { images: ['a', 'b', 'c', 'd', 'e'].map((n) => `/${n}.png`) },
    { images: ['javascript:alert(1)'] },
  ]) {
    await expect(actions.updateShowcaseDraft('u2', id, changes)).rejects.toBeInstanceOf(MockError)
    expect(db.get()).toEqual(before)
  }
  db.set((state) => ({ ...state, session: { userId: 'u3' } }))
  await expect(actions.updateShowcaseDraft('u3', id, { title: 'Meu agora' })).rejects.toBeInstanceOf(MockError)
  // A published project is not a draft.
  db.set((state) => ({ ...state, session: { userId: 'u9' } }))
  await expect(actions.updateShowcaseDraft('u9', 'sp1', { title: 'Outro nome' })).rejects.toBeInstanceOf(MockError)
})

test('each area asks for its own origin; images are required only in Design, the article only for written content', async () => {
  const base = { ...seedState.showcaseProjects[0], title: 'Nome', summary: 'Frase', link: '', kind: null, areaName: null, images: [], article: null }
  const keys = (p: typeof base) => lib.missingRequirements(p).map((m) => m.key)
  expect(keys({ ...base, area: 'development' })).toEqual(['origin'])
  expect(keys({ ...base, area: 'development', link: 'github.com/x' })).toEqual(['origin'])
  expect(keys({ ...base, area: 'development', link: 'https://github.com/x' })).toEqual([])
  expect(keys({ ...base, area: 'design', link: 'https://figma.com/x' })).toEqual(['origin', 'demos'])
  expect(keys({ ...base, area: 'design', link: 'https://figma.com/x', kind: 'ui', images: ['/a.png'] })).toEqual([])
  // An article lives in the page: no link needed, but the Markdown is.
  expect(keys({ ...base, area: 'content', kind: 'article' })).toEqual(['demos'])
  expect(keys({ ...base, area: 'content', kind: 'article', article: { fileName: 'a.md', markdown: '# Oi' } })).toEqual([])
  expect(keys({ ...base, area: 'content', kind: 'video' })).toEqual(['origin'])
  expect(keys({ ...base, area: 'other' })).toEqual(['origin'])
  expect(keys({ ...base, area: 'other', areaName: 'Eventos' })).toEqual([])
  expect(keys({ ...base, area: 'data', link: 'https://colab.research.google.com/x', title: '' })).toEqual(['identity'])
})

test('a pasted link names its platform by the domain', () => {
  expect(lib.platformOf('https://www.figma.com/design/abc')).toBe('Figma')
  expect(lib.platformOf('https://youtu.be/abc')).toBe('YouTube')
  expect(lib.platformOf('https://notfigma.com/x')).toBe('Site')
  expect(lib.platformOf('figma.com/x')).toBeNull()
})

test('the draft starts with the area script, which follows the area until the author writes their own', async () => {
  const { id, get } = await draftIn('design')
  expect(get().about).toBe(lib.ABOUT_TEMPLATES.design)
  expect(lib.isAboutWritten(get())).toBe(false)
  // A draft saved with the script's earlier spacing (a blank line under each heading) is still the script.
  const spaced = lib.ABOUT_TEMPLATES.design.replace(/^(## .*)\n/gm, '$1\n\n')
  expect(spaced).not.toBe(lib.ABOUT_TEMPLATES.design)
  expect(lib.isAboutWritten({ area: 'design', about: spaced })).toBe(false)
  await actions.startShowcaseDraft('u2', 'data')
  expect(get().about).toBe(lib.ABOUT_TEMPLATES.data)
  await actions.updateShowcaseDraft('u2', id, { about: '## Contexto\n\nMinha análise.' })
  await actions.startShowcaseDraft('u2', 'other')
  expect(get().about).toBe('## Contexto\n\nMinha análise.')
  expect(lib.isAboutWritten(get())).toBe(true)
})

test('help requests: empty questions are dropped, at most two, limits and topics of the area', async () => {
  const { id, get } = await draftIn('development')
  await actions.updateShowcaseDraft('u2', id, {
    helpRequests: [
      { id: '', question: '  A consulta de faltas conta certo?  ', context: '  ', topic: 'Arquitetura' },
      { id: '', question: '   ', context: 'some', topic: 'Performance' },
    ],
  })
  const [saved] = get().helpRequests
  expect(get().helpRequests).toEqual([{ id: expect.any(String), question: 'A consulta de faltas conta certo?', context: null, topic: 'Arquitetura' }])
  expect(saved.id).not.toBe('')
  // An edited question keeps its id, so the feedbacks that quote it stay on it.
  await actions.updateShowcaseDraft('u2', id, { helpRequests: [{ ...saved, question: 'A consulta de faltas conta direito?' }] })
  expect(get().helpRequests).toEqual([{ ...saved, question: 'A consulta de faltas conta direito?' }])
  const before = structuredClone(db.get())
  const q = (question: string, extra = {}) => ({ id: '', question, context: null, topic: null, ...extra })
  for (const helpRequests of [
    [q('Uma pergunta boa aqui?'), q('Outra pergunta boa aqui?'), q('Mais uma pergunta aqui?')],
    [q('x'.repeat(lib.LIMITS.question + 1))],
    [q('Pergunta com contexto longo?', { context: 'x'.repeat(lib.LIMITS.context + 1) })],
    [q('Pergunta com assunto de outra área?', { topic: 'Tipografia' })],
  ]) {
    await expect(actions.updateShowcaseDraft('u2', id, { helpRequests })).rejects.toBeInstanceOf(MockError)
    expect(db.get()).toEqual(before)
  }
})

test('a generic question warns: vague words or fewer than four words, never a specific one', () => {
  for (const generic of ['O que acharam?', 'Feedback, por favor', 'quero críticas sinceras sobre tudo', 'Está bom?']) {
    expect(lib.isGenericQuestion(generic)).toBe(true)
  }
  for (const specific of ['A busca fica fácil de achar no celular?', 'Como separo o agendamento das notificações?', '']) {
    expect(lib.isGenericQuestion(specific)).toBe(false)
  }
})

test('publishing asks for every required item, then gives the project a unique slug and puts it in the gallery', async () => {
  const { id, get } = await draftIn('design')
  const before = structuredClone(db.get())
  await expect(actions.publishShowcaseProject('u2', id)).rejects.toBeInstanceOf(MockError)
  expect(db.get()).toEqual(before)
  // Same title as a seed project: the slug must not collide.
  await actions.updateShowcaseDraft('u2', id, { title: 'Biblioteca de Bolso', summary: 'Outro redesign.', link: 'https://figma.com/x', kind: 'ui' })
  await expect(actions.publishShowcaseProject('u2', id)).rejects.toThrow('Falta pelo menos uma imagem')
  await actions.updateShowcaseDraft('u2', id, { images: ['/a.png'] })
  const { slug } = await actions.publishShowcaseProject('u2', id)
  expect(slug).toBe('biblioteca-de-bolso-2')
  expect(get()).toMatchObject({ slug, publishedAt: expect.any(String) })
  expect(showcaseCards(db.get()).map((c) => c.id)).toContain(id)
  expect(db.get().events[0]).toMatchObject({ event: 'showcase_project_published', props: { area: 'design', helpRequests: 0 } })
  // Published, it is no longer a draft: a new area starts a new one.
  await expect(actions.publishShowcaseProject('u2', id)).rejects.toBeInstanceOf(MockError)
  const next = await actions.startShowcaseDraft('u2', 'data')
  expect(next.id).not.toBe(id)
})

test('nobody publishes someone else’s draft', async () => {
  const { id } = await draftIn('other')
  await actions.updateShowcaseDraft('u2', id, { title: 'Meetup', summary: 'Encontro mensal.', areaName: 'Eventos' })
  db.set((state) => ({ ...state, session: { userId: 'u3' } }))
  await expect(actions.publishShowcaseProject('u3', id)).rejects.toBeInstanceOf(MockError)
  await expect(actions.publishShowcaseProject('u2', id)).rejects.toBeInstanceOf(MockError)
})

test('a Desenvolvimento draft pulls one of the member’s own repositories, without overwriting what they wrote', async () => {
  // Ana (u2) is ana-souza on GitHub; Daniel's repositories are not hers to present.
  expect(await actions.listShowcaseRepositories('u2')).toEqual([
    expect.objectContaining({ fullName: 'ana-souza/caderno-de-estudos', name: 'Caderno de estudos' }),
  ])
  const { id } = await actions.startShowcaseDraft('u2', 'development')
  const get = () => db.get().showcaseProjects.find((p) => p.id === id)!
  await expect(actions.importShowcaseRepository('u2', id, 'danielhe4rt/agenda-de-lives')).rejects.toThrow(MockError)
  await actions.updateShowcaseDraft('u2', id, { title: 'Meu caderno' })
  await actions.importShowcaseRepository('u2', id, 'Ana-Souza/Caderno-de-Estudos')
  const { REPOSITORIES } = await import('../src/mocks/repositories')
  const read = REPOSITORIES['ana-souza/caderno-de-estudos']
  expect(get()).toMatchObject({
    link: 'https://github.com/ana-souza/caderno-de-estudos',
    title: 'Meu caderno',
    summary: read.description,
    tools: [read.language],
    about: read.files.readme,
  })
  // A text of the member's own stays on another import.
  await actions.updateShowcaseDraft('u2', id, { about: '## Por que existe\nPara mim.' })
  await actions.importShowcaseRepository('u2', id, 'ana-souza/caderno-de-estudos')
  expect(get().about).toBe('## Por que existe\nPara mim.')
})

test('pulling a repository needs a linked GitHub account and a Desenvolvimento draft', async () => {
  const { id } = await actions.startShowcaseDraft('u2', 'design')
  await expect(actions.importShowcaseRepository('u2', id, 'ana-souza/caderno-de-estudos')).rejects.toThrow('Desenvolvimento')
  await actions.startShowcaseDraft('u2', 'development')
  db.set((state) => ({
    ...state,
    users: state.users.map((u) => (u.id === 'u2' ? { ...u, linkedAccounts: u.linkedAccounts.filter((a) => a.provider !== 'github') } : u)),
  }))
  await expect(actions.listShowcaseRepositories('u2')).rejects.toThrow('Conecte sua conta do GitHub')
  await expect(actions.importShowcaseRepository('u2', id, 'ana-souza/caderno-de-estudos')).rejects.toThrow('Conecte sua conta do GitHub')
})

test('the guidelines are accepted once: the date stays on the member and a second acceptance keeps it', async () => {
  db.set((state) => ({ ...state, users: state.users.map((u) => (u.id === 'u2' ? { ...u, showcaseGuidelinesAcceptedAt: null } : u)) }))
  const { acceptedAt } = await actions.acceptShowcaseGuidelines('u2')
  expect(db.get().users.find((u) => u.id === 'u2')?.showcaseGuidelinesAcceptedAt).toBe(acceptedAt)
  expect((await actions.acceptShowcaseGuidelines('u2')).acceptedAt).toBe(acceptedAt)
  expect(db.get().events.filter((e) => e.event === 'showcase_guidelines_accepted')).toHaveLength(1)
  await expect(actions.acceptShowcaseGuidelines('u3')).rejects.toBeInstanceOf(MockError)
})

test('whoever published in the seed has already accepted the guidelines; nobody else has', () => {
  const authors = new Set(seedState.showcaseProjects.filter((p) => p.publishedAt).map((p) => p.authorId))
  for (const user of seedState.users) expect(!!user.showcaseGuidelinesAcceptedAt).toBe(authors.has(user.id))
})

test('the commercial mark is saved on the draft and reaches the card', async () => {
  const { id } = await actions.startShowcaseDraft('u2', 'other')
  expect(db.get().showcaseProjects.find((p) => p.id === id)?.commercial).toBe(false)
  await actions.updateShowcaseDraft('u2', id, { commercial: true, areaName: 'Produto', title: 'Agenda', summary: 'Agenda para clínicas.' })
  const { slug } = await actions.publishShowcaseProject('u2', id)
  expect(showcaseCards(db.get()).find((c) => c.slug === slug)?.commercial).toBe(true)
})

test('the main link reads as a profile or a promotion only when it is one', () => {
  const cases: [string, ReturnType<typeof lib.linkConcern>][] = [
    ['https://github.com/diego-ramos', 'profile'],
    ['https://github.com/diego-ramos/fila-zero', null],
    ['https://www.linkedin.com/in/ana', 'profile'],
    ['https://www.linkedin.com/company/he4rt', null],
    ['https://linktr.ee/ana', 'profile'],
    ['https://www.behance.net/ana', 'profile'],
    ['https://www.behance.net/gallery/123/app', null],
    ['https://bit.ly/abc', 'promotion'],
    ['https://pay.hotmart.com/X123', 'promotion'],
    ['https://loja.dev/checkout', 'promotion'],
    ['https://loja.dev/produto?ref=ana', 'promotion'],
    ['https://loja.dev/precos', null],
    ['https://loja.dev/checkout-flow-case', null],
    ['não é link', null],
  ]
  for (const [link, expected] of cases) expect([link, lib.linkConcern(link)]).toEqual([link, expected])
})

test('a sales pitch is flagged; explaining the product is not', () => {
  expect(lib.soundsLikeAd('Assine o plano pro e use o cupom HE4RT')).toBe(true)
  expect(lib.soundsLikeAd('Contrate meus serviços')).toBe(true)
  expect(lib.soundsLikeAd('Inscreva-se no curso')).toBe(true)
  expect(lib.soundsLikeAd('O plano pago libera relatórios; a assinatura é mensal.')).toBe(false)
  expect(lib.soundsLikeAd('Agenda para clínicas pequenas.')).toBe(false)
})
