import type {
  Area,
  BoardItem,
  Discussion,
  FeedPost,
  MemberProfile,
  MockDb,
  MuralPost,
  Project,
  ShowcaseFeedback,
  ShowcaseProject,
  SquadApplication,
  SquadDelivery,
  User,
  Validation,
  ValidationRequest,
} from '@/mocks/db'
import { withCompleteness } from '@/mocks/profile-completeness'
import { all, first } from './connection'

/*
 * Reads the relational tables back into the shapes the screens use (the types of src/mocks/db.ts),
 * like the Laravel Data classes a page receives. Child rows keep their insertion order.
 */

type R = Record<string, any>

function groupBy(rows: R[], key: string): Map<string, R[]> {
  const groups = new Map<string, R[]>()
  for (const row of rows) {
    const k = String(row[key])
    groups.set(k, [...(groups.get(k) ?? []), row])
  }
  return groups
}

const bool = (value: unknown) => value === 1
const removalOf = (row: R) =>
  row.removed_at ? { reason: row.removal_reason, removedBy: row.removed_by, removedAt: row.removed_at } : null

function readSkillMatrices(): MockDb['skillMatrices'] {
  const skills = groupBy(all('SELECT * FROM skill_matrix_skills ORDER BY rowid'), 'user_id')
  return all<R>('SELECT * FROM skill_matrices ORDER BY rowid').map((m) => ({
    userId: m.user_id,
    area: m.area,
    seniority: m.seniority,
    skills: (skills.get(m.user_id) ?? []).map((s) => ({ skill: s.skill, current: s.current_level, target: s.target_level })),
    completedAt: m.completed_at,
    reassessIn: m.reassess_in,
    promotionIn: m.promotion_in,
    updatedAt: m.updated_at,
  }))
}

export function readUsers(where = '', params: Record<string, unknown> = {}): User[] {
  const users = all<R>(`SELECT * FROM users ${where} ORDER BY rowid`, params)
  const areas = groupBy(all('SELECT * FROM user_areas ORDER BY position'), 'user_id')
  const languages = groupBy(all('SELECT * FROM user_languages ORDER BY position'), 'user_id')
  const spoken = groupBy(all('SELECT * FROM user_spoken_languages ORDER BY position'), 'user_id')
  const accounts = groupBy(all('SELECT * FROM linked_accounts ORDER BY rowid'), 'user_id')
  const suggestions = groupBy(all('SELECT * FROM github_suggestion_items ORDER BY position'), 'user_id')
  return users.map((u) => {
    const suggestion = suggestions.get(u.id)
    return withCompleteness({
      id: u.id,
      name: u.name,
      email: u.email,
      emailVerifiedAt: u.email_verified_at,
      role: u.role,
      approvesValidators: bool(u.approves_validators),
      origin: u.origin,
      linkedAccounts: (accounts.get(u.id) ?? []).map((a) => ({ provider: a.provider, handle: a.handle, linkedAt: a.linked_at })),
      hasPassword: u.password !== null,
      username: u.username,
      birthDate: u.birth_date,
      usageNoticeAcceptedAt: u.usage_notice_accepted_at,
      termsAcceptedAt: u.terms_accepted_at,
      showcaseGuidelinesAcceptedAt: u.showcase_guidelines_accepted_at,
      codeOfConductAcceptedAt: u.code_of_conduct_accepted_at,
      onboardingStartedAt: u.onboarding_started_at,
      onboardedAt: u.onboarded_at,
      objective: u.objective,
      areas: (areas.get(u.id) ?? []).map((a) => a.area as Area),
      startingPoint: u.starting_point,
      languages: (languages.get(u.id) ?? []).map((l) => l.language),
      spokenLanguages: (spoken.get(u.id) ?? []).map((l) => ({ language: l.language, level: l.level })),
      situation: u.situation,
      openToOpportunities: bool(u.open_to_opportunities),
      city: u.city_name ? { name: u.city_name, uf: u.city_uf } : null,
      photoUrl: u.photo_url,
      bio: u.bio,
      portfolioUrl: u.portfolio_url,
      published: bool(u.published),
      githubSuggestion: suggestion
        ? {
            areas: suggestion.filter((s) => s.kind === 'area').map((s) => s.value),
            languages: suggestion.filter((s) => s.kind === 'language').map((s) => s.value),
          }
        : null,
      completeness: { percent: 0, missing: [] },
      profileCompletedAt: u.profile_completed_at,
      profileReminder: { dismissals: u.profile_reminder_dismissals, hiddenUntil: u.profile_reminder_hidden_until },
      createdAt: u.created_at,
      deletedAt: u.deleted_at,
      suspension: u.suspended_at ? { reason: u.suspension_reason, at: u.suspended_at, by: u.suspended_by } : null,
    })
  })
}

