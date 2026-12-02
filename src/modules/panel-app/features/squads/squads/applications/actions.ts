import { track } from '@/mocks/analytics'
import { db, newId, type CriterionEvidence, type MockDb, type RoleId } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import {
  SQUAD_ROLE_LABELS,
  applicationWindow,
  applyBlocker,
  canManageSquad,
  freeSeats,
  requireText,
  roleFreeSeats,
  waitingList,
} from '@/mocks/squads'

export type ApplicationAnswer = { questionId: string; answer: string }

export type ApplicationInput = {
  /** Projects from before roles: the captain's questions. */
  answers?: ApplicationAnswer[]
  roleId?: RoleId | null
  secondRoleId?: RoleId | null
  evidence?: CriterionEvidence[]
  /** The code of conduct, when the member has not accepted it yet. */
  acceptConduct?: boolean
}

/** Evidence of one criterion the applicant says they meet. */
export const EVIDENCE_MIN = 10

/**
 * "Candidatar-se". On a project with roles: one role, an optional second one, and per criterion either
 * evidence or "not yet". Only the applicant sends evidence; the captain judges what came.
 */
export function applyToProject(userId: string, projectId: string, input: ApplicationInput) {
  return mockAction('panel-app.squads.projects.applications.store', { projectId, ...input }, () => {
    const state = db.get()
    const project = state.projects.find((p) => p.id === projectId)
    if (!project) throw new MockError('Projeto não encontrado.')
    const blocker = applyBlocker(state, userId, project)
    if (blocker) throw new MockError(blocker)
    const user = state.users.find((u) => u.id === userId)
    const now = new Date().toISOString()

    let fields: { answers: ApplicationAnswer[]; roleId: RoleId | null; secondRoleId: RoleId | null; evidence: CriterionEvidence[] }
    if (project.roles.length === 0) {
      const answers = input.answers ?? []
      const cleaned = project.applicationQuestions.map((question) => {
        const answer = answers.find((a) => a.questionId === question.id)?.answer.trim() ?? ''
        if (question.required) requireText(answer, 10, 'Responda com pelo menos 10 caracteres.', question.id)
        return { questionId: question.id, answer }
      })
      fields = { answers: cleaned.filter((a) => a.answer), roleId: null, secondRoleId: null, evidence: [] }
    } else {
      if (!user?.codeOfConductAcceptedAt && !input.acceptConduct) {
        throw new MockError('Aceite o código de conduta para se candidatar.', 'conduct')
      }
      const window = applicationWindow(state, project, Date.now())
      if (window?.status !== 'open' && window?.status !== 'closing-today') {
        throw new MockError('As candidaturas deste projeto não estão abertas.')
      }
      const role = project.roles.find((r) => r.id === input.roleId)
      if (!role) throw new MockError('Escolha a função.', 'role')
      if (roleFreeSeats(state, project, role.id) <= 0) throw new MockError(`${SQUAD_ROLE_LABELS[role.id]} está sem lugar livre agora.`, 'role')
      const second = input.secondRoleId ? project.roles.find((r) => r.id === input.secondRoleId) : undefined
      if (input.secondRoleId && (!second || second.id === role.id || roleFreeSeats(state, project, second.id) <= 0)) {
        throw new MockError('Escolha uma segunda opção com lugar livre, diferente da principal.', 'secondRole')
      }
      const evidence = [role, ...(second ? [second] : [])].flatMap((r) =>
        r.criteria.map((c) => {
          const given = input.evidence?.find((e) => e.roleId === r.id && e.criterionId === c.id)
          if (!given) throw new MockError('Responda a todos os critérios: com evidência, ou "Ainda não tenho".', `${r.id}-${c.id}`)
          const text = given.met
            ? requireText(given.text, EVIDENCE_MIN, `Mostre a evidência de "${c.text}" em ao menos ${EVIDENCE_MIN} caracteres.`, `${r.id}-${c.id}`)
            : ''
          return { roleId: r.id, criterionId: c.id, met: given.met, text }
        }),
      )
      fields = { answers: [], roleId: role.id, secondRoleId: second?.id ?? null, evidence }
    }

    const id = newId()
    db.set((s) => ({
      ...s,
      users: s.users.map((u) => (u.id === userId && !u.codeOfConductAcceptedAt && input.acceptConduct ? { ...u, codeOfConductAcceptedAt: now } : u)),
      applications: [
        ...s.applications,
        { id, projectId, userId, ...fields, status: 'pending', notes: null, decision: null, githubInvite: 'not-needed', createdAt: now },
      ],
    }))
    track('squad_application_submitted', { userId, projectId })
    return { id }
  })
}

export const FEEDBACK_MIN = 30

function managedApplication(actorId: string, applicationId: string) {
  const state = db.get()
  const app = state.applications.find((a) => a.id === applicationId)
  const project = state.projects.find((p) => p.id === app?.projectId)
  if (!app || !project) throw new MockError('Candidatura não encontrada.')
  if (!canManageSquad(state, project.squadId, actorId)) throw new MockError('Só o capitão do squad decide as candidaturas.')
  return { app, project, state }
}

