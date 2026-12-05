import '../server/runtime'
import { afterAll, beforeAll, beforeEach, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync } from 'node:fs'
import { resolve } from 'node:path'
import { db, seedState, type MockDb } from '@/mocks/db'

const USERS = 'modules/panel-admin/features/setup/users/actions'
const ADMIN_AUTH = 'modules/panel-admin/features/auth/actions'
const ACHIEVEMENTS = 'modules/panel-admin/features/community/achievements/actions'
const SHOWCASE = 'modules/panel-app/features/community/showcase/actions'
const AUTH = 'modules/panel-app/features/auth/actions'
let connection: typeof import('../server/database/connection')
let writeState: typeof import('../server/database/write-state').writeState
let api: ReturnType<typeof Bun.spawn>
let origin = ''
let passwords: MockDb['passwords']
const previousPath = process.env.DB_PATH


beforeAll(async () => {
  mkdirSync(resolve('.amp/in/orb-backup'), { recursive: true })
  const directory = mkdtempSync(resolve('.amp/in/orb-backup/admin-community-api-'))
  process.env.DB_PATH = `${directory}/hub.sqlite`
  connection = await import('../server/database/connection')
  ;({ writeState } = await import('../server/database/write-state'))
  // Bun may reuse the singleton imported by another test file in this process.
  const databasePath = connection.sql.query<{ file: string }, []>('PRAGMA database_list').all()[0].file
  if (!databasePath.startsWith(`${resolve('.amp/in/orb-backup')}/`)) throw new Error('Refusing to reset a database outside the disposable test directory.')
  connection.migrateFresh()
  connection.transaction(() => writeState(structuredClone(seedState)))
  passwords = Object.fromEntries(connection.all<{ id: string; password: string }>('SELECT id, password FROM users WHERE password IS NOT NULL').map((u) => [u.id, u.password]))
  api = Bun.spawn([process.execPath, 'server/index.ts'], {
    env: {
      ...Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GITHUB_'))),
      HOME: directory, DB_PATH: databasePath, API_PORT: '0', HUB_DEBUG: '0',
    }, stdout: 'pipe', stderr: 'inherit',
  })
  const reader = (api.stdout as ReadableStream<Uint8Array>).getReader()
  let output = ''
  while (!origin) {
    const next = await reader.read()
    if (next.done) throw new Error('Isolated API did not start.')
    output += new TextDecoder().decode(next.value)
    origin = output.match(/API em (http:\/\/[^\s]+)/)?.[1] ?? ''
  }
  void (async () => { while (!(await reader.read()).done) { /* drain action logs */ } })()
}, 20000)

beforeEach(() => {
  db.set(() => structuredClone(seedState))
  connection.replaceRows(() => writeState({ ...structuredClone(seedState), passwords }))
  connection.sql.run('DELETE FROM sessions')
})

afterAll(async () => {
  api?.kill()
  if (api) await api.exited
  if (previousPath === undefined) delete process.env.DB_PATH
  else process.env.DB_PATH = previousPath
})

function call(module: string, name: string, args: unknown[], session = '') {
  return fetch(`${origin}/api/actions/contract`, {
    method: 'POST', headers: { 'content-type': 'application/json', cookie: session },
    body: JSON.stringify({ module, export: name, args }),
  })
}

async function login(email: string) {
  const response = await call(AUTH, 'login', [{ email, password: 'password' }])
  expect(response.status).toBe(200)
  return response.headers.get('set-cookie')!.split(';')[0]
}


async function loginAdmin(email: string) {
  const response = await call(ADMIN_AUTH, 'login', [{ email, password: 'password' }])
  expect(response.status).toBe(200)
  return response.headers.get('set-cookie')!.split(';')[0]
}

const stateOf = async (cookie = '') => (await (await fetch(`${origin}/api/state`, { headers: { cookie } })).json()) as MockDb

