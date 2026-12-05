import { track } from '@/mocks/analytics'
import { db, newId, type CriterionEvidence, type MockDb, type Project, type RoleId } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { notify } from '@/mocks/notifications'
import {
  SQUAD_ROLE_LABELS,
  applicationWindow,
  applyBlocker,
  canResendInvite,
  meetsCriteria,
  canManageSquad,
  GITHUB_REQUIRED,
  inviteExpired,
  freeSeats,
  requireGithub,
  requireText,
  roleFreeSeats,
  waitingList,
} from '@/mocks/squads'

export type ApplicationAnswer = { questionId: string; answer: string }

export type ApplicationInput = {
  /** The captain's questions: the whole form on projects from before roles, optional extras on the others. */
  answers?: ApplicationAnswer[]
  roleId?: RoleId | null
  evidence?: CriterionEvidence[]
  /** The code of conduct, when the member has not accepted it yet. */
  acceptConduct?: boolean
}

/** Evidence of one criterion the applicant says they meet: what they did, and a link to check it. */
export const EVIDENCE_MIN = 10

/** An http(s) link, or null. */
export function evidenceUrl(value: string | null | undefined): URL | null {
  try {
    const url = new URL((value ?? '').trim())
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null
  } catch {
    return null
  }
}

/** How a link reads: `loja-catalogo#18` for a GitHub PR or issue, `loja-catalogo@3f9c2a1` for a commit, else host and path. */
export function evidenceLinkLabel(value: string): { text: string; github: boolean } {
  const url = evidenceUrl(value)
  if (!url) return { text: value, github: false }
  const [owner, repo, kind, ref] = url.pathname.split('/').filter(Boolean)
  if (url.hostname === 'github.com' && owner && repo) {
    if ((kind === 'pull' || kind === 'issues') && ref) return { text: `${owner}/${repo}#${ref}`, github: true }
    if (kind === 'commit' && ref) return { text: `${owner}/${repo}@${ref.slice(0, 7)}`, github: true }
    return { text: `${owner}/${repo}`, github: true }
  }
  return { text: `${url.hostname}${url.pathname === '/' ? '' : url.pathname}`, github: false }
}

/**
 * "Candidatar-se". On a project with roles: one role and, per criterion of it, either evidence or
 * "not yet". Only the applicant sends evidence; the captain judges what came.
 */
export function applyToProject(userId: string, projectId: string, input: ApplicationInput) {
  return mockAction('panel-app.squads.projects.applications.store', { projectId, ...input }, () => {
    const state = db.get()
    const project = state.projects.find((p) => p.id === projectId)
    if (!project) throw new MockError('Projeto não encontrado.')
    const blocker = applyBlocker(state, userId, project)
    if (blocker === GITHUB_REQUIRED.squad) requireGithub(state, userId, 'squad_application', blocker, 'github')
    if (blocker) throw new MockError(blocker)
    const user = state.users.find((u) => u.id === userId)
    const now = new Date().toISOString()

    let fields: { answers: ApplicationAnswer[]; roleId: RoleId | null; evidence: CriterionEvidence[] }
    const answers = project.applicationQuestions
      .map((question) => {
        const answer = input.answers?.find((a) => a.questionId === question.id)?.answer.trim() ?? ''
        if (question.required) requireText(answer, 10, 'Responda com pelo menos 10 caracteres.', question.id)
        return { questionId: question.id, answer }
      })
      .filter((a) => a.answer)
    if (project.roles.length === 0) {
      fields = { answers, roleId: null, evidence: [] }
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
      const evidence = role.criteria.map((c) => {
        const given = input.evidence?.find((e) => e.roleId === role.id && e.criterionId === c.id)
        if (!given) throw new MockError('Responda a todos os critérios: com evidência, ou "Ainda não tenho".', `${role.id}-${c.id}`)
        if (!given.met) return { roleId: role.id, criterionId: c.id, met: false, text: '', url: null }
        // The captain checks it by opening the link: a claim without one cannot be checked.
        const url = evidenceUrl(given.url)
        if (!url) throw new MockError(`Coloque o link que mostra "${c.text}": um PR, um commit ou um repositório.`, `${role.id}-${c.id}-url`)
        const text = requireText(given.text, EVIDENCE_MIN, `Conte o que você fez em "${c.text}" em ao menos ${EVIDENCE_MIN} caracteres.`, `${role.id}-${c.id}`)
        return { roleId: role.id, criterionId: c.id, met: true, text, url: url.toString() }
      })
      fields = { answers, roleId: role.id, evidence }
    }

    const id = newId()
    db.set((s) => ({
      ...s,
      users: s.users.map((u) => (u.id === userId && !u.codeOfConductAcceptedAt && input.acceptConduct ? { ...u, codeOfConductAcceptedAt: now } : u)),
      applications: [
        ...s.applications,
        { id, projectId, userId, ...fields, status: 'pending', decision: null, githubInvite: 'not-needed', createdAt: now },
      ],
    }))
    track('squad_application_submitted', { userId, projectId })
    return { id }
  })
}

