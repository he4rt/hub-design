import { ENTRY_TEST_REPOSITORY, GITHUB_ORG } from '@/lib/github'
import { track } from './analytics'
import { db, newId, type BoardItem, type BoardStatus, type EntryTest, type SquadDelivery, type Evidence, type ProjectActivity } from './db'
import { MockError, mockAction } from './mock-action'
import { notifyDeliveryDecided } from './notifications'
import { activeMemberships, appendLog, collaborationOf, writersOf, githubHandle, isStaff, isStalled, parseDeclaredParts, recordAcceptance, reservedSeats, canLabelEntryTestIssue, withActivity } from './squads'

/**
 * What the He4rt GitHub App does to the Hub: `POST /api/github/webhook` (server/github-sync.ts) calls
 * these with what GitHub sent, like `POST /webhooks/github` in the Laravel app. The debug actions call
 * them without the GitHub data, which is then made up.
 */

function touchSync() {
  db.set((s) => ({ ...s, githubSync: { ...s.githubSync, lastWebhookAt: new Date().toISOString() } }))
}

/** `pull_request.opened` on a He4rt repository by a member without an approved entry test. */
export function entryTestOpened(userId: string, pullRequest?: EntryTest['pullRequest']) {
  return mockAction('github.webhook.pull_request.opened', { userId, pullRequest }, () => {
    const state = db.get()
    const user = state.users.find((u) => u.id === userId)
    if (!githubHandle(user)) throw new MockError('A conta não tem GitHub vinculado; o webhook é ignorado.')
    const current = state.entryTests.find((t) => t.userId === userId)
    if (current?.status === 'approved') throw new MockError('O teste de entrada já está aprovado.')
    const number = 40 + Math.floor(Math.random() * 900)
    const test = {
      userId,
      pullRequest: pullRequest ?? {
        repository: ENTRY_TEST_REPOSITORY,
        number,
        title: 'Meu primeiro commit na He4rt',
        url: `https://github.com/${ENTRY_TEST_REPOSITORY}/pull/${number}`,
      },
      status: 'open' as const,
      reviewer: null,
      openedAt: new Date().toISOString(),
      approvedAt: null,
    }
    db.set((s) => ({ ...s, entryTests: [...s.entryTests.filter((t) => t.userId !== userId), test] }))
    touchSync()
    track('squad_test_submitted', { userId })
  })
}

/** `pull_request.closed` on the entry test PR, merged or not, by someone from the staff. */
export function entryTestClosed(userId: string, merged: boolean, reviewerId = 'u8', reviewerHandle?: string, pullRequest?: EntryTest['pullRequest']) {
  return mockAction('github.webhook.pull_request.closed', { userId, merged, reviewerHandle }, () => {
    const state = db.get()
    const test = state.entryTests.find((t) => t.userId === userId && t.status === 'open')
    if (!test) throw new MockError('Não há PR de teste aberto.')
    if (pullRequest && (pullRequest.number !== test.pullRequest.number || pullRequest.repository.toLowerCase() !== test.pullRequest.repository.toLowerCase())) {
      throw new MockError('Este não é o PR de teste aguardando revisão.')
    }
    if (merged && !isStaff(state.users.find((u) => u.id === reviewerId))) throw new MockError('O merge do teste precisa ser feito pela staff.')
    const reviewer = reviewerHandle ?? githubHandle(state.users.find((u) => u.id === reviewerId))
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      entryTests: s.entryTests.map((t) =>
        t.userId === userId
          ? { ...t, status: merged ? ('approved' as const) : ('closed' as const), reviewer, approvedAt: merged ? now : null }
          : t,
      ),
    }))
    touchSync()
    if (merged) track('squad_test_approved', { userId })
  })
}

