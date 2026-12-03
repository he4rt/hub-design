import { FEEDBACK_TOPICS } from '@/lib/feedback-topics'
import { GITHUB_ORG } from '@/lib/github'
import { slugify } from '@/lib/text'
import { db, newId, type MockDb, type BoardItem, type ProjectRole, type RoleId, type Squad, type SquadLogEntry, type Project, type SquadApplication, type SquadDelivery, type SquadMembership, type SquadRule, type StartingPoint, type User } from './db'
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

/**
 * Regras dos squads (docs/squads.md, Números): one value for every squad. Only the super admin changes one,
 * with a reason; a process uses the value in force when it started, so a change only reaches new processes.
 * `active: false` marks a rule whose process does not exist in the Hub yet.
 */
export const SQUAD_RULES = [
  { key: 'offer_days', label: 'Prazo para confirmar a oferta', unit: 'dias', value: 3, min: 1, max: 14, active: true },
  { key: 'offer_check_days', label: 'Capitão confere o lugar que abriu', unit: 'dias', value: 2, min: 1, max: 14, active: false },
  { key: 'applications_per_seat', label: 'Candidaturas por lugar livre', unit: 'candidaturas', value: 3, min: 1, max: 10, active: true },
  { key: 'applications_max', label: 'Teto de candidaturas por janela', unit: 'candidaturas', value: 15, min: 1, max: 50, active: true },
  { key: 'application_window_max_days', label: 'Duração máxima da janela de candidaturas', unit: 'dias', value: 30, min: 1, max: 90, active: true },
  { key: 'role_criteria_max', label: 'Critérios do capitão por função', unit: 'critérios', value: 5, min: 1, max: 10, active: true },
  { key: 'squad_max_people', label: 'Tamanho máximo, com o capitão', unit: 'pessoas', value: 8, min: 2, max: 20, active: true },
  { key: 'invite_days', label: 'Prazo do convite do GitHub', unit: 'dias', value: 7, min: 1, max: 30, active: true },
  { key: 'invite_resends', label: 'Reenvios do convite do GitHub', unit: 'reenvios', value: 1, min: 1, max: 5, active: true },
  { key: 'member_exit_notice_days', label: 'Aviso de saída do membro', unit: 'dias', value: 3, min: 1, max: 14, active: true },
  { key: 'captain_exit_notice_days', label: 'Aviso recomendado de saída do capitão', unit: 'dias', value: 7, min: 1, max: 30, active: true },
  { key: 'continue_days', label: 'Prazo para dizer "Não vou continuar"', unit: 'dias', value: 3, min: 1, max: 14, active: true },
  { key: 'end_request_retry_days', label: 'Novo pedido de encerramento depois de uma recusa', unit: 'dias', value: 7, min: 1, max: 30, active: true },
  { key: 'staff_request_days', label: 'Prazo da staff para decidir um pedido', unit: 'dias', value: 3, min: 1, max: 30, active: true },
  { key: 'extensions_without_staff', label: 'Extensões sem a staff', unit: 'extensões', value: 2, min: 1, max: 5, active: false },
  { key: 'inactivity_warning_days', label: 'Aviso de inatividade', unit: 'dias', value: 10, min: 1, max: 60, active: false },
  { key: 'inactivity_free_days', label: 'Lugar livre por inatividade', unit: 'dias', value: 20, min: 1, max: 90, active: false },
  { key: 'subcaptain_vote_open_days', label: 'Capitão abre a votação de subcapitão', unit: 'dias', value: 14, min: 1, max: 60, active: false },
  { key: 'subcaptain_signup_days', label: 'Inscrição para subcapitão', unit: 'dias', value: 7, min: 1, max: 30, active: false },
  { key: 'subcaptain_vote_days', label: 'Votação de subcapitão', unit: 'dias', value: 7, min: 1, max: 30, active: false },
  { key: 'contestation_days', label: 'Contestar e responder', unit: 'dias cada', value: 3, min: 1, max: 14, active: false },
] as const

export type SquadRuleKey = (typeof SQUAD_RULES)[number]['key']

export function ruleDefinition(key: string) {
  return SQUAD_RULES.find((r) => r.key === key)
}