export const FEEDBACK_MIN = 30

/** The captain's check of one criterion. */
export type CriterionCheck = { roleId: RoleId; criterionId: string; confirmed: boolean }

/**
 * Apt or not, from the captain's checks: every essential criterion of the application's role and half of the desirable
 * ones, rounded up (04/12). Null
 * while a criterion is unchecked. Applications from before roles have no criteria.
 */
export function aptness(state: MockDb, applicationId: string, checks: CriterionCheck[]): boolean | null {
  const app = state.applications.find((a) => a.id === applicationId)
  const project = state.projects.find((p) => p.id === app?.projectId)
  if (!app?.roleId || !project) return true
  const role = project.roles.find((r) => r.id === app.roleId)
  if (!role) return false
  const confirmed = (criterionId: string) => checks.find((c) => c.roleId === role.id && c.criterionId === criterionId)?.confirmed
  if (role.criteria.some((c) => confirmed(c.id) === undefined)) return null
  return meetsCriteria(role, (id) => confirmed(id) === true)
}

/** Checks the captain's clicks and returns the evidence with them; a criterion without evidence is never confirmed. */
function checkedEvidence(state: MockDb, applicationId: string, checks: CriterionCheck[] = [], expectApt: boolean) {
  const app = state.applications.find((a) => a.id === applicationId)!
  if (!app.roleId) return app.evidence
  if (checks.some((c) => c.confirmed && !app.evidence.find((e) => e.roleId === c.roleId && e.criterionId === c.criterionId)?.met)) {
    throw new MockError('Só confere o critério que veio com evidência.', 'checks')
  }
  const apt = aptness(state, applicationId, checks)
  if (apt === null) throw new MockError('Confira cada critério antes de decidir.', 'checks')
  if (apt !== expectApt) {
    throw new MockError(expectApt ? 'Pelos critérios conferidos, ela ainda não atende: recuse com o retorno.' : 'Pelos critérios conferidos, ela atende: aceite ou ponha na lista de espera.', 'checks')
  }
  return app.evidence.map((e) => ({ ...e, confirmed: checks.find((c) => c.roleId === e.roleId && c.criterionId === e.criterionId)?.confirmed ?? false }))
}

function managedApplication(actorId: string, applicationId: string) {
  const state = db.get()
  const app = state.applications.find((a) => a.id === applicationId)
  const project = state.projects.find((p) => p.id === app?.projectId)
  if (!app || !project) throw new MockError('Candidatura não encontrada.')
  if (!canManageSquad(state, project.squadId, actorId)) throw new MockError('Só o capitão do squad decide as candidaturas.')
  return { app, project, state }
}

/** The one written feedback every decision carries, accepted, waitlisted or declined: the member always reads why. */
function decisionFeedback(actorId: string, feedback: string) {
  const text = requireText(feedback, FEEDBACK_MIN, `Escreva o retorno em ao menos ${FEEDBACK_MIN} caracteres.`, 'feedback')
  return { feedback: text, decidedBy: actorId, decidedAt: new Date().toISOString() }
}

