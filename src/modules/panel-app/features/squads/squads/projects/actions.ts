import { track } from '@/mocks/analytics'
import { db, newId, type ApplicationQuestion, type MockDb, type RoleId } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { notify, notifyEndedApplications } from '@/mocks/notifications'
import {
  activeMemberships,
  appendLog,
  applicationWindowUntil,
  applyCarry,
  AVAILABILITY_QUESTION,
  canDeclineContinuation,
  canManageSquad,
  closeProjectState,
  endRequestBlocker,
  unmetCriteria,
  EXTENSION_WEEKS,
  extensionBlocker,
  extensionNeedsStaff,
  githubHandle,
  isCaptain,
  isStaff,
  NOT_CONTINUING_REASON,
  projectBase,
  projectCarry,
  projectRepository,
  projectRoles,
  reopenBlocker,
  requireText,
  reservedSeats,
  roleFreeSeats,
  ruleAt,
  SQUAD_ROLE_LABELS,
  type CarryChoice,
  type ProjectBaseInput,
  type ProjectRolesInput,
} from '@/mocks/squads'

// The squad's limits are one rule for the captain and the staff; the pages here read them from this module.
export { AVAILABILITY_QUESTION, ROLE_CRITERIA_MAX, SQUAD_MAX_PEOPLE } from '@/mocks/squads'

export type NewProjectInput = ProjectBaseInput &
  ProjectRolesInput & {
    /** Person by person, who from the previous project continues; whoever does not gets the captain's feedback. */
    carry?: CarryChoice[]
    /** The captain's optional "Observação" to the staff, who reads it with the draft. */
    note?: string
  }

/**
 * The captain creates the squad's next project as a draft (04/12): the standard fields, the open seats by role with
 * their criteria, and the application window. The staff approves it with a checklist before the applications open,
 * and a person of the staff who creates it skips the review. Only the staff picks the captain, so the project keeps
 * the squad's.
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
    // The staff's own project is not reviewed; the captain's is a draft until the staff approves it.
    const draft = !isStaff(state.users.find((u) => u.id === actorId))
    const note = (input.note ?? '').trim()
    if (note) requireText(note, 1, '', 'note')
    if (note.length > 500) throw new MockError('A observação cabe em 500 caracteres.', 'note')
    // Whoever continues keeps their role and seat, which count in the new project's seats.
    const carry = projectCarry(state, squadId, input.carry)
    const carried = carry.filter((c) => c.continues).map((c) => c.membership.roleId)

    const { roles: withCriteria, seats: people, applicationWindow } = projectRoles(input, 'você', carried)
    const repository = projectRepository(state, input)

    const id = newId()
    const now = Date.now()
    const createdAt = new Date(now).toISOString()
    const withProject = (s: MockDb): MockDb => ({
      ...s,
      projects: [
        ...s.projects,
        {
          ...base,
          id,
          status: draft ? ('draft' as const) : base.status,
          repository,
          seats: people,
          // The criteria decide who is apt; questions are the captain's optional extras. Availability is suggested.
          applicationQuestions: [{ id: newId(), text: AVAILABILITY_QUESTION, required: false }],
          roles: withCriteria,
          applicationWindow,
        },
      ],
      projectReviews: draft
        ? [...(s.projectReviews ?? []), { projectId: id, requestedBy: actorId, note, carry: input.carry ?? [], status: 'pending' as const, createdAt, decidedBy: null, decidedAt: null, checklist: null }]
        : s.projectReviews,
    })
    // A draft carries nobody yet: the choice waits in the review and applies when the staff approves.
    db.set((s) => (draft ? withProject(s) : applyCarry(withProject(s), id, carry, now)))
    if (!draft) {
      // Whoever the captain carried hears it, with the days to say "Não vou continuar" on Meu squad.
      for (const c of carry.filter((c) => c.continues)) {
        notify(c.membership.userId, 'project-continued', { title: `Você segue no ${base.name}, o projeto novo do ${squad.name}. Confirme ou diga que não vai continuar.`, url: `/app/squads/${squad.slug}` })
      }
    }
    track('squad_project_created', { squadId, projectId: id, repositoryMode: input.repositoryMode, draft })
    if (draft) track('squad_project_review_requested', { squadId, projectId: id })
    if (!draft && carry.length > 0) track('squad_project_members_carried', { squadId, projectId: id, carried: carried.length, notCarried: carry.length - carried.length })
    return { projectId: id, slug: base.slug, draft }
  })
}

/** The captain opens a new application window; it counts its own applications from now. */
export function reopenApplications(actorId: string, projectId: string, closesOn: string) {
  return mockAction('panel-app.squads.projects.application-window.store', { projectId, closesOn }, () => {
    const { project, state } = managed(actorId, projectId)
    const blocker = reopenBlocker(state, project, Date.now())
    if (blocker) throw new MockError(blocker)
    const applicationWindow = applicationWindowUntil(closesOn)
    db.set((s) => ({
      ...s,
      projects: s.projects.map((p) => (p.id === projectId ? { ...p, applicationWindow } : p)),
    }))
  })
}

