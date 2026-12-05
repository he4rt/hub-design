import { logActivity } from '@/mocks/activity'
import { anonymizeAccount } from '@/mocks/account-deletion'
import { track } from '@/mocks/analytics'
import { db, makeUser, newId, type MockDb, type User } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { notify } from '@/mocks/notifications'
import { isStaff, isSuperAdmin, requireText } from '@/mocks/squads'
import { locksValidatorRequirements } from '@/mocks/validation'

const FIRST_NAMES = ['Carla', 'Diego', 'Elisa', 'Felipe', 'Gabi', 'Heitor', 'Iara', 'João']
const LAST_NAMES = ['Alves', 'Costa', 'Moura', 'Nunes', 'Rocha', 'Teixeira']

/** Shortest reason the staff writes for a decision about a person: it stays in the activity log. */
export const MIN_REASON = 10

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

function fakeUser(): User {
  const first = pick(FIRST_NAMES)
  const id = newId()
  const now = new Date().toISOString()
  return makeUser({
    id,
    name: `${first} ${pick(LAST_NAMES)}`,
    email: `${first.toLowerCase()}.${id}@he4rt.dev`,
    username: `${first.toLowerCase()}-${id}`,
    birthDate: '1998-01-01',
    emailVerifiedAt: now,
    usageNoticeAcceptedAt: now,
    onboardedAt: now,
    areas: ['full-stack'],
    languages: ['JavaScript'],
    createdAt: now,
  })
}

export function createUsers(count: number) {
  return mockAction('panel-admin.users.store', { count }, () => {
    const users = Array.from({ length: count }, fakeUser)
    db.set((state) => ({ ...state, users: [...state.users, ...users] }))
    return { ids: users.map((user) => user.id) }
  })
}

function actorOf(state: MockDb, actorId: string): User {
  const actor = state.users.find((u) => u.id === actorId)
  if (!isStaff(actor)) throw new MockError('Só a staff faz isso.')
  return actor!
}

function targetOf(state: MockDb, userId: string): User {
  const user = state.users.find((u) => u.id === userId)
  if (!user) throw new MockError('Usuário não encontrado.')
  if (user.deletedAt) throw new MockError('Esta conta já foi excluída.')
  return user
}

/**
 * Why the account cannot be deleted now, or null when it can. The action refuses with this text and the screen shows
 * it in place of the confirmation, so a button never leads to an action that will be refused.
 */
export function deletionBlocker(state: MockDb, actor: User, user: User): string | null {
  if (user.deletedAt) return 'Esta conta já foi excluída.'
  if (user.id === actor.id) return 'Você não exclui a própria conta por aqui. Peça a outra pessoa da staff.'
  if (user.role === 'super-admin') return 'A conta do super admin não é excluída pelo painel.'
  if (isStaff(user) && !isSuperAdmin(actor)) return 'Só o super admin exclui a conta de uma pessoa da staff.'
  const squad = state.squads.find((s) => s.captainId === user.id)
  if (squad) return `${user.name} é capitão do squad ${squad.name}. Troque o capitão em Squads antes de excluir a conta.`
  if (locksValidatorRequirements(state, user.id)) {
    return `${user.name} é validador. Peça que saia do time de validadores, ou suspenda a atuação em Validação › Validadores, antes de excluir a conta.`
  }
  if (state.validationRequests.some((r) => r.validatorId === user.id && (r.status === 'offered' || r.status === 'assigned'))) {
    return `${user.name} tem validações em andamento. Passe os pedidos a outro validador em Validação › Fila antes de excluir a conta.`
  }
  return null
}

/**
 * The staff deletes an account, for good. Same outcome as the member deleting their own (src/mocks/account-deletion.ts):
 * the contributions in the squads stay in the log, and the validations, given or received, stay without the holder's
 * name. Needs a reason, which stays in the activity log. A captain and an active validator leave the role first.
 */
export function deleteUser(actorId: string, userId: string, reason: string) {
  return mockAction('panel-admin.users.destroy', { actorId, userId, reason }, () => {
    const state = db.get()
    const actor = actorOf(state, actorId)
    const user = targetOf(state, userId)
    const blocker = deletionBlocker(state, actor, user)
    if (blocker) throw new MockError(blocker)
    const text = requireText(reason, MIN_REASON, `Explique o motivo em pelo menos ${MIN_REASON} caracteres.`, 'reason')
    const at = new Date().toISOString()
    db.set((s) => {
      const next = anonymizeAccount(s, userId, at)
      // Nothing of the account is left: no suspension to read, no staff role to use.
      return { ...next, users: next.users.map((u) => (u.id === userId ? { ...u, suspension: null, role: 'member', approvesValidators: false } : u)) }
    })
    logActivity(actorId, 'user.deleted', 'user', userId, text)
    track('account_deleted', { userId, by: 'staff' })
    return { deleted: true }
  })
}

