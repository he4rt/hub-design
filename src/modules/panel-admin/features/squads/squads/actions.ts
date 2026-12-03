import { track } from '@/mocks/analytics'
import { db, newId } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import {
  activeMemberships,
  activeProject,
  appendLog,
  closeProjectState,
  formatDate,
  freeSeats,
  githubHandle,
  isStaff,
  isSuperAdmin,
  projectBase,
  projectRepository,
  projectRoles,
  requireText,
  RESERVED_SQUAD_SLUGS,
  userName,
  type ProjectBaseInput,
  type ProjectRolesInput,
} from '@/mocks/squads'
import { slugify } from '@/lib/text'

function staff(actorId: string) {
  const actor = db.get().users.find((u) => u.id === actorId)
  if (!isStaff(actor)) throw new MockError('Só a staff faz isso.')
  return actor!
}

function superAdmin(actorId: string) {
  const actor = db.get().users.find((u) => u.id === actorId)
  if (!isSuperAdmin(actor)) throw new MockError('Só o super admin faz isso.')
}

function requireGithub(userId: string) {
  const user = db.get().users.find((u) => u.id === userId)
  if (!user) throw new MockError('Escolha um capitão.', 'captain')
  if (!githubHandle(user)) throw new MockError('O capitão precisa ter o GitHub vinculado.', 'captain')
}

export function createSquad(actorId: string, input: { name: string; description: string; captainId: string }) {
  return mockAction('panel-admin.squads.store', input, () => {
    staff(actorId)
    const name = requireText(input.name, 3, 'O nome precisa de ao menos 3 caracteres.', 'name')
    const description = requireText(input.description, 10, 'Descreva o squad em ao menos 10 caracteres.', 'description')
    const slug = slugify(name, 40)
    if (RESERVED_SQUAD_SLUGS.includes(slug)) throw new MockError('Este nome é reservado. Escolha outro.', 'name')
    if (db.get().squads.some((s) => s.slug === slug)) throw new MockError('Já existe um squad com este nome.', 'name')
    if (input.captainId) requireGithub(input.captainId)
    const id = newId()
    db.set((s) => ({
      ...s,
      squads: [
        ...s.squads,
        { id, slug, name, description, captainId: input.captainId || null, captainLeavesAt: null, status: 'inactive', createdAt: new Date().toISOString() },
      ],
    }))
    track('squad_created', { squadId: id, withCaptain: !!input.captainId })
    return { slug }
  })
}

/** The same project as the captain's (seats by role, criteria, window), plus the squad's captain and the extra questions. */
export type ProjectInput = ProjectBaseInput &
  ProjectRolesInput & {
    captainId: string
    /** Optional extra questions; the availability question comes suggested. */
    questions: string[]
  }

export function canCreateProject(squadId: string): boolean {
  return !activeProject(db.get(), squadId)
}

/**
 * The project is born in the Hub with the captain's model: standard fields, seats by role with their
 * criteria and the application window. The staff also picks the captain; the GitHub App creates or links
 * the repository.
 */
export function createProject(actorId: string, squadId: string, input: ProjectInput) {
  return mockAction('panel-admin.squads.projects.store', input, () => {
    staff(actorId)
    const state = db.get()
    const squad = state.squads.find((s) => s.id === squadId)
    if (!squad) throw new MockError('Squad não encontrado.')
    const base = projectBase(state, squadId, input)
    const { roles, seats, applicationWindow } = projectRoles(input, 'o capitão')
    // The criteria decide who is apt; questions are optional extras.
    const questions = input.questions
      .map((q) => q.trim())
      .filter(Boolean)
      .map((q) => ({ id: newId(), text: requireText(q, 10, 'Cada pergunta precisa de ao menos 10 caracteres.', 'questions'), required: false }))
    const captainId = input.captainId || squad.captainId || ''
    requireGithub(captainId)
    if (squad.captainId && captainId !== squad.captainId) {
      throw new MockError('Troque o capitão na gestão do squad, com motivo, antes de criar o projeto.', 'captain')
    }
    const repository = projectRepository(state, input)

    const id = newId()
    db.set((s) => ({
      ...s,
      squads: s.squads.map((sq) => (sq.id === squadId ? { ...sq, captainId } : sq)),
      projects: [
        ...s.projects,
        {
          ...base,
          id,
          repository,
          seats,
          applicationQuestions: questions,
          roles,
          applicationWindow,
        },
      ],
    }))
    if (squad.captainId !== captainId) {
      appendLog({ squadId, projectId: id, kind: 'captain-changed', actorId, subjectId: captainId })
    }
    track('squad_project_created', { squadId, projectId: id, repositoryMode: input.repositoryMode })
    return { projectId: id }
  })
}