/**
 * The seats an application competes for, and who is in line for them: the seats of its role on projects
 * with roles (an offered seat is held too), the project's total on projects without roles.
 */
function seatsFor(state: MockDb, project: Project, roleId: RoleId | null) {
  const line = waitingList(state, project.id)
  if (project.roles.length === 0 || !roleId) return { free: freeSeats(state, project), line }
  const offered = state.applications.filter((a) => a.projectId === project.id && a.roleId === roleId && a.status === 'offered').length
  const free = Math.min(Math.max(0, roleFreeSeats(state, project, roleId) - offered), freeSeats(state, project))
  return { free, line: line.filter((a) => a.roleId === roleId) }
}

/** A free seat of the role goes first to its waiting list; only the seats left over can take a new application. */
export function canAccept(state: MockDb, applicationId: string): boolean {
  const app = state.applications.find((a) => a.id === applicationId)
  const project = state.projects.find((p) => p.id === app?.projectId)
  if (!app || !project || app.status !== 'pending' || project.status !== 'active') return false
  const { free, line } = seatsFor(state, project, app.roleId)
  return free > line.length
}

/** Apt, but no seat left: it waits in line. Lacking a seat is not something in the person. */
export function canWaitlist(state: MockDb, applicationId: string): boolean {
  const app = state.applications.find((a) => a.id === applicationId)
  const project = state.projects.find((p) => p.id === app?.projectId)
  return !!app && !!project && app.status === 'pending' && project.status === 'active' && !canAccept(state, applicationId)
}

export function waitlistApplication(actorId: string, applicationId: string, input: { feedback: string; checks?: CriterionCheck[] }) {
  return mockAction('panel-app.squads.applications.update', { applicationId, decision: 'waitlisted', ...input }, () => {
    const { app, project, state } = managedApplication(actorId, applicationId)
    if (!canWaitlist(state, applicationId)) throw new MockError('Com lugar livre, aceite a candidatura em vez de pôr na lista de espera.')
    const evidence = checkedEvidence(state, applicationId, input.checks, true)
    const decision = decisionFeedback(actorId, input.feedback)
    db.set((s) => ({
      ...s,
      applications: s.applications.map((a) =>
        a.id === applicationId ? { ...a, status: 'waitlisted' as const, waitlistedAt: decision.decidedAt, decision, evidence } : a,
      ),
    }))
    notify(app.userId, 'application-decided', { title: `Sua candidatura ao ${project.name} foi para a lista de espera. Leia o retorno do capitão.`, url: '/app/squads/applications' })
    track('squad_application_decided', { applicationId, decision: 'waitlisted' })
  })
}

/** The first of the list, when a seat is free: the Hub points to them and the captain offers the seat. */
export function canOffer(state: MockDb, applicationId: string): boolean {
  const app = state.applications.find((a) => a.id === applicationId)
  const project = state.projects.find((p) => p.id === app?.projectId)
  if (!app || !project || app.status !== 'waitlisted' || project.status !== 'active') return false
  const { free, line } = seatsFor(state, project, app.roleId)
  // Several seats open at once: the offers go together, one reserved seat for each in line.
  return line.slice(0, free).some((a) => a.id === applicationId)
}

export function offerSeat(actorId: string, applicationId: string) {
  return mockAction('panel-app.squads.applications.update', { applicationId, decision: 'offered' }, () => {
    const { app, project, state } = managedApplication(actorId, applicationId)
    if (!canOffer(state, applicationId)) throw new MockError('O lugar vai para quem está antes na lista de espera, quando houver lugar livre.')
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      applications: s.applications.map((a) => (a.id === applicationId ? { ...a, status: 'offered' as const, offeredAt: now } : a)),
    }))
    notify(app.userId, 'seat-offered', { title: `Abriu um lugar no ${project.name} para você. Confirme em Minhas candidaturas.`, url: '/app/squads/applications' })
    track('squad_application_decided', { applicationId, decision: 'offered' })
  })
}

