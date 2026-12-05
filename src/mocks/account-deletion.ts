import type { MockDb, User } from './db'
import { withCompleteness } from './profile-completeness'
import { isStaff, logEntry } from './squads'
import { locksValidatorRequirements } from './validation'

/** What the screens and the records call someone whose account no longer exists. */
export const DELETED_MEMBER_NAME = 'Um membro'

/**
 * Why the member cannot delete the account now, or null when they can. The action refuses with this text and the
 * screen shows it in place of the button, so the button never shows for an action that will be refused.
 */
export function deletionBlocker(state: MockDb, userId: string): string | null {
  const user = state.users.find((u) => u.id === userId)
  if (!user || user.deletedAt) return 'Conta não encontrada.'
  if (isStaff(user)) return 'Contas da staff são excluídas pelo super admin, em Usuários.'
  const squad = state.squads.find((s) => s.captainId === userId)
  if (squad) return `Você é capitão do squad ${squad.name}. Avise a sua saída em Meu squad e passe o squad antes de excluir a conta.`
  if (locksValidatorRequirements(state, userId)) {
    return 'Você é validador. Pause ou saia do time de validadores em Validador › Configurações antes de excluir a conta.'
  }
  if (state.validationRequests.some((r) => r.validatorId === userId && (r.status === 'offered' || r.status === 'assigned'))) {
    return 'Você tem validações aceitas em andamento. Registre-as, ou saia do time de validadores, antes de excluir a conta.'
  }
  return null
}

/**
 * The account after the member deleted it (docs/identidade-e-perfil.md, Excluir a conta). Follows the terms of use: the
 * contributions in the squads stay in the log and the validations, given or received, stay without the holder's name.
 *
 * - Leaves with the person: name, e-mail, birth date, bio, objective, situation, linked networks, password, sessions;
 *   the profile and its trajectory (with its history), the Matriz, applications, entry test, notifications, saves,
 *   bookmarks, collections, reactions and drafts; the Feed publications not shared with the community.
 * - Stays, authored by "Um membro": what was public and collective (Feed publications shared with the community,
 *   comments, discussions, published Showcase projects and their feedback), the squad log, the deliveries and
 *   credits, and the validations.
 *
 * The row of the user stays, so nothing that points to it breaks; every other row is removed together with whatever
 * depended on it.
 */