/** `organization.member_added`: the member accepted the GitHub invite and becomes active in the squad. */
export function inviteAccepted(applicationId: string) {
  return mockAction('github.webhook.organization.member_added', { applicationId }, () => {
    const state = db.get()
    const app = state.applications.find((a) => a.id === applicationId)
    if (app?.status === 'accepted' && app.githubInvite === 'accepted') return
    if (!app || app.status !== 'accepted' || app.githubInvite !== 'pending') {
      throw new MockError('Não há convite pendente para esta candidatura.')
    }
    const project = state.projects.find((p) => p.id === app.projectId)
    if (!project) throw new MockError('Projeto não encontrado.')
    if (project.status !== 'active') throw new MockError('O projeto não está ativo.')
    const members = activeMemberships(state, project.id)
    if (members.some((m) => m.userId === app.userId)) throw new MockError('Esta pessoa já participa do projeto.')
    if (members.length + reservedSeats(state, project.id) > project.seats) throw new MockError('O projeto está sem lugares livres.')
    const squad = state.squads.find((s) => s.id === project.squadId)
    if (state.squads.some((s) => s.captainId === app.userId && s.id !== project.squadId)) {
      throw new MockError('Capitão só vai para um squad sem capitão, pela staff.')
    }
    // A transfer: entering the new squad takes the member out of the one they were in.
    const now = new Date().toISOString()
    const left = state.memberships.filter((m) => m.userId === app.userId && m.leftAt === null && m.squadId !== project.squadId)
    db.set((s) => ({
      ...s,
      applications: s.applications.map((a) => (a.id === applicationId ? { ...a, githubInvite: 'accepted' as const } : a)),
      memberships: [
        ...s.memberships.map((m) => (left.includes(m) ? { ...m, leftAt: now, leftReason: `Transferência para ${squad?.name ?? 'outro squad'}` } : m)),
        {
          id: newId(),
          squadId: project.squadId,
          projectId: project.id,
          userId: app.userId,
          roleId: app.roleId,
          joinedAt: now,
          leftAt: null,
          leftReason: null,
          leavesAt: null,
          // A squad participation shows on the profile by default; the member hides it in settings.
          shownOnProfile: true,
          // Activity counts from the day they joined.
          lastActiveAt: now,
        },
      ],
    }))
    for (const squadId of new Set(left.map((m) => m.squadId))) {
      const projectId = left.find((m) => m.squadId === squadId)!.projectId
      appendLog({ squadId, projectId, kind: 'member-left', actorId: app.userId, subjectId: app.userId, detail: `Transferência para ${squad?.name ?? 'outro squad'}` })
    }
    appendLog({
      squadId: project.squadId,
      projectId: project.id,
      kind: 'member-joined',
      actorId: squad?.captainId ?? app.userId,
      subjectId: app.userId,
    })
    touchSync()
    track('squad_joined', { userId: app.userId, squadId: project.squadId })
  })
}

/**
 * `projects_v2_item.edited`: an item moved on the board. The delivery is born from the merged PR
 * (`pullRequestMerged`); reaching "done" only catches up on a merge whose delivery is missing.
 */
export function boardItemMoved(itemId: string, status: BoardStatus) {
  return mockAction('github.webhook.projects_v2_item.edited', { itemId, status }, () => {
    const item = db.get().boardItems.find((i) => i.id === itemId)
    if (!item) throw new MockError('Item não encontrado no board.')
    db.set((s) => ({
      ...s,
      boardItems: s.boardItems.map((i) => (i.id === itemId ? { ...i, status, updatedAt: new Date().toISOString() } : i)),
    }))
    touchSync()
    if (status !== 'done') return { delivery: null }
    return { delivery: createPendingDelivery(itemId, item.status !== status) }
  })
}

/**
 * Builds the delivery of a board item from its merged PRs: who wrote it (author and co-authors), what each
 * one declared in "Quem fez o quê" and who approved it, credited with "Revisão do PR". For now only work
 * with a PR becomes a delivery (docs/squads.md, Entregas). It stays pending for the captain to complete in
 * the Hub; `pullRequestMerged` accepts it at once when the captain's merge leaves nothing to complete.
 */
