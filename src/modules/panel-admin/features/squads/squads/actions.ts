import { track } from '@/mocks/analytics'
import { db, newId, type MockDb, type ProjectReviewChecklist, type RoleId, type SquadMembership } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { notify, notifyEndedApplications } from '@/mocks/notifications'
import {
  activeMemberships,
  activeProject,
  appendLog,
  closeProjectState,
  freeSeats,
  githubHandle,
  logEntry,
  openCaptainInvitation,
  drawCrest,
  isStaff,
  isSuperAdmin,
  projectBase,
  projectRepository,
  projectRoles,
  requireText,
  RESERVED_SQUAD_SLUGS,
  roleFreeSeats,
  SQUAD_ROLE_LABELS,
  userName,
  type ProjectBaseInput,
  type ProjectRolesInput,
  captainElsewhereBlocker,
  captainPauseBlocker,
  interimBlocker,
  openExit,
  openLeave,
  pauseProjectState,
  resumeProjectState,
  ruleValue,
  approveDraftState,
  carryCandidates,
  checklistComplete,
  projectReviewOf,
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

function squadSlug(squadId: string) {
  return db.get().squads.find((s) => s.id === squadId)?.slug ?? ''
}

function requireFreeToCaptain(userId: string, squadId: string) {
  const blocker = captainElsewhereBlocker(db.get(), userId, squadId)
  if (blocker) throw new MockError(blocker, 'captain')
}

/** Moving a captain from another squad needs a reason, written where the staff allocates the captain. */
function requireNotCaptainElsewhere(userId: string, squadId: string) {
  const other = db.get().squads.find((s) => s.id !== squadId && s.captainId === userId)
  if (other) throw new MockError(`${userName(db.get(), userId)} é capitão do ${other.name}. Convide em "Alocar capitão", com o motivo da mudança.`, 'captain')
}

/** Whoever paused a project is blocked from leading another for a short time (04/12). */
function requirePauseFree(userId: string, squadId: string) {
  const blocker = captainPauseBlocker(db.get(), userId, squadId, Date.now())
  if (blocker) throw new MockError(blocker, 'captain')
}

function requireGithub(userId: string) {
  const user = db.get().users.find((u) => u.id === userId)
  if (!user) throw new MockError('Escolha um capitão.', 'captain')
  if (!githubHandle(user)) throw new MockError('O capitão precisa ter o GitHub vinculado.', 'captain')
}

/** The Hub draws the crest (04/12): the staff does not choose it, and the captain customizes it in Meu squad. */
export function createSquad(actorId: string, input: { name: string; description: string; captainId: string }) {
  return mockAction('panel-admin.squads.store', input, () => {
    staff(actorId)
    const name = requireText(input.name, 3, 'O nome precisa de ao menos 3 caracteres.', 'name')
    const description = requireText(input.description, 10, 'Descreva o squad em ao menos 10 caracteres.', 'description')
    const slug = slugify(name, 40)
    if (RESERVED_SQUAD_SLUGS.includes(slug)) throw new MockError('Este nome é reservado. Escolha outro.', 'name')
    if (db.get().squads.some((s) => s.slug === slug)) throw new MockError('Já existe um squad com este nome.', 'name')
    if (input.captainId) {
      requireGithub(input.captainId)
      requireNotCaptainElsewhere(input.captainId, '')
      requirePauseFree(input.captainId, '')
    }
    const crest = drawCrest(db.get())
    const id = newId()
    const at = new Date().toISOString()
    db.set((s) => ({
      ...s,
      squads: [...s.squads, { id, slug, name, description, captainId: null, status: 'inactive', createdAt: at, crest }],
      // The captain is invited: they accept or decline in the Hub.
      captainInvitations: input.captainId
        ? [...s.captainInvitations, { id: newId(), squadId: id, userId: input.captainId, invitedBy: actorId, reason: null, status: 'pending', createdAt: at, decidedAt: null }]
        : s.captainInvitations,
      squadLog: input.captainId ? [...s.squadLog, logEntry({ squadId: id, projectId: null, kind: 'captain-invited', actorId, subjectId: input.captainId })] : s.squadLog,
    }))
    // The invited person hears it in the bell, like any other invitation to captain.
    if (input.captainId) notify(input.captainId, 'captain-invited', { title: `A staff convidou você para ser capitão do ${name}.`, url: `/app/squads/${slug}` })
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
    const invited = openCaptainInvitation(state, squadId)
    const captainId = input.captainId || squad.captainId || invited?.userId || ''
    requireGithub(captainId)
    if (!squad.captainId && !invited) {
      requireNotCaptainElsewhere(captainId, squadId)
      requirePauseFree(captainId, squadId)
    }
    if (!squad.captainId && invited && invited.userId !== captainId) {
      throw new MockError(`O squad espera a resposta de ${userName(state, invited.userId)}. Cancele o convite antes de convidar outra pessoa.`, 'captain')
    }
    if (squad.captainId && captainId !== squad.captainId) {
      throw new MockError('Troque o capitão na gestão do squad, com motivo, antes de criar o projeto.', 'captain')
    }
    const repository = projectRepository(state, input)

    const id = newId()
    const at = new Date().toISOString()
    // A vacancy's captain is invited: the project waits for the answer to have a captain.
    const invite = !squad.captainId && !invited
    db.set((s) => ({
      ...s,
      captainInvitations: invite
        ? [...s.captainInvitations, { id: newId(), squadId, userId: captainId, invitedBy: actorId, reason: null, status: 'pending', createdAt: at, decidedAt: null }]
        : s.captainInvitations,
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
    if (invite) {
      appendLog({ squadId, projectId: id, kind: 'captain-invited', actorId, subjectId: captainId })
      notify(captainId, 'captain-invited', { title: `A staff convidou você para ser capitão do ${squad.name}.`, url: `/app/squads/${squad.slug}` })
    }
    track('squad_project_created', { squadId, projectId: id, repositoryMode: input.repositoryMode })
    return { projectId: id }
  })
}

/**
 * The staff allocates a captain by invitation: the person accepts or declines in the Hub. Replacing a sitting captain is the
 * super admin's, always with a reason ("a troca precisa de motivo"). When the captain left and nobody took over, any staff
 * allocates a temporary captain, the last step of the succession. A captain of another squad leaves it by the exit rule.
 */
export function changeCaptain(actorId: string, squadId: string, captainId: string, reason: string) {
  return mockAction('panel-admin.squads.captain.update', { squadId, captainId, reason }, () => {
    staff(actorId)
    const state = db.get()
    const squad = state.squads.find((s) => s.id === squadId)
    if (!squad) throw new MockError('Squad não encontrado.')
    if (squad.captainId) superAdmin(actorId)
    if (squad.captainId === captainId) throw new MockError('Esta pessoa já é a capitã.', 'captain')
    requireGithub(captainId)
    requireFreeToCaptain(captainId, squadId)
    requirePauseFree(captainId, squadId)
    if (openCaptainInvitation(state, squadId)) throw new MockError('O squad já espera a resposta de um convite para capitão.', 'captain')
    const movedFromSquad = state.squads.some((s) => s.id !== squadId && s.captainId === captainId)
    const text = squad.captainId || movedFromSquad ? requireText(reason, 10, 'A mudança precisa de motivo, com ao menos 10 caracteres.', 'reason') : reason.trim() || null
    const project = activeProject(state, squadId)
    if (!squad.captainId && project && !activeMemberships(state, project.id).some((m) => m.userId === captainId) && freeSeats(state, project) <= 0) {
      throw new MockError('Não há lugar livre para o novo capitão. Ajuste os lugares antes.', 'captain')
    }
    const id = newId()
    const waiting = !!openExit(state, squadId)
    db.set((s) => ({
      ...s,
      captainInvitations: [
        ...s.captainInvitations,
        { id, squadId, userId: captainId, invitedBy: actorId, reason: text, status: 'pending', createdAt: new Date().toISOString(), decidedAt: null },
      ],
    }))
    appendLog({ squadId, projectId: project?.id ?? null, kind: 'captain-invited', actorId, subjectId: captainId, detail: waiting ? 'capitão temporário' : null, reason: text })
    notify(captainId, 'captain-invited', {
      title: `A staff convidou você para ser capitão${waiting ? ' temporário' : ''} do ${squad.name}.`,
      url: `/app/squads/${squad.slug}`,
      ...(text ? { body: text } : {}),
    })
    track('squad_captain_invited', { squadId, kind: waiting ? 'temporary' : squad.captainId ? 'replacement' : 'vacancy' })
    return { invitationId: id }
  })
}

/** The staff withdraws an invitation nobody answered yet, to invite someone else. */
export function cancelCaptainInvitation(actorId: string, invitationId: string) {
  return mockAction('panel-admin.squads.captain-invitations.destroy', { invitationId }, () => {
    staff(actorId)
    const invitation = db.get().captainInvitations.find((i) => i.id === invitationId)
    if (!invitation || invitation.status !== 'pending') throw new MockError('Este convite não está aberto.')
    db.set((s) => ({ ...s, captainInvitations: s.captainInvitations.map((i) => (i.id === invitationId ? { ...i, status: 'cancelled' as const, decidedAt: new Date().toISOString() } : i)) }))
  })
}

/** The staff decides a captain's extension beyond the ones they make alone; approving adds the weeks. */
export function decideProjectExtension(actorId: string, extensionId: string, input: { decision: 'approved' | 'refused'; reason: string }) {
  return mockAction('panel-admin.squads.projects.extensions.update', { extensionId, ...input }, () => {
    staff(actorId)
    const state = db.get()
    const extension = state.projectExtensions.find((e) => e.id === extensionId)
    if (!extension || extension.status !== 'pending') throw new MockError('Este pedido já foi decidido.')
    const project = state.projects.find((p) => p.id === extension.projectId)
    if (!project || project.status !== 'active') throw new MockError('O projeto não está ativo.')
    const refusal = input.decision === 'refused' ? requireText(input.reason ?? '', 10, 'Diga ao capitão o motivo da recusa, com ao menos 10 caracteres.', 'refusal') : null
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      projectExtensions: s.projectExtensions.map((e) => (e.id === extensionId ? { ...e, status: input.decision, decidedBy: actorId, decidedAt: now, refusalReason: refusal } : e)),
    }))
    const squad = state.squads.find((s) => s.id === project.squadId)
    notify(extension.requestedBy, 'request-decided', {
      title: input.decision === 'approved'
        ? `A staff aprovou a extensão de ${extension.weeks} ${extension.weeks === 1 ? 'semana' : 'semanas'} do ${project.name}.`
        : `A staff recusou a extensão do ${project.name}. Leia o motivo.`,
      url: `/app/squads/${squad?.slug ?? ''}`,
    })
    if (input.decision === 'approved') {
      appendLog({ squadId: project.squadId, projectId: project.id, kind: 'project-extended', actorId, detail: `${extension.weeks} ${extension.weeks === 1 ? 'semana' : 'semanas'}, aprovada pela staff`, reason: extension.reason })
    }
    track('squad_project_extension_decided', { projectId: project.id, decision: input.decision })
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
      squads: s.squads.map((sq) => (sq.id === m.squadId && sq.captainId === m.userId ? { ...sq, captainId: null } : sq)),
    }))
    appendLog({ squadId: m.squadId, projectId: m.projectId, kind: 'member-removed', actorId, subjectId: m.userId, reason: text })
    track('squad_member_removed', { squadId: m.squadId, projectId: m.projectId, userId: m.userId })
  })
}

