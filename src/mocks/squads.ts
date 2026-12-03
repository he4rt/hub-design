import { FEEDBACK_TOPICS } from '@/lib/feedback-topics'
import { GITHUB_ORG } from '@/lib/github'
import { slugify } from '@/lib/text'
import { db, newId, type MockDb, type BoardItem, type ProjectRole, type RoleId, type Squad, type SquadLogEntry, type Project, type SquadApplication, type SquadDelivery, type SquadMembership, type StartingPoint, type User } from './db'
import { track } from './analytics'
import { MockError } from './mock-action'

/**
 * Policies and queries of squads and validation, like the models and policies
 * of the Laravel app. Actions enforce them; screens read the same functions to
 * hide or disable what an action would refuse.
 */

export const ROLE_LABELS: Record<User['role'], string> = {
  member: 'Membro',
  admin: 'Staff',
  'super-admin': 'Super admin',
}

export function isStaff(user: User | null | undefined): boolean {
  return user?.role === 'admin' || user?.role === 'super-admin'
}

export function isSuperAdmin(user: User | null | undefined): boolean {
  return user?.role === 'super-admin'
}

export function githubHandle(user: User | null | undefined): string | null {
  return user?.linkedAccounts.find((account) => account.provider === 'github')?.handle ?? null
}

/**
 * Reads the "Quem fez o quê" section of the PR template (`- @login: what they did`) and keeps the lines
 * whose login is a GitHub account linked in the Hub. Reviewers come from GitHub's approvals, not from here.
 */
export function parseDeclaredParts(body: string, users: User[]): { userId: string; part: string }[] {
  return templateSection(body, 'Quem fez o quê').split('\n').flatMap((line) => {
    const match = /^\s*[-*]\s*@([\w-]+)\s*:\s*(.+?)\s*$/.exec(line)
    if (!match) return []
    const user = users.find((u) => githubHandle(u)?.toLowerCase() === match[1].toLowerCase())
    return user ? [{ userId: user.id, part: match[2] }] : []
  })
}

export function activeProject(state: MockDb, squadId: string): Project | undefined {
  return state.projects.find((project) => project.squadId === squadId && project.status !== 'ended')
}

export function activeMemberships(state: MockDb, projectId: string) {
  return state.memberships.filter((m) => m.projectId === projectId && m.leftAt === null)
}

/** Accepted invitations reserve capacity without exposing their candidates to other viewers. */
export function reservedSeats(state: MockDb, projectId: string): number {
  const active = new Set(activeMemberships(state, projectId).map((m) => m.userId))
  const reserved = (a: SquadApplication) => a.status === 'offered' || (a.status === 'accepted' && a.githubInvite === 'pending')
  return new Set(state.applications.filter((a) => a.projectId === projectId && reserved(a) && !active.has(a.userId)).map((a) => a.userId)).size
}

/** Days a member has to confirm an offered seat; then they go back to the end of the waiting list. */
export const OFFER_DAYS = 3
/** Days the captain has to check the first of the list when a seat opens. */
export const OFFER_CHECK_DAYS = 2

/** The project's waiting list, first in line first. */
export function waitingList(state: MockDb, projectId: string): SquadApplication[] {
  return state.applications
    .filter((a) => a.projectId === projectId && a.status === 'waitlisted')
    .sort((a, b) => (a.waitlistedAt ?? a.createdAt).localeCompare(b.waitlistedAt ?? b.createdAt) || a.createdAt.localeCompare(b.createdAt))
}

/** When the offer ends, as an instant. */
export function offerEndsAt(offeredAt: string): string {
  return new Date(new Date(offeredAt).getTime() + OFFER_DAYS * 24 * 60 * 60 * 1000).toISOString()
}

/**
 * An offer not confirmed in OFFER_DAYS goes back to the end of the waiting list and frees the seat.
 * Runs before every read and action, like `settleCaptainExits`. Returns null when nothing expired.
 */