export function readProfiles(where = '', params: Record<string, unknown> = {}): MemberProfile[] {
  const byUser = (table: string) => groupBy(all(`SELECT * FROM ${table} ORDER BY rowid`), 'user_id')
  const knowledge = byUser('declared_knowledge')
  const learnings = byUser('learning_records')
  const experiences = byUser('experience_records')
  const articles = byUser('articles')
  const evidences = byUser('technical_evidences')
  return all<R>(`SELECT * FROM member_profiles ${where} ORDER BY rowid`, params).map((p) => ({
    userId: p.user_id,
    coverImageUrl: p.cover_image_url,
    knowledge: (knowledge.get(p.user_id) ?? []).map((k) => ({
      id: k.id,
      competency: k.competency,
      level: k.level,
      declaredAt: k.declared_at,
      visibility: k.visibility,
    })),
    learnings: (learnings.get(p.user_id) ?? []).map((l) => ({
      id: l.id,
      title: l.title,
      description: l.description,
      origin: l.origin,
      completedAt: l.completed_at,
      url: l.url,
      visibility: l.visibility,
    })),
    experiences: (experiences.get(p.user_id) ?? []).map((e) => ({
      id: e.id,
      role: e.role,
      organization: e.organization,
      description: e.description,
      startedAt: e.started_at,
      endedAt: e.ended_at,
      visibility: e.visibility,
    })),
    articles: (articles.get(p.user_id) ?? []).map((a) => ({
      id: a.id,
      title: a.title,
      summary: a.summary,
      url: a.url,
      source: a.source,
      publishedAt: a.published_at,
      visibility: a.visibility,
    })),
    evidences: (evidences.get(p.user_id) ?? []).map((v) => ({
      id: v.id,
      kind: v.kind,
      repository: v.repository,
      ref: v.ref,
      title: v.title,
      context: v.context,
      url: v.url,
      date: v.date,
      projectId: v.project_id,
      visibility: v.visibility,
    })),
  }))
}

export function readFeedPosts(where = '', params: Record<string, unknown> = {}): FeedPost[] {
  const reactions = groupBy(all('SELECT * FROM feed_post_reactions ORDER BY rowid'), 'post_id')
  const revisions = groupBy(all('SELECT * FROM feed_post_revisions ORDER BY id'), 'post_id')
  const collections = groupBy(all('SELECT * FROM feed_collection_posts ORDER BY position'), 'post_id')
  return all<R>(`SELECT * FROM feed_posts ${where} ORDER BY rowid`, params).map((p) => ({
    id: p.id,
    userId: p.user_id,
    learned: p.learned,
    applied: p.applied,
    objectiveProgress: p.objective_progress,
    learningId: p.learning_id,
    projectId: p.project_id,
    sharedOnFeed: bool(p.shared_on_feed),
    shownOnProfile: bool(p.shown_on_profile),
    collectionIds: (collections.get(p.id) ?? []).map((c) => c.collection_id),
    reactions: (reactions.get(p.id) ?? []).map((r) => ({ userId: r.user_id, type: r.type, createdAt: r.created_at })),
    showReactionCounts: bool(p.show_reaction_counts),
    createdAt: p.created_at,
    deletedAt: p.deleted_at,
    removal: removalOf(p),
    editedAt: p.edited_at,
    revisions: (revisions.get(p.id) ?? []).map((r) => ({
      learned: r.learned,
      applied: r.applied,
      objectiveProgress: r.objective_progress,
      replacedAt: r.replaced_at,
    })),
  }))
}

function readDiscussions(): Discussion[] {
  const replies = groupBy(all('SELECT * FROM discussion_replies ORDER BY rowid'), 'discussion_id')
  return all<R>('SELECT * FROM discussions ORDER BY rowid').map((d) => ({
    id: d.id,
    title: d.title,
    category: d.category,
    authorId: d.author_id,
    body: d.body,
    createdAt: d.created_at,
    context: d.context_type ? { type: d.context_type, id: d.context_id } : null,
    replies: (replies.get(d.id) ?? []).map((r) => ({ id: r.id, authorId: r.author_id, body: r.body, createdAt: r.created_at })),
    solvedReplyId: d.solved_reply_id,
  }))
}

function readShowcaseProjects(): ShowcaseProject[] {
  const requests = groupBy(all('SELECT * FROM showcase_help_requests ORDER BY position'), 'project_id')
  const tools = groupBy(all('SELECT * FROM showcase_project_tools ORDER BY position'), 'project_id')
  const images = groupBy(all('SELECT * FROM showcase_project_images ORDER BY position'), 'project_id')
  const repositories = groupBy(all('SELECT * FROM showcase_project_repositories'), 'project_id')
  const languages = groupBy(all('SELECT * FROM showcase_project_repository_languages ORDER BY position'), 'project_id')
  return all<R>('SELECT * FROM showcase_projects ORDER BY rowid').map((p) => {
    const repository = repositories.get(p.id)?.[0]
    return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    area: p.area,
    authorId: p.author_id,
    link: p.link,
    kind: p.kind,
    dataSource: p.data_source,
    areaName: p.area_name,
    tools: (tools.get(p.id) ?? []).map((t) => t.name),
    images: (images.get(p.id) ?? []).map((i) => i.url),
    article: p.article_markdown === null ? null : { fileName: p.article_file_name, markdown: p.article_markdown },
    about: p.about,
    aboutSource: p.about_source,
    commercial: bool(p.commercial),
    sharedOnFeed: bool(p.shared_on_feed),
    shownOnProfile: bool(p.shown_on_profile),
    deletedAt: p.deleted_at,
    github: repository
      ? {
          fullName: repository.full_name,
          archived: repository.archived === 1,
          pushedAt: repository.pushed_at,
          openIssues: repository.open_issues,
          license: repository.license,
          languages: (languages.get(p.id) ?? []).map((l) => l.name),
          readAt: repository.read_at,
        }
      : null,
    createdAt: p.created_at,
    updatedAt: p.updated_at,
    publishedAt: p.published_at,
    helpRequests: (requests.get(p.id) ?? []).map((r) => ({ id: r.id, question: r.question, context: r.context, topic: r.topic })),
    }
  })
}