/** The functions of the target project with a free seat: the ones the person can be moved into. */
export function reassignRoles(state: MockDb, targetSquadId: string): RoleId[] {
  const target = activeProject(state, targetSquadId)
  if (!target || target.status !== 'active') return []
  return target.roles.filter((r) => roleFreeSeats(state, target, r.id) > 0).map((r) => r.id)
}

/**
 * Why the person cannot move to the squad in that function, or null when they can. Every project has
 * functions, so the move takes a free seat of the one chosen, not only room in the total.
 */
export function reassignBlocker(state: MockDb, m: SquadMembership, targetSquadId: string, roleId: RoleId | null): string | null {
  const target = activeProject(state, targetSquadId)
  if (!target || target.status !== 'active' || targetSquadId === m.squadId) return 'Escolha outro squad com projeto ativo.'
  if (activeMemberships(state, target.id).some((x) => x.userId === m.userId)) return 'Esta pessoa já está no projeto de destino.'
  if (freeSeats(state, target) <= 0) return 'O projeto de destino está sem lugares livres.'
  if (!roleId || !target.roles.some((r) => r.id === roleId)) return 'Escolha a função no projeto de destino.'
  if (roleFreeSeats(state, target, roleId) <= 0) return `${SQUAD_ROLE_LABELS[roleId]} está sem lugar livre no projeto de destino.`
  return null
}

