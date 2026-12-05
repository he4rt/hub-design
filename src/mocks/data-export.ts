import type { MockDb } from './db'

/** Bumped when the shape of the file changes, so whoever reads an old download knows which one it is. */
export const DATA_EXPORT_FORMAT = 1

/**
 * What the member downloads in "Baixar meus dados": everything the API holds that is theirs, as it would send it to
 * them. It lists only the member's own rows, cut like `viewState` (server/actions.ts): never the password hash, never
 * what only the staff reads (who removed a publication, a validator's declared conflicts), and never another person's
 * text or data. A row that sits in someone else's thread (a reply under their discussion, a comment under their
 * publication) is not here; the one they wrote is.
 */
export function exportOf(state: MockDb, userId: string, at: string) {
  const user = state.users.find((u) => u.id === userId)
  if (!user) return null
  const profile = state.profiles.find((p) => p.userId === userId)
  // The author reads why the staff removed their text, never who removed it.
  const hideRemover = <T extends { removal: { removedBy: string } | null }>(item: T): T => (item.removal ? { ...item, removal: { ...item.removal, removedBy: '' } } : item)
  const requests = state.validationRequests
    .filter((r) => r.memberId === userId || r.validatorId === userId)
    .map((r) => ({ ...r, conflicts: [], declines: [] }))
  const received = state.validations.filter((v) => v.memberId === userId && v.status === 'recorded')

  return {
    format: DATA_EXPORT_FORMAT,
    exportedAt: at,
    account: {
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerifiedAt: user.emailVerifiedAt,
      username: user.username,
      birthDate: user.birthDate,
      role: user.role,
      origin: user.origin,
      hasPassword: user.hasPassword,
      linkedAccounts: user.linkedAccounts,
      termsAcceptedAt: user.termsAcceptedAt,
      usageNoticeAcceptedAt: user.usageNoticeAcceptedAt,
      showcaseGuidelinesAcceptedAt: user.showcaseGuidelinesAcceptedAt,
      codeOfConductAcceptedAt: user.codeOfConductAcceptedAt,
      onboardingStartedAt: user.onboardingStartedAt,
      onboardedAt: user.onboardedAt,
      createdAt: user.createdAt,
    },
    profile: {
      objective: user.objective,
      areas: user.areas,
      startingPoint: user.startingPoint,
      languages: user.languages,
      spokenLanguages: user.spokenLanguages,
      situation: user.situation,
      openToOpportunities: user.openToOpportunities,
      city: user.city,
      photoUrl: user.photoUrl,
      bio: user.bio,
      portfolioUrl: user.portfolioUrl,
      published: user.published,
      completeness: user.completeness,
      profileCompletedAt: user.profileCompletedAt,
      githubSuggestion: user.githubSuggestion,
    },
    trajectory: {
      coverImageUrl: profile?.coverImageUrl ?? null,
      knowledge: profile?.knowledge ?? [],
      learnings: profile?.learnings ?? [],
      experiences: profile?.experiences ?? [],
      articles: profile?.articles ?? [],
      evidences: profile?.evidences ?? [],
      history: state.profileRevisions.filter((r) => r.userId === userId),
      skillMatrices: state.skillMatrices.filter((m) => m.userId === userId),
    },
    publications: {
      feedPosts: state.feedPosts.filter((p) => p.userId === userId).map(hideRemover),
      feedComments: state.feedComments.filter((c) => c.userId === userId).map(hideRemover),
      feedCollections: state.feedCollections.filter((c) => c.userId === userId),
      feedBookmarks: state.feedBookmarks.filter((b) => b.userId === userId),
      memberProjects: state.memberProjects.filter((p) => p.userId === userId),
      discussions: state.discussions.filter((d) => d.authorId === userId).map((d) => ({ ...d, replies: d.replies.filter((r) => r.authorId === userId) })),
      discussionReplies: state.discussions.flatMap((d) => d.replies.filter((r) => r.authorId === userId).map((r) => ({ ...r, discussionId: d.id }))),
      showcaseProjects: state.showcaseProjects.filter((p) => p.authorId === userId),
      showcaseFeedbacks: state.showcaseFeedbacks.filter((f) => f.authorId === userId),
      showcaseSaves: state.showcaseSaves.filter((s) => s.userId === userId),
    },
    squads: {
      entryTest: state.entryTests.find((t) => t.userId === userId) ?? null,
      applications: state.applications.filter((a) => a.userId === userId),
      memberships: state.memberships.filter((m) => m.userId === userId),
      // The delivery belongs to the squad: the member's own credit in it, not the other people's.
      deliveries: state.deliveries.flatMap((d) => {
        const credit = d.credits.find((c) => c.userId === userId)
        return credit ? [{ id: d.id, projectId: d.projectId, title: d.title, status: d.status, credit }] : []
      }),
    },
    validations: {
      received,
      given: state.validations.filter((v) => v.validatorId === userId),
      requests,
      contestations: state.contestations.filter((c) => c.openedBy === userId || received.some((v) => v.id === c.validationId)),
      validator: state.validators.find((v) => v.userId === userId) ?? null,
      validatorApplications: state.validatorApplications.filter((a) => a.userId === userId),
    },
    notifications: state.notifications.filter((n) => n.notifiableId === userId),
  }
}
