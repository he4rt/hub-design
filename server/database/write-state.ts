import type { MockDb } from '@/mocks/db'
import { first, insert, update } from './connection'

/**
 * Writes a whole prototype state (the `MockDb` of src/mocks/db.ts) into the relational tables.
 * Used by the seeder and after every action; the order follows the foreign keys. Sessions, pending
 * social logins and computed values (completeness, achievements, journey) are not part of it.
 */
const BCRYPT = /^\$2[aby]\$/

export function writeState(state: MockDb) {
  for (const user of state.users) {
    const password = state.passwords[user.id]
    insert('users', {
      id: user.id,
      name: user.name,
      email: user.email,
      email_verified_at: user.emailVerifiedAt,
      // A bcrypt hash is kept; a plain password (the seed's, or one an action just set) is hashed.
      password: !password ? null : BCRYPT.test(password) ? password : Bun.password.hashSync(password, { algorithm: 'bcrypt', cost: 10 }),
      role: user.role,
      approves_validators: user.approvesValidators,
      origin: user.origin,
      username: user.username,
      birth_date: user.birthDate,
      usage_notice_accepted_at: user.usageNoticeAcceptedAt,
      terms_accepted_at: user.termsAcceptedAt,
      showcase_guidelines_accepted_at: user.showcaseGuidelinesAcceptedAt,
      code_of_conduct_accepted_at: user.codeOfConductAcceptedAt,
      onboarding_started_at: user.onboardingStartedAt,
      onboarded_at: user.onboardedAt,
      objective: user.objective,
      starting_point: user.startingPoint,
      situation: user.situation,
      open_to_opportunities: user.openToOpportunities,
      city_name: user.city?.name,
      city_uf: user.city?.uf,
      photo_url: user.photoUrl,
      bio: user.bio,
      portfolio_url: user.portfolioUrl,
      published: user.published,
      profile_completed_at: user.profileCompletedAt,
      profile_reminder_dismissals: user.profileReminder.dismissals,
      profile_reminder_hidden_until: user.profileReminder.hiddenUntil,
      created_at: user.createdAt,
      updated_at: user.createdAt,
      deleted_at: user.deletedAt,
      suspended_at: user.suspension?.at,
      suspension_reason: user.suspension?.reason,
      suspended_by: user.suspension?.by,
    })
    user.areas.forEach((area, position) => insert('user_areas', { user_id: user.id, area, position }))
    user.languages.forEach((language, position) => insert('user_languages', { user_id: user.id, language, position }))
    user.spokenLanguages.forEach(({ language, level }, position) => insert('user_spoken_languages', { user_id: user.id, language, level, position }))
    for (const account of user.linkedAccounts) {
      insert('linked_accounts', { user_id: user.id, provider: account.provider, handle: account.handle, linked_at: account.linkedAt })
    }
    const suggestion = user.githubSuggestion
    suggestion?.areas.forEach((value, position) => insert('github_suggestion_items', { user_id: user.id, kind: 'area', value, position }))
    suggestion?.languages.forEach((value, position) =>
      insert('github_suggestion_items', { user_id: user.id, kind: 'language', value, position }),
    )
  }
  for (const revision of state.profileRevisions) {
    insert('profile_revisions', { id: revision.id, user_id: revision.userId, actor_id: revision.actorId, collection: revision.collection, record_id: revision.recordId, operation: revision.operation, snapshot: revision.snapshot, at: revision.at })
  }
  for (const reset of state.passwordResets) {
    insert('password_reset_tokens', { email: reset.email, token: reset.token, created_at: reset.createdAt })
  }
  for (const event of state.events.toReversed()) {
    insert('analytics_events', { event: event.event, props: event.props, at: event.at })
  }

  writeSquads(state)

  for (const profile of state.profiles) {
    const user_id = profile.userId
    insert('member_profiles', {
      user_id,
      cover_image_url: profile.coverImageUrl,
    })
    for (const k of profile.knowledge) {
      insert('declared_knowledge', { id: k.id, user_id, competency: k.competency, level: k.level, declared_at: k.declaredAt, visibility: k.visibility })
    }
    for (const l of profile.learnings) {
      insert('learning_records', {
        id: l.id,
        user_id,
        title: l.title,
        description: l.description,
        origin: l.origin,
        completed_at: l.completedAt,
        url: l.url,
        visibility: l.visibility,
      })
    }
    for (const e of profile.experiences) {
      insert('experience_records', {
        id: e.id,
        user_id,
        role: e.role,
        organization: e.organization,
        description: e.description,
        started_at: e.startedAt,
        ended_at: e.endedAt,
        visibility: e.visibility,
      })
    }
    for (const a of profile.articles) {
      insert('articles', {
        id: a.id,
        user_id,
        title: a.title,
        summary: a.summary,
        url: a.url,
        source: a.source,
        published_at: a.publishedAt,
        visibility: a.visibility,
      })
    }
    for (const v of profile.evidences) {
      insert('technical_evidences', {
        id: v.id,
        user_id,
        kind: v.kind,
        repository: v.repository,
        ref: v.ref,
        title: v.title,
        context: v.context,
        url: v.url,
        date: v.date,
        project_id: v.projectId,
        visibility: v.visibility,
      })
    }
  }
  for (const m of state.skillMatrices) {
    insert('skill_matrices', {
      user_id: m.userId,
      area: m.area,
      seniority: m.seniority,
      completed_at: m.completedAt,
      reassess_in: m.reassessIn,
      promotion_in: m.promotionIn,
      updated_at: m.updatedAt,
    })
    for (const s of m.skills) {
      insert('skill_matrix_skills', { user_id: m.userId, skill: s.skill, current_level: s.current, target_level: s.target })
    }
  }

  for (const c of state.feedCollections) insert('feed_collections', { id: c.id, user_id: c.userId, name: c.name, created_at: c.createdAt })
  for (const p of state.memberProjects) {
    insert('member_projects', {
      id: p.id,
      user_id: p.userId,
      repository_full_name: p.repository.fullName,
      repository_url: p.repository.url,
      pitch: p.pitch,
      read_name: p.read.name,
      read_description: p.read.description,
      read_language: p.read.language,
      read_license: p.read.license,
      read_pushed_at: p.read.pushedAt,
      product_md: p.read.files.product,
      product_metrics_md: p.read.files.metrics,
      readme_md: p.read.files.readme,
      repository_status: p.repositoryStatus,
      read_at: p.readAt,
      created_at: p.createdAt,
    })
    for (const r of p.revisions) {
      insert('member_project_revisions', { project_id: p.id, intent: r.intent, pitch: r.pitch, help_request: r.helpRequest, replaced_at: r.replacedAt })
    }
  }
  for (const post of state.feedPosts) {
    insert('feed_posts', {
      id: post.id,
      user_id: post.userId,
      learned: post.learned,
      applied: post.applied,
      objective_progress: post.objectiveProgress,
      learning_id: post.learningId,
      project_id: post.projectId,
      shared_on_feed: post.sharedOnFeed,
      shown_on_profile: post.shownOnProfile,
      show_reaction_counts: post.showReactionCounts,
      created_at: post.createdAt,
      edited_at: post.editedAt,
      deleted_at: post.deletedAt,
      removal_reason: post.removal?.reason ?? null,
      removed_by: post.removal?.removedBy ?? null,
      removed_at: post.removal?.removedAt ?? null,
    })
    for (const r of post.revisions) {
      insert('feed_post_revisions', {
        post_id: post.id,
        learned: r.learned,
        applied: r.applied,
        objective_progress: r.objectiveProgress,
        replaced_at: r.replacedAt,
      })
    }
    for (const r of post.reactions) {
      insert('feed_post_reactions', { post_id: post.id, user_id: r.userId, type: r.type, created_at: r.createdAt })
    }
    post.collectionIds.forEach((collection_id, position) =>
      insert('feed_collection_posts', { collection_id, post_id: post.id, position }),
    )
  }
  for (const b of state.feedBookmarks) insert('feed_bookmarks', { user_id: b.userId, post_id: b.postId, created_at: b.createdAt })
  for (const c of state.feedComments) {
    insert('feed_comments', { id: c.id, post_id: c.postId, user_id: c.userId, body: c.body, created_at: c.createdAt, deleted_at: c.deletedAt,
      removal_reason: c.removal?.reason ?? null, removed_by: c.removal?.removedBy ?? null, removed_at: c.removal?.removedAt ?? null,
      edited_at: c.editedAt,
    })
  }
  insert('community_settings', {
    id: 1,
    whatsapp_invite_url: state.communitySettings.whatsappInviteUrl,
    whatsapp_invite_updated_at: state.communitySettings.whatsappInviteUpdatedAt,
    whatsapp_invite_updated_by: state.communitySettings.whatsappInviteUpdatedBy,
  })
  for (const b of state.homeBanners) {
    insert('home_banners', {
      id: b.id,
      kind: b.kind,
      partner: b.partner,
      text: b.text,
      link_label: b.link?.label,
      link_url: b.link?.url,
      active: b.active,
      created_at: b.createdAt,
    })
  }

  for (const d of state.discussions) {
    insert('discussions', {
      id: d.id,
      title: d.title,
      category: d.category,
      author_id: d.authorId,
      body: d.body,
      context_type: d.context?.type,
      context_id: d.context?.id,
      created_at: d.createdAt,
    })
    for (const r of d.replies) {
      insert('discussion_replies', { id: r.id, discussion_id: d.id, author_id: r.authorId, body: r.body, created_at: r.createdAt })
    }
    if (d.solvedReplyId) update('discussions', { id: d.id }, { solved_reply_id: d.solvedReplyId })
  }

  for (const p of state.showcaseProjects) {
    insert('showcase_projects', {
      id: p.id,
      slug: p.slug,
      title: p.title,
      summary: p.summary,
      area: p.area,
      author_id: p.authorId,
      link: p.link,
      kind: p.kind,
      data_source: p.dataSource,
      area_name: p.areaName,
      about: p.about,
      about_source: p.aboutSource,
      article_file_name: p.article?.fileName,
      article_markdown: p.article?.markdown,
      commercial: p.commercial,
      shared_on_feed: p.sharedOnFeed,
      shown_on_profile: p.shownOnProfile,
      deleted_at: p.deletedAt,
      created_at: p.createdAt,
      updated_at: p.updatedAt,
      published_at: p.publishedAt,
    })
    p.tools.forEach((name, position) => insert('showcase_project_tools', { project_id: p.id, position, name }))
    p.images.forEach((url, position) => insert('showcase_project_images', { project_id: p.id, position, url }))
    p.helpRequests.forEach((r, position) =>
      insert('showcase_help_requests', { id: r.id, project_id: p.id, position, question: r.question, context: r.context, topic: r.topic }),
    )
    if (p.github) {
      const g = p.github
      insert('showcase_project_repositories', {
        project_id: p.id,
        full_name: g.fullName,
        archived: g.archived ? 1 : 0,
        pushed_at: g.pushedAt,
        open_issues: g.openIssues,
        license: g.license,
        read_at: g.readAt,
      })
      g.languages.forEach((name, position) => insert('showcase_project_repository_languages', { project_id: p.id, position, name }))
    }
  }
  // A reply is always stored after the feedback it answers, so the state's order keeps parents first.
  for (const f of state.showcaseFeedbacks) {
    insert('showcase_feedbacks', {
      id: f.id,
      project_id: f.projectId,
      author_id: f.authorId,
      parent_id: f.parentId,
      body: f.body,
      created_at: f.createdAt,
    })
    for (const questionId of f.questionIds) insert('showcase_feedback_questions', { feedback_id: f.id, help_request_id: questionId })
  }
  for (const v of state.showcaseFeedbackVotes) {
    insert('showcase_feedback_votes', { feedback_id: v.feedbackId, user_id: v.userId, created_at: v.createdAt })
  }
  for (const s of state.showcaseSaves) insert('showcase_saves', { project_id: s.projectId, user_id: s.userId, created_at: s.createdAt })

  writeValidation(state)
  for (const n of state.validationNominations ?? []) {
    insert('validation_nominations', {
      id: n.id, captain_id: n.captainId, member_id: n.memberId, squad_id: n.squadId, delivery_id: n.deliveryId, area: n.area,
      question: n.question, status: n.status, request_id: n.requestId, created_at: n.createdAt, answered_at: n.answeredAt,
    })
    n.topics.forEach((topic, position) => insert('validation_nomination_topics', { nomination_id: n.id, topic, position }))
  }
  // The request points to its nomination, which points back to it: set once both exist.
  for (const r of state.validationRequests) {
    if (r.nominationId) update('validation_requests', { id: r.id }, { nomination_id: r.nominationId })
    if (r.improvement) update('validation_requests', { id: r.id }, { improves_validation_id: r.improvement.validationId, improvement_pr_url: r.improvement.prUrl })
  }
  for (const c of state.objectiveCheckIns ?? []) {
    insert('objective_check_ins', { id: c.id, user_id: c.userId, objective: c.objective, progress: c.progress, note: c.note, answered_at: c.answeredAt })
  }
  for (const d of state.objectiveCheckInDismissals ?? []) insert('objective_check_in_dismissals', { user_id: d.userId, month: d.month })
  for (const r of state.reports ?? []) {
    insert('reports', {
      id: r.id, kind: r.kind, author_id: r.authorId, subject_user_id: r.subjectUserId, target_type: r.targetType, target_id: r.targetId,
      reason: r.reason, subject: r.subject, message: r.message, evidence_url: r.evidenceUrl, status: r.status,
      first_response_at: r.firstResponseAt, first_response_by: r.firstResponseBy, outcome: r.outcome, facts: r.facts,
      measure_note: r.measureNote, reply: r.reply, decided_at: r.decidedAt, decided_by: r.decidedBy,
      appeal_text: r.appealText, appealed_at: r.appealedAt, created_at: r.createdAt,
    })
  }
  for (const h of state.reportHandlers ?? []) insert('report_handlers', { user_id: h.userId, designated_by: h.designatedBy, designated_at: h.designatedAt })
  writeMural(state)
  for (const o of state.notificationOptOuts ?? []) insert('notification_opt_outs', { user_id: o.userId, preference: o.preference })
  for (const a of state.activityLog ?? []) {
    insert('activity_log', { id: a.id, actor_id: a.actorId, action: a.action, subject_type: a.subjectType, subject_id: a.subjectId, reason: a.reason, at: a.at })
  }
  for (const a of state.staffAchievements ?? []) {
    insert('staff_achievements', { id: a.id, name: a.name, description: a.description, glyph: a.glyph, created_by: a.createdBy, created_at: a.createdAt })
  }
  for (const g of state.achievementGrants ?? []) {
    insert('achievement_grants', {
      id: g.id, user_id: g.userId, key: g.key, granted_by: g.grantedBy, reason: g.reason, granted_at: g.grantedAt,
      revoked_at: g.revokedAt, revoked_by: g.revokedBy, revoke_reason: g.revokeReason,
    })
  }
  for (const n of state.notifications ?? []) {
    insert('notifications', { id: n.id, type: n.type, notifiable_id: n.notifiableId, data: n.data, read_at: n.readAt, created_at: n.createdAt })
  }
}