export function reassignMember(actorId: string, membershipId: string, targetSquadId: string, roleId: RoleId | null, reason: string) {
  return mockAction('panel-admin.squads.members.update', { membershipId, targetSquadId, roleId, reason }, () => {
    superAdmin(actorId)
    const state = db.get()
    const m = state.memberships.find((x) => x.id === membershipId && x.leftAt === null)
    if (!m) throw new MockError('Participação não encontrada.')
    const blocker = reassignBlocker(state, m, targetSquadId, roleId)
    if (blocker) throw new MockError(blocker, 'target')
    const target = activeProject(state, targetSquadId)!
    const text = requireText(reason, 10, 'Diga o motivo, que fica no log dos dois squads.', 'reason')
    const now = new Date().toISOString()
    const targetName = state.squads.find((s) => s.id === targetSquadId)?.name ?? ''
    db.set((s) => ({
      ...s,
      squads: s.squads.map((sq) => sq.id === m.squadId && sq.captainId === m.userId ? { ...sq, captainId: null } : sq),
      memberships: [
        ...s.memberships.map((x) => (x.id === membershipId ? { ...x, leftAt: now, leftReason: text } : x)),
        { id: newId(), squadId: targetSquadId, projectId: target.id, userId: m.userId, roleId, joinedAt: now, leftAt: null, leftReason: null, leavesAt: null, shownOnProfile: m.shownOnProfile },
      ],
    }))
    appendLog({ squadId: m.squadId, projectId: m.projectId, kind: 'member-reassigned', actorId, subjectId: m.userId, detail: `para ${targetName}`, reason: text })
    appendLog({ squadId: targetSquadId, projectId: target.id, kind: 'member-joined', actorId, subjectId: m.userId, reason: text })
    // The person always hears it, and in which function, above all when it is not the one they had.
    const label = SQUAD_ROLE_LABELS[roleId!]
    notify(m.userId, 'member-reassigned', {
      title: m.roleId && m.roleId !== roleId
        ? `A staff mudou você para o ${targetName}, agora em ${label}. Antes você era ${SQUAD_ROLE_LABELS[m.roleId]}.`
        : `A staff mudou você para o ${targetName}, em ${label}.`,
      url: `/app/squads/${state.squads.find((sq) => sq.id === targetSquadId)?.slug ?? ''}`,
    })
    track('squad_member_reassigned', { fromSquadId: m.squadId, toSquadId: targetSquadId, userId: m.userId, fromRole: m.roleId, toRole: roleId })
  })
}

