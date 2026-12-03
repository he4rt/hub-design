import { track } from '@/mocks/analytics'
import { db, newId, type ApplicationQuestion, type RoleId } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import {
  activeMemberships,
  appendLog,
  canManageSquad,
  githubHandle,
  isStaff,
  projectBase,
  projectRepository,
  reopenBlocker,
  requireText,
  reservedSeats,
  SQUAD_ROLE_LABELS,
  type ProjectBaseInput,
} from '@/mocks/squads'

/** At most 8 people in a squad, the captain included (Regras dos squads). */
export const SQUAD_MAX_PEOPLE = 8
/** The captain's criteria per role (Regras dos squads). */
export const ROLE_CRITERIA_MAX = 5

export type NewProjectInput = ProjectBaseInput & {
  /** The open seats by role, each with the criteria the captain checks. */
  roles: { id: RoleId; seats: number; criteria: string[] }[]
  /** The last day of the application window, `YYYY-MM-DD`; it opens when the project is created. */
  closesOn: string
}

/**
 * The captain creates the squad's next project (ADR-0003), with no staff review in between: the standard
 * fields, the open seats by role with their criteria, and the application window. Only the staff picks
 * the captain, so the project keeps the squad's.
 */
export function createSquadProject(actorId: string, squadId: string, input: NewProjectInput) {
  return mockAction('panel-app.squads.projects.store', input, () => {
    const state = db.get()
    const squad = state.squads.find((s) => s.id === squadId)
    if (!squad) throw new MockError('Squad não encontrado.')
    if (!canManageSquad(state, squadId, actorId)) throw new MockError('Só o capitão do squad cria o projeto.')
    const captain = state.users.find((u) => u.id === squad.captainId)
    if (!captain) throw new MockError('O squad está sem capitão. A staff aloca um antes do próximo projeto.')
    if (!githubHandle(captain)) throw new MockError('O capitão precisa ter o GitHub vinculado.')
    const base = projectBase(state, squadId, input)

    const roles = input.roles.filter((r) => r.seats > 0)
    if (roles.length === 0) throw new MockError('Abra ao menos um lugar.', 'roles')
    if (new Set(roles.map((r) => r.id)).size !== roles.length) throw new MockError('Cada função aparece uma vez.', 'roles')
    if (roles.some((r) => !Number.isInteger(r.seats))) throw new MockError('Os lugares são números inteiros.', 'roles')
    const people = 1 + roles.reduce((sum, r) => sum + r.seats, 0)
    if (people > SQUAD_MAX_PEOPLE) {
      const over = people - SQUAD_MAX_PEOPLE
      throw new MockError(`Um squad tem até ${SQUAD_MAX_PEOPLE} pessoas com você. Feche ${over === 1 ? '1 lugar' : `${over} lugares`}.`, 'roles')
    }
    const withCriteria = roles.map((r) => {
      const label = SQUAD_ROLE_LABELS[r.id]
      const criteria = r.criteria.map((c) => c.trim()).filter(Boolean)
      if (criteria.length === 0) throw new MockError(`Inclua ao menos um critério de ${label}.`, 'criteria')
      if (criteria.length > ROLE_CRITERIA_MAX) throw new MockError(`Até ${ROLE_CRITERIA_MAX} critérios em ${label}.`, 'criteria')
      return {
        id: r.id,
        seats: r.seats,
        criteria: criteria.map((text) => ({ id: newId(), text: requireText(text, 10, `Cada critério de ${label} precisa de ao menos 10 caracteres.`, 'criteria') })),
      }
    })

    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.closesOn)) throw new MockError('Escolha até quando as candidaturas ficam abertas.', 'window')
    const now = new Date()
    const closesAt = new Date(`${input.closesOn}T23:59:00`)
    if (Number.isNaN(closesAt.getTime()) || closesAt <= now) throw new MockError('As candidaturas precisam fechar numa data futura.', 'window')
    const repository = projectRepository(state, input)

    const id = newId()
    db.set((s) => ({
      ...s,
      projects: [
        ...s.projects,
        {
          ...base,
          id,
          repository,
          seats: people,
          // The criteria decide who is apt; questions are the captain's optional extras. Availability is suggested.
          applicationQuestions: [{ id: newId(), text: AVAILABILITY_QUESTION, required: false }],
          roles: withCriteria,
          applicationWindow: { opensAt: now.toISOString(), closesAt: closesAt.toISOString() },
        },
      ],
    }))
    track('squad_project_created', { squadId, projectId: id, repositoryMode: input.repositoryMode })
    return { projectId: id, slug: base.slug }
  })
}

