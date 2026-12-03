import { useParams } from 'react-router'
import { useDb } from '@/mocks/db'
import { activeProject, canManageSquad, findSquadBySlug } from '@/mocks/squads'

/** The squad of the URL, its current project and what the signed-in member can do there. */
export function useSquadPage() {
  const { squad: slug } = useParams()
  const state = useDb((s) => s)
  const userId = state.session?.userId ?? ''
  const squad = findSquadBySlug(state, slug)
  const project = squad ? activeProject(state, squad.id) : undefined
  const manager = !!squad && canManageSquad(state, squad.id, userId)
  // Only a current participation opens Meu squad; whoever left reads the public page, like a visitor.
  const member = !!squad && state.memberships.some((m) => m.squadId === squad.id && m.userId === userId && m.leftAt === null)
  return { state, userId, squad, project, manager, member }
}