test('the staff deletes an account through the API (the actor is the first parameter), and the account has no session left', async () => {
  const admin = await loginAdmin('daniel@he4rt.dev')
  const bruno = await login('bruno@he4rt.dev')
  expect((await stateOf(bruno)).session?.userId).toBe('u3')
  // Someone else's id as the actor is refused; a member cannot call a staff action.
  expect((await call(USERS, 'deleteUser', ['u8', 'u3', 'Pedido do membro por e-mail, conferido.'], admin)).status).toBe(403)
  expect((await call(USERS, 'deleteUser', ['u3', 'u4', 'Pedido do membro por e-mail, conferido.'], bruno)).status).toBe(401)
  expect((await call(USERS, 'deleteUser', ['u1', 'u3', 'curto'], admin)).status).toBe(422)
  const done = await call(USERS, 'deleteUser', ['u1', 'u3', 'Pedido do membro por e-mail, conferido pela staff.'], admin)
  expect(done.status).toBe(200)
  const staffView = await stateOf(admin)
  expect(staffView.users.find((u) => u.id === 'u3')).toMatchObject({ name: 'Um membro', deletedAt: expect.any(String) })
  expect(staffView.activityLog.at(-1)).toMatchObject({ action: 'user.deleted', subjectId: 'u3' })
  expect((await stateOf(bruno)).session).toBeNull()
})

test('a suspended member loses the session and reads the reason on the next login; the activity log is for the staff only', async () => {
  const admin = await loginAdmin('daniel@he4rt.dev')
  const ana = await login('ana@he4rt.dev')
  expect((await call(USERS, 'suspendMember', ['u1', 'u2', 'Mensagens ofensivas repetidas no Feed.'], admin)).status).toBe(200)
  expect((await stateOf(ana)).session).toBeNull()
  const again = await call(AUTH, 'login', [{ email: 'ana@he4rt.dev', password: 'password' }])
  expect(again.status).toBe(422)
  expect(((await again.json()) as { message: string }).message).toContain('Mensagens ofensivas repetidas')
  const member = await login('bruno@he4rt.dev')
  expect((await stateOf(member)).activityLog).toEqual([])
  expect((await stateOf(admin)).activityLog.map((a) => a.action)).toEqual(['user.suspended'])
  expect((await call(USERS, 'reinstateMember', ['u1', 'u2'], admin)).status).toBe(200)
  expect((await call(AUTH, 'login', [{ email: 'ana@he4rt.dev', password: 'password' }])).status).toBe(200)
})

test('a staff demoted by the super admin loses the admin session at once', async () => {
  const marina = await loginAdmin('marina-duarte@he4rt.dev')
  const daniel = await loginAdmin('daniel@he4rt.dev')
  expect((await stateOf(marina)).adminSession?.userId).toBe('u8')
  expect((await call(USERS, 'setUserRole', ['u1', 'u8', 'member'], daniel)).status).toBe(200)
  expect((await stateOf(marina)).adminSession).toBeNull()
  expect((await call(USERS, 'deleteUser', ['u8', 'u4', 'Marina já não é da staff, sem efeito.'], marina)).status).toBe(401)
})

test('a project the author deleted leaves the member view, and granted achievements do not tell who granted them', async () => {
  const admin = await loginAdmin('daniel@he4rt.dev')
  const ana = await login('ana@he4rt.dev')
  expect((await stateOf(ana)).showcaseProjects.some((p) => p.id === 'sp3')).toBe(true)
  expect((await call(SHOWCASE, 'deleteShowcaseProject', ['u2', 'sp3'], ana)).status).toBe(200)
  expect((await stateOf(ana)).showcaseProjects.some((p) => p.id === 'sp3')).toBe(false)
  expect((await stateOf()).showcaseProjects.some((p) => p.id === 'sp3')).toBe(false)
  // The feedback stays archived: the staff still reads the project and its feedback.
  const staffView = await stateOf(admin)
  expect(staffView.showcaseProjects.find((p) => p.id === 'sp3')?.deletedAt).not.toBeNull()

  expect((await call(ACHIEVEMENTS, 'grantAchievement', ['u1', 'u10', 'maintainer', 'Mantém um repositório da organização.'], admin)).status).toBe(200)
  const visitor = await stateOf()
  expect(visitor.achievementGrants.find((g) => g.key === 'maintainer')).toMatchObject({ userId: 'u10', grantedBy: '' })
  expect(visitor.activityLog).toEqual([])
})
