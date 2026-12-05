import { achievementDefinitions, staffAchievementKey } from '@/mocks/achievements'
import { logActivity } from '@/mocks/activity'
import { track } from '@/mocks/analytics'
import { db, newId, type MockDb, type User } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { isStaff, requireText } from '@/mocks/squads'

export const MIN_REASON = 10

function staff(actorId: string) {
  if (!isStaff(db.get().users.find((u) => u.id === actorId))) throw new MockError('Só a staff faz isso.')
}

/** The manual achievements the staff can grant: the catalog's manual ones and the ones the staff created. */
export function grantableAchievements(state: Pick<MockDb, 'staffAchievements'>) {
  return achievementDefinitions(state).filter((a) => a.manual)
}

/** Who may receive an achievement: any account still open. */
export function canReceiveAchievement(user: User): boolean {
  return !user.deletedAt
}

export type StaffAchievementInput = { name: string; description: string; glyph: string }

/**
 * The staff creates a manual achievement. Only the staff creates and grants these (docs/achievements/spec.md): the
 * platform never unlocks them, and a member cannot ask for one. The text passes the same automatic moderation.
 */
export function createStaffAchievement(actorId: string, input: StaffAchievementInput) {
  return mockAction('panel-admin.achievements.store', { actorId, input }, () => {
    staff(actorId)
    const name = requireText(input.name, 3, 'Dê um nome de ao menos 3 caracteres.', 'name')
    if (name.length > 40) throw new MockError('O nome cabe em 40 caracteres.', 'name')
    const description = requireText(input.description, 10, 'Diga em ao menos 10 caracteres o que a pessoa fez.', 'description')
    if (description.length > 140) throw new MockError('A descrição cabe em 140 caracteres.', 'description')
    const glyph = input.glyph.trim()
    if (glyph.length < 1 || glyph.length > 4) throw new MockError('A marca da medalha tem de 1 a 4 caracteres.', 'glyph')
    const taken = achievementDefinitions(db.get()).some((a) => a.name.toLowerCase() === name.toLowerCase())
    if (taken) throw new MockError('Já existe uma conquista com este nome.', 'name')
    const id = newId()
    db.set((s) => ({
      ...s,
      staffAchievements: [...s.staffAchievements, { id, name, description, glyph, createdBy: actorId, createdAt: new Date().toISOString() }],
    }))
    logActivity(actorId, 'achievement.created', 'achievement', staffAchievementKey(id), name)
    track('staff_achievement_created', { key: staffAchievementKey(id) })
    return { key: staffAchievementKey(id) }
  })
}

/**
 * Why this achievement cannot be granted to this member now, or null. The screen reads the same rule, so the button
 * never shows for a grant the action will refuse.
 */
export function grantBlocker(state: MockDb, userId: string, key: string): string | null {
  const user = state.users.find((u) => u.id === userId)
  if (!user || !canReceiveAchievement(user)) return 'Escolha uma pessoa com conta aberta.'
  if (!grantableAchievements(state).some((a) => a.key === key)) return 'Só conquistas manuais são concedidas pela staff.'
  if (state.achievementGrants.some((g) => g.userId === userId && g.key === key && g.revokedAt === null)) return `${user.name} já tem esta conquista.`
  return null
}

/** The staff gives a manual achievement to a member, with the reason. It shows on the profile as granted by the staff. */
export function grantAchievement(actorId: string, userId: string, key: string, reason: string) {
  return mockAction('panel-admin.members.achievements.store', { actorId, userId, key, reason }, () => {
    staff(actorId)
    const blocker = grantBlocker(db.get(), userId, key)
    if (blocker) throw new MockError(blocker)
    const text = requireText(reason, MIN_REASON, `Explique o motivo em pelo menos ${MIN_REASON} caracteres.`, 'reason')
    const grant = { id: newId(), userId, key, grantedBy: actorId, reason: text, grantedAt: new Date().toISOString(), revokedAt: null, revokedBy: null, revokeReason: null }
    db.set((s) => ({ ...s, achievementGrants: [...s.achievementGrants, grant] }))
    logActivity(actorId, 'achievement.granted', 'achievement', key, `${userId}: ${text}`)
    track('achievement_granted', { key, source: 'administration' })
    return { id: grant.id }
  })
}

/** The staff takes a granted achievement back. The grant stays in the log with who revoked it and why. */
export function revokeAchievement(actorId: string, grantId: string, reason: string) {
  return mockAction('panel-admin.members.achievements.destroy', { actorId, grantId, reason }, () => {
    staff(actorId)
    const grant = db.get().achievementGrants.find((g) => g.id === grantId)
    if (!grant || grant.revokedAt) throw new MockError('Esta conquista já foi revogada.')
    const text = requireText(reason, MIN_REASON, `Explique o motivo em pelo menos ${MIN_REASON} caracteres.`, 'reason')
    const at = new Date().toISOString()
    db.set((s) => ({
      ...s,
      achievementGrants: s.achievementGrants.map((g) => (g.id === grantId ? { ...g, revokedAt: at, revokedBy: actorId, revokeReason: text } : g)),
    }))
    logActivity(actorId, 'achievement.revoked', 'achievement', grant.key, `${grant.userId}: ${text}`)
    track('achievement_revoked', { key: grant.key })
  })
}