function createPendingDelivery(itemId: string, changed = false): string | null {
  const state = db.get()
  const item = state.boardItems.find((i) => i.id === itemId)
  if (!item) return null
  if (state.projects.find((p) => p.id === item.projectId)?.status !== 'active') return null
  const merged = item.pullRequests.filter((pr) => pr.merged)
  if (merged.length === 0) return null
  const existing = state.deliveries.find((d) => d.boardItemId === itemId)
  if (existing?.status === 'accepted' || existing?.status === 'pending') return null
  if (existing?.status === 'returned' && !changed) return null

  const repo = state.projects.find((p) => p.id === item.projectId)?.repository?.fullName.split('/')[1] ?? 'repo'
  const declared = merged.flatMap((pr) => pr.declaredParts ?? [])
  const reviewers = merged.flatMap((pr) => pr.reviewerIds ?? [])
  const people = [...new Set([...merged.flatMap((pr) => [pr.authorId, ...pr.coAuthorIds]), ...declared.map((p) => p.userId), ...reviewers])]
  const evidence: Evidence[] = merged.flatMap((pr) => [{
    kind: 'pull-request',
    ref: `${repo}#${pr.number}`,
    url: pr.url,
    authorId: pr.authorId,
  } as Evidence, ...(pr.reviewerIds ?? []).map((authorId) => ({ kind: 'review' as const, ref: `${repo}#${pr.number}:review:${authorId}`, url: `${pr.url}/files`, authorId }))])
  const credits = people.map((userId) => {
    const part = declared.filter((p) => p.userId === userId).map((p) => p.part).join('; ')
    // Whoever approved the PR is credited for the review without writing it in the template.
    return { userId, part: part || (reviewers.includes(userId) ? 'Revisão do PR' : '') }
  })
  const delivery: SquadDelivery = {
    id: existing?.id ?? newId(),
    projectId: item.projectId,
    boardItemId: item.id,
    title: item.issue.title,
    kind: item.kind,
    criterionId: item.criterionId,
    status: 'pending',
    collaboration: collaborationOf(credits, writersOf(item)),
    credits,
    context: existing?.context ?? '',
    evidence,
    returnedReason: existing?.returnedReason ?? null,
    decidedBy: null,
    decidedAt: null,
    decisions: existing?.decisions ?? [],
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  }
  db.set((s) => ({ ...s, deliveries: [...s.deliveries.filter((d) => d.id !== delivery.id), delivery] }))
  return delivery.id
}

/**
 * `pull_request.closed` with a merge. The PR closes its task ("Fecha #16"), which goes to "Feito", and the
 * delivery is born. The captain's merge on main is the acceptance: when everyone in it has a part, it is
 * accepted at once. The captain's own PR needs the approval of someone else in the team, who is then the
 * one accepting. Anything else (a part missing, a merge by someone else) stays pending for the captain.
 */
export function pullRequestMerged(
  itemId: string,
  authorId: string,
  coAuthorIds: string[] = [],
  pullRequest?: { number: number; url: string; reviewerIds?: string[]; body?: string; mergedBy?: string | null },
) {
  return mockAction('github.webhook.pull_request.closed', { itemId, merged: true, pullRequest }, () => {
    const state = db.get()
    const item = state.boardItems.find((i) => i.id === itemId)
    const project = state.projects.find((p) => p.id === item?.projectId)
    const captainId = state.squads.find((s) => s.id === project?.squadId)?.captainId ?? null
    const number = pullRequest?.number ?? 40 + Math.floor(Math.random() * 900)
    const url = pullRequest?.url ?? `${project?.repository?.url}/pull/${number}`
    const body = pullRequest?.body ?? ''
    const changed = !item?.pullRequests.some((pr) => pr.number === number && pr.merged)
    db.set((s) => ({
      ...s,
      boardItems: s.boardItems.map((i) =>
        i.id === itemId
          ? {
              ...i,
              status: 'done' as const,
              updatedAt: new Date().toISOString(),
              pullRequests: [
                ...i.pullRequests.filter((pr) => pr.number !== number),
                {
                  number,
                  merged: true,
                  authorId,
                  coAuthorIds,
                  // Approvals only: a comment without approval is not a review the Hub credits.
                  reviewerIds: [...new Set(pullRequest?.reviewerIds ?? [])],
                  url,
                  declaredParts: parseDeclaredParts(body, s.users),
                },
              ],
            }
          : i,
      ),
    }))
    // The merged PR was opened by its author: that counts once as activity (a repeat of the same PR changes nothing).
    if (project) db.set((s) => withActivity(s, { projectId: project.id, userId: authorId, kind: 'pull-request', ref: `${project.repository?.fullName.split('/')[1] ?? 'repo'}#${number}` }))
    touchSync()
    const deliveryId = createPendingDelivery(itemId, changed)
    const delivery = db.get().deliveries.find((d) => d.id === deliveryId)
    if (!delivery || !project || isStalled(db.get(), project.squadId)) return { delivery: deliveryId, accepted: false }
    // GitHub always says who merged; a debug merge without it is the captain's. Unknown (null) never accepts.
    const mergedBy = pullRequest && 'mergedBy' in pullRequest ? pullRequest.mergedBy : captainId
    const approvers = (pullRequest?.reviewerIds ?? []).filter((id) => id !== authorId)
    // The captain accepts with the merge; on the captain's own PR, the teammate who approved it does.
    const acceptedBy = mergedBy !== captainId ? null : authorId === captainId ? (approvers[0] ?? null) : captainId
    if (!acceptedBy || delivery.credits.some((c) => !c.part)) return { delivery: deliveryId, accepted: false }
    recordAcceptance(delivery.id, acceptedBy, { credits: delivery.credits, collaboration: delivery.collaboration })
    notifyDeliveryDecided(delivery.id, acceptedBy)
    return { delivery: deliveryId, accepted: true }
  })
}

