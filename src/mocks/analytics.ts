import { logFinish, logStart } from '@/debug/debug-store'
import { db } from './db'

export type AnalyticsEventName =
  | 'account_created'
  | 'onboarding_started'
  | 'onboarding_step_completed'
  | 'onboarding_skipped'
  | 'onboarding_completed'
  | 'profile_completed'
  | 'profile_published'
  | 'profile_unpublished'
  | 'account_linked'
  | 'signup_blocked_underage'
  | 'discussion_created'
  | 'discussion_replied'
  | 'discussion_solution_changed'
  | 'showcase_draft_started'
  | 'showcase_project_published'
  | 'trajectory_record_added'
  | 'trajectory_record_updated'
  | 'trajectory_record_deleted'
  | 'profile_about_saved'
  | 'profile_cover_updated'
  | 'email_verified'
  | 'feed_post_created'
  | 'feed_post_blocked'
  | 'feed_post_visibility_changed'
  | 'feed_post_deleted'
  | 'feed_post_removed'
  | 'feed_comment_removed'
  | 'feed_post_reacted'
  | 'feed_collection_created'
  | 'feed_post_collected'
  | 'feed_post_saved'
  | 'feed_comment_created'
  | 'feed_comment_blocked'
  | 'feed_comment_deleted'
  | 'feed_announcement_pinned'
  | 'feed_post_edited'
  | 'feed_project_published'
  | 'feed_project_updated'
  | 'feed_project_read_failed'
  | 'squad_test_submitted'
  | 'squad_test_approved'
  | 'squad_project_created'
  | 'squad_application_submitted'
  | 'squad_application_decided'
  | 'squad_joined'
  | 'delivery_accepted'
  | 'delivery_returned'
  | 'validator_application_submitted'
  | 'validator_application_decided'
  | 'validation_requested'
  | 'validation_assigned'
  | 'validation_conflict_declared'
  | 'validation_review_decided'
  | 'validation_recorded'
  | 'validation_published'
  | 'validation_unpublished'
  | 'validation_contested'

/**
 * Persists a product event. Props carry ids and choices, never personal data.
 * Only the debug log is bounded: the relational event history must not lose conversions.
 */
export function track(event: AnalyticsEventName, props: Record<string, unknown> = {}) {
  db.set((state) => ({
    ...state,
    events: [{ event, props, at: new Date().toISOString() }, ...state.events],
  }))
  logFinish(logStart(`analytics: ${event}`, props), { status: 'success' })
}
