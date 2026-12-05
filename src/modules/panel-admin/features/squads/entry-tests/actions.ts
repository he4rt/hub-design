import { track } from '@/mocks/analytics'
import { db, newId } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { notify } from '@/mocks/notifications'
import { githubHandle, isStaff, parseHe4rtLink, requireText } from '@/mocks/squads'

/**
 * The staff decides a member's suggested issue for the entry test (04/12, Dandan): approving puts it in the list of
 * the page, as if the staff had labeled it "teste-de-entrada" on GitHub; refusing needs a reason the member reads.
 * Either way the member is told in the bell.
 */
export function decideEntryTestIssueSuggestion(actorId: string, suggestionId: string, input: { decision: 'approved' | 'refused'; reason: string }) {
  return mockAction('panel-admin.squads.entry-test.issue-suggestions.update', { suggestionId, ...input }, () => {
    const state = db.get()
    const actor = state.users.find((u) => u.id === actorId)
    if (!isStaff(actor)) throw new MockError('Só a staff decide as sugestões de issue.')
    const suggestion = (state.entryTestIssueSuggestions ?? []).find((g) => g.id === suggestionId)
    if (!suggestion || suggestion.status !== 'pending') throw new MockError('Esta sugestão já foi decidida.')
    const link = parseHe4rtLink(suggestion.url)
    if (!link) throw new MockError('O link da sugestão não é de um repositório da He4rt.')
    const refusal = input.decision === 'refused' ? requireText(input.reason ?? '', 10, 'Diga à pessoa o motivo da recusa, com ao menos 10 caracteres.', 'refusal') : null
    const at = new Date().toISOString()
    db.set((s) => ({
      ...s,
      entryTestIssueSuggestions: s.entryTestIssueSuggestions.map((g) => (g.id === suggestionId ? { ...g, status: input.decision, decidedBy: actorId, decidedAt: at, refusalReason: refusal } : g)),
      entryTestIssues:
        input.decision === 'approved' && !s.entryTestIssues.some((i) => i.repository === link.repository && i.number === link.number)
          ? [...s.entryTestIssues, { id: newId(), repository: link.repository, number: link.number, title: suggestion.title, url: suggestion.url, labeledBy: githubHandle(actor) ?? actor!.name, labeledAt: at }]
          : s.entryTestIssues,
    }))
    notify(suggestion.userId, 'request-decided', {
      title: input.decision === 'approved' ? `A staff aprovou a sua sugestão: "${suggestion.title}" já está na lista do teste de entrada.` : `A staff recusou a sua sugestão "${suggestion.title}". Leia o motivo.`,
      url: '/app/squads/entry-test',
    })
    track('entry_test_issue_suggestion_decided', { suggestionId, decision: input.decision })
  })
}