/**
 * Staff allocates a captain to a vacancy; replacing a captain is the super admin's, always with a reason
 * ("a troca precisa de motivo"). The old captain's participation closes with that reason, in the log.
 */
export function changeCaptain(actorId: string, squadId: string, captainId: string, reason: string) {
  return mockAction('panel-admin.squads.captain.update', { squadId, captainId, reason }, () => {
    staff(actorId)
    const squad = db.get().squads.find((s) => s.id === squadId)
    if (!squad) throw new MockError('Squad não encontrado.')
    // Nobody takes the place of a captain on notice before the day they said they leave.
    if (squad.captainLeavesAt) {
      throw new MockError(`${userName(db.get(), squad.captainId)} é capitão até ${formatDate(squad.captainLeavesAt)}. Aloque o novo capitão a partir desse dia.`)
    }
    if (squad.captainId) superAdmin(actorId)
    if (squad.captainId === captainId) throw new MockError('Esta pessoa já é a capitã.', 'captain')
    requireGithub(captainId)
    const text = squad.captainId ? requireText(reason, 10, 'A troca precisa de motivo, com ao menos 10 caracteres.', 'reason') : reason.trim() || null
    const previousId = squad.captainId
    const project = activeProject(db.get(), squadId)
    if (project && !activeMemberships(db.get(), project.id).some((m) => m.userId === captainId) && freeSeats(db.get(), project) <= 0) {
      throw new MockError('Não há lugar livre para o novo capitão. Ajuste os lugares antes.', 'captain')
    }
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      // A stalled project starts again with its new captain.
      squads: s.squads.map((sq) => (sq.id === squadId ? { ...sq, captainId, status: project ? 'active' : sq.status } : sq)),
      memberships: [
        // The replaced captain leaves the squad, with the reason of the change.
        ...s.memberships.map((m) => (previousId && m.squadId === squadId && m.userId === previousId && m.leftAt === null ? { ...m, leftAt: now, leftReason: text } : m)),
        ...(project && !s.memberships.some((m) => m.projectId === project.id && m.userId === captainId && m.leftAt === null)
          ? [{ id: newId(), squadId, projectId: project.id, userId: captainId, roleId: null, joinedAt: now, leftAt: null, leftReason: null, leavesAt: null, shownOnProfile: true }]
          : []),
      ],
    }))
    if (previousId) {
      appendLog({ squadId, projectId: project?.id ?? null, kind: 'member-left', actorId, subjectId: previousId, detail: 'deixou de ser capitão', reason: text })
    }
    appendLog({ squadId, projectId: project?.id ?? null, kind: 'captain-changed', actorId, subjectId: captainId, reason: text })
    track('squad_captain_changed', { squadId, kind: previousId ? 'replaced' : 'allocated' })
  })
}

export function removeMember(actorId: string, membershipId: string, reason: string) {
  return mockAction('panel-admin.squads.members.destroy', { membershipId, reason }, () => {
    superAdmin(actorId)
    const m = db.get().memberships.find((x) => x.id === membershipId && x.leftAt === null)
    if (!m) throw new MockError('Participação não encontrada.')
    const text = requireText(reason, 10, 'Diga o motivo, que fica no log do squad.', 'reason')
    db.set((s) => ({
      ...s,
      memberships: s.memberships.map((x) => (x.id === membershipId ? { ...x, leftAt: new Date().toISOString(), leftReason: text } : x)),
      squads: s.squads.map((sq) => (sq.id === m.squadId && sq.captainId === m.userId ? { ...sq, captainId: null, captainLeavesAt: null } : sq)),
    }))
    appendLog({ squadId: m.squadId, projectId: m.projectId, kind: 'member-removed', actorId, subjectId: m.userId, reason: text })
    track('squad_member_removed', { squadId: m.squadId, projectId: m.projectId, userId: m.userId })
  })
}

