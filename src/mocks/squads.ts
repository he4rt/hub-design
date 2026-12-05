import { FEEDBACK_TOPICS } from '@/lib/feedback-topics'
import { GITHUB_ORG } from '@/lib/github'
import { slugify } from '@/lib/text'
import { db, newId, type MockDb, type BoardItem, type ProjectArea, type ProjectCarryChoice, type ProjectRole, type RoleId, type Squad, type SquadLogEntry, type Project, type SquadApplication, type SquadDelivery, type SquadMembership, type SquadRule, type StartingPoint, type SubcaptainVote, type User, type ValidationArea, type NotificationData, type NotificationType, type CaptainExit, type CaptainLeave, type ProjectActivity } from './db'
import { CREST_COLORS, CREST_SHAPES, CREST_SYMBOLS, isCrest, type Crest } from '@/lib/squad-crest'
import { VALIDATION_AREAS } from './validation'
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
  { key: 'role_essentials_max', label: 'Critérios essenciais por função (no mínimo 1)', unit: 'critérios', value: 2, min: 1, max: 5, active: true },
  { key: 'squad_max_people', label: 'Tamanho máximo, com o capitão', unit: 'pessoas', value: 8, min: 2, max: 20, active: true },
  { key: 'invite_days', label: 'Prazo do convite do GitHub', unit: 'dias', value: 7, min: 1, max: 30, active: true },
  { key: 'invite_resends', label: 'Reenvios do convite do GitHub', unit: 'reenvios', value: 1, min: 1, max: 5, active: true },
  { key: 'member_exit_undo_hours', label: 'Prazo para desfazer a saída do membro', unit: 'horas', value: 24, min: 1, max: 72, active: true },
  { key: 'captain_succession_days', label: 'Prazo de cada passo de quem assume o squad (saída do capitão, interino)', unit: 'dias', value: 2, min: 1, max: 14, active: true },
  { key: 'captain_leave_days', label: 'Prazo do afastamento do capitão', unit: 'dias', value: 30, min: 1, max: 90, active: true },
  { key: 'captain_leave_extension_days', label: 'Prorrogação do afastamento, pela staff (uma vez)', unit: 'dias', value: 30, min: 1, max: 90, active: true },
  { key: 'captain_without_days', label: 'Projeto sem capitão vai ao Acompanhamento', unit: 'dias', value: 14, min: 1, max: 90, active: true },
  { key: 'captain_pause_block_days', label: 'Capitão que pausou não conduz outro projeto por', unit: 'dias', value: 14, min: 1, max: 90, active: true },
  { key: 'paused_reminder_days', label: 'Lembrete à staff de projeto pausado', unit: 'dias', value: 7, min: 1, max: 60, active: true },
  { key: 'continue_days', label: 'Prazo para dizer "Não vou continuar"', unit: 'dias', value: 3, min: 1, max: 14, active: true },
  { key: 'staff_request_days', label: 'Prazo da staff para decidir um pedido', unit: 'dias', value: 3, min: 1, max: 30, active: true },
  { key: 'report_first_response_days', label: 'Prazo da primeira resposta a uma denúncia ou mensagem à staff', unit: 'dias', value: 3, min: 1, max: 30, active: true },
  { key: 'extensions_without_staff', label: 'Extensões sem a staff', unit: 'extensões', value: 2, min: 1, max: 5, active: true },
  { key: 'inactivity_warning_days', label: 'Capitão é avisado da inatividade', unit: 'dias', value: 7, min: 1, max: 60, active: true },
  { key: 'inactivity_free_days', label: 'Capitão pode liberar o lugar', unit: 'dias', value: 14, min: 1, max: 90, active: true },
  { key: 'inactivity_answer_days', label: 'Prazo para responder ao capitão', unit: 'dias', value: 3, min: 1, max: 14, active: true },
  { key: 'subcaptain_vote_open_days', label: 'Capitão abre a votação de subcapitão', unit: 'dias', value: 7, min: 1, max: 60, active: true },
  { key: 'subcaptain_signup_days', label: 'Inscrição para subcapitão', unit: 'dias', value: 3, min: 1, max: 30, active: true },
  { key: 'subcaptain_vote_days', label: 'Votação de subcapitão', unit: 'dias', value: 3, min: 1, max: 30, active: true },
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
 * Runs before every read and action, like `settleSquadPeople`. Returns null when nothing expired.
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

/** The criteria the captain marked Essencial: whoever applies must meet every one of them. */
export function essentialCriteria(role: ProjectRole) {
  return role.criteria.filter((c) => c.essential)
}

/** Half of the desirable criteria, rounded up (04/12). */
export function desirableNeeded(role: ProjectRole): number {
  return Math.ceil(role.criteria.filter((c) => !c.essential).length / 2)
}

/** How many criteria make a person apt: every essential one and half of the desirable ones, rounded up. */
export function criteriaNeeded(role: ProjectRole): number {
  return essentialCriteria(role).length + desirableNeeded(role)
}

/** Apt: every essential criterion met and at least half of the desirable ones, rounded up. `met` says whether one is. */
export function meetsCriteria(role: ProjectRole, met: (criterionId: string) => boolean): boolean {
  return essentialCriteria(role).every((c) => met(c.id)) && role.criteria.filter((c) => !c.essential && met(c.id)).length >= desirableNeeded(role)
}

/** What the captain and the applicant read about the rule, for one role. */
export function aptRuleText(role: ProjectRole): string {
  const essential = essentialCriteria(role).length
  const desirable = role.criteria.length - essential
  const parts = [essential > 0 ? `${essential === 1 ? 'o critério essencial' : `os ${essential} essenciais`}` : null, desirable > 0 ? `${desirableNeeded(role)} de ${desirable} ${desirable === 1 ? 'desejável' : 'desejáveis'}` : null]
  return parts.filter(Boolean).join(' e ')
}

/**
 * The staff's catalog of project functions (04/12): the areas the captain can pick when creating a project. It is tied to
 * the areas open in the validation; an area joins only after it is open there. Without rows, the three areas of the v1.
 */
export function projectAreaCatalog(state: MockDb): ProjectArea[] {
  if (state.projectAreas?.length) return state.projectAreas.toSorted((a, b) => a.position - b.position)
  return VALIDATION_AREAS.map((area, position) => ({ area, active: true, position, updatedBy: null, updatedAt: null }))
}

