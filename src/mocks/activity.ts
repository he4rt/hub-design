import { db, newId, type ActivityAction, type ActivityEntry } from './db'

/** What the administration's log says about each action, in the staff's words (pt-BR). */
export const ACTIVITY_LABELS: Record<ActivityAction, string> = {
  'user.suspended': 'Suspendeu a conta',
  'user.reinstated': 'Reativou a conta',
  'user.deleted': 'Excluiu a conta',
  'user.role-changed': 'Mudou o papel',
  'user.validator-approver-changed': 'Mudou a qualificação para aprovar validadores',
  'feed.post-removed': 'Removeu uma publicação do Feed',
  'feed.comment-removed': 'Removeu um comentário do Feed',
  'feed.post-restored': 'Desfez a remoção de uma publicação',
  'feed.comment-restored': 'Desfez a remoção de um comentário',
  'achievement.created': 'Criou uma conquista',
  'achievement.granted': 'Concedeu uma conquista',
  'achievement.revoked': 'Revogou uma conquista',
}

/**
 * Records something the staff did to people or to community content, like Laravel's activity log. Call it inside
 * the action that does it, in the same write; only the staff reads it.
 */
export function logActivity(
  actorId: string,
  action: ActivityAction,
  subjectType: ActivityEntry['subjectType'],
  subjectId: string,
  reason: string | null = null,
) {
  const entry: ActivityEntry = { id: newId(), actorId, action, subjectType, subjectId, reason, at: new Date().toISOString() }
  db.set((s) => ({ ...s, activityLog: [...(s.activityLog ?? []), entry] }))
}
