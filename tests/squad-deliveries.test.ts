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

test('a non-technical task, without a PR, takes "Quem fez o quê" from its issue', async () => {
  const body = ['## Quem fez o quê', '- @ana-souza: escreveu o guia do checkout', '- @julia-martins: revisou o texto'].join('\n')
  await boardItemMoved('b4', 'done', body)

  const delivery = db.get().deliveries.find((d) => d.boardItemId === 'b4' && d.status === 'pending')
  expect(delivery?.credits).toEqual([
    { userId: 'u2', part: 'escreveu o guia do checkout' },
    { userId: 'u7', part: 'revisou o texto' },
  ])
})