/**
 * The staff approves a project the captain created as a draft (04/12), with the checklist: what it is, for whom it
 * serves, scope, stack and functions, every item checked. The applications open on approval. Nothing is approved
 * by itself when the staff's days pass: the request only stands out in Pedidos.
 */
export function approveProjectDraft(actorId: string, projectId: string, input: { checklist: Partial<ProjectReviewChecklist> }) {
  return mockAction('panel-admin.squads.projects.review.update', { projectId, ...input }, () => {
    staff(actorId)
    const state = db.get()
    const project = state.projects.find((p) => p.id === projectId)
    const review = projectReviewOf(state, projectId)
    if (!project || !review || project.status !== 'draft' || review.status !== 'pending') throw new MockError('Este projeto não espera a revisão da staff.')
    if (!checklistComplete(input.checklist)) throw new MockError('Confira todos os itens do checklist antes de aprovar.', 'checklist')
    const checklist = { what: true, audience: true, scope: true, stack: true, roles: true }
    const squad = state.squads.find((s) => s.id === project.squadId)
    const carried = review.carry.filter((c) => c.continues)
    db.set((s) => approveDraftState(s, projectId, actorId, checklist, Date.now()))
    notify(review.requestedBy, 'request-decided', { title: `A staff aprovou o ${project.name}. As candidaturas abrem assim que o GitHub criar o repositório.`, url: `/app/squads/${squad?.slug ?? ''}` })
    // Whoever the captain carried hears it now, with the days to say "Não vou continuar" on Meu squad.
    for (const c of carried) {
      const membership = state.memberships.find((m) => m.id === c.membershipId)
      if (membership && carryCandidates(state, project.squadId).some((m) => m.id === membership.id)) {
        notify(membership.userId, 'project-continued', { title: `Você segue no ${project.name}, o projeto novo do ${squad?.name ?? 'squad'}. Confirme ou diga que não vai continuar.`, url: `/app/squads/${squad?.slug ?? ''}` })
      }
    }
    if (review.carry.length > 0) track('squad_project_members_carried', { squadId: project.squadId, projectId, carried: carried.length, notCarried: review.carry.length - carried.length })
    track('squad_project_review_approved', { squadId: project.squadId, projectId, requestId: projectId, daysWaiting: Math.floor((Date.now() - Date.parse(review.createdAt)) / 86_400_000) })
  })
}