function writeSquads(state: MockDb) {
  for (const s of state.squads) {
    insert('squads', {
      id: s.id,
      slug: s.slug,
      name: s.name,
      description: s.description,
      captain_id: s.captainId,
      captain_since: s.captainSince ?? null,
      captainless_since: s.captainlessSince ?? null,
      subcaptain_id: s.subcaptainId ?? null,
      subcaptain_vacated_at: s.subcaptainVacatedAt ?? null,
      subcaptain_invitee_id: s.subcaptainInviteeId ?? null,
      crest_shape: s.crest?.shape ?? null,
      crest_symbol: s.crest?.symbol ?? null,
      crest_color: s.crest?.color ?? null,
      status: s.status,
      created_at: s.createdAt,
    })
  }
  for (const p of state.projects) {
    insert('projects', {
      id: p.id,
      squad_id: p.squadId,
      slug: p.slug,
      name: p.name,
      goal: p.goal,
      seats: p.seats,
      repository_full_name: p.repository?.fullName,
      repository_url: p.repository?.url,
      board_number: p.board?.number,
      board_url: p.board?.url,
      status: p.status,
      audience: p.audience ?? '',
      scope: p.scope ?? '',
      started_at: p.startedAt,
      ended_at: p.endedAt,
      paused_at: p.pausedAt ?? null,
      pause_reason: p.pauseReason ?? null,
      paused_captain_id: p.pausedCaptainId ?? null,
      paused_reminded_at: p.pausedRemindedAt ?? null,
      window_opens_at: p.applicationWindow?.opensAt,
      window_closes_at: p.applicationWindow?.closesAt,
      duration_weeks: p.durationWeeks ?? null,
    })
    const project_id = p.id
    p.roles.forEach((r, position) => {
      insert('project_roles', { project_id, role: r.id, seats: r.seats, position })
      r.criteria.forEach((c, i) => insert('project_role_criteria', { project_id, role: r.id, id: c.id, text: c.text, topic: c.topic ?? null, essential: c.essential ?? false, position: i }))
    })
    p.acceptanceCriteria.forEach((c, position) => insert('project_acceptance_criteria', { project_id, id: c.id, text: c.text, position }))
    ;(p.definitionOfDone ?? []).forEach((c, position) => insert('project_definition_of_done', { project_id, id: c.id, text: c.text, position }))
    p.evaluationCriteria.forEach((c, position) =>
      insert('project_evaluation_criteria', { project_id, id: c.id, competency: c.competency, description: c.description, position }),
    )
    p.applicationQuestions.forEach((q, position) =>
      insert('project_application_questions', { project_id, id: q.id, text: q.text, required: q.required, position }),
    )
    p.stack.forEach((technology, position) => insert('project_stack', { project_id, technology, position }))
    for (const level of p.expectedLevel) insert('project_expected_levels', { project_id, level })
  }
  for (const m of state.memberships) {
    insert('squad_memberships', {
      id: m.id,
      squad_id: m.squadId,
      project_id: m.projectId,
      user_id: m.userId,
      role: m.roleId,
      joined_at: m.joinedAt,
      left_at: m.leftAt,
      left_reason: m.leftReason,
      leaves_at: m.leavesAt,
      shown_on_profile: m.shownOnProfile,
      carried_from_id: m.carriedFromId ?? null,
      continue_until: m.continueUntil ?? null,
      next_project_id: m.nextProjectId ?? null,
      exit_feedback: m.exitFeedback ?? null,
      last_active_at: m.lastActiveAt ?? null,
      inactivity_message: m.inactivityMessage ?? null,
      inactivity_message_at: m.inactivityMessageAt ?? null,
      inactivity_message_by: m.inactivityMessageBy ?? null,
      inactivity_answer: m.inactivityAnswer ?? null,
      inactivity_answered_at: m.inactivityAnsweredAt ?? null,
      inactivity_repeats: m.inactivityRepeats ?? 0,
    })
  }
  for (const t of state.entryTests) {
    insert('entry_tests', {
      user_id: t.userId,
      pull_request_repository: t.pullRequest.repository,
      pull_request_number: t.pullRequest.number,
      pull_request_url: t.pullRequest.url,
      pull_request_title: t.pullRequest.title,
      status: t.status,
      reviewer: t.reviewer,
      opened_at: t.openedAt,
      approved_at: t.approvedAt,
    })
  }
  for (const a of state.applications) {
    insert('squad_applications', {
      id: a.id,
      project_id: a.projectId,
      user_id: a.userId,
      status: a.status,
      waitlisted_at: a.waitlistedAt ?? null,
      offered_at: a.offeredAt ?? null,
      role: a.roleId,
      decision_feedback: a.decision?.feedback,
      decided_by: a.decision?.decidedBy,
      decided_at: a.decision?.decidedAt,
      github_invite: a.githubInvite,
      invited_at: a.invitedAt ?? null,
      invite_resends: a.inviteResends ?? 0,
      created_at: a.createdAt,
    })
    for (const answer of a.answers) {
      insert('squad_application_answers', { application_id: a.id, question_id: answer.questionId, answer: answer.answer })
    }
    for (const e of a.evidence) {
      insert('squad_application_evidence', { application_id: a.id, role: e.roleId, criterion_id: e.criterionId, met: e.met, text: e.text, url: e.url ?? null, confirmed: e.confirmed ?? null })
    }
  }
  for (const b of state.boardItems) {
    insert('board_items', {
      id: b.id,
      project_id: b.projectId,
      done_when: b.doneWhen ?? null,
      issue_number: b.issue.number,
      issue_title: b.issue.title,
      issue_url: b.issue.url,
      status: b.status,
      kind: b.kind,
      criterion_id: b.criterionId,
      updated_at: b.updatedAt,
    })
    for (const user_id of b.assigneeIds) insert('board_item_assignees', { board_item_id: b.id, user_id })
    for (const pr of b.pullRequests) {
      insert('board_item_pull_requests', { board_item_id: b.id, number: pr.number, url: pr.url, merged: pr.merged, author_id: pr.authorId })
      const id = lastId()
      for (const user_id of pr.coAuthorIds) insert('board_item_pull_request_co_authors', { pull_request_id: id, user_id })
      for (const user_id of pr.reviewerIds ?? []) insert('board_item_pull_request_reviewers', { pull_request_id: id, user_id })
      for (const p of pr.declaredParts ?? []) insert('board_item_pull_request_parts', { pull_request_id: id, user_id: p.userId, part: p.part })
    }
  }
  for (const d of state.deliveries) {
    insert('squad_deliveries', {
      id: d.id,
      project_id: d.projectId,
      board_item_id: d.boardItemId,
      title: d.title,
      kind: d.kind,
      criterion_id: d.criterionId,
      status: d.status,
      collaboration: d.collaboration,
      context: d.context,
      returned_reason: d.returnedReason,
      decided_by: d.decidedBy,
      decided_at: d.decidedAt,
      created_at: d.createdAt,
    })
    d.credits.forEach((c, position) => insert('squad_delivery_credits', { delivery_id: d.id, user_id: c.userId, part: c.part, position }))
    for (const e of d.evidence) {
      insert('squad_delivery_evidence', { delivery_id: d.id, kind: e.kind, ref: e.ref, url: e.url, author_id: e.authorId })
    }
    for (const entry of d.decisions ?? []) {
      insert('squad_delivery_decisions', { id: entry.id, delivery_id: d.id, decision: entry.decision, actor_id: entry.actorId, reason: entry.reason, at: entry.at })
    }
  }
  for (const l of state.squadLog) {
    insert('squad_log_entries', {
      id: l.id,
      squad_id: l.squadId,
      project_id: l.projectId,
      kind: l.kind,
      actor_id: l.actorId,
      subject_id: l.subjectId,
      detail: l.detail,
      reason: l.reason,
      at: l.at,
    })
  }
  for (const e of state.captainExits ?? []) {
    insert('squad_captain_exits', {
      id: e.id, squad_id: e.squadId, project_id: e.projectId, captain_id: e.captainId, reason: e.reason, successor_id: e.successorId,
      successor_kind: e.successorKind, invitee_id: e.inviteeId, staff_reply: e.staffReply, staff_reply_by: e.staffReplyBy,
      staff_replied_at: e.staffRepliedAt, created_at: e.createdAt,
    })
  }
  for (const l of state.captainLeaves ?? []) {
    insert('squad_captain_leaves', {
      id: l.id, squad_id: l.squadId, project_id: l.projectId, captain_id: l.captainId, reason: l.reason, interim_id: l.interimId,
      ends_at: l.endsAt, extended_at: l.extendedAt, extended_by: l.extendedBy, status: l.status, outcome: l.outcome, ended_at: l.endedAt,
      created_at: l.createdAt,
    })
  }
  for (const i of state.captainInvitations ?? []) {
    insert('squad_captain_invitations', {
      id: i.id, squad_id: i.squadId, user_id: i.userId, invited_by: i.invitedBy, reason: i.reason, status: i.status,
      created_at: i.createdAt, decided_at: i.decidedAt, kind: i.kind ?? 'captain', exit_id: i.exitId ?? null, leave_id: i.leaveId ?? null,
      expires_at: i.expiresAt ?? null,
    })
  }
  for (const a of state.projectActivities ?? []) {
    insert('project_activities', { id: a.id, project_id: a.projectId, user_id: a.userId, kind: a.kind, ref: a.ref, at: a.at })
  }
  for (const e of state.projectExtensions ?? []) {
    insert('project_extensions', {
      id: e.id, project_id: e.projectId, weeks: e.weeks, reason: e.reason, requested_by: e.requestedBy, status: e.status,
      decided_by: e.decidedBy, decided_at: e.decidedAt, refusal_reason: e.refusalReason, created_at: e.createdAt,
    })
  }
  for (const v of state.subcaptainVotes ?? []) {
    insert('squad_subcaptain_votes', {
      id: v.id, squad_id: v.squadId, opened_at: v.openedAt, opened_by: v.openedBy, signup_ends_at: v.signupEndsAt,
      voting_ends_at: v.votingEndsAt, status: v.status, elected_id: v.electedId,
    })
    for (const c of v.candidates) insert('squad_subcaptain_candidates', { vote_id: v.id, user_id: c.userId, signed_at: c.signedAt })
    for (const b of v.ballots) insert('squad_subcaptain_ballots', { vote_id: v.id, candidate_id: b.candidateId, voter_id: b.voterId, yes: b.yes })
  }
  for (const r of state.squadRules ?? []) {
    insert('squad_rules', { key: r.key, value: r.value, updated_by: r.updatedBy, reason: r.reason, updated_at: r.updatedAt })
  }
  for (const c of state.squadRuleChanges ?? []) {
    insert('squad_rule_changes', { id: c.id, key: c.key, from_value: c.from, to_value: c.to, actor_id: c.actorId, reason: c.reason, at: c.at })
  }
  for (const r of state.projectEndRequests ?? []) {
    insert('project_end_requests', {
      id: r.id,
      project_id: r.projectId,
      requested_by: r.requestedBy,
      reason: r.reason,
      criteria_met: JSON.stringify(r.criteriaMet ?? []),
      archive_repository: r.archiveRepository,
      status: r.status,
      decided_by: r.decidedBy,
      decided_at: r.decidedAt,
      refusal_reason: r.refusalReason,
      created_at: r.createdAt,
    })
  }
  for (const r of state.projectReviews ?? []) {
    insert('project_reviews', {
      project_id: r.projectId, requested_by: r.requestedBy, note: r.note, carry: JSON.stringify(r.carry), status: r.status, created_at: r.createdAt,
      decided_by: r.decidedBy, decided_at: r.decidedAt,
      check_what: r.checklist?.what ?? null, check_audience: r.checklist?.audience ?? null, check_scope: r.checklist?.scope ?? null,
      check_stack: r.checklist?.stack ?? null, check_roles: r.checklist?.roles ?? null,
    })
  }
  for (const a of state.projectAreas ?? []) {
    insert('project_areas', { area: a.area, active: a.active, position: a.position, updated_by: a.updatedBy, updated_at: a.updatedAt })
  }
  for (const i of state.entryTestIssues ?? []) {
    insert('entry_test_issues', { id: i.id, repository: i.repository, number: i.number, title: i.title, url: i.url, labeled_by: i.labeledBy, labeled_at: i.labeledAt })
  }
  for (const g of state.entryTestIssueSuggestions ?? []) {
    insert('entry_test_issue_suggestions', {
      id: g.id, user_id: g.userId, url: g.url, title: g.title, note: g.note, status: g.status, decided_by: g.decidedBy, decided_at: g.decidedAt,
      refusal_reason: g.refusalReason, created_at: g.createdAt,
    })
  }
  insert('github_sync_state', { id: 1, last_webhook_at: state.githubSync.lastWebhookAt, last_sweep_at: state.githubSync.lastSweepAt })
  state.githubSync.repositories.forEach((full_name, position) => insert('github_repositories', { full_name, position }))
  for (const d of state.githubSync.divergences) {
    insert('github_sync_divergences', { id: d.id, description: d.description, detected_at: d.detectedAt })
  }
}