/** Strengths and points to improve; the member, the captain and the staff read them. */
export function saveApplicationNotes(actorId: string, applicationId: string, input: { strengths: string; improvements: string }) {
  return mockAction('panel-app.squads.applications.notes.update', { applicationId, ...input }, () => {
    managedApplication(actorId, applicationId)
    const strengths = requireText(input.strengths, 10, 'Escreva ao menos 10 caracteres de pontos fortes.', 'strengths')
    const improvements = requireText(input.improvements, 10, 'Escreva ao menos 10 caracteres de pontos de melhoria.', 'improvements')
    db.set((s) => ({
      ...s,
      applications: s.applications.map((a) =>
        a.id === applicationId
          ? { ...a, notes: { strengths, improvements, authorId: actorId, updatedAt: new Date().toISOString() } }
          : a,
      ),
    }))
  })
}

/** A free seat goes first to the waiting list; only the seats left over can take a new application. */
export function canAccept(state: MockDb, applicationId: string): boolean {
  const app = state.applications.find((a) => a.id === applicationId)
  const project = state.projects.find((p) => p.id === app?.projectId)
  return !!app && !!project && app.status === 'pending' && project.status === 'active' && freeSeats(state, project) > waitingList(state, project.id).length
}

/** Apt, but no seat left: it waits in line. Lacking a seat is not something in the person. */
export function canWaitlist(state: MockDb, applicationId: string): boolean {
  const app = state.applications.find((a) => a.id === applicationId)
  const project = state.projects.find((p) => p.id === app?.projectId)
  return !!app && !!project && app.status === 'pending' && project.status === 'active' && !canAccept(state, applicationId)
}

export function waitlistApplication(actorId: string, applicationId: string) {
  return mockAction('panel-app.squads.applications.update', { applicationId, decision: 'waitlisted' }, () => {
    const { state } = managedApplication(actorId, applicationId)
    if (!canWaitlist(state, applicationId)) throw new MockError('Com lugar livre, aceite a candidatura em vez de pôr na lista de espera.')
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      applications: s.applications.map((a) => (a.id === applicationId ? { ...a, status: 'waitlisted' as const, waitlistedAt: now } : a)),
    }))
    track('squad_application_decided', { applicationId, decision: 'waitlisted' })
  })
}

/** The first of the list, when a seat is free: the Hub points to them and the captain offers the seat. */
export function canOffer(state: MockDb, applicationId: string): boolean {
  const app = state.applications.find((a) => a.id === applicationId)
  const project = state.projects.find((p) => p.id === app?.projectId)
  if (!app || !project || app.status !== 'waitlisted' || project.status !== 'active') return false
  const list = waitingList(state, project.id)
  // Several seats open at once: the offers go together, one reserved seat for each in line.
  return list.slice(0, freeSeats(state, project)).some((a) => a.id === applicationId)
}

export function offerSeat(actorId: string, applicationId: string) {
  return mockAction('panel-app.squads.applications.update', { applicationId, decision: 'offered' }, () => {
    const { state } = managedApplication(actorId, applicationId)
    if (!canOffer(state, applicationId)) throw new MockError('O lugar vai para quem está antes na lista de espera, quando houver lugar livre.')
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      applications: s.applications.map((a) => (a.id === applicationId ? { ...a, status: 'offered' as const, offeredAt: now } : a)),
    }))
    track('squad_application_decided', { applicationId, decision: 'offered' })
  })
}

/** Accepting gives access to the repository and the board through the GitHub App. */
export function acceptApplication(actorId: string, applicationId: string) {
  return mockAction('panel-app.squads.applications.update', { applicationId, decision: 'accepted' }, () => {
    const { app, state } = managedApplication(actorId, applicationId)
    if (app.status !== 'pending') throw new MockError('Esta candidatura já foi respondida.')
    if (!canAccept(state, applicationId)) throw new MockError('O projeto está sem lugares livres.')
    db.set((s) => ({
      ...s,
      applications: s.applications.map((a) =>
        a.id === applicationId ? { ...a, status: 'accepted' as const, githubInvite: 'pending' as const } : a,
      ),
    }))
    track('squad_application_decided', { applicationId, decision: 'accepted' })
  })
}

/** A decline is never a bare "no": it carries why and what to strengthen. */
export function declineApplication(
  actorId: string,
  applicationId: string,
  input: { reason: string; nextSteps: string },
) {
  return mockAction('panel-app.squads.applications.update', { applicationId, decision: 'declined', ...input }, () => {
    const { app } = managedApplication(actorId, applicationId)
    if (app.status !== 'pending') throw new MockError('Esta candidatura já foi respondida.')
    const reason = requireText(input.reason, FEEDBACK_MIN, `Explique o porquê em ao menos ${FEEDBACK_MIN} caracteres.`, 'reason')
    const nextSteps = requireText(
      input.nextSteps,
      FEEDBACK_MIN,
      `Diga o que fortalecer em ao menos ${FEEDBACK_MIN} caracteres.`,
      'nextSteps',
    )
    db.set((s) => ({
      ...s,
      applications: s.applications.map((a) =>
        a.id === applicationId
          ? {
              ...a,
              status: 'declined' as const,
              decision: { reason, nextSteps, decidedBy: actorId, decidedAt: new Date().toISOString() },
            }
          : a,
      ),
    }))
    track('squad_application_decided', { applicationId, decision: 'declined' })
  })
}