function readShowcaseFeedbacks(): ShowcaseFeedback[] {
  const questions = groupBy(all('SELECT * FROM showcase_feedback_questions ORDER BY rowid'), 'feedback_id')
  return all<R>('SELECT * FROM showcase_feedbacks ORDER BY rowid').map((f) => ({
    id: f.id,
    projectId: f.project_id,
    authorId: f.author_id,
    parentId: f.parent_id,
    body: f.body,
    questionIds: (questions.get(f.id) ?? []).map((q) => q.help_request_id),
    createdAt: f.created_at,
  }))
}

function readProjects(): Project[] {
  const byProject = (table: string, order = 'position') => groupBy(all(`SELECT * FROM ${table} ORDER BY ${order}`), 'project_id')
  const acceptance = byProject('project_acceptance_criteria')
  const evaluation = byProject('project_evaluation_criteria')
  const questions = byProject('project_application_questions')
  const stack = byProject('project_stack')
  const levels = byProject('project_expected_levels', 'rowid')
  const roles = byProject('project_roles')
  const roleCriteria = byProject('project_role_criteria')
  const doneDefinition = byProject('project_definition_of_done')
  return all<R>('SELECT * FROM projects ORDER BY rowid').map((p) => ({
    id: p.id,
    squadId: p.squad_id,
    slug: p.slug,
    name: p.name,
    goal: p.goal,
    acceptanceCriteria: (acceptance.get(p.id) ?? []).map((c) => ({ id: c.id, text: c.text })),
    audience: p.audience ?? '',
    scope: p.scope ?? '',
    definitionOfDone: (doneDefinition.get(p.id) ?? []).map((c) => ({ id: c.id, text: c.text })),
    evaluationCriteria: (evaluation.get(p.id) ?? []).map((c) => ({ id: c.id, competency: c.competency, description: c.description })),
    stack: (stack.get(p.id) ?? []).map((s) => s.technology),
    expectedLevel: (levels.get(p.id) ?? []).map((l) => l.level),
    seats: p.seats,
    applicationQuestions: (questions.get(p.id) ?? []).map((q) => ({ id: q.id, text: q.text, required: bool(q.required) })),
    roles: (roles.get(p.id) ?? []).map((r) => ({
      id: r.role,
      seats: r.seats,
      criteria: (roleCriteria.get(p.id) ?? []).filter((c) => c.role === r.role).map((c) => ({ id: c.id, text: c.text, topic: c.topic ?? null, essential: bool(c.essential) })),
    })),
    applicationWindow: p.window_opens_at ? { opensAt: p.window_opens_at, closesAt: p.window_closes_at } : null,
    durationWeeks: p.duration_weeks ?? null,
    repository: p.repository_full_name ? { fullName: p.repository_full_name, url: p.repository_url } : null,
    board: p.board_number !== null ? { number: p.board_number, url: p.board_url } : null,
    status: p.status,
    startedAt: p.started_at,
    endedAt: p.ended_at,
    pausedAt: p.paused_at ?? null,
    pauseReason: p.pause_reason ?? null,
    pausedCaptainId: p.paused_captain_id ?? null,
    pausedRemindedAt: p.paused_reminded_at ?? null,
  }))
}

function readApplications(): SquadApplication[] {
  const answers = groupBy(all('SELECT * FROM squad_application_answers ORDER BY rowid'), 'application_id')
  const evidence = groupBy(all('SELECT * FROM squad_application_evidence ORDER BY rowid'), 'application_id')
  return all<R>('SELECT * FROM squad_applications ORDER BY rowid').map((a) => ({
    id: a.id,
    projectId: a.project_id,
    userId: a.user_id,
    answers: (answers.get(a.id) ?? []).map((x) => ({ questionId: x.question_id, answer: x.answer })),
    roleId: a.role,
    evidence: (evidence.get(a.id) ?? []).map((e) => ({ roleId: e.role, criterionId: e.criterion_id, met: bool(e.met), text: e.text, url: e.url ?? null, confirmed: e.confirmed === null || e.confirmed === undefined ? null : bool(e.confirmed) })),
    status: a.status,
    decision: a.decided_by ? { feedback: a.decision_feedback ?? '', decidedBy: a.decided_by, decidedAt: a.decided_at } : null,
    githubInvite: a.github_invite,
    waitlistedAt: a.waitlisted_at ?? null,
    offeredAt: a.offered_at ?? null,
    invitedAt: a.invited_at ?? null,
    inviteResends: a.invite_resends ?? 0,
    createdAt: a.created_at,
  }))
}

function readBoardItems(): BoardItem[] {
  const assignees = groupBy(all('SELECT * FROM board_item_assignees ORDER BY rowid'), 'board_item_id')
  const coAuthors = groupBy(all('SELECT * FROM board_item_pull_request_co_authors ORDER BY rowid'), 'pull_request_id')
  const reviewers = groupBy(all('SELECT * FROM board_item_pull_request_reviewers ORDER BY rowid'), 'pull_request_id')
  const parts = groupBy(all('SELECT * FROM board_item_pull_request_parts ORDER BY rowid'), 'pull_request_id')
  const pullRequests = groupBy(all('SELECT * FROM board_item_pull_requests ORDER BY id'), 'board_item_id')
  return all<R>('SELECT * FROM board_items ORDER BY rowid').map((b) => ({
    id: b.id,
    projectId: b.project_id,
    issue: { number: b.issue_number, title: b.issue_title, url: b.issue_url },
    status: b.status,
    kind: b.kind,
    criterionId: b.criterion_id,
    doneWhen: b.done_when ?? null,
    assigneeIds: (assignees.get(b.id) ?? []).map((a) => a.user_id),
    pullRequests: (pullRequests.get(b.id) ?? []).map((pr) => ({
      number: pr.number,
      url: pr.url,
      merged: bool(pr.merged),
      authorId: pr.author_id,
      coAuthorIds: (coAuthors.get(String(pr.id)) ?? []).map((c) => c.user_id),
      reviewerIds: (reviewers.get(String(pr.id)) ?? []).map((r) => r.user_id),
      declaredParts: (parts.get(String(pr.id)) ?? []).map((p) => ({ userId: p.user_id, part: p.part })),
    })),
    updatedAt: b.updated_at,
  }))
}