/** The captain opens a new application window; it counts its own applications from now. */
export function reopenApplications(actorId: string, projectId: string, closesOn: string) {
  return mockAction('panel-app.squads.projects.application-window.store', { projectId, closesOn }, () => {
    const { project, state } = managed(actorId, projectId)
    const blocker = reopenBlocker(state, project, Date.now())
    if (blocker) throw new MockError(blocker)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(closesOn)) throw new MockError('Escolha até quando as candidaturas ficam abertas.', 'window')
    const now = new Date()
    const closesAt = new Date(`${closesOn}T23:59:00`)
    if (Number.isNaN(closesAt.getTime()) || closesAt <= now) throw new MockError('As candidaturas precisam fechar numa data futura.', 'window')
    db.set((s) => ({
      ...s,
      projects: s.projects.map((p) => (p.id === projectId ? { ...p, applicationWindow: { opensAt: now.toISOString(), closesAt: closesAt.toISOString() } } : p)),
    }))
  })
}

export const AVAILABILITY_QUESTION = 'Quantas horas por semana você consegue dedicar?'

export type ProjectSettings = { seats: number; questions: (ApplicationQuestion & { rowId?: string })[] }

function managed(actorId: string, projectId: string) {
  const state = db.get()
  const project = state.projects.find((p) => p.id === projectId)
  if (!project) throw new MockError('Projeto não encontrado.')
  const actor = state.users.find((u) => u.id === actorId)
  if (!canManageSquad(state, project.squadId, actorId) && !isStaff(actor)) {
    throw new MockError('Só o capitão ou a staff mudam o projeto.')
  }
  return { project, state }
}

/** Application questions and seats, set by the captain. */
export function updateProjectSettings(actorId: string, projectId: string, input: ProjectSettings) {
  return mockAction('panel-app.squads.projects.update', input, () => {
    const { project, state } = managed(actorId, projectId)
    if (!canManageSquad(state, project.squadId, actorId)) throw new MockError('Só o capitão ou o super admin configuram as candidaturas.')
    if (project.status !== 'active') throw new MockError('O projeto não está ativo.')
    const members = activeMemberships(state, project.id).length + reservedSeats(state, project.id)
    if (!Number.isInteger(input.seats) || input.seats < members) {
      throw new MockError(`Os lugares não podem ficar abaixo dos ${members} membros e convites reservados.`, 'seats')
    }
    if (input.seats > 12) throw new MockError('Um squad tem no máximo 12 lugares.', 'seats')
    const questions = input.questions
      .map(({ id, text, required }) => ({ id: id || newId(), text: text.trim(), required }))
      .filter((q) => q.text)
    // Without roles, the questions are the whole application; with roles, the criteria are, and questions are optional.
    if (questions.length === 0 && project.roles.length === 0) throw new MockError('Inclua ao menos uma pergunta.', 'questions')
    questions.forEach((q) => requireText(q.text, 10, 'Cada pergunta precisa de ao menos 10 caracteres.', 'questions'))
    db.set((s) => ({
      ...s,
      projects: s.projects.map((p) => (p.id === projectId ? { ...p, seats: input.seats, applicationQuestions: questions } : p)),
    }))
  })
}

/** Ending the only project leaves the squad inactive; nothing is deleted. */
export function endProject(actorId: string, projectId: string, options = { archiveRepository: false }) {
  return mockAction('panel-app.squads.projects.update', { projectId, status: 'ended', ...options }, () => {
    const { project } = managed(actorId, projectId)
    if (project.status !== 'active') throw new MockError('O projeto não está ativo.')
    if (!options || typeof options.archiveRepository !== 'boolean') throw new MockError('Escolha se o repositório deve ser arquivado.')
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      projects: s.projects.map((p) => (p.id === projectId ? { ...p, status: 'ended' as const, endedAt: now } : p)),
      memberships: s.memberships.map((m) => (m.projectId === projectId && m.leftAt === null ? { ...m, leftAt: now, leftReason: 'Projeto encerrado' } : m)),
      squads: s.squads.map((sq) => (sq.id === project.squadId ? { ...sq, status: 'inactive' as const } : sq)),
      applications: s.applications.map((a) =>
        a.projectId === projectId && (a.status === 'pending' || a.status === 'waitlisted' || a.status === 'offered' || (a.status === 'accepted' && a.githubInvite === 'pending'))
          ? {
              ...a,
              status: 'declined' as const,
              decision: {
                feedback: 'O projeto foi encerrado antes de a sua candidatura ser respondida. Seu teste de entrada continua valendo: candidate-se ao próximo projeto do squad.',
                decidedBy: actorId,
                decidedAt: now,
              },
            }
          : a,
      ),
    }))
    appendLog({ squadId: project.squadId, projectId, kind: 'project-ended', actorId, detail: project.name })
  })
}
