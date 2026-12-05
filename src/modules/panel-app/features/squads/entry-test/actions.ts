import { track } from '@/mocks/analytics'
import { db, newId } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { ENTRY_TEST_SUGGESTIONS_MAX, parseHe4rtLink, requireText } from '@/mocks/squads'

/**
 * A member suggests an issue or a He4rt repository for the entry test (04/12): the link and a short text. It goes to
 * Pedidos, where the staff approves (it joins the list of the page) or refuses with a reason; the member hears it
 * in the bell. Nothing joins the list by itself.
 */
export function suggestEntryTestIssue(userId: string, input: { url: string; title: string; note: string }) {
  return mockAction('panel-app.squads.entry-test.issue-suggestions.store', input, () => {
    const state = db.get()
    const link = parseHe4rtLink(input.url ?? '')
    if (!link) throw new MockError('Cole o link de uma issue ou de um repositório da He4rt no GitHub.', 'url')
    const url = input.url.trim().replace(/\/$/, '')
    const title = requireText(input.title ?? '', 5, 'Dê um título de ao menos 5 caracteres.', 'title')
    const note = requireText(input.note ?? '', 20, 'Explique em ao menos 20 caracteres o que melhorar.', 'note')
    if (title.length > 100) throw new MockError('O título cabe em 100 caracteres.', 'title')
    if (note.length > 280) throw new MockError('O texto cabe em 280 caracteres.', 'note')
    const mine = (state.entryTestIssueSuggestions ?? []).filter((g) => g.userId === userId && g.status === 'pending')
    if (mine.length >= ENTRY_TEST_SUGGESTIONS_MAX) throw new MockError(`Você já tem ${ENTRY_TEST_SUGGESTIONS_MAX} sugestões esperando a staff.`)
    const same = (u: string) => u.toLowerCase().replace(/\/$/, '') === url.toLowerCase()
    if (state.entryTestIssues.some((i) => same(i.url)) || (state.entryTestIssueSuggestions ?? []).some((g) => g.status === 'pending' && same(g.url))) {
      throw new MockError('Esta issue já está na lista ou esperando a staff.', 'url')
    }
    const id = newId()
    db.set((s) => ({
      ...s,
      entryTestIssueSuggestions: [...(s.entryTestIssueSuggestions ?? []), { id, userId, url, title, note, status: 'pending', decidedBy: null, decidedAt: null, refusalReason: null, createdAt: new Date().toISOString() }],
    }))
    track('entry_test_issue_suggested', { suggestionId: id, repository: link.repository })
    return { suggestionId: id }
  })
}