/** The functions a new project can open: the active areas of the catalog. */
export function activeProjectAreas(state: MockDb): ValidationArea[] {
  return projectAreaCatalog(state).filter((a) => a.active).map((a) => a.area)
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
 * Where the application window is now. A squad without a captain keeps it open: the super admin covers the
 * decisions meanwhile (04/12). Full means three applications per free seat, up to 15.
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
  let status: WindowState
  if (now < new Date(window.opensAt).getTime()) status = 'upcoming'
  else if (now > closesAt || full) status = 'closed'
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

/** The calendar day of a moment, as YYYY-MM-DD in local time. */
export function dayOf(time: number): string {
  const d = new Date(time)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** A squad with a project and no captain: "Aguardando capitão". The super admin covers deliveries and applications until one takes over (04/12). */
export function isStalled(state: MockDb, squadId: string): boolean {
  const squad = state.squads.find((s) => s.id === squadId)
  return !!squad && !squad.captainId && !!activeProject(state, squadId)
}

/**
 * On the day a member said they leave, they leave the squad and the seat is free. Returns null when
 * nobody leaves today. Runs before every read and action, like `settleSquadPeople`.
 */
export function settleMemberExits(state: MockDb, now: number): MockDb | null {
  const today = dayOf(now)
  const leaving = state.memberships.filter((m) => m.leftAt === null && m.leavesAt && (m.leavesAt.length === 10 ? m.leavesAt <= today : Date.parse(m.leavesAt) <= now))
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

/**
 * The GitHub is optional to enter the Hub and use the Feed and the Mural (decided 04/12); it is required only to
 * take part in a squad, to apply and to ask for validation. Each refusal says what the GitHub is for, and the
 * screens lead to linking it: the same text is what the action throws and what the screen shows in place of the button.
 */
export const GITHUB_REQUIRED = {
  squad: 'Vincule o GitHub para participar de squads.',
  validationRequest: 'Vincule o GitHub para pedir validação.',
  validator: 'Vincule o seu GitHub para validar.',
} as const

/**
 * Refuses with `message` when the member has no GitHub linked, and measures what asked for it (`action`).
 * What the action wrote before refusing stays, so the event is kept.
 */
export function requireGithub(state: MockDb, userId: string, action: string, message: string, field?: string) {
  if (githubHandle(state.users.find((u) => u.id === userId))) return
  track('github_required_refused', { userId, action })
  throw new MockError(message, field)
}

/** Why the member cannot apply to the project now, or null when they can. */
export function applyBlocker(state: MockDb, userId: string, project: Project): string | null {
  // One squad at a time (docs/squads.md). A captain only moves to a squad without one, through the staff.
  if (state.squads.some((s) => s.captainId === userId && s.id !== project.squadId)) {
    return 'Capitão só vai para um squad sem capitão, pela staff.'
  }
  const user = state.users.find((u) => u.id === userId)
  if (!githubHandle(user)) return GITHUB_REQUIRED.squad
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
export const RESERVED_SQUAD_SLUGS = ['applications', 'entry-test', 'create', 'entry-tests', 'rules', 'requests', 'areas']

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
  'project-end-refused': 'Encerramento devolvido pela staff',
  'project-approved': 'Projeto aprovado pela staff',
  'captain-exited': 'Capitão deixou a capitania',
  'captain-leave-started': 'Capitão se afastou',
  'captain-leave-ended': 'Afastamento do capitão terminou',
  'interim-started': 'Capitão interino',
  'project-paused': 'Projeto pausado',
  'project-resumed': 'Projeto retomado',
  'captain-invited': 'Convidado para capitão',
  'captain-declined': 'Recusou ser capitão',
  'subcaptain-vote-opened': 'Votação de subcapitão aberta',
  'subcaptain-changed': 'Novo subcapitão',
  'project-extended': 'Prazo estendido',
  'crest-changed': 'Brasão alterado',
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

/** A day and an hour ("05 dez. 2026, 14:30"); a bare day, from before the hours, shows only the day. */
export function formatDateTime(iso: string | null | undefined): string {
  if (!iso || iso.length === 10) return formatDate(iso)
  return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

/** The fields every project has, whoever creates it: the staff in the admin or the captain in Meu squad. */
export type ProjectBaseInput = {
  name: string
  goal: string
  acceptanceCriteria: string[]
  /** For whom the project is and who benefits (04/12 checklist). */
  audience: string
  /** What is in and out of the project. */
  scope: string
  /** The general definition of done, valid for every task: at least one item. */
  definitionOfDone: string[]
  stack: string
  expectedLevel: StartingPoint[]
  repositoryMode: 'create' | 'link'
  repository: string
  /** Planned duration in weeks, one of PROJECT_DURATIONS. */
  durationWeeks: number
}

/** Suggested items of the definition of done; the captain edits them. */
export const SUGGESTED_DEFINITION_OF_DONE = ['PR revisado por outra pessoa do squad', 'Testes passando', 'README atualizado']

/** Planned durations of a project, in weeks (Regras aprovadas das POCs). */
export const PROJECT_DURATIONS = [4, 6, 8, 12] as const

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
  const audience = requireText(input.audience ?? '', 10, 'Diga para quem o projeto serve e quem se beneficia, em ao menos 10 caracteres.', 'audience')
  const scope = requireText(input.scope ?? '', 10, 'Descreva o escopo (o que entra e o que fica de fora) em ao menos 10 caracteres.', 'scope')
  const done = (input.definitionOfDone ?? []).map((c) => c.trim()).filter(Boolean)
  if (done.length === 0) throw new MockError('Inclua ao menos um item na definição de pronto.', 'definitionOfDone')
  const stack = input.stack.split(',').map((t) => t.trim()).filter(Boolean)
  if (stack.length === 0) throw new MockError('Informe a stack.', 'stack')
  if (input.expectedLevel.length === 0) throw new MockError('Escolha ao menos um nível.', 'level')
  if (!(PROJECT_DURATIONS as readonly number[]).includes(input.durationWeeks)) throw new MockError('Escolha a duração: 4, 6, 8 ou 12 semanas.', 'duration')

  return {
    squadId,
    slug: slugify(name, 40),
    name,
    goal,
    acceptanceCriteria: acceptance.map((text) => ({ id: newId(), text })),
    audience,
    scope,
    definitionOfDone: done.map((text) => ({ id: newId(), text: requireText(text, 5, 'Cada item da definição de pronto precisa de ao menos 5 caracteres.', 'definitionOfDone') })),
    // Projects no longer have evaluation criteria (Dandan, 03/12); the field stays for old validation requests.
    evaluationCriteria: [],
    stack,
    expectedLevel: input.expectedLevel,
    durationWeeks: input.durationWeeks,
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
  roles: { id: RoleId; seats: number; criteria: { text: string; topic: string; essential: boolean }[] }[]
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
  const essentialsMax = ruleValue(state, 'role_essentials_max')
  const roles = input.roles.filter((r) => r.seats > 0)
  // The functions come from the staff's catalog (04/12); one deactivated there is not offered to new projects.
  const offered = activeProjectAreas(state)
  const outside = roles.find((r) => !offered.includes(r.id))
  if (outside) throw new MockError(`${SQUAD_ROLE_LABELS[outside.id] ?? outside.id} não está no catálogo de funções da staff.`, 'roles')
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
    const criteria = r.criteria.map((c) => ({ text: c.text.trim(), topic: c.topic, essential: c.essential === true })).filter((c) => c.text)
    if (criteria.length === 0) throw new MockError(`Inclua ao menos um critério de ${label}.`, 'criteria')
    if (criteria.length > criteriaMax) throw new MockError(`Até ${criteriaMax} critérios em ${label}.`, 'criteria')
    // Each criterion is Essencial or Desejável: one to the rule's maximum are essential (04/12).
    const essentials = criteria.filter((c) => c.essential).length
    if (essentials < 1) throw new MockError(`Marque ao menos 1 critério de ${label} como essencial.`, 'criteria')
    if (essentials > essentialsMax) throw new MockError(`Até ${essentialsMax} critérios essenciais em ${label}.`, 'criteria')
    return {
      id: r.id,
      seats: r.seats,
      criteria: criteria.map((c) => {
        const text = requireText(c.text, 10, `Cada critério de ${label} precisa de ao menos 10 caracteres.`, 'criteria')
        // The same focuses the validation uses, so the captain and the validator name the same competency.
        if (!FEEDBACK_TOPICS[r.id]?.includes(c.topic)) throw new MockError(`Escolha o foco de "${text}".`, 'criteria')
        return { id: newId(), text, topic: c.topic, essential: c.essential }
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
export type CarryChoice = ProjectCarryChoice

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
      // Everyone has the days to say they will not continue, the subcaptain included (04/12).
      ...carried.map((m) => ({
        id: newId(), squadId: m.squadId, projectId, userId: m.userId, roleId: m.roleId, joinedAt: at, leftAt: null, leftReason: null,
        leavesAt: null, shownOnProfile: m.shownOnProfile, carriedFromId: m.id,
        continueUntil: until, lastActiveAt: at,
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

export function pendingEndRequest(state: MockDb, projectId: string | undefined) {
  return (state.projectEndRequests ?? []).find((r) => r.projectId === projectId && r.status === 'pending')
}

/** The project's latest end request the staff returned, if any: the captain reads what is missing. */
export function lastEndReturn(state: MockDb, projectId: string | undefined) {
  return (state.projectEndRequests ?? [])
    .filter((r) => r.projectId === projectId && r.status === 'refused')
    .sort((a, b) => (b.decidedAt ?? '').localeCompare(a.decidedAt ?? ''))[0]
}

/**
 * Why the captain cannot ask to end the project now, or null when they can. A request the staff returned does not
 * hold the captain back (04/12): they ask again when the criteria are met, with no waiting days.
 */
export function endRequestBlocker(state: MockDb, project: Project | undefined): string | null {
  if (!project || project.status !== 'active') return 'O projeto não está ativo.'
  // An interim covers the squad but does not close the project by completion: they wait for the captain (04/12).
  const leave = openLeave(state, project.squadId)
  if (leave && state.squads.find((q) => q.id === project.squadId)?.captainId !== leave.captainId) return 'O capitão interino espera o capitão voltar para pedir o encerramento do projeto.'
  if (pendingEndRequest(state, project.id)) return 'O pedido de encerramento espera a staff.'
  return null
}

/** The acceptance criteria the captain did not mark as met: the project ends only with every one of them. */
export function unmetCriteria(project: Project, met: string[]) {
  return project.acceptanceCriteria.filter((c) => !met.includes(c.id))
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

/** The kinds of decision that wait for the staff in Pedidos. Contestation joins here when it has a screen. */
export type StaffRequestKind = 'project-review' | 'project-end' | 'project-extension' | 'captain-allocation' | 'entry-test-issue'

export const STAFF_REQUEST_LABELS: Record<StaffRequestKind, string> = {
  'project-review': 'Projeto novo do capitão',
  'entry-test-issue': 'Issue para o teste de entrada',
  'project-end': 'Encerramento do projeto',
  'project-extension': 'Extensão do prazo',
  'captain-allocation': 'Alocar capitão',
}

/** One row of Pedidos: a view over the typed sources, so each kind keeps its own table and rules. */
export type StaffRequest = {
  id: string
  kind: StaffRequestKind
  /** Null on a request that belongs to no squad, such as a suggested entry test issue. */
  squadId: string | null
  projectId: string | null
  requestedBy: string
  /** What was asked, in the person's words. */
  detail: string
  createdAt: string
  /** When the staff should have decided, from the rule in force when it was asked. */
  deadline: string
  /** `resolved`: a declined captain invitation after the staff allocated someone else. */
  status: 'pending' | 'approved' | 'refused' | 'returned' | 'resolved'
  decidedBy: string | null
  decidedAt: string | null
  /** The staff's reason, on a refusal or when it returns an end request. */
  decision: string | null
}

/** Every decision of the staff, the pending ones first and the oldest first. */
export function staffRequests(state: MockDb): StaffRequest[] {
  const deadline = (createdAt: string) => new Date(new Date(createdAt).getTime() + ruleAt(state, 'staff_request_days', createdAt) * 86_400_000).toISOString()
  const ends: StaffRequest[] = (state.projectEndRequests ?? []).flatMap((r) => {
    const project = state.projects.find((p) => p.id === r.projectId)
    if (!project) return []
    return [{
      id: r.id, kind: 'project-end' as const, squadId: project.squadId, projectId: r.projectId, requestedBy: r.requestedBy, detail: r.reason,
      createdAt: r.createdAt, deadline: deadline(r.createdAt), status: r.status === 'refused' ? 'returned' as const : r.status, decidedBy: r.decidedBy, decidedAt: r.decidedAt, decision: r.refusalReason,
    }]
  })
  // A project the captain created waits for the staff's checklist; nothing is approved by itself, so an overdue one stays and stands out.
  const reviews: StaffRequest[] = (state.projectReviews ?? []).flatMap((r) => {
    const project = state.projects.find((p) => p.id === r.projectId)
    if (!project) return []
    return [{
      id: r.projectId, kind: 'project-review' as const, squadId: project.squadId, projectId: r.projectId, requestedBy: r.requestedBy,
      detail: r.note || project.goal, createdAt: r.createdAt, deadline: deadline(r.createdAt), status: r.status, decidedBy: r.decidedBy, decidedAt: r.decidedAt, decision: null,
    }]
  })
  const issues: StaffRequest[] = (state.entryTestIssueSuggestions ?? []).map((g) => ({
    id: g.id, kind: 'entry-test-issue' as const, squadId: null, projectId: null, requestedBy: g.userId, detail: `${g.title}: ${g.note}`,
    createdAt: g.createdAt, deadline: deadline(g.createdAt), status: g.status, decidedBy: g.decidedBy, decidedAt: g.decidedAt, decision: g.refusalReason,
  }))
  // Only the extensions beyond the captain's own reach the staff.
  const extensions: StaffRequest[] = (state.projectExtensions ?? []).flatMap((e) => {
    const project = state.projects.find((p) => p.id === e.projectId)
    if (!project || e.decidedBy === e.requestedBy) return []
    return [{
      id: e.id, kind: 'project-extension' as const, squadId: project.squadId, projectId: e.projectId, requestedBy: e.requestedBy,
      detail: `${e.weeks} ${e.weeks === 1 ? 'semana' : 'semanas'}: ${e.reason}`, createdAt: e.createdAt, deadline: deadline(e.createdAt),
      status: e.status, decidedBy: e.decidedBy, decidedAt: e.decidedAt, decision: e.refusalReason,
    }]
  })
  // A declined captain invitation goes back to the staff until someone else is invited.
  const invitations = state.captainInvitations ?? []
  const allocations: StaffRequest[] = invitations.filter((i) => i.status === 'declined' || i.status === 'expired').map((i) => {
    // Later in the list on the same millisecond counts as newer too.
    const newer = invitations.find((x, n) => x !== i && x.squadId === i.squadId && (x.createdAt > i.createdAt || (x.createdAt === i.createdAt && n > invitations.indexOf(i))))
    const at = i.decidedAt ?? i.createdAt
    return {
      id: i.id, kind: 'captain-allocation' as const, squadId: i.squadId, projectId: activeProject(state, i.squadId)?.id ?? null, requestedBy: i.userId,
      detail: i.status === 'expired' ? 'O prazo do convite acabou sem resposta.' : i.kind === 'interim' ? 'Recusou o convite para interino.' : 'Recusou o convite para capitão.', createdAt: at, deadline: deadline(at), status: newer ? 'resolved' as const : 'pending' as const,
      decidedBy: newer?.invitedBy ?? null, decidedAt: newer?.createdAt ?? null, decision: newer ? `Convite para ${userName(state, newer.userId)}` : null,
    }
  })
  return [...reviews, ...issues, ...ends, ...extensions, ...allocations].sort(
    (a, b) => Number(b.status === 'pending') - Number(a.status === 'pending') || a.createdAt.localeCompare(b.createdAt),
  )
}

/** How many decisions wait for the staff now: the count beside Pedidos in the menu. */
export function pendingStaffRequests(state: MockDb): number {
  return staffRequests(state).filter((r) => r.status === 'pending').length
}

// ---------------------------------------------------------------------------------------------------------
// Captain allocation, by invitation
// ---------------------------------------------------------------------------------------------------------

/** The invitation the squad waits on: pending an answer. */
export function openCaptainInvitation(state: MockDb, squadId: string) {
  return (state.captainInvitations ?? []).find((i) => i.squadId === squadId && i.status === 'pending')
}

/**
 * Why the staff cannot invite this person to captain `squadId`, or null. Decided on 04/12: someone who captains
 * another squad can be invited, but only when that squad already has a subcaptain ready to take over, so no squad
 * is left without command.
 */
export function captainElsewhereBlocker(state: MockDb, userId: string, squadId: string): string | null {
  const other = state.squads.find((s) => s.id !== squadId && s.captainId === userId)
  if (!other || subcaptainOf(state, other)) return null
  return `${userName(state, userId)} é capitão do ${other.name}, que ainda não tem subcapitão. Escolha o subcapitão desse squad antes de convidar.`
}

/** The invitations waiting for this person's answer. */
export function myCaptainInvitations(state: MockDb, userId: string) {
  return (state.captainInvitations ?? []).filter((i) => i.userId === userId && i.status === 'pending')
}

/** A notice sent from inside a pure state transition: the same record `notify` writes, for settle functions and helpers. */
export type Notice = { userId: string; type: NotificationType; data: NotificationData }

const DAY_MS = 86_400_000

/** Adds the notices to the state. One with a `key` the person already has is not sent again; nothing new returns the same state. */
export function withNotices(state: MockDb, notices: Notice[], now: number): MockDb {
  const known = new Set((state.notifications ?? []).map((n) => `${n.notifiableId}|${n.data.key ?? ''}`))
  const fresh = notices.filter((n) => !n.data.key || !known.has(`${n.userId}|${n.data.key}`))
  if (fresh.length === 0) return state
  const at = new Date(now).toISOString()
  return {
    ...state,
    notifications: [...(state.notifications ?? []), ...fresh.map((n) => ({ id: newId(), type: n.type, notifiableId: n.userId, data: n.data, readAt: null, createdAt: at }))],
  }
}

export function staffIds(state: MockDb): string[] {
  return state.users.filter((u) => isStaff(u)).map((u) => u.id)
}

/** Who is in the squad's project now (draft, active or paused). */
export function squadPeople(state: MockDb, squadId: string): string[] {
  const project = activeProject(state, squadId)
  return project ? activeMemberships(state, project.id).map((m) => m.userId) : []
}

/** Why a captain left the squad's captaincy: the reason of the closed participation. */
export const CAPTAIN_EXIT_REASON = 'Saída do capitão'

/** The captain's exit whose successor is not known yet: the squad is "Aguardando capitão". */
export function openExit(state: MockDb, squadId: string): CaptainExit | undefined {
  return (state.captainExits ?? []).filter((e) => e.squadId === squadId && !e.successorId).at(-1)
}

/** The captain's temporary leave that has not ended. */
export function openLeave(state: MockDb, squadId: string): CaptainLeave | undefined {
  return (state.captainLeaves ?? []).find((l) => l.squadId === squadId && l.status === 'open')
}

/**
 * The person becomes the squad's captain: a replaced captain leaves with the reason; the new one leaves the
 * squad they were in (one squad at a time) and holds a seat in the project. Whoever the captain's exit was waiting
 * for is filled (`via`). Everything goes to the log, and the squad hears who took over (unless the caller already said it).
 */
export function captainTakeover(
  state: MockDb, squadId: string, userId: string, actorId: string, reason: string | null, now: number,
  via: NonNullable<CaptainExit['successorKind']> = 'staff', notifySquad = true,
): MockDb {
  const squad = state.squads.find((s) => s.id === squadId)
  if (!squad) return state
  const at = new Date(now).toISOString()
  const project = activeProject(state, squadId)
  const previous = squad.captainId && squad.captainId !== userId ? squad.captainId : null
  const elsewhere = state.memberships.filter((m) => m.userId === userId && m.leftAt === null && m.squadId !== squadId)
  const hasSeat = !!project && state.memberships.some((m) => m.projectId === project.id && m.userId === userId && m.leftAt === null)
  const closes = (m: SquadMembership) => m.leftAt === null && ((!!previous && m.squadId === squadId && m.userId === previous) || elsewhere.includes(m))
  const otherSquads = [...new Set(elsewhere.map((m) => m.squadId))]
  // The subcaptain who becomes captain leaves the role: another vote opens by itself (04/12).
  const wasSubcaptain = squad.subcaptainId === userId
  let next: MockDb = {
    ...state,
    squads: state.squads.map((s) =>
      s.id === squadId
        ? { ...s, captainId: userId, captainSince: at, captainlessSince: null, subcaptainId: wasSubcaptain ? null : s.subcaptainId, subcaptainVacatedAt: wasSubcaptain ? at : (s.subcaptainVacatedAt ?? null), status: project ? 'active' as const : s.status }
        : s.captainId === userId
          ? { ...s, captainId: null, captainlessSince: at, status: 'inactive' as const }
          : s,
    ),
    memberships: [
      ...state.memberships.map((m) => (closes(m) ? { ...m, leftAt: at, leftReason: elsewhere.includes(m) ? `Capitão de ${squad.name}` : (reason ?? 'Troca de capitão') } : m)),
      ...(project && !hasSeat
        ? [{ id: newId(), squadId, projectId: project.id, userId, roleId: null, joinedAt: at, leftAt: null, leftReason: null, leavesAt: null, shownOnProfile: true, lastActiveAt: at }]
        : []),
    ],
    captainExits: (state.captainExits ?? []).map((e) => (e.squadId === squadId && !e.successorId ? { ...e, successorId: userId, successorKind: via } : e)),
    squadLog: [
      ...state.squadLog,
      ...(previous ? [{ ...logEntry({ squadId, projectId: project?.id ?? null, kind: 'member-left', actorId, subjectId: previous, detail: 'deixou de ser capitão', reason }), at }] : []),
      ...otherSquads.map((id) => ({
        ...logEntry({ squadId: id, projectId: elsewhere.find((m) => m.squadId === id)!.projectId, kind: 'member-left', actorId: userId, subjectId: userId, detail: `capitão de ${squad.name}` }),
        at,
      })),
      { ...logEntry({ squadId, projectId: project?.id ?? null, kind: 'captain-changed', actorId, subjectId: userId, reason }), at },
    ],
    events: [{ event: 'squad_captain_changed', props: { squadId, kind: previous ? 'replaced' : 'allocated' }, at }, ...state.events],
  }
  if (notifySquad) {
    next = withNotices(next, squadPeople(next, squadId).filter((id) => id !== userId).map((id) => ({
      userId: id, type: 'squad-captain' as const,
      data: { title: `${userName(state, userId)} assumiu como capitão do ${squad.name}.`, url: `/app/squads/${squad.slug}`, key: `captain-took:${squadId}:${at}:${id}` },
    })), now)
  }
  return next
}

/**
 * The captain leaves at once (04/12), without a transition. The reason is for the staff alone. Who takes over, in order: the
 * subcaptain, right now; without one, whoever of the squad the captain invites at this moment (`inviteeId`), who answers
 * within `captain_succession_days`; last, the staff allocates a captain. Meanwhile the squad waits for one
 * ("Aguardando capitão"), the super admin covers deliveries and applications, and people keep working. The whole squad hears
 * of the exit and of who takes over, never the reason.
 */
export function captainExitState(state: MockDb, squadId: string, captainId: string, reason: string, inviteeId: string | null, now: number): MockDb {
  const squad = state.squads.find((s) => s.id === squadId)
  if (!squad) return state
  const at = new Date(now).toISOString()
  const project = activeProject(state, squadId)
  const subId = subcaptainOf(state, squad)
  const exit: CaptainExit = {
    id: newId(), squadId, projectId: project?.id ?? null, captainId, reason, successorId: null, successorKind: null, inviteeId: subId ? null : inviteeId,
    staffReply: null, staffReplyBy: null, staffRepliedAt: null, createdAt: at,
  }
  const people = squadPeople(state, squadId).filter((id) => id !== captainId)
  const name = (id: string) => userName(state, id)
  let next: MockDb = {
    ...state,
    captainExits: [...(state.captainExits ?? []), exit],
    squads: state.squads.map((s) => (s.id === squadId ? { ...s, captainId: null, captainlessSince: at } : s)),
    memberships: state.memberships.map((m) => (m.squadId === squadId && m.userId === captainId && m.leftAt === null ? { ...m, leftAt: at, leftReason: CAPTAIN_EXIT_REASON } : m)),
    // The log tells who left and who takes over; the reason lives only in the exit, which the staff reads.
    squadLog: [...state.squadLog, { ...logEntry({ squadId, projectId: project?.id ?? null, kind: 'captain-exited', actorId: captainId, subjectId: captainId }), at }],
    events: [{ event: 'squad_captain_exited', props: { squadId, successor: subId ? 'subcaptain' : exit.inviteeId ? 'invitee' : 'staff' }, at }, ...state.events],
  }
  if (subId) {
    next = captainTakeover(next, squadId, subId, captainId, null, now, 'subcaptain', false)
  } else if (exit.inviteeId) {
    const expiresAt = new Date(now + ruleValue(state, 'captain_succession_days') * DAY_MS).toISOString()
    next = {
      ...next,
      captainInvitations: [...(next.captainInvitations ?? []), { id: newId(), squadId, userId: exit.inviteeId, invitedBy: captainId, reason: null, status: 'pending', createdAt: at, decidedAt: null, kind: 'captain', exitId: exit.id, expiresAt }],
    }
  }
  const title = subId
    ? `${name(captainId)} deixou a capitania do ${squad.name}. ${name(subId)}, o subcapitão, assume agora.`
    : exit.inviteeId
      ? `${name(captainId)} deixou a capitania do ${squad.name} e convidou ${name(exit.inviteeId)} para assumir. A staff cobre entregas e candidaturas enquanto isso.`
      : `${name(captainId)} deixou a capitania do ${squad.name}. O squad espera um novo capitão, e a staff cobre entregas e candidaturas enquanto isso.`
  return withNotices(next, [
    ...people.map((id) => ({ userId: id, type: 'squad-captain' as const, data: { title, url: `/app/squads/${squad.slug}`, key: `captain-exit:${exit.id}:${id}` } })),
    ...staffIds(state).filter((id) => id !== captainId).map((id) => ({
      userId: id, type: 'squad-follow-up' as const,
      data: { title: `${name(captainId)} deixou a capitania do ${squad.name}. Leia o motivo e responda ao capitão.`, url: `/admin/squads/${squad.slug}`, key: `captain-exit-staff:${exit.id}:${id}` },
    })),
  ], now)
}

/** Why the person cannot take the project as an interim, or null: no captain or member of another squad, ever. */
export function interimBlocker(state: MockDb, userId: string, squadId: string): string | null {
  const user = state.users.find((u) => u.id === userId)
  if (!user) return 'Escolha quem assume como interino.'
  const leave = openLeave(state, squadId)
  if (leave?.captainId === userId) return 'Esta pessoa é o capitão que está afastado.'
  if (!githubHandle(user)) return 'O interino precisa ter o GitHub vinculado.'
  const other = state.squads.find((s) => s.id !== squadId && s.captainId === userId)
  if (other) return `${user.name} é capitão do ${other.name}; capitão de outro squad não é interino.`
  if (state.memberships.some((m) => m.userId === userId && m.leftAt === null && m.squadId !== squadId)) return `${user.name} é de outro squad; só quem é do squad ou não está em nenhum assume como interino.`
  return null
}

/** Why the captain cannot step away now, or null. */
export function captainLeaveBlocker(state: MockDb, squadId: string, userId: string): string | null {
  const squad = state.squads.find((s) => s.id === squadId)
  if (!isCaptain(squad, userId)) return 'Só o capitão se afasta.'
  const project = activeProject(state, squadId)
  if (!project || project.status !== 'active') return 'O afastamento é de quem conduz um projeto ativo.'
  if (openLeave(state, squadId)) return 'Há um afastamento em andamento.'
  return null
}

/**
 * The captain steps away for `captain_leave_days` (04/12). The subcaptain takes over as interim at once; without one the staff
 * invites an interim who accepts or declines, and only if nobody takes it the staff pauses the project. The reason is for the
 * staff; the squad hears who covers.
 */
export function captainLeaveState(state: MockDb, squadId: string, captainId: string, reason: string, now: number): MockDb {
  const squad = state.squads.find((s) => s.id === squadId)
  const project = activeProject(state, squadId)
  if (!squad || !project) return state
  const at = new Date(now).toISOString()
  const interimId = subcaptainOf(state, squad)
  const leave: CaptainLeave = {
    id: newId(), squadId, projectId: project.id, captainId, reason, interimId, endsAt: new Date(now + ruleValue(state, 'captain_leave_days') * DAY_MS).toISOString(),
    extendedAt: null, extendedBy: null, status: 'open', outcome: null, endedAt: null, createdAt: at,
  }
  const name = (id: string) => userName(state, id)
  const title = interimId
    ? `${name(captainId)} se afastou do ${squad.name} por um tempo. ${name(interimId)}, o subcapitão, assume como interino.`
    : `${name(captainId)} se afastou do ${squad.name} por um tempo. O squad espera um interino, e a staff cobre entregas e candidaturas enquanto isso.`
  const next: MockDb = {
    ...state,
    captainLeaves: [...(state.captainLeaves ?? []), leave],
    squads: state.squads.map((s) => (s.id === squadId ? { ...s, captainId: interimId, captainlessSince: interimId ? null : at } : s)),
    squadLog: [
      ...state.squadLog,
      { ...logEntry({ squadId, projectId: project.id, kind: 'captain-leave-started', actorId: captainId, subjectId: captainId }), at },
      ...(interimId ? [{ ...logEntry({ squadId, projectId: project.id, kind: 'interim-started', actorId: captainId, subjectId: interimId }), at }] : []),
    ],
    events: [{ event: 'squad_captain_leave_started', props: { squadId, interim: interimId ? 'subcaptain' : 'none' }, at }, ...state.events],
  }
  return withNotices(next, [
    ...squadPeople(state, squadId).filter((id) => id !== captainId).map((id) => ({ userId: id, type: 'squad-captain' as const, data: { title, url: `/app/squads/${squad.slug}`, key: `leave:${leave.id}:${id}` } })),
    ...staffIds(state).filter((id) => id !== captainId).map((id) => ({
      userId: id, type: 'squad-follow-up' as const,
      data: { title: `${name(captainId)} se afastou do ${squad.name}. Leia o motivo${interimId ? '' : ' e convide um interino'}.`, url: `/admin/squads/${squad.slug}`, key: `leave-staff:${leave.id}:${id}` },
    })),
  ], now)
}

/** The invited interim accepts: they lead the squad until the captain comes back or the staff decides. */
export function interimStartState(state: MockDb, leaveId: string, userId: string, now: number): MockDb {
  const leave = (state.captainLeaves ?? []).find((l) => l.id === leaveId && l.status === 'open')
  const squad = state.squads.find((s) => s.id === leave?.squadId)
  if (!leave || !squad) return state
  const at = new Date(now).toISOString()
  const project = state.projects.find((p) => p.id === leave.projectId)
  const hasSeat = state.memberships.some((m) => m.projectId === leave.projectId && m.userId === userId && m.leftAt === null)
  const next: MockDb = {
    ...state,
    captainLeaves: state.captainLeaves.map((l) => (l.id === leaveId ? { ...l, interimId: userId } : l)),
    squads: state.squads.map((s) => (s.id === squad.id ? { ...s, captainId: userId, captainlessSince: null } : s)),
    memberships: project && !hasSeat
      ? [...state.memberships, { id: newId(), squadId: squad.id, projectId: project.id, userId, roleId: null, joinedAt: at, leftAt: null, leftReason: null, leavesAt: null, shownOnProfile: true, lastActiveAt: at }]
      : state.memberships,
    squadLog: [...state.squadLog, { ...logEntry({ squadId: squad.id, projectId: leave.projectId, kind: 'interim-started', actorId: userId, subjectId: userId }), at }],
  }
  return withNotices(next, squadPeople(next, squad.id).filter((id) => id !== userId).map((id) => ({
    userId: id, type: 'squad-captain' as const,
    data: { title: `${userName(state, userId)} é o capitão interino do ${squad.name} enquanto ${userName(state, leave.captainId)} está afastado.`, url: `/app/squads/${squad.slug}`, key: `interim:${leaveId}:${userId}:${id}` },
  })), now)
}

/**
 * The captain comes back: the interim steps down (an interim who had no seat leaves the squad), the project paused for the leave
 * resumes, and the squad hears it.
 */
export function leaveReturnState(state: MockDb, leaveId: string, now: number): MockDb {
  const leave = (state.captainLeaves ?? []).find((l) => l.id === leaveId && l.status === 'open')
  const squad = state.squads.find((s) => s.id === leave?.squadId)
  if (!leave || !squad) return state
  const at = new Date(now).toISOString()
  const project = state.projects.find((p) => p.id === leave.projectId)
  const resumes = project?.status === 'paused' && project.pausedCaptainId === leave.captainId
  // An interim from outside the squad held a seat only for the leave.
  const interimSeat = (m: SquadMembership) => m.userId === leave.interimId && m.projectId === leave.projectId && m.leftAt === null && m.roleId === null && m.joinedAt >= leave.createdAt && !m.carriedFromId
  const next: MockDb = {
    ...state,
    captainLeaves: state.captainLeaves.map((l) => (l.id === leaveId ? { ...l, status: 'ended' as const, outcome: 'returned' as const, endedAt: at } : l)),
    squads: state.squads.map((s) => (s.id === squad.id ? { ...s, captainId: leave.captainId, captainlessSince: null } : s)),
    memberships: state.memberships.map((m) => (interimSeat(m) ? { ...m, leftAt: at, leftReason: 'Interino terminou' } : m)),
    projects: resumes ? state.projects.map((p) => (p.id === leave.projectId ? { ...p, status: 'active' as const } : p)) : state.projects,
    captainInvitations: (state.captainInvitations ?? []).map((i) => (i.leaveId === leaveId && i.status === 'pending' ? { ...i, status: 'cancelled' as const, decidedAt: at } : i)),
    squadLog: [
      ...state.squadLog,
      { ...logEntry({ squadId: squad.id, projectId: leave.projectId, kind: 'captain-leave-ended', actorId: leave.captainId, subjectId: leave.captainId, detail: 'voltou' }), at },
      ...(resumes ? [{ ...logEntry({ squadId: squad.id, projectId: leave.projectId, kind: 'project-resumed', actorId: leave.captainId }), at }] : []),
    ],
    events: [{ event: 'squad_captain_leave_ended', props: { squadId: squad.id, outcome: 'returned' }, at }, ...state.events],
  }
  return withNotices(next, squadPeople(next, squad.id).filter((id) => id !== leave.captainId).map((id) => ({
    userId: id, type: 'squad-captain' as const,
    data: {
      title: resumes ? `${userName(state, leave.captainId)} voltou como capitão do ${squad.name} e o ${project!.name} foi retomado.` : `${userName(state, leave.captainId)} voltou como capitão do ${squad.name}.`,
      url: `/app/squads/${squad.slug}`, key: `leave-return:${leaveId}:${id}`,
    },
  })), now)
}

/** The interim became captain (the staff invited them at the end of the leave): the leave ends and the captain who was away leaves the squad. */
export function leaveReplacedState(state: MockDb, leaveId: string, now: number): MockDb {
  const leave = (state.captainLeaves ?? []).find((l) => l.id === leaveId && l.status === 'open')
  if (!leave) return state
  const at = new Date(now).toISOString()
  return {
    ...state,
    captainLeaves: state.captainLeaves.map((l) => (l.id === leaveId ? { ...l, status: 'ended' as const, outcome: 'replaced' as const, endedAt: at } : l)),
    memberships: state.memberships.map((m) => (m.projectId === leave.projectId && m.userId === leave.captainId && m.leftAt === null ? { ...m, leftAt: at, leftReason: 'Afastamento do capitão' } : m)),
    squadLog: [...state.squadLog, { ...logEntry({ squadId: leave.squadId, projectId: leave.projectId, kind: 'captain-leave-ended', actorId: leave.interimId ?? leave.captainId, subjectId: leave.captainId, detail: 'o interino assumiu' }), at }],
    events: [{ event: 'squad_captain_leave_ended', props: { squadId: leave.squadId, outcome: 'replaced' }, at }, ...state.events],
  }
}

/**
 * The staff pauses a project nobody leads, with a reason (04/12). It still counts as the squad's one project, and whoever waits in an
 * application or a list keeps waiting for the resume. The captain on leave who paused it is blocked from leading another project for a short time.
 */
export function pauseProjectState(state: MockDb, projectId: string, actorId: string, reason: string, now: number): MockDb {
  const project = state.projects.find((p) => p.id === projectId)
  const squad = state.squads.find((s) => s.id === project?.squadId)
  if (!project || !squad) return state
  const at = new Date(now).toISOString()
  const leave = openLeave(state, squad.id)
  const next: MockDb = {
    ...state,
    projects: state.projects.map((p) => (p.id === projectId ? { ...p, status: 'paused' as const, pausedAt: at, pauseReason: reason, pausedCaptainId: leave?.captainId ?? null, pausedRemindedAt: null } : p)),
    captainInvitations: (state.captainInvitations ?? []).map((i) => (i.squadId === squad.id && i.status === 'pending' ? { ...i, status: 'cancelled' as const, decidedAt: at } : i)),
    squadLog: [...state.squadLog, { ...logEntry({ squadId: squad.id, projectId, kind: 'project-paused', actorId, reason }), at }],
    events: [{ event: 'squad_project_paused', props: { squadId: squad.id, projectId, afterLeave: !!leave }, at }, ...state.events],
  }
  return withNotices(next, squadPeople(state, squad.id).map((id) => ({
    userId: id, type: 'squad-captain' as const,
    data: { title: `O ${project.name} foi pausado: ${reason}`, url: `/app/squads/${squad.slug}`, key: `paused:${projectId}:${at}:${id}` },
  })), now)
}

/** The staff resumes a paused project: whoever was in the squad is notified. */
export function resumeProjectState(state: MockDb, projectId: string, actorId: string, now: number): MockDb {
  const project = state.projects.find((p) => p.id === projectId)
  const squad = state.squads.find((s) => s.id === project?.squadId)
  if (!project || !squad) return state
  const at = new Date(now).toISOString()
  const next: MockDb = {
    ...state,
    projects: state.projects.map((p) => (p.id === projectId ? { ...p, status: 'active' as const, pausedRemindedAt: null } : p)),
    squadLog: [...state.squadLog, { ...logEntry({ squadId: squad.id, projectId, kind: 'project-resumed', actorId }), at }],
    events: [{ event: 'squad_project_resumed', props: { squadId: squad.id, projectId }, at }, ...state.events],
  }
  return withNotices(next, squadPeople(state, squad.id).map((id) => ({
    userId: id, type: 'squad-captain' as const,
    data: { title: `O ${project.name} foi retomado. Bom voltar a trabalhar no ${squad.name}.`, url: `/app/squads/${squad.slug}`, key: `resumed:${projectId}:${at}:${id}` },
  })), now)
}

/** Why the person cannot lead another project yet: they paused one, and the rule `captain_pause_block_days` has not passed. */
export function captainPauseBlocker(state: MockDb, userId: string, squadId: string, now: number): string | null {
  const paused = state.projects.find((p) => {
    if (p.pausedCaptainId !== userId || !p.pausedAt || p.squadId === squadId) return false
    return new Date(p.pausedAt).getTime() + ruleAt(state, 'captain_pause_block_days', p.pausedAt) * DAY_MS > now
  })
  if (!paused?.pausedAt) return null
  const until = new Date(new Date(paused.pausedAt).getTime() + ruleAt(state, 'captain_pause_block_days', paused.pausedAt) * DAY_MS).toISOString()
  return `${userName(state, userId)} pausou o ${paused.name} e só conduz outro projeto a partir de ${formatDate(until)}.`
}

/** What a captain did in the squads, for the staff before allocating one (04/12). The Hub blocks nobody. */
export type CaptainRecord = {
  items: { projectId: string; name: string; at: string; outcome: 'concluded' | 'handover' | 'unannounced' | 'current' }[]
  conducted: number
  concluded: number
  /** Projects the captain left before concluding; `handover` passed the baton, `unannounced` left the staff to find one. */
  left: number
  handover: number
  unannounced: number
  /** Left before concluding twice in a row: "converse com a staff antes de assumir". Not a punishment. */
  talkToStaff: boolean
}

export function captainRecord(state: MockDb, userId: string): CaptainRecord {
  const first = new Map<string, string>()
  for (const e of state.squadLog) if (e.kind === 'captain-changed' && e.subjectId === userId && e.projectId && !first.has(e.projectId)) first.set(e.projectId, e.at)
  for (const x of state.captainExits ?? []) if (x.captainId === userId && x.projectId && !first.has(x.projectId)) first.set(x.projectId, x.createdAt)
  for (const sq of state.squads) {
    const project = sq.captainId === userId ? activeProject(state, sq.id) : undefined
    if (project && !first.has(project.id)) first.set(project.id, sq.captainSince ?? project.startedAt ?? sq.createdAt)
  }
  const items: CaptainRecord['items'] = [...first].flatMap(([projectId, at]): CaptainRecord['items'] => {
    const project = state.projects.find((p) => p.id === projectId)
    if (!project) return []
    const exit = (state.captainExits ?? []).filter((x) => x.captainId === userId && x.projectId === projectId).at(-1)
    if (exit) {
      const handover = exit.successorKind === 'subcaptain' || exit.successorKind === 'invitee' || (!exit.successorKind && !!exit.inviteeId)
      return [{ projectId, name: project.name, at, outcome: handover ? 'handover' : 'unannounced' }]
    }
    if (project.status === 'ended') {
      return projectCaptainIds(state.squadLog, projectId).at(-1) === userId ? [{ projectId, name: project.name, at, outcome: 'concluded' }] : []
    }
    return state.squads.some((s) => s.id === project.squadId && s.captainId === userId) ? [{ projectId, name: project.name, at, outcome: 'current' }] : []
  }).sort((a, b) => a.at.localeCompare(b.at))
  const past = items.filter((i) => i.outcome !== 'current')
  const handover = items.filter((i) => i.outcome === 'handover').length
  const unannounced = items.filter((i) => i.outcome === 'unannounced').length
  return {
    items,
    conducted: items.length,
    concluded: items.filter((i) => i.outcome === 'concluded').length,
    left: handover + unannounced,
    handover,
    unannounced,
    talkToStaff: past.length >= 2 && past.slice(-2).every((i) => i.outcome === 'handover' || i.outcome === 'unannounced'),
  }
}

/** What the staff follows in a squad: Acompanhamento of the staff. */
export type FollowUpItem = {
  key: string
  squadId: string
  kind: 'exit-reply' | 'awaiting-captain' | 'no-captain' | 'paused' | 'leave-ended' | 'leave-no-interim' | 'no-subcaptain'
  text: string
  /** Stands out: a paused project, or one without a captain for the rule's days. */
  strong: boolean
}

export function followUpItems(state: MockDb, now: number): FollowUpItem[] {
  const items: FollowUpItem[] = []
  for (const squad of state.squads) {
    const project = activeProject(state, squad.id)
    const exit = (state.captainExits ?? []).filter((e) => e.squadId === squad.id && !e.staffReply).at(-1)
    const add = (kind: FollowUpItem['kind'], text: string, strong = false) => items.push({ key: `${kind}:${squad.id}`, squadId: squad.id, kind, text, strong })
    if (exit) add('exit-reply', `${userName(state, exit.captainId)} deixou a capitania do ${squad.name}. Responda ao capitão.`)
    if (project && !squad.captainId && project.status !== 'paused') {
      const days = squad.captainlessSince ? Math.floor((now - new Date(squad.captainlessSince).getTime()) / DAY_MS) : 0
      const due = days >= ruleValue(state, 'captain_without_days')
      if (due) add('no-captain', `O ${project.name} está sem capitão há ${days} dias. Aloque um capitão ou pause o projeto, com motivo.`, true)
      else if (!openCaptainInvitation(state, squad.id)) {
        add('awaiting-captain', `O ${squad.name} aguarda capitão. Aloque um capitão temporário${openLeave(state, squad.id) ? ' ou convide um interino' : ''}.`)
      }
    }
    if (project?.status === 'paused') {
      add('paused', `O ${project.name} está pausado desde ${formatDate(project.pausedAt)}${project.pauseReason ? `: ${project.pauseReason}` : ''}. Reative quando houver capitão.`, true)
    }
    const leave = openLeave(state, squad.id)
    if (leave && new Date(leave.endsAt).getTime() <= now) {
      add('leave-ended', `O afastamento de ${userName(state, leave.captainId)} no ${squad.name} terminou. ${leave.interimId ? `Convide ${userName(state, leave.interimId)} para ser capitão` : 'Decida o próximo passo'}${leave.extendedAt ? '.' : ' ou prorrogue uma vez.'}`)
    }
    if (project?.status === 'active' && squad.captainId && !subcaptainOf(state, squad)) {
      add('no-subcaptain', `O ${squad.name} está sem subcapitão${openVote(state, squad.id) ? ': a votação está aberta' : ''}. O capitão foi avisado.`)
    }
  }
  return items.sort((a, b) => Number(b.strong) - Number(a.strong))
}

/**
 * The scheduler's work on people and captains, before every read and action (Laravel's scheduler): succession steps that went
 * unanswered expire; a squad without a captain is timed; a subcaptain who left the squad frees the role; the staff hears of leaves
 * that ended and is reminded of a paused project; the captain (and the super admin) is told of someone without activity and
 * of a squad without a subcaptain. Returns null when nothing changed. Notices carry a `key`, so none is sent twice.
 */
export function settleSquadPeople(state: MockDb, now: number): MockDb | null {
  const at = new Date(now).toISOString()
  let next = state
  const notices: Notice[] = []
  const staff = staffIds(state)
  const supers = state.users.filter((u) => isSuperAdmin(u)).map((u) => u.id)
  const adminUrl = (squadId: string) => `/admin/squads/${state.squads.find((s) => s.id === squadId)?.slug ?? ''}`

  const expired = (state.captainInvitations ?? []).filter((i) => i.status === 'pending' && i.expiresAt && i.expiresAt <= at)
  if (expired.length > 0) {
    next = {
      ...next,
      captainInvitations: next.captainInvitations.map((i) => (expired.includes(i) ? { ...i, status: 'expired' as const, decidedAt: at } : i)),
      events: [...expired.map((i) => ({ event: 'squad_captain_succession_expired', props: { squadId: i.squadId, kind: i.kind ?? 'captain' }, at })), ...next.events],
    }
    for (const i of expired) {
      const squad = state.squads.find((s) => s.id === i.squadId)
      for (const id of staff) {
        notices.push({ userId: id, type: 'squad-follow-up', data: { title: `${userName(state, i.userId)} não respondeu ao convite do ${squad?.name ?? 'squad'} no prazo. A staff decide o próximo passo.`, url: adminUrl(i.squadId), key: `invitation-expired:${i.id}:${id}` } })
      }
    }
  }

  const squads = next.squads.map((sq) => {
    let q = sq
    if (!q.captainId && !q.captainlessSince) q = { ...q, captainlessSince: at }
    else if (q.captainId && q.captainlessSince) q = { ...q, captainlessSince: null }
    // A subcaptain who left the squad (or was freed) no longer holds the role: another vote opens by itself.
    if (q.subcaptainId && activeProject(next, q.id) && !subcaptainOf(next, q)) q = { ...q, subcaptainId: null, subcaptainVacatedAt: at }
    return q
  })
  if (squads.some((q, i) => q !== next.squads[i])) next = { ...next, squads }

  for (const l of next.captainLeaves ?? []) {
    if (l.status !== 'open' || l.endsAt > at) continue
    const squad = next.squads.find((s) => s.id === l.squadId)
    for (const id of staff) {
      notices.push({ userId: id, type: 'squad-follow-up', data: { title: `O afastamento de ${userName(next, l.captainId)} no ${squad?.name ?? 'squad'} terminou. Convide o interino para ser capitão, prorrogue ou decida.`, url: adminUrl(l.squadId), key: `leave-ended:${l.id}:${id}` } })
    }
  }

  let remindedAny = false
  const projects = next.projects.map((p) => {
    if (p.status !== 'paused' || !p.pausedAt) return p
    const last = p.pausedRemindedAt ?? p.pausedAt
    if (new Date(last).getTime() + ruleValue(next, 'paused_reminder_days') * DAY_MS > now) return p
    for (const id of staff) {
      notices.push({ userId: id, type: 'squad-follow-up', data: { title: `O ${p.name} continua pausado desde ${formatDate(p.pausedAt)}. Reative quando houver capitão.`, url: adminUrl(p.squadId), key: `paused-reminder:${p.id}:${last}:${id}` } })
    }
    remindedAny = true
    return { ...p, pausedRemindedAt: at }
  })
  if (remindedAny) next = { ...next, projects }

  for (const m of next.memberships) {
    if (m.leftAt !== null) continue
    const project = next.projects.find((p) => p.id === m.projectId)
    const squad = next.squads.find((s) => s.id === m.squadId)
    if (!project || !squad || project.status !== 'active' || !needsInactivityMessage(next, m, now)) continue
    const last = lastActivity(next, m)
    const days = inactiveDays(next, m, now)
    for (const id of new Set([squad.captainId, ...supers])) {
      if (!id || id === m.userId) continue
      notices.push({ userId: id, type: 'squad-follow-up', data: { title: `${userName(next, m.userId)} está sem atividade há ${days} dias no ${project.name}.`, url: `/app/squads/${squad.slug}`, key: `inactive:${m.id}:${last}:${id}` } })
    }
  }

  for (const squad of next.squads) {
    const project = activeProject(next, squad.id)
    if (!squad.captainId || !project || project.status !== 'active' || subcaptainOf(next, squad) || openVote(next, squad.id) || squad.subcaptainInviteeId) continue
    const due = voteOpensBy(next, squad)
    if (!squad.subcaptainVacatedAt && (!due || new Date(due).getTime() > now)) continue
    const closed = (next.subcaptainVotes ?? []).filter((v) => v.squadId === squad.id && v.status === 'closed').length
    notices.push({ userId: squad.captainId, type: 'squad-follow-up', data: { title: `O ${squad.name} está sem subcapitão. Abra a votação ou convide alguém do squad.`, url: `/app/squads/${squad.slug}`, key: `no-subcaptain:${squad.id}:${squad.captainSince ?? ''}:${closed}` } })
  }

  next = withNotices(next, notices, now)
  return next === state ? null : next
}

// ---------------------------------------------------------------------------------------------------------
// Subcaptain and the squad's vote
// ---------------------------------------------------------------------------------------------------------

/** The squad's subcaptain while they are in it; between projects the role waits for the next one. */
export function subcaptainOf(state: MockDb, squad: Squad | undefined): string | null {
  const id = squad?.subcaptainId
  if (!squad || !id) return null
  if (!activeProject(state, squad.id)) return id
  return state.memberships.some((m) => m.squadId === squad.id && m.userId === id && m.leftAt === null) ? id : null
}

export function openVote(state: MockDb, squadId: string): SubcaptainVote | undefined {
  return (state.subcaptainVotes ?? []).find((v) => v.squadId === squadId && v.status === 'open')
}

export function votePhase(vote: SubcaptainVote, now: number): 'signup' | 'voting' {
  return now < new Date(vote.signupEndsAt).getTime() ? 'signup' : 'voting'
}

/** Until when the captain opens the vote; then it opens by itself. Null without a date the captain took over. */
export function voteOpensBy(state: MockDb, squad: Squad): string | null {
  if (!squad.captainSince) return null
  return new Date(new Date(squad.captainSince).getTime() + ruleAt(state, 'subcaptain_vote_open_days', squad.captainSince) * 86_400_000).toISOString()
}

/** Who takes part in the vote: whoever is in the squad's active project. */
export function squadVoters(state: MockDb, squadId: string): string[] {
  const project = activeProject(state, squadId)
  return project ? activeMemberships(state, project.id).map((m) => m.userId) : []
}

/** Why the vote cannot open now, or null. */
export function voteBlocker(state: MockDb, squad: Squad): string | null {
  const project = activeProject(state, squad.id)
  if (!squad.captainId || !project || project.status !== 'active') return 'A votação precisa de capitão e projeto ativo.'
  if (subcaptainOf(state, squad)) return 'O squad já tem subcapitão.'
  if (openVote(state, squad.id)) return 'A votação já está aberta.'
  if (squad.subcaptainInviteeId) return 'O convite para subcapitão espera resposta.'
  return null
}

export function openVoteState(state: MockDb, squadId: string, openedBy: string | null, now: number): MockDb {
  const at = new Date(now).toISOString()
  const signupEndsAt = new Date(now + ruleValue(state, 'subcaptain_signup_days') * 86_400_000).toISOString()
  const votingEndsAt = new Date(new Date(signupEndsAt).getTime() + ruleValue(state, 'subcaptain_vote_days') * 86_400_000).toISOString()
  const vote: SubcaptainVote = { id: newId(), squadId, openedAt: at, openedBy, signupEndsAt, votingEndsAt, status: 'open', electedId: null, candidates: [], ballots: [] }
  const actorId = openedBy ?? state.squads.find((s) => s.id === squadId)?.captainId ?? ''
  const squad = state.squads.find((s) => s.id === squadId)
  const opened: MockDb = {
    ...state,
    // The captain's own opening is measured by the action; the vote that opens by itself is measured here.
    events: openedBy ? state.events : [{ event: 'squad_subcaptain_vote_opened', props: { squadId, by: 'auto' }, at }, ...state.events],
    subcaptainVotes: [...(state.subcaptainVotes ?? []), vote],
    squadLog: [...state.squadLog, { ...logEntry({ squadId, projectId: activeProject(state, squadId)?.id ?? null, kind: 'subcaptain-vote-opened', actorId, detail: openedBy ? null : 'abriu sozinha' }), at }],
  }
  return withNotices(opened, squadPeople(state, squadId).map((id) => ({
    userId: id, type: 'squad-captain' as const,
    data: { title: `A votação de subcapitão do ${squad?.name ?? 'squad'} abriu. Inscrições até ${formatDate(signupEndsAt)}.`, url: `/app/squads/${squad?.slug ?? ''}`, key: `vote-opened:${vote.id}:${id}` },
  })), now)
}

/** Yes beats no; the most yes wins, the earliest sign-up on a tie. Nobody else ever sees the count. */
export function electedOf(vote: SubcaptainVote): string | null {
  const scored = vote.candidates.map((c) => {
    const ballots = vote.ballots.filter((b) => b.candidateId === c.userId)
    return { userId: c.userId, yes: ballots.filter((b) => b.yes).length, no: ballots.filter((b) => !b.yes).length }
  })
  return scored.filter((c) => c.yes > c.no).sort((a, b) => b.yes - a.yes)[0]?.userId ?? null
}

/**
 * The vote opens by itself when the captain did not open it in time, and closes when its days end (or when
 * nobody signed up). Returns null when nothing changed. Runs before every read and action.
 */
export function settleSubcaptainVotes(state: MockDb, now: number): MockDb | null {
  let next = state
  let changed = false
  const at = new Date(now).toISOString()
  for (const squad of state.squads) {
    const opensBy = voteOpensBy(state, squad)
    const since = squad.captainSince
    const opened = (state.subcaptainVotes ?? []).some((v) => v.squadId === squad.id && since && v.openedAt >= since)
    // The subcaptain left the role or became captain (04/12): another vote opens at once, with no new wait.
    const vacated = !!squad.subcaptainVacatedAt
    if (vacated && subcaptainOf(next, squad)) {
      next = { ...next, squads: next.squads.map((q) => (q.id === squad.id ? { ...q, subcaptainVacatedAt: null } : q)) }
      changed = true
    } else if (vacated && !voteBlocker(next, squad)) {
      next = openVoteState(next, squad.id, null, now)
      next = { ...next, squads: next.squads.map((q) => (q.id === squad.id ? { ...q, subcaptainVacatedAt: null } : q)) }
      changed = true
    } else if (opensBy && !opened && new Date(opensBy).getTime() <= now && !voteBlocker(next, squad)) {
      next = openVoteState(next, squad.id, null, now)
      changed = true
    }
  }
  for (const vote of next.subcaptainVotes ?? []) {
    if (vote.status !== 'open') continue
    const nobody = vote.candidates.length === 0 && new Date(vote.signupEndsAt).getTime() <= now
    if (!nobody && new Date(vote.votingEndsAt).getTime() > now) continue
    const elected = electedOf(vote)
    const squad = next.squads.find((s) => s.id === vote.squadId)
    next = {
      ...next,
      subcaptainVotes: next.subcaptainVotes.map((v) => (v.id === vote.id ? { ...v, status: 'closed' as const, electedId: elected } : v)),
      squads: next.squads.map((s) => (s.id === vote.squadId && elected ? { ...s, subcaptainId: elected } : s)),
      squadLog: elected
        ? [...next.squadLog, { ...logEntry({ squadId: vote.squadId, projectId: activeProject(next, vote.squadId)?.id ?? null, kind: 'subcaptain-changed', actorId: squad?.captainId ?? elected, subjectId: elected, detail: 'eleito pelo squad' }), at }]
        : next.squadLog,
    }
    changed = true
  }
  return changed ? next : null
}

/** The vote closed without anyone elected: the captain invites someone of the squad. */
export function captainInvitesSubcaptain(state: MockDb, squad: Squad): boolean {
  if (subcaptainOf(state, squad) || openVote(state, squad.id) || squad.subcaptainInviteeId) return false
  const last = (state.subcaptainVotes ?? []).filter((v) => v.squadId === squad.id).sort((a, b) => b.openedAt.localeCompare(a.openedAt))[0]
  return !!last && last.status === 'closed' && !last.electedId
}

// ---------------------------------------------------------------------------------------------------------
// Activity
// ---------------------------------------------------------------------------------------------------------

/**
 * The person's last activity in the project (04/12): joining or the last \"Vou continuar\", and what they did on GitHub in it:
 * commits (with or without a PR, draft or not), reviews and comments on a PR or issue, and the opening of a PR (once).
 * Moving a board card is not activity, not even when someone else moves a card assigned to them. Null when the
 * participation is not tracked (data from before it).
 */
export function lastActivity(state: MockDb, m: SquadMembership): string | null {
  if (!m.lastActiveAt) return null
  const done = (state.projectActivities ?? []).filter((a) => a.projectId === m.projectId && a.userId === m.userId).map((a) => a.at)
  return [m.lastActiveAt, ...done].sort().at(-1)!
}

/**
 * Records what a person did on GitHub in the project (04/12), once per commit, review, comment or pull request. Only people in the
 * project count; a repeated delivery of the same event changes nothing. Returns the same state when there is nothing to record.
 */
export function withActivity(state: MockDb, input: Omit<ProjectActivity, 'id' | 'at'> & { at?: string }): MockDb {
  const member = state.memberships.some((m) => m.projectId === input.projectId && m.userId === input.userId && m.leftAt === null)
  const known = (state.projectActivities ?? []).some((a) => a.projectId === input.projectId && a.userId === input.userId && a.kind === input.kind && a.ref === input.ref)
  if (!member || known) return state
  const at = input.at ?? new Date().toISOString()
  return { ...state, projectActivities: [...(state.projectActivities ?? []), { id: newId(), projectId: input.projectId, userId: input.userId, kind: input.kind, ref: input.ref, at }] }
}

/** Whole days since the last activity, or null when not tracked. */
export function inactiveDays(state: MockDb, m: SquadMembership, now: number): number | null {
  const last = lastActivity(state, m)
  return last ? Math.floor((now - new Date(last).getTime()) / 86_400_000) : null
}

export const INACTIVITY_REASON = 'Lugar livre por inatividade'
/** Days the captain reads the person's answer to the inactivity message in Decidir agora. */
export const INACTIVITY_ANSWER_SHOWN_DAYS = 7
/** The shortest inactivity message the captain sends. */
export const INACTIVITY_MESSAGE_MIN = 20

/**
 * The text the captain starts from; they edit it before sending. The second message (after a "Vou continuar") has the same
 * buttons and days as the first; it never mentions a deadline or a free seat (04/12).
 */
export function suggestedInactivityMessage(name: string, projectName: string, repeat = false): string {
  const first = name.split(' ')[0]
  return repeat
    ? `Oi, ${first}! Tudo certo? Você está sem atividade no ${projectName} há alguns dias. Me diz como prefere seguir.`
    : `Oi, ${first}! Percebemos que você está sem atividade no ${projectName} há alguns dias. Está tudo bem? Você pretende continuar no projeto?`
}

/**
 * Days without activity are counted for everyone in the squad but the captain, while they stay and have not
 * said they leave. The Hub does nothing by itself: it tells the captain, who talks to the person.
 */
function countsInactivity(state: MockDb, m: SquadMembership | undefined): m is SquadMembership {
  return !!m && m.leftAt === null && !m.leavesAt && !state.squads.some((s) => s.id === m.squadId && s.captainId === m.userId) &&
    !(state.captainLeaves ?? []).some((l) => l.status === 'open' && l.projectId === m.projectId && l.captainId === m.userId)
}

/** The captain's message is about the current stretch without activity: sent after the last activity. */
function hasCurrentInactivityMessage(state: MockDb, m: SquadMembership): boolean {
  const last = lastActivity(state, m)
  return !!m.inactivityMessageAt && !!last && m.inactivityMessageAt >= last
}

/** The person already said "Vou continuar" at least once: the second message has its own suggested text, with the same buttons and days. */
export function isInactivityRepeat(m: SquadMembership | undefined): boolean {
  return (m?.inactivityRepeats ?? 0) > 0
}

/** The captain's message waits for the person's answer: "Vou continuar" or "Quero sair". */
export function awaitsInactivityAnswer(state: MockDb, m: SquadMembership | undefined): boolean {
  return countsInactivity(state, m) && hasCurrentInactivityMessage(state, m) && !m.inactivityAnswer
}

/** Days without activity before the captain is told (the rule `inactivity_warning_days`, the same after a "Vou continuar"). */
export function inactivityWarningDays(state: MockDb, _m?: SquadMembership): number {
  return ruleValue(state, 'inactivity_warning_days')
}

/** The warning days passed without activity and no message waits for an answer: the captain is told. */
export function needsInactivityMessage(state: MockDb, m: SquadMembership | undefined, now: number): boolean {
  if (!countsInactivity(state, m) || awaitsInactivityAnswer(state, m)) return false
  const days = inactiveDays(state, m, now)
  return days !== null && days >= inactivityWarningDays(state, m)
}

/**
 * From when the captain can free the seat: the later of the free days after the last activity and the days
 * the person has to answer the message. Without a current message, only the first.
 */
export function inactivityFreeAt(state: MockDb, m: SquadMembership): string | null {
  const last = lastActivity(state, m)
  if (!last) return null
  const byActivity = new Date(last).getTime() + ruleValue(state, 'inactivity_free_days') * 86_400_000
  const byAnswer = hasCurrentInactivityMessage(state, m) ? new Date(m.inactivityMessageAt!).getTime() + ruleAt(state, 'inactivity_answer_days', m.inactivityMessageAt) * 86_400_000 : 0
  return new Date(Math.max(byActivity, byAnswer)).toISOString()
}

/**
 * Why the captain cannot free the person's seat for inactivity now, or null. Only after the free days without
 * activity, and only when the captain's message went unanswered for the answer days.
 */
export function freeSeatBlocker(state: MockDb, m: SquadMembership | undefined, now: number): string | null {
  if (!m || m.leftAt !== null) return 'Esta pessoa não está mais no squad.'
  if (state.squads.some((s) => s.id === m.squadId && s.captainId === m.userId)) return 'O capitão não entra na conta da inatividade.'
  if (m.leavesAt) return `Esta pessoa já avisou que sai em ${formatDateTime(m.leavesAt)}.`
  // A new message clears the answer, so an answer with no activity after it answers the last message.
  const last = lastActivity(state, m)
  if (m.inactivityAnswer && m.inactivityAnsweredAt && last && m.inactivityAnsweredAt >= last) return 'A pessoa respondeu à sua mensagem.'
  if (!hasCurrentInactivityMessage(state, m)) return 'Mande uma mensagem antes de liberar o lugar.'
  const days = inactiveDays(state, m, now)
  const free = ruleValue(state, 'inactivity_free_days')
  if (days === null || days < free) return `O lugar só pode ser liberado com ${free} dias sem atividade.`
  const answerDays = ruleAt(state, 'inactivity_answer_days', m.inactivityMessageAt)
  if (now < new Date(m.inactivityMessageAt!).getTime() + answerDays * 86_400_000) {
    return `A pessoa tem ${answerDays} dias para responder à mensagem. Você pode liberar o lugar a partir de ${formatDate(inactivityFreeAt(state, m))}.`
  }
  return null
}

/** Where a person without activity stands, for the staff's follow-up. */
export type InactivityCase = {
  membership: SquadMembership
  days: number
  state: 'no-message' | 'awaiting' | 'continue' | 'leave'
  /** From when the seat can be freed, while the message waits for an answer. */
  freeAt: string | null
}

/**
 * The project's people the staff follows: who passed the warning days without a message, whose message waits
 * for an answer, and who answered in the last days the captain reads the answer.
 */
export function inactivityCases(state: MockDb, projectId: string | undefined, now: number): InactivityCase[] {
  return state.memberships.flatMap((m): InactivityCase[] => {
    if (m.projectId !== projectId || m.leftAt !== null || state.squads.some((s) => s.id === m.squadId && s.captainId === m.userId)) return []
    const days = inactiveDays(state, m, now) ?? 0
    if (awaitsInactivityAnswer(state, m)) return [{ membership: m, days, state: 'awaiting', freeAt: inactivityFreeAt(state, m) }]
    if (needsInactivityMessage(state, m, now)) return [{ membership: m, days, state: 'no-message', freeAt: null }]
    if (m.inactivityAnswer && m.inactivityAnsweredAt && now - new Date(m.inactivityAnsweredAt).getTime() < INACTIVITY_ANSWER_SHOWN_DAYS * 86_400_000) {
      return [{ membership: m, days, state: m.inactivityAnswer, freeAt: null }]
    }
    return []
  })
}

// ---------------------------------------------------------------------------------------------------------
// Duration and extensions
// ---------------------------------------------------------------------------------------------------------

/** The project's planned end: its duration plus the approved extensions, from the start. Null on old projects. */
export function projectEndsAt(state: MockDb, project: Project): string | null {
  if (!project.startedAt || !project.durationWeeks) return null
  const extra = (state.projectExtensions ?? []).filter((e) => e.projectId === project.id && e.status === 'approved').reduce((sum, e) => sum + e.weeks, 0)
  return new Date(new Date(project.startedAt).getTime() + (project.durationWeeks + extra) * 7 * 86_400_000).toISOString()
}

/** Weeks an extension can add. */
export const EXTENSION_WEEKS = [1, 2, 3, 4] as const

export function pendingExtension(state: MockDb, projectId: string | undefined) {
  return (state.projectExtensions ?? []).find((e) => e.projectId === projectId && e.status === 'pending')
}

/** The captain's own extensions are used up: the next one is a request to the staff. */
export function extensionNeedsStaff(state: MockDb, project: Project): boolean {
  const approved = (state.projectExtensions ?? []).filter((e) => e.projectId === project.id && e.status === 'approved').length
  return approved >= ruleValue(state, 'extensions_without_staff')
}

/** Why the captain cannot extend now, or null. */
export function extensionBlocker(state: MockDb, project: Project | undefined): string | null {
  if (!project || project.status !== 'active') return 'O projeto não está ativo.'
  if (!project.durationWeeks) return 'Este projeto não tem duração prevista.'
  if (pendingExtension(state, project.id)) return 'A extensão pedida espera a staff.'
  return null
}

// ---------------------------------------------------------------------------------------------------------
// Crest
// ---------------------------------------------------------------------------------------------------------

/** Every crest the Hub can draw: five shapes, eight symbols, seven colors. */
export function allCrests(): Crest[] {
  return CREST_SHAPES.flatMap((shape) => CREST_SYMBOLS.flatMap((symbol) => CREST_COLORS.map((color) => ({ shape: shape.id, symbol: symbol.id, color: color.id }))))
}

/**
 * The crest the Hub draws for a new squad (04/12): never one already in use; the staff does not choose it, and the
 * captain customizes it afterwards. `pick` is a number in [0, 1), so a test can fix the draw.
 */
export function drawCrest(state: MockDb, pick: number = Math.random()): Crest {
  const taken = new Set(state.squads.flatMap((s) => (s.crest ? [`${s.crest.shape}/${s.crest.symbol}/${s.crest.color}`] : [])))
  const free = allCrests().filter((c) => !taken.has(`${c.shape}/${c.symbol}/${c.color}`))
  // Every one of the 280 in use is far off; still, never fail a squad's creation for it.
  const pool = free.length > 0 ? free : allCrests()
  return pool[Math.min(pool.length - 1, Math.floor(pick * pool.length))]
}

export function requireCrest(value: unknown): Crest {
  if (!isCrest(value)) throw new MockError('Escolha a forma, o símbolo e a cor do brasão.', 'crest')
  return { shape: value.shape, symbol: value.symbol, color: value.color }
}

// ---------------------------------------------------------------------------------------------------------
// The captain's project draft and the staff's review (04/12)
// ---------------------------------------------------------------------------------------------------------

/** The staff's checklist before it approves a captain's project, in the order the screen shows it. */
export const REVIEW_CHECKLIST = [
  { key: 'what', label: 'O que é', hint: 'O objetivo final é claro e cabe num projeto de squad.' },
  { key: 'audience', label: 'Para quem serve e quem se beneficia', hint: 'Diz quem usa e quem ganha com o projeto.' },
  { key: 'scope', label: 'Escopo', hint: 'Diz o que entra e o que fica de fora, e cabe no prazo.' },
  { key: 'stack', label: 'Stack', hint: 'As tecnologias fazem sentido para o objetivo e para quem vai participar.' },
  { key: 'roles', label: 'Funções', hint: 'As funções, os lugares e os critérios Essencial e Desejável estão bem escritos.' },
] as const satisfies readonly { key: keyof import('./db').ProjectReviewChecklist; label: string; hint: string }[]

export function projectReviewOf(state: MockDb, projectId: string | undefined) {
  return (state.projectReviews ?? []).find((r) => r.projectId === projectId)
}

/** The captain's draft still waits for the staff: the applications are not open. */
export function isDraftProject(project: Project | undefined): boolean {
  return project?.status === 'draft'
}

/** When the staff should have decided on a draft, from the rule in force when the captain created it. */
export function reviewDeadline(state: MockDb, projectId: string | undefined): string | null {
  const review = projectReviewOf(state, projectId)
  return review ? new Date(new Date(review.createdAt).getTime() + ruleAt(state, 'staff_request_days', review.createdAt) * 86_400_000).toISOString() : null
}

/** A draft past the staff's deadline: it stands out in Pedidos with an alert, and nothing approves it by itself. */
export function reviewOverdue(state: MockDb, projectId: string | undefined, now: number): boolean {
  const review = projectReviewOf(state, projectId)
  const deadline = reviewDeadline(state, projectId)
  return review?.status === 'pending' && !!deadline && Date.parse(deadline) < now
}

/**
 * The staff approved the draft: the project goes on as the staff's own do, to provisioning. The window opens now with
 * the length the captain gave it, and the people the captain carried are applied. Nothing approves a draft but this.
 */
export function approveDraftState(state: MockDb, projectId: string, actorId: string, checklist: import('./db').ProjectReviewChecklist, now: number): MockDb {
  const project = state.projects.find((p) => p.id === projectId)
  const review = projectReviewOf(state, projectId)
  if (!project || !review) return state
  const at = new Date(now).toISOString()
  // The window was set when the captain wrote the draft; it counts from the approval, keeping its length.
  const length = project.applicationWindow ? Date.parse(project.applicationWindow.closesAt) - Date.parse(project.applicationWindow.opensAt) : 0
  const closesAt = project.applicationWindow ? new Date(Math.max(Date.parse(project.applicationWindow.closesAt), now + length)).toISOString() : null
  // Someone the captain chose may have joined another squad meanwhile: only who is still a candidate is carried.
  const stillThere = carryCandidates(state, project.squadId).map((m) => m.id)
  const carry = projectCarry(state, project.squadId, review.carry.filter((c) => stillThere.includes(c.membershipId)))
  const next: MockDb = {
    ...state,
    projects: state.projects.map((p) => (p.id === projectId ? { ...p, status: 'provisioning' as const, applicationWindow: closesAt ? { opensAt: at, closesAt } : null } : p)),
    projectReviews: state.projectReviews.map((r) => (r.projectId === projectId ? { ...r, status: 'approved' as const, decidedBy: actorId, decidedAt: at, checklist } : r)),
    squadLog: [...state.squadLog, { ...logEntry({ squadId: project.squadId, projectId, kind: 'project-approved', actorId, detail: project.name }), at }],
  }
  return applyCarry(next, projectId, carry, now)
}

/** The checklist is complete only with every item checked: that is what approving means. */
export function checklistComplete(checklist: Partial<import('./db').ProjectReviewChecklist> | undefined): checklist is import('./db').ProjectReviewChecklist {
  return REVIEW_CHECKLIST.every((item) => checklist?.[item.key] === true)
}

/**
 * The validation follows the functions of the project (04/12): a request for a delivery of a project with functions
 * names one of them. A project from before functions (no roles) takes any area the validation has open.
 */
export function projectValidationAreas(state: MockDb, projectId: string | undefined): ValidationArea[] {
  const project = state.projects.find((p) => p.id === projectId)
  return project && project.roles.length > 0 ? project.roles.map((r) => r.id) : VALIDATION_AREAS
}

// ---------------------------------------------------------------------------------------------------------
// Application of a project that ended
// ---------------------------------------------------------------------------------------------------------

/** What an application that ended with its project is called and why (04/12): never "Recusada", never a refusal. */
export const PROJECT_ENDED_LABEL = 'Projeto encerrado'
export const PROJECT_ENDED_REASON_TEXT = 'O projeto terminou antes de a sua candidatura ser decidida. Não foi uma recusa: o seu teste de entrada continua valendo e você pode se candidatar ao próximo projeto.'

// ---------------------------------------------------------------------------------------------------------
// Entry test issues (04/12)
// ---------------------------------------------------------------------------------------------------------

/** The label the staff and the captains put on a GitHub issue to offer it as an entry test. */
export const ENTRY_TEST_LABEL = 'teste-de-entrada'

/** Where a member proposes an improvement when there are no issues: the He4rt organization on GitHub. */
export const ENTRY_TEST_PROPOSE_URL = `https://github.com/${GITHUB_ORG}`

/**
 * A GitHub issue or repository of the He4rt organization, read from the link the member pastes. Null when the link
 * is not one: the suggestion is about a He4rt repository, nothing else.
 */
export function parseHe4rtLink(url: string): { repository: string; number: number | null } | null {
  const match = new RegExp(`^https://github\\.com/${GITHUB_ORG.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/([\\w.-]+)(?:/issues/(\\d+))?/?$`, 'i').exec(url.trim())
  return match ? { repository: match[1], number: match[2] ? Number(match[2]) : null } : null
}

/** Whoever labels an issue counts only when they are on the staff or captain a squad: the GitHub handle says who. */
export function canLabelEntryTestIssue(state: MockDb, handle: string): boolean {
  const user = state.users.find((u) => githubHandle(u)?.toLowerCase() === handle.toLowerCase())
  return !!user && (isStaff(user) || state.squads.some((s) => s.captainId === user.id))
}

/** Pending suggestions one member has open at once. */
export const ENTRY_TEST_SUGGESTIONS_MAX = 3