/** Why the member cannot be suspended, or null. Staff are never suspended: change the role first. */
export function suspensionBlocker(user: User): string | null {
  if (user.deletedAt) return 'Esta conta já foi excluída.'
  if (isStaff(user)) return 'Pessoas da staff não são suspensas. Tire o papel de staff antes.'
  if (user.suspension) return 'Esta conta já está suspensa.'
  return null
}

/**
 * The staff keeps a member out. They cannot sign in (the screen says why and shows the reason) and every session of
 * theirs ends. The reason is required because the member reads it. Everything they did stays as it was.
 */
export function suspendMember(actorId: string, userId: string, reason: string) {
  return mockAction('panel-admin.users.suspension.store', { actorId, userId, reason }, () => {
    actorOf(db.get(), actorId)
    const user = targetOf(db.get(), userId)
    const blocker = suspensionBlocker(user)
    if (blocker) throw new MockError(blocker)
    const text = requireText(reason, MIN_REASON, `Explique o motivo em pelo menos ${MIN_REASON} caracteres. A pessoa vai ler.`, 'reason')
    const at = new Date().toISOString()
    db.set((s) => ({ ...s, users: s.users.map((u) => (u.id === userId ? { ...u, suspension: { reason: text, at, by: actorId } } : u)) }))
    logActivity(actorId, 'user.suspended', 'user', userId, text)
    track('member_suspended', { userId })
    return { suspendedAt: at }
  })
}

/** The staff lets the member back in. */
export function reinstateMember(actorId: string, userId: string) {
  return mockAction('panel-admin.users.suspension.destroy', { actorId, userId }, () => {
    actorOf(db.get(), actorId)
    const user = targetOf(db.get(), userId)
    if (!user.suspension) throw new MockError('Esta conta não está suspensa.')
    db.set((s) => ({ ...s, users: s.users.map((u) => (u.id === userId ? { ...u, suspension: null } : u)) }))
    logActivity(actorId, 'user.reinstated', 'user', userId)
    track('member_reinstated', { userId })
  })
}

export type StaffRole = Extract<User['role'], 'member' | 'admin'>

/** Why this person's role cannot change to `role`, or null. Only the super admin promotes and demotes. */
export function roleBlocker(actor: User | undefined, user: User, role: StaffRole): string | null {
  if (!isSuperAdmin(actor)) return 'Só o super admin muda papéis.'
  if (user.deletedAt) return 'Esta conta já foi excluída.'
  if (user.id === actor?.id) return 'Você não muda o seu próprio papel.'
  if (user.role === 'super-admin') return 'O papel de super admin não muda pelo painel.'
  if (user.role === role) return role === 'admin' ? 'Esta pessoa já é da staff.' : 'Esta pessoa já é membro.'
  if (role === 'admin' && user.suspension) return 'Reative a conta antes de promover à staff.'
  return null
}

/**
 * The super admin makes a member staff, or takes the staff role away. Staff that stops being staff also stops
 * approving validators, and the admin panel closes for them at once. The person hears it in the bell.
 */
export function setUserRole(actorId: string, userId: string, role: StaffRole) {
  return mockAction('panel-admin.users.role.update', { actorId, userId, role }, () => {
    if (role !== 'member' && role !== 'admin') throw new MockError('Escolha membro ou staff.')
    const state = db.get()
    const actor = state.users.find((u) => u.id === actorId)
    if (!isSuperAdmin(actor)) throw new MockError('Só o super admin muda papéis.')
    const user = targetOf(state, userId)
    const blocker = roleBlocker(actor, user, role)
    if (blocker) throw new MockError(blocker)
    db.set((s) => ({ ...s, users: s.users.map((u) => (u.id === userId ? { ...u, role, approvesValidators: false } : u)) }))
    logActivity(actorId, 'user.role-changed', 'user', userId, `${user.role} → ${role}`)
    notify(
      userId,
      'role-changed',
      role === 'admin'
        ? { title: 'Você agora faz parte da staff. A administração abre em /admin, com a mesma senha.', url: '/admin' }
        : { title: 'Seu papel de staff foi removido. Você segue no Hub como membro.', url: '/app' },
    )
    track('user_role_changed', { userId, from: user.role, to: role })
    return { role }
  })
}