/** Periodic sweep: catches up on items that reached "done" without a webhook. */
export function sweep() {
  return mockAction('github.sweep', null, () => {
    const created = db
      .get()
      .boardItems.filter((i) => i.status === 'done')
      .map((i) => createPendingDelivery(i.id))
      .filter((id) => id !== null)
    db.set((s) => ({ ...s, githubSync: { ...s.githubSync, lastSweepAt: new Date().toISOString() } }))
    return { created: created.length }
  })
}

/** A change made by hand on GitHub that the Hub did not ask for. */
export function accessDiverged(description: string) {
  return mockAction('github.webhook.membership.removed', { description }, () => {
    db.set((s) => ({
      ...s,
      githubSync: {
        ...s.githubSync,
        divergences: [...s.githubSync.divergences, { id: newId(), description, detectedAt: new Date().toISOString() }],
      },
    }))
  })
}

/** `repository.created` + `projects_v2.created`: the App finished creating the project on GitHub. */
export function projectProvisioned(projectId: string, board?: { number: number; url: string }, actorId = 'u8') {
  return mockAction('github.webhook.projects_v2.created', { projectId, board }, () => {
    const state = db.get()
    const project = state.projects.find((p) => p.id === projectId && p.status === 'provisioning')
    if (!project) throw new MockError('Não há projeto esperando o GitHub.')
    const squad = state.squads.find((s) => s.id === project.squadId)
    const now = new Date().toISOString()
    const number = 20 + Math.floor(Math.random() * 80)
    db.set((s) => ({
      ...s,
      projects: s.projects.map((p) =>
        p.id === projectId
          ? { ...p, status: 'active' as const, startedAt: now, board: board ?? { number, url: `https://github.com/orgs/${GITHUB_ORG}/projects/${number}` } }
          : p,
      ),
      squads: s.squads.map((sq) => (sq.id === project.squadId ? { ...sq, status: 'active' as const } : sq)),
      memberships:
        squad?.captainId && !s.memberships.some((m) => m.projectId === projectId && m.userId === squad.captainId)
          ? [
              ...s.memberships,
              { id: newId(), squadId: project.squadId, projectId, userId: squad.captainId, roleId: null, joinedAt: now, leftAt: null, leftReason: null, leavesAt: null, shownOnProfile: true },
            ]
          : s.memberships,
    }))
    appendLog({ squadId: project.squadId, projectId, kind: 'project-started', actorId, detail: project.name })
    touchSync()
  })
}

/**
 * `projects_v2_item.created`/`edited`: an issue on the project's board, as GitHub has it now. Creates or
 * updates the board item (matched by issue number); reaching "done" works like `boardItemMoved`.
 */