function writeValidation(state: MockDb) {
  for (const a of state.validatorApplications) {
    insert('validator_applications', {
      id: a.id,
      user_id: a.userId,
      primary_area: a.primaryArea,
      secondary_area: a.secondaryArea,
      mentoring: a.mentoring,
      community_contribution: a.communityContribution,
      job_title: a.jobTitle,
      company: a.company,
      employer_consent_at: a.employerConsentAt,
      status: a.status,
      decision_motive: a.decision?.motive,
      decision_reason: a.decision?.reason,
      decision_next_steps: a.decision?.nextSteps,
      decided_by: a.decision?.decidedBy,
      decided_at: a.decision?.decidedAt,
      created_at: a.createdAt,
    })
    a.links.forEach((url, position) => insert('validator_application_links', { application_id: a.id, url, position }))
  }
  for (const v of state.validators) {
    insert('validators', {
      user_id: v.userId,
      primary_area: v.primaryArea,
      secondary_area: v.secondaryArea,
      approved_at: v.approvedAt,
      job_title: v.jobTitle,
      company: v.company,
      suspension_reason: v.suspension?.reason,
      suspended_by: v.suspension?.by,
      suspended_at: v.suspension?.at,
      pause_reason: v.pause?.reason,
      pause_requested_at: v.pause?.requestedAt,
      pause_decided_by: v.pause?.decidedBy,
      pause_decided_at: v.pause?.decidedAt,
      exit_reason: v.exit?.reason,
      exit_requested_at: v.exit?.requestedAt,
      exit_decided_by: v.exit?.decidedBy,
      exit_decided_at: v.exit?.decidedAt,
      area_change_primary: v.areaChange?.primaryArea,
      area_change_secondary: v.areaChange?.secondaryArea,
      area_change_reason: v.areaChange?.reason,
      area_change_requested_at: v.areaChange?.requestedAt,
      area_change_status: v.areaChange?.status,
      area_change_decided_by: v.areaChange?.decidedBy,
      area_change_decided_at: v.areaChange?.decidedAt,
      area_change_note: v.areaChange?.note,
      area_change_decline_reason: v.areaChange?.declineReason,
      area_change_next_steps: v.areaChange?.nextSteps,
      last_assigned_at: v.lastAssignedAt,
    })
    v.approvedAreas.forEach((area, position) => insert('validator_approved_areas', { validator_id: v.userId, area, position }))
  }
  for (const r of state.validationRequests) {
    insert('validation_requests', {
      id: r.id,
      member_id: r.memberId,
      project_id: r.projectId,
      criterion_id: r.criterionId,
      feedback_area: r.brief?.area,
      contribution: r.brief?.contribution,
      feedback_question: r.brief?.question,
      feedback_reference: r.brief?.reference,
      status: r.status,
      validator_id: r.validatorId,
      offered_at: r.offeredAt,
      assigned_at: r.assignedAt,
      requeued_at: r.requeuedAt,
      created_at: r.createdAt,
    })
    for (const delivery_id of r.deliveryIds) insert('validation_request_deliveries', { request_id: r.id, delivery_id })
    r.brief?.contributionKinds.forEach((kind, position) => insert('validation_request_contributions', { request_id: r.id, kind, position }))
    r.brief?.topics.forEach((topic, position) => insert('validation_request_topics', { request_id: r.id, topic, position }))
    for (const c of r.conflicts) {
      insert('validation_request_conflicts', { request_id: r.id, validator_id: c.validatorId, description: c.description, at: c.at })
    }
    for (const d of r.declines ?? []) {
      insert('validation_request_declines', { request_id: r.id, validator_id: d.validatorId, reason: d.reason, note: d.note, at: d.at })
    }
  }
  for (const v of state.validations) {
    insert('validations', {
      id: v.id,
      request_id: v.requestId,
      member_id: v.memberId,
      validator_id: v.validatorId,
      validator_name: v.validator.name,
      validator_job_title: v.validator.jobTitle,
      validator_company: v.validator.company,
      project_id: v.projectId,
      competency: v.competency,
      context: v.context,
      contribution: v.contribution,
      answer: v.answer,
      conflict_declared: v.conflictOfInterest.declared,
      conflict_description: v.conflictOfInterest.description,
      insufficient_evidence: v.insufficientEvidence,
      status: v.status,
      recorded_at: v.recordedAt,
      read_at: v.readAt,
      published: v.published,
      published_at: v.publishedAt,
      outcome: v.outcome,
      growth_missing: v.growth?.missing,
      growth_practice: v.growth?.practice,
    })
    v.strengths.forEach((p, position) =>
      insert('validation_points', { validation_id: v.id, kind: 'strength', position, text: p.text, evidence_ref: p.evidenceRef }),
    )
    v.improvements.forEach((p, position) =>
      insert('validation_points', {
        validation_id: v.id,
        kind: 'improvement',
        position,
        text: p.text,
        evidence_ref: p.evidenceRef,
        suggestion: p.suggestion,
      }),
    )
  }
  // Both point to validations, which point back to requests: set them once every row exists.
  for (const v of state.validations) if (v.supersedesId) update('validations', { id: v.id }, { supersedes_id: v.supersedesId })
  for (const r of state.validationRequests) {
    if (r.supersedesId) update('validation_requests', { id: r.id }, { supersedes_id: r.supersedesId })
  }
  for (const c of state.contestations) {
    insert('contestations', {
      id: c.id,
      validation_id: c.validationId,
      opened_by: c.openedBy,
      round: c.round,
      target: c.target,
      reason: c.reason,
      status: c.status,
      decided_by: c.decision?.by,
      decision_note: c.decision?.note,
      decided_at: c.decision?.at,
      created_at: c.createdAt,
    })
    c.points.forEach((text, position) => insert('contestation_points', { contestation_id: c.id, position, text }))
  }
}