export function settleOffers(state: MockDb, now: number): MockDb | null {
  const at = new Date(now).toISOString()
  const expired = state.applications.filter((a) => a.status === 'offered' && a.offeredAt && offerEndsAt(a.offeredAt) <= at)
  if (expired.length === 0) return null
  return {
    ...state,
    applications: state.applications.map((a) => (expired.includes(a) ? { ...a, status: 'waitlisted', waitlistedAt: at, offeredAt: null } : a)),
  }
}

/** Days the GitHub invitation holds the seat, GitHub's own expiry for organization invitations. */
export const INVITE_DAYS = 7
/** How many times the captain can send the invitation again after it expires. */
export const INVITE_RESENDS_MAX = 1

/** When the invitation ends, as an instant. */
export function inviteEndsAt(invitedAt: string): string {
  return new Date(new Date(invitedAt).getTime() + INVITE_DAYS * 24 * 60 * 60 * 1000).toISOString()
}

/** An accepted application whose GitHub invitation went INVITE_DAYS without acceptance. Without `invitedAt` (old data) it never expires. */
export function inviteExpired(a: SquadApplication, now: number): boolean {
  return a.status === 'accepted' && a.githubInvite === 'pending' && !!a.invitedAt && inviteEndsAt(a.invitedAt) <= new Date(now).toISOString()
}

/** The captain sends the expired invitation again, once. */
export function canResendInvite(a: SquadApplication, now: number): boolean {
  return inviteExpired(a, now) && (a.inviteResends ?? 0) < INVITE_RESENDS_MAX
}

/**
 * An invitation sent again that also expired frees the seat, which then goes to the waiting list.
 * Runs before every read and action, like `settleOffers`. Returns null when nothing expired.
 */
export function settleInvites(state: MockDb, now: number): MockDb | null {
  const expired = state.applications.filter((a) => inviteExpired(a, now) && (a.inviteResends ?? 0) >= INVITE_RESENDS_MAX)
  if (expired.length === 0) return null
  return {
    ...state,
    applications: state.applications.map((a) => (expired.includes(a) ? { ...a, status: 'invite-expired' } : a)),
  }
}

export function freeSeats(state: MockDb, project: Project): number {
  return Math.max(0, project.seats - activeMemberships(state, project.id).length - (project.reservedSeats ?? reservedSeats(state, project.id)))
}

/** The roles of the v1, in the order a project lists them. */
export const SQUAD_ROLE_LABELS: Record<RoleId, string> = {
  'front-end': 'Front-end',
  'back-end': 'Back-end',
  mobile: 'Mobile',
}

/** Apt with half of the role's criteria, rounded up. */
export function criteriaNeeded(role: ProjectRole): number {
  return Math.ceil(role.criteria.length / 2)
}

/** The window closes by itself with three applications per free seat, up to 15. */
export const APPLICATIONS_PER_SEAT = 3
export const APPLICATIONS_MAX = 15

function isReserved(state: MockDb, a: SquadApplication) {
  return a.status === 'accepted' && a.githubInvite === 'pending' &&
    !state.memberships.some((m) => m.projectId === a.projectId && m.userId === a.userId && !m.leftAt)
}

/** What the API derives for viewers who cannot read other people's applications. */
export function projectCounts(state: MockDb, project: Project) {
  const reservedByRole: Partial<Record<RoleId, number>> = {}
  for (const a of state.applications) {
    if (a.projectId === project.id && a.roleId && isReserved(state, a)) reservedByRole[a.roleId] = (reservedByRole[a.roleId] ?? 0) + 1
  }
  const opensAt = project.applicationWindow?.opensAt
  const windowApplications = opensAt
    ? state.applications.filter((a) => a.projectId === project.id && a.roleId && a.status !== 'withdrawn' && a.createdAt >= opensAt).length
    : 0
  return { reservedByRole, windowApplications }
}