function readDeliveries(): SquadDelivery[] {
  const credits = groupBy(all('SELECT * FROM squad_delivery_credits ORDER BY position'), 'delivery_id')
  const evidence = groupBy(all('SELECT * FROM squad_delivery_evidence ORDER BY id'), 'delivery_id')
  const decisions = groupBy(all('SELECT * FROM squad_delivery_decisions ORDER BY rowid'), 'delivery_id')
  return all<R>('SELECT * FROM squad_deliveries ORDER BY rowid').map((d) => ({
    id: d.id,
    projectId: d.project_id,
    boardItemId: d.board_item_id,
    title: d.title,
    kind: d.kind,
    criterionId: d.criterion_id,
    status: d.status,
    collaboration: d.collaboration,
    credits: (credits.get(d.id) ?? []).map((c) => ({ userId: c.user_id, part: c.part })),
    context: d.context,
    evidence: (evidence.get(d.id) ?? []).map((e) => ({ kind: e.kind, ref: e.ref, url: e.url, authorId: e.author_id })),
    returnedReason: d.returned_reason,
    decidedBy: d.decided_by,
    decidedAt: d.decided_at,
    decisions: (decisions.get(d.id) ?? []).map((entry) => ({ id: entry.id, decision: entry.decision, actorId: entry.actor_id, reason: entry.reason, at: entry.at })),
    createdAt: d.created_at,
  }))
}

function readValidationRequests(): ValidationRequest[] {
  const deliveries = groupBy(all('SELECT * FROM validation_request_deliveries ORDER BY rowid'), 'request_id')
  const conflicts = groupBy(all('SELECT * FROM validation_request_conflicts ORDER BY id'), 'request_id')
  const declines = groupBy(all('SELECT * FROM validation_request_declines ORDER BY id'), 'request_id')
  const contributions = groupBy(all('SELECT * FROM validation_request_contributions ORDER BY position'), 'request_id')
  const topics = groupBy(all('SELECT * FROM validation_request_topics ORDER BY position'), 'request_id')
  return all<R>('SELECT * FROM validation_requests ORDER BY rowid').map((r) => ({
    id: r.id,
    memberId: r.member_id,
    projectId: r.project_id,
    deliveryIds: (deliveries.get(r.id) ?? []).map((d) => d.delivery_id),
    criterionId: r.criterion_id,
    brief: r.feedback_area ? {
      contributionKinds: (contributions.get(r.id) ?? []).map((c) => c.kind),
      contribution: r.contribution,
      area: r.feedback_area,
      topics: (topics.get(r.id) ?? []).map((t) => t.topic),
      question: r.feedback_question,
      reference: r.feedback_reference ?? '',
    } : null,
    status: r.status,
    validatorId: r.validator_id,
    offeredAt: r.offered_at,
    assignedAt: r.assigned_at,
    declines: (declines.get(r.id) ?? []).map((d) => ({ validatorId: d.validator_id, reason: d.reason, note: d.note, at: d.at })),
    conflicts: (conflicts.get(r.id) ?? []).map((c) => ({ validatorId: c.validator_id, description: c.description, at: c.at })),
    requeuedAt: r.requeued_at,
    supersedesId: r.supersedes_id,
    nominationId: r.nomination_id,
    improvement: r.improves_validation_id ? { validationId: r.improves_validation_id, prUrl: r.improvement_pr_url } : null,
    createdAt: r.created_at,
  }))
}

function readValidations(): Validation[] {
  const points = groupBy(all('SELECT * FROM validation_points ORDER BY position'), 'validation_id')
  return all<R>('SELECT * FROM validations ORDER BY rowid').map((v) => {
    const own = points.get(v.id) ?? []
    return {
      id: v.id,
      requestId: v.request_id,
      memberId: v.member_id,
      validatorId: v.validator_id,
      validator: { name: v.validator_name, jobTitle: v.validator_job_title, company: v.validator_company },
      projectId: v.project_id,
      competency: v.competency,
      context: v.context,
      contribution: v.contribution,
      answer: v.answer ?? undefined,
      strengths: own.filter((p) => p.kind === 'strength').map((p) => ({ text: p.text, evidenceRef: p.evidence_ref })),
      improvements: own
        .filter((p) => p.kind === 'improvement')
        .map((p) => ({ text: p.text, evidenceRef: p.evidence_ref, suggestion: p.suggestion })),
      conflictOfInterest: { declared: bool(v.conflict_declared), description: v.conflict_description },
      insufficientEvidence: bool(v.insufficient_evidence),
      status: v.status,
      recordedAt: v.recorded_at,
      readAt: v.read_at,
      published: bool(v.published),
      publishedAt: v.published_at,
      supersedesId: v.supersedes_id,
      outcome: v.outcome,
      growth: v.outcome === 'grow' ? { missing: v.growth_missing ?? '', practice: v.growth_practice ?? '' } : null,
    }
  })
}