export type ProjectSettings = {
  /** Projects from before roles: one number of seats. */
  seats: number
  /** Projects with roles: the seats of each role; the project's seats become these plus the captain. */
  roles?: { id: RoleId; seats: number }[]
  questions: (ApplicationQuestion & { rowId?: string })[]
}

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
    let seats = input.seats
    let roles = project.roles
    // The size limit in force when the project started; a later change of the rule does not reach it.
    const maxPeople = ruleAt(state, 'squad_max_people', project.applicationWindow?.opensAt ?? project.startedAt)
    if (project.roles.length > 0) {
      roles = project.roles.map((role) => {
        const next = input.roles?.find((r) => r.id === role.id)?.seats ?? role.seats
        const label = SQUAD_ROLE_LABELS[role.id]
        if (!Number.isInteger(next) || next < 0) throw new MockError('Os lugares são números inteiros.', `seats-${role.id}`)
        // A role cannot drop below who holds a seat in it or has one reserved.
        const held = role.seats - roleFreeSeats(state, project, role.id)
        // A role open in the project keeps at least one seat; its criteria stay with it.
        if (next < 1) throw new MockError(`${label} precisa de ao menos 1 lugar.`, `seats-${role.id}`)
        if (next < held) throw new MockError(`${label} não pode ficar abaixo de ${held}: quem já está ou tem lugar reservado.`, `seats-${role.id}`)
        return { ...role, seats: next }
      })
      seats = 1 + roles.reduce((sum, r) => sum + r.seats, 0)
      if (seats > maxPeople) {
        throw new MockError(`Um squad tem até ${maxPeople} pessoas com você. Feche ${seats - maxPeople === 1 ? '1 lugar' : `${seats - maxPeople} lugares`}.`, 'seats')
      }
    } else {
      const members = activeMemberships(state, project.id).length + reservedSeats(state, project.id)
      if (!Number.isInteger(seats) || seats < members) {
        throw new MockError(`Os lugares não podem ficar abaixo dos ${members} membros e convites reservados.`, 'seats')
      }
      if (seats > maxPeople) throw new MockError(`Um squad tem até ${maxPeople} pessoas.`, 'seats')
    }
    const questions = input.questions
      .map(({ id, text, required }) => ({ id: id || newId(), text: text.trim(), required }))
      .filter((q) => q.text)
    // Without roles, the questions are the whole application; with roles, the criteria are, and questions are optional.
    if (questions.length === 0 && project.roles.length === 0) throw new MockError('Inclua ao menos uma pergunta.', 'questions')
    questions.forEach((q) => requireText(q.text, 10, 'Cada pergunta precisa de ao menos 10 caracteres.', 'questions'))
    db.set((s) => ({
      ...s,
      projects: s.projects.map((p) => (p.id === projectId ? { ...p, seats, roles, applicationQuestions: questions } : p)),
    }))
  })
}

/**
 * The staff and the super admin end the project directly; the captain asks the staff (`requestProjectEnd`).
 * Ending the only project leaves the squad inactive; nothing is deleted.
 */
export function endProject(actorId: string, projectId: string, options = { archiveRepository: false }) {
  return mockAction('panel-app.squads.projects.update', { projectId, status: 'ended', ...options }, () => {
    const { project, state } = managed(actorId, projectId)
    if (!isStaff(state.users.find((u) => u.id === actorId))) throw new MockError('O capitão pede o encerramento à staff.')
    if (project.status !== 'active') throw new MockError('O projeto não está ativo.')
    if (!options || typeof options.archiveRepository !== 'boolean') throw new MockError('Escolha se o repositório deve ser arquivado.')
    db.set((s) => closeProjectState(s, projectId, actorId, Date.now()))
    notifyEndedApplications(state, projectId)
    track('squad_project_closed', { squadId: project.squadId, projectId, by: 'staff' })
  })
}

/**
 * The captain asks the staff to end the project, marking every acceptance criterion as met (04/12): the project ends
 * only when they are, and giving up is not an end: whoever does not want to go on asks to leave. One request at a
 * time; when the staff returns one saying what is missing, the captain asks again whenever they want.
 */