export function reassignMember(actorId: string, membershipId: string, targetSquadId: string, reason: string) {
  return mockAction('panel-admin.squads.members.update', { membershipId, targetSquadId, reason }, () => {
    superAdmin(actorId)
    const state = db.get()
    const m = state.memberships.find((x) => x.id === membershipId && x.leftAt === null)
    if (!m) throw new MockError('Participação não encontrada.')
    const target = activeProject(state, targetSquadId)
    if (!target || target.status !== 'active' || targetSquadId === m.squadId) {
      throw new MockError('Escolha outro squad com projeto ativo.', 'target')
    }
    if (activeMemberships(state, target.id).some((x) => x.userId === m.userId)) throw new MockError('Esta pessoa já está no projeto de destino.', 'target')
    if (freeSeats(state, target) <= 0) throw new MockError('O projeto de destino está sem lugares livres.', 'target')
    const text = requireText(reason, 10, 'Diga o motivo, que fica no log dos dois squads.', 'reason')
    const now = new Date().toISOString()
    const targetName = state.squads.find((s) => s.id === targetSquadId)?.name ?? ''
    db.set((s) => ({
      ...s,
      squads: s.squads.map((sq) => sq.id === m.squadId && sq.captainId === m.userId ? { ...sq, captainId: null, captainLeavesAt: null } : sq),
      memberships: [
        ...s.memberships.map((x) => (x.id === membershipId ? { ...x, leftAt: now, leftReason: text } : x)),
        { id: newId(), squadId: targetSquadId, projectId: target.id, userId: m.userId, roleId: null, joinedAt: now, leftAt: null, leftReason: null, leavesAt: null, shownOnProfile: m.shownOnProfile },
      ],
    }))
    appendLog({ squadId: m.squadId, projectId: m.projectId, kind: 'member-reassigned', actorId, subjectId: m.userId, detail: `para ${targetName}`, reason: text })
    appendLog({ squadId: targetSquadId, projectId: target.id, kind: 'member-joined', actorId, subjectId: m.userId, reason: text })
    track('squad_member_reassigned', { fromSquadId: m.squadId, toSquadId: targetSquadId, userId: m.userId })
  })
}

/** The staff and the super admin end the project directly, approving any pending request from the captain. */
export function closeProject(actorId: string, projectId: string, options = { archiveRepository: false }) {
  return mockAction('panel-admin.squads.projects.update', { projectId, status: 'ended', ...options }, () => {
    staff(actorId)
    const project = db.get().projects.find((p) => p.id === projectId)
    if (!project || project.status !== 'active') throw new MockError('O projeto não está ativo.')
    if (!options || typeof options.archiveRepository !== 'boolean') throw new MockError('Escolha se o repositório deve ser arquivado.')
    db.set((s) => closeProjectState(s, projectId, actorId, Date.now()))
    track('squad_project_closed', { squadId: project.squadId, projectId, by: 'staff' })
  })
}

/**
 * The staff decides the captain's request to end the project: approving ends it, as `closeProject`;
 * refusing needs a reason of at least 10 characters, and the captain asks again only 7 days later.
 */
export function decideProjectEnd(actorId: string, requestId: string, input: { decision: 'approved' | 'refused'; reason: string }) {
  return mockAction('panel-admin.squads.projects.end-requests.update', { requestId, ...input }, () => {
    staff(actorId)
    const state = db.get()
    const request = (state.projectEndRequests ?? []).find((r) => r.id === requestId)
    if (!request || request.status !== 'pending') throw new MockError('Este pedido já foi decidido.')
    const project = state.projects.find((p) => p.id === request.projectId)
    if (!project || project.status !== 'active') throw new MockError('O projeto não está ativo.')
    if (input.decision === 'approved') {
      db.set((s) => closeProjectState(s, project.id, actorId, Date.now()))
      track('squad_project_end_approved', { squadId: project.squadId, projectId: project.id, requestId })
      track('squad_project_closed', { squadId: project.squadId, projectId: project.id, by: 'request' })
      return
    }
    const reason = requireText(input.reason ?? '', 10, 'Diga ao capitão o motivo da recusa, com ao menos 10 caracteres.', 'refusal')
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      projectEndRequests: (s.projectEndRequests ?? []).map((r) => (r.id === requestId ? { ...r, status: 'refused' as const, decidedBy: actorId, decidedAt: now, refusalReason: reason } : r)),
    }))
    appendLog({ squadId: project.squadId, projectId: project.id, kind: 'project-end-refused', actorId, reason })
    track('squad_project_end_refused', { squadId: project.squadId, projectId: project.id, requestId })
  })
}
