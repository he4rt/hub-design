import { achievementCatalog, type AchievementDefinition, type AchievementGroup } from '@/mocks/achievements'
import type { MemberAchievement } from '@/mocks/db'

export type ShownAchievement = {
  achievement: MemberAchievement
  definition: AchievementDefinition
  /** Why only the owner sees it; null when visitors see it too. */
  privateReason: string | null
}

export const groupLabels: Record<AchievementGroup, string> = {
  arrival: 'Chegada e identidade',
  trajectory: 'Trajetória',
  diary: 'Publicações',
  'entry-test': 'Teste de entrada',
  squads: 'Squads',
  validation: 'Validação',
  community: 'Contribuição para a comunidade',
  tenure: 'Tempo de casa',
  market: 'Mercado',
  manual: 'Concedidas pela staff',
}

/**
 * What the reader may see: others get only achievements whose origin is visible; the owner sees every
 * unlocked one, the hidden ones marked. Catalog order.
 */
export function shownAchievements(
  achievements: MemberAchievement[],
  isOwner: boolean,
  definitions: AchievementDefinition[] = achievementCatalog,
): ShownAchievement[] {
  return definitions.flatMap((definition) => {
    const achievement = achievements.find((item) => item.key === definition.key && item.revokedAt === null)
    if (!achievement) return []
    const privateReason = achievement.isPublic ? null : 'Aparece quando o registro de origem estiver visível.'
    if (privateReason && !isOwner) return []
    return [{ achievement, definition, privateReason }]
  })
}

/** Most recent first, for the short lists. */
export function byRecent(items: ShownAchievement[]): ShownAchievement[] {
  return [...items].sort((a, b) => b.achievement.unlockedAt.localeCompare(a.achievement.unlockedAt))
}

export function groupAchievements(items: ShownAchievement[]): { group: AchievementGroup; items: ShownAchievement[] }[] {
  const groups = Object.keys(groupLabels) as AchievementGroup[]
  return groups
    .map((group) => ({ group, items: items.filter((item) => item.definition.group === group) }))
    .filter((entry) => entry.items.length > 0)
}