export function requestProjectEnd(actorId: string, projectId: string, input: { reason: string; criteriaMet: string[]; archiveRepository: boolean }) {
  return mockAction('panel-app.squads.projects.end-requests.store', { projectId, ...input }, () => {
    const state = db.get()
    const project = state.projects.find((p) => p.id === projectId)
    if (!project) throw new MockError('Projeto não encontrado.')
    if (!isCaptain(state.squads.find((s) => s.id === project.squadId), actorId)) throw new MockError('Só o capitão pede o encerramento.')
    const blocker = endRequestBlocker(state, project)
    if (blocker) throw new MockError(blocker)
    const missing = unmetCriteria(project, input.criteriaMet ?? [])
    if (missing.length > 0) {
      throw new MockError(`O projeto só encerra com os critérios de aceite cumpridos. Falta marcar: ${missing.map((c) => `"${c.text}"`).join('; ')}. Quem não quer seguir pede para sair do squad.`, 'criteriaMet')
    }
    const reason = requireText(input.reason ?? '', 10, 'Conte em ao menos 10 caracteres o que foi entregue, para a staff conferir.', 'reason')
    if (typeof input.archiveRepository !== 'boolean') throw new MockError('Escolha se o repositório deve ser arquivado.')
    const id = newId()
    db.set((s) => ({
      ...s,
      projectEndRequests: [
        ...(s.projectEndRequests ?? []),
        { id, projectId, requestedBy: actorId, reason, criteriaMet: project.acceptanceCriteria.map((c) => c.id), archiveRepository: input.archiveRepository, status: 'pending', decidedBy: null, decidedAt: null, refusalReason: null, createdAt: new Date().toISOString() },
      ],
    }))
    appendLog({ squadId: project.squadId, projectId, kind: 'project-end-requested', actorId, reason })
    track('squad_project_end_requested', { squadId: project.squadId, projectId, requestId: id })
    return { requestId: id }
  })
}

/** "Não vou continuar": within CONTINUE_DAYS, a carried person leaves the new project and frees the seat. */
export function declineContinuation(userId: string, membershipId: string) {
  return mockAction('panel-app.squads.projects.continuation.destroy', { membershipId }, () => {
    const m = db.get().memberships.find((x) => x.id === membershipId)
    if (!m || m.userId !== userId) throw new MockError('Participação não encontrada.')
    if (!canDeclineContinuation(m, Date.now())) throw new MockError('O prazo para dizer que não continua acabou. Para sair, avise a saída.')
    db.set((s) => ({
      ...s,
      memberships: s.memberships.map((x) => (x.id === membershipId ? { ...x, leftAt: new Date().toISOString(), leftReason: NOT_CONTINUING_REASON } : x)),
    }))
    appendLog({ squadId: m.squadId, projectId: m.projectId, kind: 'member-left', actorId: userId, subjectId: userId, detail: 'não vai continuar' })
    track('squad_continuation_declined', { squadId: m.squadId, projectId: m.projectId, userId })
  })
}

/**
 * The captain extends the project's deadline. The first ones (rule `extensions_without_staff`) are theirs
 * alone; the next one is a request the staff decides in Pedidos. Every extension goes to the log.
 */
export function extendProject(actorId: string, projectId: string, input: { weeks: number; reason: string }) {
  return mockAction('panel-app.squads.projects.extensions.store', { projectId, ...input }, () => {
    const state = db.get()
    const project = state.projects.find((p) => p.id === projectId)
    if (!project) throw new MockError('Projeto não encontrado.')
    if (!isCaptain(state.squads.find((s) => s.id === project.squadId), actorId)) throw new MockError('Só o capitão estende o prazo.')
    const blocker = extensionBlocker(state, project)
    if (blocker) throw new MockError(blocker)
    if (!(EXTENSION_WEEKS as readonly number[]).includes(input.weeks)) throw new MockError('Estenda de 1 a 4 semanas.', 'weeks')
    const reason = requireText(input.reason ?? '', 10, 'Diga em ao menos 10 caracteres por que o prazo muda.', 'reason')
    const staffDecides = extensionNeedsStaff(state, project)
    const at = new Date().toISOString()
    const id = newId()
    db.set((s) => ({
      ...s,
      projectExtensions: [
        ...s.projectExtensions,
        {
          id, projectId, weeks: input.weeks, reason, requestedBy: actorId,
          status: staffDecides ? 'pending' : 'approved', decidedBy: staffDecides ? null : actorId, decidedAt: staffDecides ? null : at, refusalReason: null, createdAt: at,
        },
      ],
    }))
    if (!staffDecides) appendLog({ squadId: project.squadId, projectId, kind: 'project-extended', actorId, detail: `${input.weeks} ${input.weeks === 1 ? 'semana' : 'semanas'}`, reason })
    track('squad_project_extended', { projectId, weeks: input.weeks, staff: staffDecides })
    return { pending: staffDecides }
  })
}