/**
 * The whole model as one `MockDb`. Password hashes are read apart (server/actions.ts), and
 * `session`, `adminSession` and the pending social logins come from the request's cookies.
 */
export function readState(): MockDb {
  const sync = first<R>('SELECT * FROM github_sync_state WHERE id = 1')
  const projectRevisions = groupBy(all<R>('SELECT * FROM member_project_revisions ORDER BY id'), 'project_id')
  const contestationPoints = groupBy(all<R>('SELECT * FROM contestation_points ORDER BY position'), 'contestation_id')
  return {
    users: readUsers(),
    passwords: {},
    passwordResets: all<R>('SELECT * FROM password_reset_tokens ORDER BY rowid').map((r) => ({
      email: r.email,
      token: r.token,
      createdAt: r.created_at,
    })),
    pendingSocialSignUp: null,
    pendingSocialLink: null,
    session: null,
    adminSession: null,
    feedPosts: readFeedPosts(),
    feedCollections: all<R>('SELECT * FROM feed_collections ORDER BY rowid').map((c) => ({
      id: c.id,
      userId: c.user_id,
      name: c.name,
      createdAt: c.created_at,
    })),
    feedBookmarks: all<R>('SELECT * FROM feed_bookmarks ORDER BY rowid').map((b) => ({
      userId: b.user_id,
      postId: b.post_id,
      createdAt: b.created_at,
    })),
    memberProjects: all<R>('SELECT * FROM member_projects ORDER BY rowid').map((p) => ({
      id: p.id,
      userId: p.user_id,
      repository: { fullName: p.repository_full_name, url: p.repository_url },
      pitch: p.pitch,
      read: {
        name: p.read_name,
        description: p.read_description,
        language: p.read_language,
        license: p.read_license,
        pushedAt: p.read_pushed_at,
        files: { product: p.product_md, metrics: p.product_metrics_md, readme: p.readme_md },
      },
      repositoryStatus: p.repository_status,
      readAt: p.read_at,
      createdAt: p.created_at,
      revisions: (projectRevisions.get(p.id) ?? []).map((r) => ({ intent: r.intent, pitch: r.pitch, helpRequest: r.help_request, replacedAt: r.replaced_at })),
    })),
    feedComments: all<R>('SELECT * FROM feed_comments ORDER BY created_at, rowid').map((c) => ({
      id: c.id,
      postId: c.post_id,
      userId: c.user_id,
      body: c.body,
      createdAt: c.created_at,
      deletedAt: c.deleted_at,
      removal: removalOf(c),
      editedAt: c.edited_at,
    })),
    muralPosts: readMuralPosts(),
    muralReads: all<R>('SELECT * FROM mural_reads ORDER BY rowid').map((r) => ({ userId: r.user_id, seenAt: r.seen_at })),
    muralNotificationOptOuts: all<R>('SELECT * FROM mural_notification_opt_outs ORDER BY rowid').map((o) => ({ userId: o.user_id, kind: o.kind })),
    notificationOptOuts: all<R>('SELECT * FROM notification_opt_outs ORDER BY rowid').map((o) => ({ userId: o.user_id, preference: o.preference })),
    notifications: all<R>('SELECT * FROM notifications ORDER BY created_at, rowid').map((n) => ({
      id: n.id, type: n.type, notifiableId: n.notifiable_id, data: JSON.parse(n.data), readAt: n.read_at, createdAt: n.created_at,
    })),
    communitySettings: (() => {
      const row = first<R>('SELECT * FROM community_settings WHERE id = 1')
      return {
        whatsappInviteUrl: row?.whatsapp_invite_url ?? null,
        whatsappInviteUpdatedAt: row?.whatsapp_invite_updated_at ?? null,
        whatsappInviteUpdatedBy: row?.whatsapp_invite_updated_by ?? null,
      }
    })(),
    homeBanners: all<R>('SELECT * FROM home_banners ORDER BY rowid').map((b) => ({
      id: b.id,
      kind: b.kind,
      partner: b.partner,
      text: b.text,
      link: b.link_url ? { label: b.link_label, url: b.link_url } : null,
      active: bool(b.active),
      createdAt: b.created_at,
    })),
    events: all<R>('SELECT * FROM analytics_events ORDER BY id DESC').map((e) => ({ event: e.event, props: JSON.parse(e.props), at: e.at })),
    profiles: readProfiles(),
    profileRevisions: all<R>('SELECT * FROM profile_revisions ORDER BY rowid').map((r) => ({ id: r.id, userId: r.user_id, actorId: r.actor_id, collection: r.collection, recordId: r.record_id, operation: r.operation, snapshot: JSON.parse(r.snapshot), at: r.at })),
    skillMatrices: readSkillMatrices(),
    discussions: readDiscussions(),
    showcaseProjects: readShowcaseProjects(),
    showcaseFeedbacks: readShowcaseFeedbacks(),
    showcaseFeedbackVotes: all<R>('SELECT * FROM showcase_feedback_votes ORDER BY rowid').map((v) => ({
      feedbackId: v.feedback_id,
      userId: v.user_id,
      createdAt: v.created_at,
    })),
    showcaseSaves: all<R>('SELECT * FROM showcase_saves ORDER BY rowid').map((v) => ({
      projectId: v.project_id,
      userId: v.user_id,
      createdAt: v.created_at,
    })),
    squads: all<R>('SELECT * FROM squads ORDER BY rowid').map((s) => ({
      id: s.id,
      slug: s.slug,
      name: s.name,
      description: s.description,
      captainId: s.captain_id,
      captainSince: s.captain_since ?? null,
      captainlessSince: s.captainless_since ?? null,
      subcaptainId: s.subcaptain_id ?? null,
      subcaptainVacatedAt: s.subcaptain_vacated_at ?? null,
      subcaptainInviteeId: s.subcaptain_invitee_id ?? null,
      crest: s.crest_shape ? { shape: s.crest_shape, symbol: s.crest_symbol, color: s.crest_color } : null,
      status: s.status,
      createdAt: s.created_at,
    })),
    projects: readProjects(),
    memberships: all<R>('SELECT * FROM squad_memberships ORDER BY rowid').map((m) => ({
      id: m.id,
      squadId: m.squad_id,
      projectId: m.project_id,
      userId: m.user_id,
      roleId: m.role,
      joinedAt: m.joined_at,
      leftAt: m.left_at,
      leftReason: m.left_reason,
      leavesAt: m.leaves_at ?? null,
      shownOnProfile: bool(m.shown_on_profile),
      carriedFromId: m.carried_from_id ?? null,
      continueUntil: m.continue_until ?? null,
      nextProjectId: m.next_project_id ?? null,
      exitFeedback: m.exit_feedback ?? null,
      lastActiveAt: m.last_active_at ?? null,
      inactivityMessage: m.inactivity_message ?? null,
      inactivityMessageAt: m.inactivity_message_at ?? null,
      inactivityMessageBy: m.inactivity_message_by ?? null,
      inactivityAnswer: m.inactivity_answer ?? null,
      inactivityAnsweredAt: m.inactivity_answered_at ?? null,
      inactivityRepeats: m.inactivity_repeats ?? 0,
    })),
    entryTests: all<R>('SELECT * FROM entry_tests ORDER BY rowid').map((t) => ({
      userId: t.user_id,
      pullRequest: {
        repository: t.pull_request_repository,
        number: t.pull_request_number,
        url: t.pull_request_url,
        title: t.pull_request_title,
      },
      status: t.status,
      reviewer: t.reviewer,
      openedAt: t.opened_at,
      approvedAt: t.approved_at,
    })),
    applications: readApplications(),
    boardItems: readBoardItems(),
    deliveries: readDeliveries(),
    squadLog: all<R>('SELECT * FROM squad_log_entries ORDER BY rowid').map((l) => ({
      id: l.id,
      squadId: l.squad_id,
      projectId: l.project_id,
      kind: l.kind,
      actorId: l.actor_id,
      subjectId: l.subject_id,
      detail: l.detail,
      reason: l.reason,
      at: l.at,
    })),
    captainInvitations: all<R>('SELECT * FROM squad_captain_invitations ORDER BY rowid').map((i) => ({
      id: i.id, squadId: i.squad_id, userId: i.user_id, invitedBy: i.invited_by, reason: i.reason, status: i.status,
      createdAt: i.created_at, decidedAt: i.decided_at, kind: i.kind ?? 'captain', exitId: i.exit_id ?? null, leaveId: i.leave_id ?? null,
      expiresAt: i.expires_at ?? null,
    })),
    captainExits: all<R>('SELECT * FROM squad_captain_exits ORDER BY rowid').map((e) => ({
      id: e.id, squadId: e.squad_id, projectId: e.project_id, captainId: e.captain_id, reason: e.reason, successorId: e.successor_id,
      successorKind: e.successor_kind, inviteeId: e.invitee_id, staffReply: e.staff_reply, staffReplyBy: e.staff_reply_by,
      staffRepliedAt: e.staff_replied_at, createdAt: e.created_at,
    })),
    captainLeaves: all<R>('SELECT * FROM squad_captain_leaves ORDER BY rowid').map((l) => ({
      id: l.id, squadId: l.squad_id, projectId: l.project_id, captainId: l.captain_id, reason: l.reason, interimId: l.interim_id,
      endsAt: l.ends_at, extendedAt: l.extended_at, extendedBy: l.extended_by, status: l.status, outcome: l.outcome, endedAt: l.ended_at,
      createdAt: l.created_at,
    })),
    projectActivities: all<R>('SELECT * FROM project_activities ORDER BY at, rowid').map((a) => ({
      id: a.id, projectId: a.project_id, userId: a.user_id, kind: a.kind, ref: a.ref, at: a.at,
    })),
    projectExtensions: all<R>('SELECT * FROM project_extensions ORDER BY rowid').map((e) => ({
      id: e.id, projectId: e.project_id, weeks: e.weeks, reason: e.reason, requestedBy: e.requested_by, status: e.status,
      decidedBy: e.decided_by, decidedAt: e.decided_at, refusalReason: e.refusal_reason, createdAt: e.created_at,
    })),
    subcaptainVotes: (() => {
      const candidates = groupBy(all('SELECT * FROM squad_subcaptain_candidates ORDER BY signed_at'), 'vote_id')
      const ballots = groupBy(all('SELECT * FROM squad_subcaptain_ballots ORDER BY rowid'), 'vote_id')
      return all<R>('SELECT * FROM squad_subcaptain_votes ORDER BY rowid').map((v) => ({
        id: v.id, squadId: v.squad_id, openedAt: v.opened_at, openedBy: v.opened_by, signupEndsAt: v.signup_ends_at,
        votingEndsAt: v.voting_ends_at, status: v.status, electedId: v.elected_id,
        candidates: (candidates.get(v.id) ?? []).map((c: R) => ({ userId: c.user_id, signedAt: c.signed_at })),
        ballots: (ballots.get(v.id) ?? []).map((b: R) => ({ voterId: b.voter_id, candidateId: b.candidate_id, yes: bool(b.yes) })),
      }))
    })(),
    projectReviews: all<R>('SELECT * FROM project_reviews ORDER BY rowid').map((r) => ({
      projectId: r.project_id, requestedBy: r.requested_by, note: r.note, carry: JSON.parse(String(r.carry || '[]')), status: r.status,
      createdAt: r.created_at, decidedBy: r.decided_by ?? null, decidedAt: r.decided_at ?? null,
      checklist: r.check_what === null ? null : { what: bool(r.check_what), audience: bool(r.check_audience), scope: bool(r.check_scope), stack: bool(r.check_stack), roles: bool(r.check_roles) },
    })),
    projectAreas: all<R>('SELECT * FROM project_areas ORDER BY position').map((a) => ({
      area: a.area, active: bool(a.active), position: a.position, updatedBy: a.updated_by ?? null, updatedAt: a.updated_at ?? null,
    })),
    entryTestIssues: all<R>('SELECT * FROM entry_test_issues ORDER BY labeled_at, rowid').map((i) => ({
      id: i.id, repository: i.repository, number: i.number, title: i.title, url: i.url, labeledBy: i.labeled_by, labeledAt: i.labeled_at,
    })),
    entryTestIssueSuggestions: all<R>('SELECT * FROM entry_test_issue_suggestions ORDER BY rowid').map((g) => ({
      id: g.id, userId: g.user_id, url: g.url, title: g.title, note: g.note, status: g.status, decidedBy: g.decided_by ?? null,
      decidedAt: g.decided_at ?? null, refusalReason: g.refusal_reason ?? null, createdAt: g.created_at,
    })),
    squadRules: all<R>('SELECT * FROM squad_rules ORDER BY key').map((r) => ({
      key: r.key, value: r.value, updatedBy: r.updated_by, reason: r.reason, updatedAt: r.updated_at,
    })),
    squadRuleChanges: all<R>('SELECT * FROM squad_rule_changes ORDER BY at, rowid').map((c) => ({
      id: c.id, key: c.key, from: c.from_value, to: c.to_value, actorId: c.actor_id, reason: c.reason, at: c.at,
    })),
    projectEndRequests: all<R>('SELECT * FROM project_end_requests ORDER BY rowid').map((r) => ({
      id: r.id,
      projectId: r.project_id,
      requestedBy: r.requested_by,
      reason: r.reason,
      criteriaMet: JSON.parse(String(r.criteria_met || '[]')),
      archiveRepository: bool(r.archive_repository),
      status: r.status,
      decidedBy: r.decided_by,
      decidedAt: r.decided_at,
      refusalReason: r.refusal_reason,
      createdAt: r.created_at,
    })),
    githubSync: {
      repositories: all<R>('SELECT full_name FROM github_repositories ORDER BY position').map((r) => r.full_name),
      lastWebhookAt: sync?.last_webhook_at ?? null,
      lastSweepAt: sync?.last_sweep_at ?? null,
      divergences: all<R>('SELECT * FROM github_sync_divergences ORDER BY rowid').map((d) => ({
        id: d.id,
        description: d.description,
        detectedAt: d.detected_at,
      })),
    },
    validatorApplications: (() => {
      const links = groupBy(all('SELECT * FROM validator_application_links ORDER BY position'), 'application_id')
      return all<R>('SELECT * FROM validator_applications ORDER BY rowid').map((a) => ({
        id: a.id,
        userId: a.user_id,
        primaryArea: a.primary_area,
        secondaryArea: a.secondary_area,
        mentoring: a.mentoring,
        communityContribution: a.community_contribution,
        links: (links.get(a.id) ?? []).map((l) => l.url),
        jobTitle: a.job_title,
        company: a.company,
        employerConsentAt: a.employer_consent_at,
        status: a.status,
        decision: a.decided_by
          ? { motive: a.decision_motive, reason: a.decision_reason, nextSteps: a.decision_next_steps, decidedBy: a.decided_by, decidedAt: a.decided_at }
          : null,
        createdAt: a.created_at,
      }))
    })(),
    validators: (() => {
      const areas = all<R>('SELECT * FROM validator_approved_areas ORDER BY position')
      const stepBack = (v: R, kind: 'pause' | 'exit') =>
        v[`${kind}_requested_at`]
          ? { reason: v[`${kind}_reason`], requestedAt: v[`${kind}_requested_at`], decidedBy: v[`${kind}_decided_by`], decidedAt: v[`${kind}_decided_at`] }
          : null
      return all<R>('SELECT * FROM validators ORDER BY rowid').map((v) => ({
      userId: v.user_id,
      approvedAreas: areas.filter((a) => a.validator_id === v.user_id).map((a) => a.area),
      primaryArea: v.primary_area,
      secondaryArea: v.secondary_area,
      approvedAt: v.approved_at,
      jobTitle: v.job_title,
      company: v.company,
      suspension: v.suspended_by ? { reason: v.suspension_reason, by: v.suspended_by, at: v.suspended_at } : null,
      pause: stepBack(v, 'pause'),
      exit: stepBack(v, 'exit'),
      areaChange: v.area_change_requested_at
        ? {
            primaryArea: v.area_change_primary,
            secondaryArea: v.area_change_secondary,
            reason: v.area_change_reason,
            requestedAt: v.area_change_requested_at,
            status: v.area_change_status,
            decidedBy: v.area_change_decided_by,
            decidedAt: v.area_change_decided_at,
            note: v.area_change_note,
            declineReason: v.area_change_decline_reason,
            nextSteps: v.area_change_next_steps,
          }
        : null,
      lastAssignedAt: v.last_assigned_at,
    }))
    })(),
    validationRequests: readValidationRequests(),
    validations: readValidations(),
    validationNominations: (() => {
      const topics = groupBy(all('SELECT * FROM validation_nomination_topics ORDER BY position'), 'nomination_id')
      return all<R>('SELECT * FROM validation_nominations ORDER BY rowid').map((n) => ({
        id: n.id, captainId: n.captain_id, memberId: n.member_id, squadId: n.squad_id, deliveryId: n.delivery_id, area: n.area,
        topics: (topics.get(n.id) ?? []).map((t) => t.topic), question: n.question, status: n.status, requestId: n.request_id,
        createdAt: n.created_at, answeredAt: n.answered_at,
      }))
    })(),
    objectiveCheckIns: all<R>('SELECT * FROM objective_check_ins ORDER BY answered_at, rowid').map((c) => ({
      id: c.id, userId: c.user_id, objective: c.objective, progress: c.progress, note: c.note, answeredAt: c.answered_at,
    })),
    objectiveCheckInDismissals: all<R>('SELECT * FROM objective_check_in_dismissals ORDER BY rowid').map((d) => ({ userId: d.user_id, month: d.month })),
    reports: all<R>('SELECT * FROM reports ORDER BY created_at, rowid').map((r) => ({
      id: r.id, kind: r.kind, authorId: r.author_id, subjectUserId: r.subject_user_id, targetType: r.target_type, targetId: r.target_id,
      reason: r.reason, subject: r.subject, message: r.message, evidenceUrl: r.evidence_url, status: r.status,
      firstResponseAt: r.first_response_at, firstResponseBy: r.first_response_by, outcome: r.outcome, facts: r.facts,
      measureNote: r.measure_note, reply: r.reply, decidedAt: r.decided_at, decidedBy: r.decided_by,
      appealText: r.appeal_text, appealedAt: r.appealed_at, createdAt: r.created_at,
    })),
    reportHandlers: all<R>('SELECT * FROM report_handlers ORDER BY designated_at, rowid').map((h) => ({ userId: h.user_id, designatedBy: h.designated_by, designatedAt: h.designated_at })),
    activityLog: all<R>('SELECT * FROM activity_log ORDER BY at, rowid').map((a) => ({
      id: a.id, actorId: a.actor_id, action: a.action, subjectType: a.subject_type, subjectId: a.subject_id, reason: a.reason, at: a.at,
    })),
    staffAchievements: all<R>('SELECT * FROM staff_achievements ORDER BY created_at, rowid').map((a) => ({
      id: a.id, name: a.name, description: a.description, glyph: a.glyph, createdBy: a.created_by, createdAt: a.created_at,
    })),
    achievementGrants: all<R>('SELECT * FROM achievement_grants ORDER BY granted_at, rowid').map((g) => ({
      id: g.id, userId: g.user_id, key: g.key, grantedBy: g.granted_by, reason: g.reason, grantedAt: g.granted_at,
      revokedAt: g.revoked_at, revokedBy: g.revoked_by, revokeReason: g.revoke_reason,
    })),
    contestations: all<R>('SELECT * FROM contestations ORDER BY rowid').map((c) => ({
      id: c.id,
      validationId: c.validation_id,
      openedBy: c.opened_by,
      round: c.round,
      target: c.target,
      points: (contestationPoints.get(c.id) ?? []).map((p) => p.text),
      reason: c.reason,
      status: c.status,
      decision: c.decided_by ? { by: c.decided_by, note: c.decision_note, at: c.decided_at } : null,
      createdAt: c.created_at,
    })),
  }
}