export function anonymizeAccount(state: MockDb, userId: string, at: string): MockDb {
  // Feed: what the author shared stays; a diary entry nobody was meant to read goes. Staff removals stay for audit.
  const keeps = (post: MockDb['feedPosts'][number]) => (post.sharedOnFeed ? !(post.deletedAt && !post.removal) : !!post.removal)
  const goneIds = new Set(state.feedPosts.filter((p) => p.userId === userId && !keeps(p)).map((p) => p.id))
  const feedPosts = state.feedPosts
    .filter((p) => !goneIds.has(p.id))
    .map((p) => {
      const reactions = p.reactions.filter((r) => r.userId !== userId)
      if (p.userId !== userId) return { ...p, reactions }
      // The answer about the objective is private to the person, whatever the post.
      return {
        ...p,
        reactions,
        objectiveProgress: 'none' as const,
        learningId: null,
        collectionIds: [],
        revisions: p.revisions.map((r) => ({ ...r, objectiveProgress: 'none' as const })),
      }
    })
  const sharedProjectIds = new Set(feedPosts.map((p) => p.projectId).filter((id): id is string => !!id))

  // Showcase: a published project stays; a draft goes with its feedback.
  const draftIds = new Set(state.showcaseProjects.filter((p) => p.authorId === userId && !p.publishedAt).map((p) => p.id))
  const showcaseFeedbacks = state.showcaseFeedbacks.filter((f) => !draftIds.has(f.projectId))
  const feedbackIds = new Set(showcaseFeedbacks.map((f) => f.id))

  const activeMemberships = state.memberships.filter((m) => m.userId === userId && m.leftAt === null)
  const user = state.users.find((u) => u.id === userId)!

  return {
    ...state,
    users: state.users.map((u) => (u.id === userId ? anonymous(u, at) : u)),
    passwords: Object.fromEntries(Object.entries(state.passwords).filter(([id]) => id !== userId)),
    passwordResets: state.passwordResets.filter((r) => r.email.toLowerCase() !== user.email.toLowerCase()),
    session: state.session?.userId === userId ? null : state.session,
    profiles: state.profiles.filter((p) => p.userId !== userId),
    profileRevisions: state.profileRevisions.filter((r) => r.userId !== userId),
    skillMatrices: state.skillMatrices.filter((m) => m.userId !== userId),
    feedPosts,
    feedComments: state.feedComments.filter((c) => !goneIds.has(c.postId)),
    feedBookmarks: state.feedBookmarks.filter((b) => b.userId !== userId && !goneIds.has(b.postId)),
    feedCollections: state.feedCollections.filter((c) => c.userId !== userId),
    memberProjects: state.memberProjects.filter((p) => p.userId !== userId || sharedProjectIds.has(p.id)),
    discussions: state.discussions.map((d) => (d.context?.type === 'post' && goneIds.has(d.context.id) ? { ...d, context: null } : d)),
    showcaseProjects: state.showcaseProjects.filter((p) => !draftIds.has(p.id)),
    showcaseFeedbacks,
    showcaseFeedbackVotes: state.showcaseFeedbackVotes.filter((v) => v.userId !== userId && feedbackIds.has(v.feedbackId)),
    showcaseSaves: state.showcaseSaves.filter((s) => s.userId !== userId && !draftIds.has(s.projectId)),
    muralPosts: state.muralPosts.map((p) => ({ ...p, reactions: p.reactions.filter((r) => r.userId !== userId) })),
    muralReads: state.muralReads.filter((r) => r.userId !== userId),
    muralNotificationOptOuts: state.muralNotificationOptOuts.filter((o) => o.userId !== userId),
    notifications: state.notifications.filter((n) => n.notifiableId !== userId),
    notificationOptOuts: state.notificationOptOuts.filter((o) => o.userId !== userId),
    // The staff's manual achievements leave with the person; the activity log keeps what the staff did.
    achievementGrants: state.achievementGrants.filter((g) => g.userId !== userId),
    applications: state.applications.filter((a) => a.userId !== userId),
    entryTests: state.entryTests.filter((t) => t.userId !== userId),
    captainInvitations: state.captainInvitations.filter((i) => i.userId !== userId),
    // The person leaves the squads they are in; the log keeps that they were there. What the captain wrote to them is private.
    memberships: state.memberships.map((m) =>
      m.userId !== userId
        ? m
        : {
            ...m,
            leftAt: m.leftAt ?? at,
            leavesAt: null,
            leftReason: m.leftAt === null ? 'Conta excluída' : m.leftReason,
            exitFeedback: null,
            inactivityMessage: null,
            inactivityMessageAt: null,
            inactivityMessageBy: null,
            inactivityAnswer: null,
            inactivityAnsweredAt: null,
          },
    ),
    squadLog: [
      ...state.squadLog,
      ...activeMemberships.map((m) => ({ ...logEntry({ squadId: m.squadId, projectId: m.projectId, kind: 'member-left', actorId: userId, subjectId: userId }), at })),
    ],
    events: [
      ...activeMemberships.map((m) => ({ event: 'squad_left', props: { squadId: m.squadId, projectId: m.projectId, userId, role: 'member' }, at })),
      ...state.events,
    ],
    squads: state.squads.map((s) => ({
      ...s,
      subcaptainId: s.subcaptainId === userId ? null : s.subcaptainId,
      subcaptainInviteeId: s.subcaptainInviteeId === userId ? null : s.subcaptainInviteeId,
    })),
    subcaptainVotes: state.subcaptainVotes.map((v) => ({
      ...v,
      electedId: v.electedId === userId ? null : v.electedId,
      candidates: v.candidates.filter((c) => c.userId !== userId),
      ballots: v.ballots.filter((b) => b.voterId !== userId && b.candidateId !== userId),
    })),
    // The validations stay, without the holder's name. A request still waiting for a validator is cancelled.
    validatorApplications: state.validatorApplications.filter((a) => a.userId !== userId),
    validators: state.validators.map((v) =>
      v.userId !== userId
        ? v
        : {
            ...v,
            jobTitle: '',
            company: '',
            pause: v.pause && { ...v.pause, reason: '' },
            exit: v.exit && { ...v.exit, reason: '' },
            areaChange: v.areaChange && { ...v.areaChange, reason: '' },
          },
    ),
    validationRequests: state.validationRequests.map((r) =>
      r.memberId === userId && (r.status === 'queued' || r.status === 'offered' || r.status === 'assigned') ? { ...r, status: 'cancelled' as const } : r,
    ),
    validations: state.validations.map((v) =>
      v.validatorId === userId ? { ...v, validator: { name: DELETED_MEMBER_NAME, jobTitle: null, company: null } } : v,
    ),
  }
}

/** The user row of a deleted account: only what is not about the person survives. */
function anonymous(user: User, at: string): User {
  return withCompleteness({
    ...user,
    name: DELETED_MEMBER_NAME,
    // Unique and unusable: the real e-mail and username are free for a new account.
    email: `${user.id}@conta-excluida.invalid`,
    username: `membro-${user.id}`,
    emailVerifiedAt: null,
    hasPassword: false,
    birthDate: '',
    linkedAccounts: [],
    githubSuggestion: null,
    objective: null,
    areas: [],
    startingPoint: null,
    languages: [],
    spokenLanguages: [],
    situation: null,
    openToOpportunities: false,
    city: null,
    photoUrl: null,
    bio: '',
    portfolioUrl: '',
    published: false,
    profileCompletedAt: null,
    profileReminder: { dismissals: 0, hiddenUntil: null },
    deletedAt: at,
  })
}
