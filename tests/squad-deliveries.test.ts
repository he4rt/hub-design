import { beforeEach, expect, test } from 'bun:test'

// Run the public action handlers against an in-memory store only, never the API/database.
Object.assign(globalThis, { __HUB_SERVER__: true, window: { matchMedia: () => ({ matches: false }) } })
const { db, seedState } = await import('@/mocks/db')
const { boardItemMoved, pullRequestMerged } = await import('@/mocks/github')

beforeEach(() => db.set(() => structuredClone(seedState)))

test('"Quem fez o quê" in the PR template pre-fills each credit, reviewers included, and nothing else', async () => {
  const body = [
    '## Tarefa',
    '- @ana-souza: another section, not a credit',
    '## Quem fez o quê',
    '- @Julia-Martins: testes do cupom expirado',
    '* @rafael-costa:   revisão dos casos de borda  ',
    '- @quem-nao-existe: fica de fora',
    '- @ana-souza sem dois-pontos',
    '## Como testar',
    '- @ana-souza: also another section',
  ].join('\n')
  await pullRequestMerged('b3', 'u7', ['u2'], { number: 41, url: 'https://github.com/he4rt/loja-checkout/pull/41', reviewerIds: ['u6'], body })
  await boardItemMoved('b3', 'done')

  const delivery = db.get().deliveries.find((d) => d.boardItemId === 'b3' && d.status === 'pending')
  const part = (userId: string) => delivery?.credits.find((c) => c.userId === userId)?.part
  expect(part('u7')).toBe('testes do cupom expirado')
  expect(part('u6')).toBe('revisão dos casos de borda')
  // Ana is a co-author the author did not declare: still credited, with the part left for the captain.
  expect(part('u2')).toBe('')
})

test('the captain\'s merge accepts the delivery when everyone in it has a part', async () => {
  const body = ['## Quem fez o quê', '- @julia-martins: testes do cupom expirado'].join('\n')
  await pullRequestMerged('b3', 'u7', [], { number: 41, url: 'https://github.com/he4rt/loja-checkout/pull/41', body, mergedBy: 'u6', reviewerIds: ['u2'] })

  const delivery = db.get().deliveries.find((d) => d.boardItemId === 'b3')
  // Ana only approved: credited for the review, but Júlia's work stays individual.
  expect(delivery).toMatchObject({ status: 'accepted', decidedBy: 'u6', collaboration: 'individual' })
  expect(db.get().boardItems.find((i) => i.id === 'b3')?.status).toBe('done')
})

test('a merge by someone other than the captain leaves the delivery pending', async () => {
  const body = ['## Quem fez o quê', '- @julia-martins: testes do cupom expirado'].join('\n')
  await pullRequestMerged('b3', 'u7', [], { number: 41, url: 'https://github.com/he4rt/loja-checkout/pull/41', body, mergedBy: 'u7' })
  expect(db.get().deliveries.find((d) => d.boardItemId === 'b3')?.status).toBe('pending')
})

test('the captain\'s own PR is accepted by the teammate who approved it, and credits the captain', async () => {
  const body = ['## Quem fez o quê', '- @rafael-costa: correção do cálculo do frete'].join('\n')
  await pullRequestMerged('b3', 'u6', [], { number: 42, url: 'https://github.com/he4rt/loja-checkout/pull/42', body, mergedBy: 'u6', reviewerIds: ['u6', 'u2'] })

  const delivery = db.get().deliveries.find((d) => d.boardItemId === 'b3')
  expect(delivery).toMatchObject({ status: 'accepted', decidedBy: 'u2' })
  expect(delivery?.credits).toEqual([
    { userId: 'u6', part: 'correção do cálculo do frete' },
    { userId: 'u2', part: 'Revisão do PR' },
  ])
})

test('the captain\'s own PR without a teammate\'s approval stays pending', async () => {
  const body = ['## Quem fez o quê', '- @rafael-costa: correção do cálculo do frete'].join('\n')
  await pullRequestMerged('b3', 'u6', [], { number: 42, url: 'https://github.com/he4rt/loja-checkout/pull/42', body, mergedBy: 'u6' })
  expect(db.get().deliveries.find((d) => d.boardItemId === 'b3')?.status).toBe('pending')
})

test('a task without a merged PR does not become a delivery', async () => {
  await boardItemMoved('b4', 'done')
  expect(db.get().deliveries.some((d) => d.boardItemId === 'b4' && d.status === 'pending')).toBe(false)
})