const ruleDefault = (key: SquadRuleKey) => ruleDefinition(key)!.value

/** The rule's value now: what a process that starts now uses. */
export function ruleValue(state: MockDb, key: SquadRuleKey): number {
  return (state.squadRules ?? []).find((r: SquadRule) => r.key === key)?.value ?? ruleDefault(key)
}

/**
 * The value in force at `at`, when a process started (an offer, an invite, a window). A change made later
 * does not reach it. Without `at`, the value now.
 */
export function ruleAt(state: MockDb, key: SquadRuleKey, at: string | null | undefined): number {
  if (!at) return ruleValue(state, key)
  const changes = (state.squadRuleChanges ?? []).filter((c) => c.key === key).sort((a, b) => a.at.localeCompare(b.at))
  if (changes.length === 0) return ruleValue(state, key)
  const last = changes.filter((c) => c.at <= at).at(-1)
  return last ? last.to : changes[0].from
}

/** Rule changes captains should hear about: the ones of the last 14 days, newest first. */
export function recentRuleChanges(state: MockDb, now: number) {
  const since = new Date(now - 14 * 86_400_000).toISOString()
  return (state.squadRuleChanges ?? []).filter((c) => c.at >= since).sort((a, b) => b.at.localeCompare(a.at))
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

/** Default days a member has to confirm an offered seat; the value in force is the rule `offer_days`. */
export const OFFER_DAYS = ruleDefault('offer_days')

/** The project's waiting list, first in line first. */
export function waitingList(state: MockDb, projectId: string): SquadApplication[] {
  return state.applications
    .filter((a) => a.projectId === projectId && a.status === 'waitlisted')
    .sort((a, b) => (a.waitlistedAt ?? a.createdAt).localeCompare(b.waitlistedAt ?? b.createdAt) || a.createdAt.localeCompare(b.createdAt))
}

/** When the offer ends, as an instant. */
export function offerEndsAt(offeredAt: string, state: MockDb = db.get()): string {
  return new Date(new Date(offeredAt).getTime() + ruleAt(state, 'offer_days', offeredAt) * 24 * 60 * 60 * 1000).toISOString()
}

/**
 * An offer not confirmed in OFFER_DAYS goes back to the end of the waiting list and frees the seat.
 * Runs before every read and action, like `settleCaptainExits`. Returns null when nothing expired.
 */
export function settleOffers(state: MockDb, now: number): MockDb | null {
  const at = new Date(now).toISOString()
  const expired = state.applications.filter((a) => a.status === 'offered' && a.offeredAt && offerEndsAt(a.offeredAt, state) <= at)
  if (expired.length === 0) return null
  return {
    ...state,
    applications: state.applications.map((a) => (expired.includes(a) ? { ...a, status: 'waitlisted', waitlistedAt: at, offeredAt: null } : a)),
  }
}

/** Default days the GitHub invitation holds the seat; the value in force is the rule `invite_days`. */
export const INVITE_DAYS = ruleDefault('invite_days')
/** Default resends of an expired invitation; the value in force is the rule `invite_resends`. */
export const INVITE_RESENDS_MAX = ruleDefault('invite_resends')

/** When the invitation ends, as an instant. */
export function inviteEndsAt(invitedAt: string, state: MockDb = db.get()): string {
  return new Date(new Date(invitedAt).getTime() + ruleAt(state, 'invite_days', invitedAt) * 24 * 60 * 60 * 1000).toISOString()
}

/** An accepted application whose GitHub invitation went INVITE_DAYS without acceptance. Without `invitedAt` (old data) it never expires. */
export function inviteExpired(a: SquadApplication, now: number, state: MockDb = db.get()): boolean {
  return a.status === 'accepted' && a.githubInvite === 'pending' && !!a.invitedAt && inviteEndsAt(a.invitedAt, state) <= new Date(now).toISOString()
}

/** The captain sends the expired invitation again, once. */
export function canResendInvite(a: SquadApplication, now: number, state: MockDb = db.get()): boolean {
  return inviteExpired(a, now, state) && (a.inviteResends ?? 0) < ruleAt(state, 'invite_resends', a.invitedAt)
}

/**
 * An invitation sent again that also expired frees the seat, which then goes to the waiting list.
 * Runs before every read and action, like `settleOffers`. Returns null when nothing expired.
 */
export function settleInvites(state: MockDb, now: number): MockDb | null {
  const expired = state.applications.filter((a) => inviteExpired(a, now, state) && (a.inviteResends ?? 0) >= ruleAt(state, 'invite_resends', a.invitedAt))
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
export const APPLICATIONS_PER_SEAT = ruleDefault('applications_per_seat')
export const APPLICATIONS_MAX = ruleDefault('applications_max')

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
  // The limits in force when the window opened.
  const limit = Math.min(free * ruleAt(state, 'applications_per_seat', window.opensAt), ruleAt(state, 'applications_max', window.opensAt))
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
export const CAPTAIN_EXIT_NOTICE_DAYS = ruleDefault('captain_exit_notice_days')
/** Days a member has to rethink after saying they leave; then the seat is free. */
export const MEMBER_EXIT_NOTICE_DAYS = ruleDefault('member_exit_notice_days')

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
    events: [...leaving.map((s) => ({ event: 'squad_left' as const, props: { squadId: s.id, userId: s.captainId, role: 'captain' }, at })), ...state.events],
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
    events: [...leaving.map((m) => ({ event: 'squad_left' as const, props: { squadId: m.squadId, projectId: m.projectId, userId: m.userId, role: 'member' }, at })), ...state.events],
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
  'member-carried': 'Segue no projeto novo',
  'project-end-requested': 'Capitão pediu o encerramento',
  'project-end-refused': 'Encerramento recusado pela staff',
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
  const stack = input.stack.split(',').map((t) => t.trim()).filter(Boolean)
  if (stack.length === 0) throw new MockError('Informe a stack.', 'stack')
  if (input.expectedLevel.length === 0) throw new MockError('Escolha ao menos um nível.', 'level')

  return {
    squadId,
    slug: slugify(name, 40),
    name,
    goal,
    acceptanceCriteria: acceptance.map((text) => ({ id: newId(), text })),
    // Projects no longer have evaluation criteria (Dandan, 03/12); the field stays for old validation requests.
    evaluationCriteria: [],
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
export const SQUAD_MAX_PEOPLE = ruleDefault('squad_max_people')
/** The captain's criteria per role (Regras dos squads). */
export const ROLE_CRITERIA_MAX = ruleDefault('role_criteria_max')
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
export const APPLICATION_WINDOW_MAX_DAYS = ruleDefault('application_window_max_days')

/** The last day an application window opened at `now` may close on, `YYYY-MM-DD`: the date input's `max`. */
export function lastClosingDay(now: number, state: MockDb = db.get()): string {
  return dayOf(now + ruleValue(state, 'application_window_max_days') * 86_400_000)
}

/** An application window from now to the end of `closesOn` (`YYYY-MM-DD`): in the future and at most 30 days away. */
export function applicationWindowUntil(closesOn: string, now = new Date(), state: MockDb = db.get()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(closesOn)) throw new MockError('Escolha até quando as candidaturas ficam abertas.', 'window')
  const closesAt = new Date(`${closesOn}T23:59:00`)
  if (Number.isNaN(closesAt.getTime()) || closesAt <= now) throw new MockError('As candidaturas precisam fechar numa data futura.', 'window')
  const maxDays = ruleValue(state, 'application_window_max_days')
  if (closesOn > lastClosingDay(now.getTime(), state)) throw new MockError(`As candidaturas ficam abertas por no máximo ${maxDays} dias.`, 'window')
  return { opensAt: now.toISOString(), closesAt: closesAt.toISOString() }
}

/**
 * Checks the open seats, their criteria and the window of a new project and returns them as stored, with
 * the project's seats (the roles plus the captain). The same rule for the staff and the captain.
 * `withCaptain` names the captain in the over-the-limit message: "você" for the captain.
 */
export function projectRoles(input: ProjectRolesInput, withCaptain = 'você', carried: (RoleId | null)[] = [], state: MockDb = db.get()) {
  // A new project uses the rules in force now.
  const maxPeople = ruleValue(state, 'squad_max_people')
  const criteriaMax = ruleValue(state, 'role_criteria_max')
  const roles = input.roles.filter((r) => r.seats > 0)
  // Below 8 people, every new project opens at least one seat (Regras dos squads, 03/12).
  if (roles.length === 0 && 1 + carried.length < maxPeople) throw new MockError('Abra ao menos um lugar.', 'roles')
  if (new Set(roles.map((r) => r.id)).size !== roles.length) throw new MockError('Cada função aparece uma vez.', 'roles')
  if (roles.some((r) => !Number.isInteger(r.seats))) throw new MockError('Os lugares são números inteiros.', 'roles')
  const seats = 1 + carried.length + roles.reduce((sum, r) => sum + r.seats, 0)
  if (seats > maxPeople) {
    const over = seats - maxPeople
    throw new MockError(`Um squad tem até ${maxPeople} pessoas com ${withCaptain}. Feche ${over === 1 ? '1 lugar' : `${over} lugares`}.`, 'roles')
  }
  const withCriteria = roles.map((r) => {
    const label = SQUAD_ROLE_LABELS[r.id]
    const criteria = r.criteria.map((c) => ({ text: c.text.trim(), topic: c.topic })).filter((c) => c.text)
    if (criteria.length === 0) throw new MockError(`Inclua ao menos um critério de ${label}.`, 'criteria')
    if (criteria.length > criteriaMax) throw new MockError(`Até ${criteriaMax} critérios em ${label}.`, 'criteria')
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
  if (roles.length > 0 && !input.criteriaConfirmed) throw new MockError('Confira os critérios e marque que estão certos. Eles não mudam depois.', 'criteria')

  // Whoever is carried keeps their role, and their seat counts in it.
  const carriedIn = (id: RoleId) => carried.filter((r) => r === id).length
  const withCarried: ProjectRole[] = [
    ...withCriteria.map((r) => ({ ...r, seats: r.seats + carriedIn(r.id) })),
    ...(Object.keys(SQUAD_ROLE_LABELS) as RoleId[])
      .filter((id) => carriedIn(id) > 0 && !withCriteria.some((r) => r.id === id))
      .map((id) => ({ id, seats: carriedIn(id), criteria: [] })),
  ]
  return { roles: withCarried, seats, applicationWindow: applicationWindowUntil(input.closesOn, new Date(), state) }
}

/** Why a membership closed when its project ended. */
export const PROJECT_ENDED_REASON = 'Projeto encerrado'
/** Days a carried person has to say "Não vou continuar"; without an answer, they continue. */
export const CONTINUE_DAYS = ruleDefault('continue_days')
/** Why a carried person's membership closed when they said they will not continue. */
export const NOT_CONTINUING_REASON = 'Não vai continuar'

/** The squad's last ended project, the one the next project carries people from. */
export function previousProject(state: MockDb, squadId: string): Project | undefined {
  return state.projects
    .filter((p) => p.squadId === squadId && p.status === 'ended')
    .sort((a, b) => (b.endedAt ?? '').localeCompare(a.endedAt ?? ''))[0]
}

/**
 * Who the captain decides about when creating the next project: whoever was in the previous project when
 * it ended, except the captain, and nobody who is in a squad now (one squad at a time).
 */
export function carryCandidates(state: MockDb, squadId: string): SquadMembership[] {
  const squad = state.squads.find((s) => s.id === squadId)
  const previous = previousProject(state, squadId)
  if (!squad || !previous) return []
  const seen = new Set<string>()
  return state.memberships.filter((m) => {
    if (m.projectId !== previous.id || m.leftReason !== PROJECT_ENDED_REASON || m.userId === squad.captainId || seen.has(m.userId)) return false
    if (activeSquadIds(state, m.userId).length > 0 || state.squads.some((s) => s.captainId === m.userId)) return false
    seen.add(m.userId)
    return true
  })
}

/** The captain's choice for one person of the previous project; `feedback` is required when they do not continue. */
export type CarryChoice = { membershipId: string; continues: boolean; feedback: string }

/**
 * Checks the captain's choice, person by person: everyone of the previous project gets a decision, and
 * whoever does not continue gets a private feedback of at least 30 characters, moderated like any feedback.
 */
export function projectCarry(state: MockDb, squadId: string, carry: CarryChoice[] = []) {
  const candidates = carryCandidates(state, squadId)
  if (carry.some((c) => !candidates.some((m) => m.id === c.membershipId))) {
    throw new MockError('Só quem estava no projeto anterior segue para o novo.', 'carry')
  }
  return candidates.map((membership) => {
    const choice = carry.find((c) => c.membershipId === membership.id)
    const name = userName(state, membership.userId)
    if (!choice) throw new MockError(`Diga se ${name} segue no projeto novo.`, 'carry')
    if (choice.continues) return { membership, continues: true as const, feedback: null }
    const feedback = requireText(choice.feedback ?? '', 30, `Escreva um retorno de ao menos 30 caracteres para ${name}.`, 'carry')
    return { membership, continues: false as const, feedback }
  })
}

/**
 * The carry applied to the new project: whoever continues gets a membership in it, with the same role and
 * the CONTINUE_DAYS to say "Não vou continuar"; whoever does not keeps their history and gets the feedback.
 */
export function applyCarry(state: MockDb, projectId: string, decided: ReturnType<typeof projectCarry>, now: number): MockDb {
  const at = new Date(now).toISOString()
  const until = new Date(now + ruleValue(state, 'continue_days') * 86_400_000).toISOString()
  const notCarried = new Map(decided.filter((d) => !d.continues).map((d) => [d.membership.id, d.feedback]))
  const carried = decided.filter((d) => d.continues).map((d) => d.membership)
  return {
    ...state,
    memberships: [
      ...state.memberships.map((m) => (notCarried.has(m.id) ? { ...m, nextProjectId: projectId, exitFeedback: notCarried.get(m.id) ?? null } : m)),
      ...carried.map((m) => ({
        id: newId(), squadId: m.squadId, projectId, userId: m.userId, roleId: m.roleId, joinedAt: at, leftAt: null, leftReason: null,
        leavesAt: null, shownOnProfile: m.shownOnProfile, carriedFromId: m.id, continueUntil: until,
      })),
    ],
    squadLog: [
      ...state.squadLog,
      ...carried.map((m) => ({ ...logEntry({ squadId: m.squadId, projectId, kind: 'member-carried', actorId: state.squads.find((s) => s.id === m.squadId)?.captainId ?? m.userId, subjectId: m.userId }), at })),
    ],
  }
}

/** A carried person can still say "Não vou continuar": before `continueUntil`, while in the project. */
export function canDeclineContinuation(m: SquadMembership | undefined, now: number): boolean {
  return !!m && m.leftAt === null && !!m.carriedFromId && !!m.continueUntil && new Date(m.continueUntil).getTime() > now
}

/** After a refusal, the captain asks again to end the project only this many days later. */
export const PROJECT_END_RETRY_DAYS = ruleDefault('end_request_retry_days')

export function pendingEndRequest(state: MockDb, projectId: string | undefined) {
  return (state.projectEndRequests ?? []).find((r) => r.projectId === projectId && r.status === 'pending')
}

/** The project's latest refused end request, if any. */
export function lastEndRefusal(state: MockDb, projectId: string | undefined) {
  return (state.projectEndRequests ?? [])
    .filter((r) => r.projectId === projectId && r.status === 'refused')
    .sort((a, b) => (b.decidedAt ?? '').localeCompare(a.decidedAt ?? ''))[0]
}

/** When the captain can ask again after the latest refusal, as an instant; null without a refusal. */
export function endRequestAgainAt(state: MockDb, projectId: string | undefined): string | null {
  const refusal = lastEndRefusal(state, projectId)
  return refusal?.decidedAt ? new Date(new Date(refusal.decidedAt).getTime() + ruleAt(state, 'end_request_retry_days', refusal.decidedAt) * 86_400_000).toISOString() : null
}

/** Why the captain cannot ask to end the project now, or null when they can. */
export function endRequestBlocker(state: MockDb, project: Project | undefined, now: number): string | null {
  if (!project || project.status !== 'active') return 'O projeto não está ativo.'
  if (pendingEndRequest(state, project.id)) return 'O pedido de encerramento espera a staff.'
  const again = endRequestAgainAt(state, project.id)
  if (again && new Date(again).getTime() > now) return `A staff recusou o pedido. Você pode pedir de novo em ${formatDate(again)}.`
  return null
}

/**
 * Ends the project: it stops, every participation closes, the squad goes inactive and open applications end
 * without a decision. A pending end request counts as approved by whoever ended it. Nothing is deleted.
 */
export function closeProjectState(state: MockDb, projectId: string, actorId: string, now: number): MockDb {
  const project = state.projects.find((p) => p.id === projectId)
  if (!project) return state
  const at = new Date(now).toISOString()
  const open = (a: SquadApplication) =>
    a.projectId === projectId && (a.status === 'pending' || a.status === 'waitlisted' || a.status === 'offered' || (a.status === 'accepted' && a.githubInvite === 'pending'))
  return {
    ...state,
    projects: state.projects.map((p) => (p.id === projectId ? { ...p, status: 'ended' as const, endedAt: at } : p)),
    memberships: state.memberships.map((m) => (m.projectId === projectId && m.leftAt === null ? { ...m, leftAt: at, leftReason: PROJECT_ENDED_REASON } : m)),
    squads: state.squads.map((sq) => (sq.id === project.squadId ? { ...sq, status: 'inactive' as const } : sq)),
    // Nobody refused the person: the application ends with the project, without a decision.
    applications: state.applications.map((a) => (open(a) ? { ...a, status: 'ended' as const, decision: null } : a)),
    projectEndRequests: (state.projectEndRequests ?? []).map((r) =>
      r.projectId === projectId && r.status === 'pending' ? { ...r, status: 'approved' as const, decidedBy: actorId, decidedAt: at } : r,
    ),
    squadLog: [...state.squadLog, { ...logEntry({ squadId: project.squadId, projectId, kind: 'project-ended', actorId, detail: project.name }), at }],
  }
}

/** The kinds of decision that wait for the staff in Pedidos. Extensions, captain allocation and contestation join here. */
export type StaffRequestKind = 'project-end'

export const STAFF_REQUEST_LABELS: Record<StaffRequestKind, string> = {
  'project-end': 'Encerramento do projeto',
}

/** One row of Pedidos: a view over the typed sources, so each kind keeps its own table and rules. */
export type StaffRequest = {
  id: string
  kind: StaffRequestKind
  squadId: string
  projectId: string | null
  requestedBy: string
  /** What was asked, in the person's words. */
  detail: string
  createdAt: string
  /** When the staff should have decided, from the rule in force when it was asked. */
  deadline: string
  status: 'pending' | 'approved' | 'refused'
  decidedBy: string | null
  decidedAt: string | null
  /** The staff's reason, on a refusal. */
  decision: string | null
}

/** Every decision of the staff, the pending ones first and the oldest first. */
export function staffRequests(state: MockDb): StaffRequest[] {
  const ends: StaffRequest[] = (state.projectEndRequests ?? []).flatMap((r) => {
    const project = state.projects.find((p) => p.id === r.projectId)
    if (!project) return []
    const days = ruleAt(state, 'staff_request_days', r.createdAt)
    return [{
      id: r.id, kind: 'project-end' as const, squadId: project.squadId, projectId: r.projectId, requestedBy: r.requestedBy, detail: r.reason,
      createdAt: r.createdAt, deadline: new Date(new Date(r.createdAt).getTime() + days * 86_400_000).toISOString(),
      status: r.status, decidedBy: r.decidedBy, decidedAt: r.decidedAt, decision: r.refusalReason,
    }]
  })
  return ends.sort((a, b) => Number(b.status === 'pending') - Number(a.status === 'pending') || a.createdAt.localeCompare(b.createdAt))
}

/** How many decisions wait for the staff now: the count beside Pedidos in the menu. */
export function pendingStaffRequests(state: MockDb): number {
  return staffRequests(state).filter((r) => r.status === 'pending').length
}