/** The staff and the super admin end the project directly, approving any pending request from the captain. */
export function closeProject(actorId: string, projectId: string, options = { archiveRepository: false }) {
  return mockAction('panel-admin.squads.projects.update', { projectId, status: 'ended', ...options }, () => {
    staff(actorId)
    const project = db.get().projects.find((p) => p.id === projectId)
    if (!project || project.status !== 'active') throw new MockError('O projeto não está ativo.')
    if (!options || typeof options.archiveRepository !== 'boolean') throw new MockError('Escolha se o repositório deve ser arquivado.')
    const before = db.get()
    db.set((s) => closeProjectState(s, projectId, actorId, Date.now()))
    notifyEndedApplications(before, projectId)
    track('squad_project_closed', { squadId: project.squadId, projectId, by: 'staff' })
  })
}

/**
 * The staff checks the captain's request to end the project against the acceptance criteria: approving ends it, as
 * `closeProject`; returning needs the words of what is missing (at least 10 characters), and the captain asks
 * again whenever they want (04/12).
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
      notifyEndedApplications(state, project.id)
      notify(request.requestedBy, 'request-decided', { title: `A staff aprovou o encerramento do ${project.name}.`, url: `/app/squads/${squadSlug(project.squadId)}` })
      track('squad_project_end_approved', { squadId: project.squadId, projectId: project.id, requestId })
      track('squad_project_closed', { squadId: project.squadId, projectId: project.id, by: 'request' })
      return
    }
    const reason = requireText(input.reason ?? '', 10, 'Diga ao capitão o que falta dos critérios de aceite, com ao menos 10 caracteres.', 'refusal')
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      projectEndRequests: (s.projectEndRequests ?? []).map((r) => (r.id === requestId ? { ...r, status: 'refused' as const, decidedBy: actorId, decidedAt: now, refusalReason: reason } : r)),
    }))
    appendLog({ squadId: project.squadId, projectId: project.id, kind: 'project-end-refused', actorId, reason })
    notify(request.requestedBy, 'request-decided', { title: `A staff devolveu o pedido de encerramento do ${project.name}. Leia o que falta.`, url: `/app/squads/${squadSlug(project.squadId)}` })
    track('squad_project_end_refused', { squadId: project.squadId, projectId: project.id, requestId })
  })
}

/**
 * The staff answers the captain who left: confirms the exit and thanks them (04/12). It is an answer, never a decision: the staff
 * does not approve or refuse the exit. The captain reads it in the bell.
 */