export function boardItemSynced(
  projectId: string,
  item: Pick<BoardItem, 'issue' | 'status' | 'kind' | 'assigneeIds'> & Partial<Pick<BoardItem, 'criterionId' | 'doneWhen'>>,
) {
  return mockAction('github.webhook.projects_v2_item.edited', { projectId, issue: item.issue.number, status: item.status }, () => {
    const state = db.get()
    if (!state.projects.some((p) => p.id === projectId)) throw new MockError('Projeto não encontrado.')
    const existing = state.boardItems.find((i) => i.projectId === projectId && i.issue.number === item.issue.number)
    const id = existing?.id ?? newId()
    const next: BoardItem = {
      id,
      projectId,
      criterionId: existing?.criterionId ?? null,
      doneWhen: existing?.doneWhen ?? null,
      pullRequests: existing?.pullRequests ?? [],
      ...item,
      updatedAt: new Date().toISOString(),
    }
    db.set((s) => ({ ...s, boardItems: [...s.boardItems.filter((i) => i.id !== id), next] }))
    touchSync()
    const changed = !existing || existing.status !== item.status || existing.issue.title !== item.issue.title || existing.kind !== item.kind || existing.criterionId !== next.criterionId || existing.assigneeIds.join(',') !== item.assigneeIds.join(',')
    return { itemId: id, delivery: item.status === 'done' ? createPendingDelivery(id, changed) : null }
  })
}

/** Repositories of the organization, after the App listed them. */
export function repositoriesSynced(repositories: string[]) {
  return mockAction('github.sweep.repositories', { count: repositories.length }, () => {
    db.set((s) => ({ ...s, githubSync: { ...s.githubSync, repositories, lastSweepAt: new Date().toISOString() } }))
  })
}

/**
 * `issues.labeled` / `issues.unlabeled` with the label "teste-de-entrada" (04/12): the staff and the captains mark the
 * issues the entry test page lists. Whoever labels it must be on the staff or captain a squad; anyone else's label
 * does not count. Removing the label takes the issue off the list.
 */
export function entryTestIssueLabeled(input: { repository: string; number: number; title: string; labeledBy: string; labeled: boolean }) {
  return mockAction('github.webhook.issues.labeled', input, () => {
    const state = db.get()
    const repository = input.repository.trim().replace(new RegExp(`^${GITHUB_ORG}/`, 'i'), '')
    if (!/^[\w.-]+$/.test(repository) || !Number.isInteger(input.number) || input.number < 1) throw new MockError('Issue inválida.')
    if (!canLabelEntryTestIssue(state, input.labeledBy)) throw new MockError('Só a staff e os capitães marcam issues do teste de entrada.')
    const same = (i: { repository: string; number: number | null }) => i.repository === repository && i.number === input.number
    if (!input.labeled) {
      db.set((s) => ({ ...s, entryTestIssues: s.entryTestIssues.filter((i) => !same(i)) }))
      track('entry_test_issue_unlabeled', { repository, number: input.number })
      return
    }
    if (state.entryTestIssues.some(same)) return
    const title = input.title.trim()
    if (title.length < 5) throw new MockError('A issue precisa de um título.')
    db.set((s) => ({
      ...s,
      entryTestIssues: [...s.entryTestIssues, { id: newId(), repository, number: input.number, title, url: `https://github.com/${GITHUB_ORG}/${repository}/issues/${input.number}`, labeledBy: input.labeledBy, labeledAt: new Date().toISOString() }],
    }))
    touchSync()
    track('entry_test_issue_labeled', { repository, number: input.number })
  })
}

/**
 * `push`, `pull_request_review.submitted`, `issue_comment.created` or `pull_request.opened` by someone in the project (04/12): what
 * counts as activity for inactivity. A commit counts with or without a PR, draft or not; a review and a comment on a PR or an issue
 * count; opening a PR counts once. Moving a board card is not here on purpose: it is not activity.
 */
export function activityRecorded(projectId: string, userId: string, kind: ProjectActivity['kind'], ref: string, at?: string) {
  const event = { commit: 'push', review: 'pull_request_review.submitted', comment: 'issue_comment.created', 'pull-request': 'pull_request.opened' }[kind]
  return mockAction(`github.webhook.${event}`, { projectId, userId, kind, ref }, () => {
    const state = db.get()
    if (!state.projects.some((p) => p.id === projectId)) throw new MockError('Projeto não encontrado.')
    if (!ref.trim()) throw new MockError('Diga de onde veio a atividade.')
    const next = withActivity(state, { projectId, userId, kind, ref: ref.trim(), at })
    if (next === state) return { recorded: false }
    db.set(() => next)
    touchSync()
    track('squad_activity_recorded', { projectId, userId, kind })
    return { recorded: true }
  })
}
