import type { MockDb, SquadDelivery } from '@/mocks/db'

/** Names joined as a sentence: "Ana, Júlia e Rafael". */
export function names(list: string[]) {
  return list.length <= 1 ? (list[0] ?? '') : `${list.slice(0, -1).join(', ')} e ${list[list.length - 1]}`
}

/** What each person was in the merged PRs: who wrote, who co-wrote, who approved. */
export function prRoles(state: MockDb, delivery: SquadDelivery) {
  const prs = state.boardItems.find((i) => i.id === delivery.boardItemId)?.pullRequests.filter((pr) => pr.merged) ?? []
  return (userId: string) =>
    prs.some((pr) => pr.authorId === userId)
      ? 'Autor do PR'
      : prs.some((pr) => pr.coAuthorIds.includes(userId))
        ? 'Co-autoria'
        : prs.some((pr) => pr.reviewerIds?.includes(userId))
          ? 'Aprovou o PR'
          : null
}