export function replyCaptainExit(actorId: string, exitId: string, reply: string) {
  return mockAction('panel-admin.squads.captain-exits.update', { exitId, reply }, () => {
    staff(actorId)
    const state = db.get()
    const exit = (state.captainExits ?? []).find((e) => e.id === exitId)
    if (!exit) throw new MockError('Saída não encontrada.')
    if (exit.staffReply) throw new MockError('Esta saída já foi respondida.')
    const text = requireText(reply ?? '', 10, 'Escreva a resposta ao capitão, com ao menos 10 caracteres.', 'reply')
    const squad = state.squads.find((s) => s.id === exit.squadId)
    const at = new Date().toISOString()
    db.set((s) => ({ ...s, captainExits: s.captainExits.map((e) => (e.id === exitId ? { ...e, staffReply: text, staffReplyBy: actorId, staffRepliedAt: at } : e)) }))
    notify(exit.captainId, 'request-decided', { title: `A staff respondeu à sua saída do ${squad?.name ?? 'squad'}.`, body: text, url: `/app/squads/${squad?.slug ?? ''}` })
    track('squad_captain_exit_replied', { squadId: exit.squadId, exitId })
  })
}

/** During a captain's leave without a subcaptain, the staff invites an interim: someone of the squad or without a squad; the person accepts or declines. */
export function inviteInterim(actorId: string, squadId: string, userId: string) {
  return mockAction('panel-admin.squads.interim-invitations.store', { squadId, userId }, () => {
    staff(actorId)
    const state = db.get()
    const squad = state.squads.find((s) => s.id === squadId)
    const leave = openLeave(state, squadId)
    if (!squad || !leave) throw new MockError('O squad não tem afastamento de capitão em andamento.')
    if (leave.interimId) throw new MockError('O squad já tem interino.')
    if (openCaptainInvitation(state, squadId)) throw new MockError('O squad já espera a resposta de um convite.', 'interim')
    const blocker = interimBlocker(state, userId, squadId)
    if (blocker) throw new MockError(blocker, 'interim')
    const at = new Date().toISOString()
    const expiresAt = new Date(Date.now() + ruleValue(state, 'captain_succession_days') * 86_400_000).toISOString()
    db.set((s) => ({
      ...s,
      captainInvitations: [...s.captainInvitations, { id: newId(), squadId, userId, invitedBy: actorId, reason: null, status: 'pending', createdAt: at, decidedAt: null, kind: 'interim', leaveId: leave.id, expiresAt }],
    }))
    appendLog({ squadId, projectId: leave.projectId, kind: 'captain-invited', actorId, subjectId: userId, detail: 'interino' })
    notify(userId, 'captain-invited', { title: `A staff convidou você para ser capitão interino do ${squad.name} enquanto ${userName(state, leave.captainId)} está afastado.`, url: `/app/squads/${squad.slug}` })
    track('squad_captain_invited', { squadId, kind: 'interim' })
  })
}