/** After projects: an application post points to one. */
function writeMural(state: MockDb) {
  for (const p of state.muralPosts) {
    insert('mural_posts', {
      id: p.id, kind: p.kind, title: p.title, body: p.body, link_url: p.linkUrl, project_id: p.projectId,
      opens_at: p.opensAt, closes_at: p.closesAt, starts_at: p.startsAt, duration_minutes: p.durationMinutes,
      place: p.place, recording_url: p.recordingUrl, pinned_at: p.pinnedAt, created_by: p.createdBy,
      created_at: p.createdAt, published_by: p.publishedBy, publish_at: p.publishAt, edited_at: p.editedAt,
      unpublished_at: p.unpublishedAt, unpublished_by: p.unpublishedBy,
    })
    p.revisions.forEach((r, position) =>
      insert('mural_post_revisions', { post_id: p.id, position, content: r.content, edited_by: r.editedBy, replaced_at: r.replacedAt, notified_members: r.notifiedMembers }),
    )
    for (const r of p.reactions) insert('mural_post_reactions', { post_id: p.id, user_id: r.userId, type: r.type, created_at: r.createdAt })
  }
  for (const r of state.muralReads) insert('mural_reads', { user_id: r.userId, seen_at: r.seenAt })
  for (const o of state.muralNotificationOptOuts) insert('mural_notification_opt_outs', { user_id: o.userId, kind: o.kind })
}

function lastId(): number {
  return (first<{ id: number }>('SELECT last_insert_rowid() AS id') as { id: number }).id
}