/** Free seats of one role: its seats, minus who holds one, minus who has one reserved. */
export function roleFreeSeats(state: MockDb, project: Project, roleId: RoleId): number {
  const role = project.roles.find((r) => r.id === roleId)
  if (!role) return 0
  const taken = activeMemberships(state, project.id).filter((m) => m.roleId === roleId).length
  const reserved = (project.reservedByRole ?? projectCounts(state, project).reservedByRole)[roleId] ?? 0
  return Math.max(0, role.seats - taken - reserved)
}

export type WindowState = 'upcoming' | 'open' | 'closing-today' | 'closed' | 'paused'

/**
 * Where the application window is now. A squad without a captain pauses it, and the page does not
 * say why. Full means three applications per free seat, up to 15.
 */
export function applicationWindow(state: MockDb, project: Project, now: number) {
  const window = project.applicationWindow
  if (!window || project.status !== 'active') return null
  const free = project.roles.reduce((sum, r) => sum + roleFreeSeats(state, project, r.id), 0)
  const limit = Math.min(free * APPLICATIONS_PER_SEAT, APPLICATIONS_MAX)
  const sent = project.windowApplications ?? projectCounts(state, project).windowApplications
  const full = sent >= limit
  const closesAt = new Date(window.closesAt).getTime()
  const squad = state.squads.find((s) => s.id === project.squadId)
  let status: WindowState
  if (now < new Date(window.opensAt).getTime()) status = 'upcoming'
  else if (now > closesAt || full) status = 'closed'
  else if (!squad?.captainId) status = 'paused'
  else status = new Date(now).toDateString() === new Date(closesAt).toDateString() ? 'closing-today' : 'open'
  return { ...window, status, full, free }
}

/**
 * Why the captain cannot reopen applications now, or null when they can. The waiting list comes first:
 * a new window opens only with a free seat and nobody in line (docs/squads.md).
 */
export function reopenBlocker(state: MockDb, project: Project, now: number): string | null {
  const window = applicationWindow(state, project, now)
  if (project.status !== 'active' || project.roles.length === 0) return 'Este projeto não recebe candidaturas por função.'
  if (window && window.status !== 'closed') return 'As candidaturas já estão abertas.'
  if (isStalled(state, project.squadId)) return 'O projeto está parado até um capitão novo assumir.'
  if (waitingList(state, project.id).length > 0) return 'O lugar livre vai primeiro para a lista de espera.'
  if (freeSeats(state, project) === 0) return 'Sem lugar livre no projeto.'
  return null
}

/** Squads taking applications now, the one that closes first on top. */
export function openWindows(state: MockDb, now: number) {
  return state.squads
    .flatMap((squad) => {
      const project = activeProject(state, squad.id)
      const window = project ? applicationWindow(state, project, now) : null
      return project && window && (window.status === 'open' || window.status === 'closing-today') ? [{ squad, project, window }] : []
    })
    .sort((a, b) => a.window.closesAt.localeCompare(b.window.closesAt))
}

/** The staff's floor, checked by the Hub: entry test, GitHub linked, code of conduct accepted. */
export function floorChecks(state: MockDb, userId: string) {
  const user = state.users.find((u) => u.id === userId)
  return {
    entryTest: hasApprovedEntryTest(state, userId),
    github: !!githubHandle(user),
    conduct: !!user?.codeOfConductAcceptedAt,
  }
}

export function isCaptain(squad: Squad | undefined, userId: string | undefined): boolean {
  return !!squad && !!userId && squad.captainId === userId
}

/** Captain of the squad, or the super admin, who can do everything. */
export function canManageSquad(state: MockDb, squadId: string, userId: string | undefined): boolean {
  const squad = state.squads.find((s) => s.id === squadId)
  const user = state.users.find((u) => u.id === userId)
  return isCaptain(squad, userId) || isSuperAdmin(user)
}

export function hasApprovedEntryTest(state: MockDb, userId: string): boolean {
  return state.entryTests.some((test) => test.userId === userId && test.status === 'approved')
}