/** The leave ended: the staff invites the interim to be captain. The interim accepts or declines, like any captain invitation. */
export function inviteInterimAsCaptain(actorId: string, leaveId: string) {
  return mockAction('panel-admin.squads.captain-leaves.update', { leaveId, action: 'replace' }, () => {
    staff(actorId)
    const state = db.get()
    const leave = (state.captainLeaves ?? []).find((l) => l.id === leaveId && l.status === 'open')
    const squad = state.squads.find((s) => s.id === leave?.squadId)
    if (!leave || !squad) throw new MockError('Afastamento não encontrado.')
    if (new Date(leave.endsAt).getTime() > Date.now()) throw new MockError('O afastamento ainda não terminou.')
    if (!leave.interimId) throw new MockError('O afastamento não tem interino. Convide um interino ou pause o projeto.')
    if (openCaptainInvitation(state, squad.id)) throw new MockError('O squad já espera a resposta de um convite.')
    const at = new Date().toISOString()
    db.set((s) => ({
      ...s,
      captainInvitations: [...s.captainInvitations, { id: newId(), squadId: squad.id, userId: leave.interimId!, invitedBy: actorId, reason: null, status: 'pending', createdAt: at, decidedAt: null, kind: 'captain', leaveId }],
    }))
    appendLog({ squadId: squad.id, projectId: leave.projectId, kind: 'captain-invited', actorId, subjectId: leave.interimId, detail: 'fim do afastamento' })
    notify(leave.interimId, 'captain-invited', { title: `A staff convidou você para ser capitão do ${squad.name}, depois do afastamento de ${userName(state, leave.captainId)}.`, url: `/app/squads/${squad.slug}` })
    track('squad_captain_invited', { squadId: squad.id, kind: 'interim-to-captain' })
  })
}

/** The staff extends the leave once, by the rule `captain_leave_extension_days`. */
export function extendCaptainLeave(actorId: string, leaveId: string) {
  return mockAction('panel-admin.squads.captain-leaves.update', { leaveId, action: 'extend' }, () => {
    staff(actorId)
    const leave = (db.get().captainLeaves ?? []).find((l) => l.id === leaveId && l.status === 'open')
    if (!leave) throw new MockError('Afastamento não encontrado.')
    if (leave.extendedAt) throw new MockError('O afastamento já foi prorrogado uma vez.')
    const at = new Date().toISOString()
    const endsAt = new Date(new Date(leave.endsAt).getTime() + ruleValue(db.get(), 'captain_leave_extension_days') * 86_400_000).toISOString()
    db.set((s) => ({ ...s, captainLeaves: s.captainLeaves.map((l) => (l.id === leaveId ? { ...l, endsAt, extendedAt: at, extendedBy: actorId } : l)) }))
    track('squad_captain_leave_extended', { squadId: leave.squadId })
  })
}

/**
 * The last resort when nobody leads the project (04/12): the staff pauses it, with a reason. It still counts as the squad's one
 * project, and whoever waits in an application or a list keeps waiting for the resume.
 */
export function pauseProject(actorId: string, projectId: string, reason: string) {
  return mockAction('panel-admin.squads.projects.pause.store', { projectId, reason }, () => {
    staff(actorId)
    const state = db.get()
    const project = state.projects.find((p) => p.id === projectId)
    const squad = state.squads.find((s) => s.id === project?.squadId)
    if (!project || !squad || project.status !== 'active') throw new MockError('Só um projeto ativo pausa.')
    if (squad.captainId) throw new MockError('O projeto tem capitão. Pausar é o último recurso, quando ninguém o conduz.')
    const text = requireText(reason ?? '', 10, 'Diga o motivo da pausa, com ao menos 10 caracteres.', 'reason')
    db.set((s) => pauseProjectState(s, projectId, actorId, text, Date.now()))
    track('squad_project_paused', { squadId: squad.id, projectId })
  })
}

/** The staff resumes a paused project that has a captain again; whoever was in the squad is notified. */
export function resumeProject(actorId: string, projectId: string) {
  return mockAction('panel-admin.squads.projects.pause.destroy', { projectId }, () => {
    staff(actorId)
    const state = db.get()
    const project = state.projects.find((p) => p.id === projectId)
    const squad = state.squads.find((s) => s.id === project?.squadId)
    if (!project || !squad || project.status !== 'paused') throw new MockError('O projeto não está pausado.')
    if (!squad.captainId) throw new MockError('Aloque um capitão antes de retomar o projeto.')
    db.set((s) => resumeProjectState(s, projectId, actorId, Date.now()))
    track('squad_project_resumed', { squadId: squad.id, projectId })
  })
}