/** Accepting gives access to the repository and the board through the GitHub App. */
export function acceptApplication(actorId: string, applicationId: string, input: { feedback: string; checks?: CriterionCheck[] }) {
  return mockAction('panel-app.squads.applications.update', { applicationId, decision: 'accepted', ...input }, () => {
    const { app, project, state } = managedApplication(actorId, applicationId)
    if (app.status !== 'pending') throw new MockError('Esta candidatura já foi respondida.')
    if (!canAccept(state, applicationId)) {
      throw new MockError(
        app.roleId && project.roles.length > 0
          ? `${SQUAD_ROLE_LABELS[app.roleId]} está sem lugar livre: a candidatura vai para a lista de espera.`
          : 'O projeto está sem lugares livres.',
      )
    }
    const evidence = checkedEvidence(state, applicationId, input.checks, true)
    const decision = decisionFeedback(actorId, input.feedback)
    db.set((s) => ({
      ...s,
      applications: s.applications.map((a) =>
        a.id === applicationId
          ? { ...a, status: 'accepted' as const, githubInvite: 'pending' as const, invitedAt: decision.decidedAt, inviteResends: 0, decision, evidence }
          : a,
      ),
    }))
    notify(app.userId, 'application-decided', { title: `Sua candidatura ao ${project.name} foi aceita. Leia o retorno do capitão.`, url: '/app/squads/applications' })
    track('squad_application_decided', { applicationId, decision: 'accepted' })
  })
}

/** The GitHub invite expired unaccepted: the captain sends it again, once, for another INVITE_DAYS. */
export function resendInvite(actorId: string, applicationId: string) {
  return mockAction('panel-app.squads.applications.invite.update', { applicationId }, () => {
    const { app } = managedApplication(actorId, applicationId)
    if (!canResendInvite(app, Date.now())) throw new MockError('Só dá para reenviar uma vez, depois que o convite vence.')
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      applications: s.applications.map((a) => (a.id === applicationId ? { ...a, invitedAt: now, inviteResends: (a.inviteResends ?? 0) + 1 } : a)),
    }))
  })
}

/** The GitHub invite expired unaccepted: the captain frees the seat, which goes to the waiting list. */
export function releaseInviteSeat(actorId: string, applicationId: string) {
  return mockAction('panel-app.squads.applications.invite.destroy', { applicationId }, () => {
    const { app } = managedApplication(actorId, applicationId)
    if (!inviteExpired(app, Date.now())) throw new MockError('O convite ainda está no prazo: o lugar continua reservado.')
    db.set((s) => ({
      ...s,
      applications: s.applications.map((a) => (a.id === applicationId ? { ...a, status: 'invite-expired' as const } : a)),
    }))
  })
}

/** A decline is never a bare "no": the feedback says what was missing and what to strengthen. */
export function declineApplication(actorId: string, applicationId: string, input: { feedback: string; checks?: CriterionCheck[] }) {
  return mockAction('panel-app.squads.applications.update', { applicationId, decision: 'declined', ...input }, () => {
    const { app, project, state } = managedApplication(actorId, applicationId)
    if (app.status !== 'pending') throw new MockError('Esta candidatura já foi respondida.')
    const evidence = checkedEvidence(state, applicationId, input.checks, false)
    const decision = decisionFeedback(actorId, input.feedback)
    db.set((s) => ({
      ...s,
      applications: s.applications.map((a) =>
        a.id === applicationId
          ? {
              ...a,
              status: 'declined' as const,
              decision,
              evidence,
            }
          : a,
      ),
    }))
    notify(app.userId, 'application-decided', { title: `Sua candidatura ao ${project.name} foi recusada. Leia o retorno do capitão.`, url: '/app/squads/applications' })
    track('squad_application_decided', { applicationId, decision: 'declined' })
  })
}