/** A section of a PR or issue written from a template: the text under `## title`, up to the next heading. */
export function templateSection(body: string, title: string): string {
  const escaped = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const section = body.split(new RegExp(`^##\\s+${escaped}\\s*$`, 'im'))[1]?.split(/^##\s/m)[0] ?? ''
  // Template hints in HTML comments are not what the person wrote.
  return section.replace(/<!--[\s\S]*?-->/g, '').trim()
}

/** Who wrote the task's merged PRs: authors, co-authors and whoever "Quem fez o quê" declares. Not the reviewers. */
export function writersOf(item: BoardItem | undefined): string[] {
  const merged = item?.pullRequests.filter((pr) => pr.merged) ?? []
  return [...new Set(merged.flatMap((pr) => [pr.authorId, ...pr.coAuthorIds, ...(pr.declaredParts ?? []).map((p) => p.userId)]))]
}

/**
 * Individual, pair or group, from how many credited people wrote the PR. A reviewer is credited but does
 * not turn solo work into a pair.
 */
export function collaborationOf(credits: { userId: string }[], writerIds: string[]): SquadDelivery['collaboration'] {
  const writers = credits.filter((c) => writerIds.includes(c.userId)).length
  return writers > 2 ? 'group' : writers === 2 ? 'pair' : 'individual'
}

/**
 * Records an accepted delivery: in the squad log, in each credited person's history and in the metrics.
 * The captain's merge (github.ts) and the captain's decision in the Hub (deliveries/actions.ts) both end here.
 */
export function recordAcceptance(
  deliveryId: string,
  actorId: string,
  input: { credits: SquadDelivery['credits']; collaboration: SquadDelivery['collaboration'] },
) {
  const delivery = db.get().deliveries.find((d) => d.id === deliveryId)
  const project = db.get().projects.find((p) => p.id === delivery?.projectId)
  if (!delivery || !project) throw new MockError('Entrega não encontrada.')
  const now = new Date().toISOString()
  db.set((s) => ({
    ...s,
    deliveries: s.deliveries.map((d) =>
      d.id === deliveryId
        ? { ...d, ...input, status: 'accepted' as const, decidedBy: actorId, decidedAt: now, returnedReason: null,
          decisions: [...(d.decisions ?? []), { id: newId(), decision: 'accepted' as const, actorId, reason: '', at: now }] }
        : d,
    ),
  }))
  input.credits.forEach((c) =>
    appendLog({ squadId: project.squadId, projectId: project.id, kind: 'delivery-accepted', actorId, subjectId: c.userId, detail: delivery.title }),
  )
  track('delivery_accepted', { deliveryId, credited: input.credits.length })
}

/** Who led the project, in order: every captain the log records for it. */
export function projectCaptainIds(log: SquadLogEntry[], projectId: string): string[] {
  const ids = log
    .filter((e) => e.projectId === projectId && e.kind === 'captain-changed' && e.subjectId)
    .sort((a, b) => a.at.localeCompare(b.at))
    .map((e) => e.subjectId as string)
  return [...new Set(ids)]
}

/** Notice the screen suggests when the captain says the day they leave; a closer day is allowed. */
export const CAPTAIN_EXIT_NOTICE_DAYS = 7
/** Days a member has to rethink after saying they leave; then the seat is free. */
export const MEMBER_EXIT_NOTICE_DAYS = 3

/** The calendar day of a moment, as YYYY-MM-DD in local time. */
export function dayOf(time: number): string {
  const d = new Date(time)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** A squad with an active project and no captain: no applications and no accepted deliveries until one takes over. */
export function isStalled(state: MockDb, squadId: string): boolean {
  const squad = state.squads.find((s) => s.id === squadId)
  return !!squad && !squad.captainId && !!activeProject(state, squadId)
}

/**
 * On the day the captain said they leave, they leave the squad. Nobody took over, so the squad goes
 * inactive and its project stalls; nothing is ended. Returns null when no captain leaves today.
 * Runs before every read and action, as Laravel's scheduler would.
 */
export function settleCaptainExits(state: MockDb, now: number): MockDb | null {
  const today = dayOf(now)
  const leaving = state.squads.filter((s) => s.captainId && s.captainLeavesAt && s.captainLeavesAt <= today)
  if (leaving.length === 0) return null
  const at = new Date(now).toISOString()
  const left = (m: SquadMembership) => leaving.some((s) => s.id === m.squadId && s.captainId === m.userId) && m.leftAt === null
  return {
    ...state,
    squads: state.squads.map((s) => (leaving.includes(s) ? { ...s, captainId: null, captainLeavesAt: null, status: 'inactive' } : s)),
    memberships: state.memberships.map((m) => (left(m) ? { ...m, leftAt: at, leftReason: 'Saída avisada pelo capitão' } : m)),
    squadLog: [
      ...state.squadLog,
      ...leaving.map((s) => ({
        ...logEntry({ squadId: s.id, projectId: activeProject(state, s.id)?.id ?? null, kind: 'member-left', actorId: s.captainId!, subjectId: s.captainId }),
        at,
      })),
    ],
  }
}

/**
 * On the day a member said they leave, they leave the squad and the seat is free. Returns null when
 * nobody leaves today. Runs before every read and action, like `settleCaptainExits`.
 */
export function settleMemberExits(state: MockDb, now: number): MockDb | null {
  const today = dayOf(now)
  const leaving = state.memberships.filter((m) => m.leftAt === null && m.leavesAt && m.leavesAt <= today)
  if (leaving.length === 0) return null
  const at = new Date(now).toISOString()
  return {
    ...state,
    memberships: state.memberships.map((m) => (leaving.includes(m) ? { ...m, leftAt: at, leavesAt: null, leftReason: 'Saiu por conta própria' } : m)),
    squadLog: [
      ...state.squadLog,
      ...leaving.map((m) => ({ ...logEntry({ squadId: m.squadId, projectId: m.projectId, kind: 'member-left', actorId: m.userId, subjectId: m.userId }), at })),
    ],
  }
}

/** Why the member cannot apply to the project now, or null when they can. */
export function applyBlocker(state: MockDb, userId: string, project: Project): string | null {
  // One squad at a time (docs/squads.md). A captain only moves to a squad without one, through the staff.
  if (state.squads.some((s) => s.captainId === userId && s.id !== project.squadId)) {
    return 'Capitão só vai para um squad sem capitão, pela staff.'
  }
  if (isStalled(state, project.squadId)) return 'O projeto está parado até um capitão novo assumir.'
  const user = state.users.find((u) => u.id === userId)
  if (!githubHandle(user)) return 'Vincule o GitHub para participar de squads.'
  if (!hasApprovedEntryTest(state, userId)) return 'Conclua o teste de entrada antes de se candidatar.'
  if (project.status !== 'active') return 'Este projeto não está recebendo candidaturas.'
  if (activeMemberships(state, project.id).some((m) => m.userId === userId)) return 'Você já está neste projeto.'
  // A member of another squad moves by transfer, with one application to another squad at a time.
  const current = activeSquadIds(state, userId)
  if (current.some((id) => id !== project.squadId)) {
    const transfer = state.applications.some(
      (a) =>
        a.userId === userId &&
        (a.status === 'pending' || (a.status === 'accepted' && a.githubInvite === 'pending')) &&
        !current.includes(state.projects.find((p) => p.id === a.projectId)?.squadId ?? ''),
    )
    if (transfer) return 'Você já tem uma transferência em andamento. Espere a resposta ou desista dela.'
  }
  if (state.applications.some((a) => a.projectId === project.id && a.userId === userId && (a.status === 'pending' || (a.status === 'accepted' && a.githubInvite === 'pending')))) {
    return 'Você já tem uma candidatura ou convite aguardando confirmação.'
  }
  if (freeSeats(state, project) <= 0) return 'O projeto está sem lugares livres.'
  return null
}

/**
 * The application that says most about where the member is: invite pending, then pending, then the latest
 * closed one (declined, or `ended` with the project, which is not a refusal).
 */
export function currentApplication(state: MockDb, userId: string): SquadApplication | undefined {
  const mine = state.applications
    .filter((a) => a.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return (
    mine.find((a) => a.status === 'accepted' && a.githubInvite === 'pending') ??
    mine.find((a) => a.status === 'pending') ??
    mine.find((a) => a.status === 'declined' || a.status === 'ended')
  )
}

/** Squad ids where the member is active right now. */
export function activeSquadIds(state: MockDb, userId: string): string[] {
  return [...new Set(state.memberships.filter((m) => m.userId === userId && m.leftAt === null).map((m) => m.squadId))]
}

export function logEntry(entry: Omit<SquadLogEntry, 'id' | 'at' | 'detail' | 'reason' | 'subjectId'> &
  Partial<Pick<SquadLogEntry, 'detail' | 'reason' | 'subjectId'>>): SquadLogEntry {
  return { detail: null, reason: null, subjectId: null, ...entry, id: newId(), at: new Date().toISOString() }
}

export function appendLog(entry: Parameters<typeof logEntry>[0]) {
  db.set((state) => ({ ...state, squadLog: [...state.squadLog, logEntry(entry)] }))
}

const BLOCKED_WORDS = ['burro', 'burra', 'preguiçoso', 'preguiçosa', 'idiota', 'incompetente', 'lixo', 'inútil']

/**
 * Automatic moderation of text another member reads. Personal or offensive
 * wording is sent back for rewriting before anything is saved.
 */
export function moderate(text: string, field?: string) {
  const lower = text.toLowerCase()
  const word = BLOCKED_WORDS.find((w) => lower.includes(w))
  if (word) throw new MockError('Reescreva sem adjetivos sobre a pessoa: fale do trabalho e da evidência.', field)
}

export function requireText(text: string, min: number, message: string, field?: string): string {
  const value = text.trim()
  if (value.length < min) throw new MockError(message, field)
  moderate(value, field)
  return value
}

export function findSquadBySlug(state: MockDb, slug: string | undefined) {
  return state.squads.find((squad) => squad.slug === slug)
}

export function userName(state: MockDb, userId: string | null | undefined): string {
  return state.users.find((u) => u.id === userId)?.name ?? 'Membro removido'
}

/** Slugs that share `/app/squads/` with a squad slug. */
export const RESERVED_SQUAD_SLUGS = ['applications', 'entry-test', 'create', 'entry-tests']

export const LOG_LABELS: Record<SquadLogEntry['kind'], string> = {
  'project-started': 'Projeto iniciado',
  'project-ended': 'Projeto encerrado',
  'member-joined': 'Entrou no squad',
  'member-left': 'Saiu do squad',
  'member-removed': 'Retirado do squad',
  'member-reassigned': 'Realocado para outro squad',
  'captain-changed': 'Novo capitão',
  'captain-leaving': 'Capitão avisou a saída',
  'member-leaving': 'Avisou a saída',
  'delivery-accepted': 'Entrega aceita',
}

export const LEVEL_LABELS: Record<string, string> = {
  beginner: 'Iniciante',
  junior: 'Júnior',
  mid: 'Pleno',
  senior: 'Sênior',
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  // A bare day (YYYY-MM-DD) is read at noon local time, so no timezone moves it to the day before.
  return new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

/** The fields every project has, whoever creates it: the staff in the admin or the captain in Meu squad. */
export type ProjectBaseInput = {
  name: string
  goal: string
  acceptanceCriteria: string[]
  evaluationCriteria: { competency: string; description: string }[]
  stack: string
  expectedLevel: StartingPoint[]
  repositoryMode: 'create' | 'link'
  repository: string
}

/**
 * Checks the standard fields of a new project and returns them as stored. The same rules for the staff
 * and the captain, so every project shares one yardstick.
 */
export function projectBase(state: MockDb, squadId: string, input: ProjectBaseInput) {
  if (activeProject(state, squadId)) throw new MockError('Este squad já tem um projeto ativo.')
  const name = requireText(input.name, 3, 'Dê um nome ao projeto.', 'name')
  // Each project keeps its address in the squad, ended ones included.
  if (state.projects.some((p) => p.squadId === squadId && p.slug === slugify(name, 40))) {
    throw new MockError('O squad já teve um projeto com este nome. Escolha outro.', 'name')
  }
  const goal = requireText(input.goal, 20, 'Descreva o objetivo final em ao menos 20 caracteres.', 'goal')
  const acceptance = input.acceptanceCriteria.map((c) => c.trim()).filter(Boolean)
  if (acceptance.length === 0) throw new MockError('Inclua ao menos um critério de aceite.', 'acceptance')
  const evaluation = input.evaluationCriteria.filter((c) => c.competency.trim())
  if (evaluation.length === 0) throw new MockError('Inclua ao menos um critério de avaliação.', 'evaluation')
  if (evaluation.some((c) => !c.description.trim())) throw new MockError('Descreva cada critério de avaliação.', 'evaluation')
  const stack = input.stack.split(',').map((t) => t.trim()).filter(Boolean)
  if (stack.length === 0) throw new MockError('Informe a stack.', 'stack')
  if (input.expectedLevel.length === 0) throw new MockError('Escolha ao menos um nível.', 'level')

  return {
    squadId,
    slug: slugify(name, 40),
    name,
    goal,
    acceptanceCriteria: acceptance.map((text) => ({ id: newId(), text })),
    evaluationCriteria: evaluation.map((c) => ({ id: newId(), competency: c.competency.trim(), description: c.description.trim() })),
    stack,
    expectedLevel: input.expectedLevel,
    board: null,
    status: 'provisioning' as const,
    startedAt: null,
    endedAt: null,
  }
}

/** The new project's repository in the He4rt organization: created from the template or linked. */
export function projectRepository(state: MockDb, input: Pick<ProjectBaseInput, 'repositoryMode' | 'repository'>) {
  const repo = input.repository.trim().toLowerCase()
  if (!new RegExp(`^${GITHUB_ORG}/[a-z0-9-]+$`, 'i').test(repo)) {
    throw new MockError(`O repositório fica na organização: ${GITHUB_ORG}/nome-do-projeto.`, 'repository')
  }
  const exists = state.githubSync.repositories.some((r) => r.toLowerCase() === repo) || state.projects.some((p) => p.repository?.fullName === repo)
  if (input.repositoryMode === 'create' && exists) throw new MockError('Este repositório já existe. Use "Vincular existente".', 'repository')
  if (input.repositoryMode === 'link' && !exists) throw new MockError('Este repositório não existe na organização.', 'repository')
  if (state.projects.some((p) => p.repository?.fullName === repo && p.status !== 'ended')) {
    throw new MockError('Este repositório já está num projeto ativo.', 'repository')
  }

  return { fullName: repo, url: `https://github.com/${repo}` }
}

/** At most 8 people in a squad, the captain included (Regras dos squads). */
export const SQUAD_MAX_PEOPLE = 8
/** The captain's criteria per role (Regras dos squads). */
export const ROLE_CRITERIA_MAX = 5
/** Suggested to every new project: the one extra question applicants answer unless it is removed. */
export const AVAILABILITY_QUESTION = 'Quantas horas por semana você consegue dedicar?'

/** What a new project opens, whoever creates it: seats by role with their criteria, and the application window. */
export type ProjectRolesInput = {
  /** The open seats by role, each with the criteria the captain checks. */
  roles: { id: RoleId; seats: number; criteria: { text: string; topic: string }[] }[]
  /** The last day of the application window, `YYYY-MM-DD`; it opens when the project is created. */
  closesOn: string
  /** The criteria were checked: they stay fixed for the whole project (Regras dos squads, 03/12). */
  criteriaConfirmed: boolean
}

/** An application window lasts at most this many days (Regras dos squads, 03/12). */
export const APPLICATION_WINDOW_MAX_DAYS = 30

/** The last day an application window opened at `now` may close on, `YYYY-MM-DD`: the date input's `max`. */
export function lastClosingDay(now: number): string {
  return dayOf(now + APPLICATION_WINDOW_MAX_DAYS * 86_400_000)
}

/** An application window from now to the end of `closesOn` (`YYYY-MM-DD`): in the future and at most 30 days away. */
export function applicationWindowUntil(closesOn: string, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(closesOn)) throw new MockError('Escolha até quando as candidaturas ficam abertas.', 'window')
  const closesAt = new Date(`${closesOn}T23:59:00`)
  if (Number.isNaN(closesAt.getTime()) || closesAt <= now) throw new MockError('As candidaturas precisam fechar numa data futura.', 'window')
  if (closesOn > lastClosingDay(now.getTime())) throw new MockError(`As candidaturas ficam abertas por no máximo ${APPLICATION_WINDOW_MAX_DAYS} dias.`, 'window')
  return { opensAt: now.toISOString(), closesAt: closesAt.toISOString() }
}

/**
 * Checks the open seats, their criteria and the window of a new project and returns them as stored, with
 * the project's seats (the roles plus the captain). The same rule for the staff and the captain.
 * `withCaptain` names the captain in the over-the-limit message: "você" for the captain.
 */
export function projectRoles(input: ProjectRolesInput, withCaptain = 'você') {
  const roles = input.roles.filter((r) => r.seats > 0)
  if (roles.length === 0) throw new MockError('Abra ao menos um lugar.', 'roles')
  if (new Set(roles.map((r) => r.id)).size !== roles.length) throw new MockError('Cada função aparece uma vez.', 'roles')
  if (roles.some((r) => !Number.isInteger(r.seats))) throw new MockError('Os lugares são números inteiros.', 'roles')
  const seats = 1 + roles.reduce((sum, r) => sum + r.seats, 0)
  if (seats > SQUAD_MAX_PEOPLE) {
    const over = seats - SQUAD_MAX_PEOPLE
    throw new MockError(`Um squad tem até ${SQUAD_MAX_PEOPLE} pessoas com ${withCaptain}. Feche ${over === 1 ? '1 lugar' : `${over} lugares`}.`, 'roles')
  }
  const withCriteria = roles.map((r) => {
    const label = SQUAD_ROLE_LABELS[r.id]
    const criteria = r.criteria.map((c) => ({ text: c.text.trim(), topic: c.topic })).filter((c) => c.text)
    if (criteria.length === 0) throw new MockError(`Inclua ao menos um critério de ${label}.`, 'criteria')
    if (criteria.length > ROLE_CRITERIA_MAX) throw new MockError(`Até ${ROLE_CRITERIA_MAX} critérios em ${label}.`, 'criteria')
    return {
      id: r.id,
      seats: r.seats,
      criteria: criteria.map((c) => {
        const text = requireText(c.text, 10, `Cada critério de ${label} precisa de ao menos 10 caracteres.`, 'criteria')
        // The same focuses the validation uses, so the captain and the validator name the same competency.
        if (!FEEDBACK_TOPICS[r.id].includes(c.topic)) throw new MockError(`Escolha o foco de "${text}".`, 'criteria')
        return { id: newId(), text, topic: c.topic }
      }),
    }
  })

  // Applicants answer these criteria, so they never change once applications open.
  if (!input.criteriaConfirmed) throw new MockError('Confira os critérios e marque que estão certos. Eles não mudam depois.', 'criteria')

  return { roles: withCriteria, seats, applicationWindow: applicationWindowUntil(input.closesOn) }
}