function readMuralPosts(): MuralPost[] {
  const revisions = groupBy(all('SELECT * FROM mural_post_revisions ORDER BY position'), 'post_id')
  const reactions = groupBy(all('SELECT * FROM mural_post_reactions ORDER BY rowid'), 'post_id')
  return all<R>('SELECT * FROM mural_posts ORDER BY rowid').map((p) => ({
    id: p.id,
    kind: p.kind,
    title: p.title,
    body: p.body,
    linkUrl: p.link_url,
    projectId: p.project_id,
    opensAt: p.opens_at,
    closesAt: p.closes_at,
    startsAt: p.starts_at,
    durationMinutes: p.duration_minutes,
    place: p.place ? JSON.parse(p.place) : null,
    recordingUrl: p.recording_url,
    pinnedAt: p.pinned_at,
    createdBy: p.created_by,
    createdAt: p.created_at,
    publishedBy: p.published_by,
    publishAt: p.publish_at,
    editedAt: p.edited_at,
    unpublishedAt: p.unpublished_at,
    unpublishedBy: p.unpublished_by,
    revisions: (revisions.get(p.id) ?? []).map((r) => ({
      content: JSON.parse(r.content),
      editedBy: r.edited_by,
      replacedAt: r.replaced_at,
      notifiedMembers: r.notified_members === null ? null : bool(r.notified_members),
    })),
    reactions: (reactions.get(p.id) ?? []).map((r) => ({ userId: r.user_id, type: r.type, createdAt: r.created_at })),
  }))
}
