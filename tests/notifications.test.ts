import '../server/runtime'
import { afterAll, beforeAll, beforeEach, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync } from 'node:fs'
import { resolve } from 'node:path'
import { db, seedState, type MockDb } from '@/mocks/db'
import { MockError } from '@/mocks/mock-action'
import { declineApplication } from '@/modules/panel-app/features/squads/squads/applications/actions'
import { readAllNotifications, readNotification } from '@/modules/panel-app/features/account/notifications/actions'

const NOTIFICATIONS = 'modules/panel-app/features/account/notifications/actions'
const AUTH = 'modules/panel-app/features/auth/actions'
let connection: typeof import('../server/database/connection')
let writeState: typeof import('../server/database/write-state').writeState
let api: ReturnType<typeof Bun.spawn>
let origin = ''
let passwords: MockDb['passwords']
const previousPath = process.env.DB_PATH

const mine = (userId: string) => db.get().notifications.filter((n) => n.notifiableId === userId)

beforeAll(async () => {
  mkdirSync(resolve('.amp/in/orb-backup'), { recursive: true })
  const directory = mkdtempSync(resolve('.amp/in/orb-backup/notifications-api-'))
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

test('a decision on an application notifies the applicant, and nobody else', async () => {
  const before = db.get().notifications.length
  await declineApplication('u6', 'a1', { feedback: 'Faltou base em Laravel para o checkout. Faça o curso da Basement e volte.' })
  const created = db.get().notifications.slice(before)
  expect(created).toHaveLength(1)
  expect(created[0]).toMatchObject({ notifiableId: 'u5', type: 'application-decided', readAt: null, data: { url: '/app/squads/applications' } })
  expect(created[0].data.title).toContain('recusada')
})

test('opening a notification marks it read; "Marcar todas como lidas" reads only the user\'s own', async () => {
  const unread = mine('u2').find((n) => !n.readAt)!
  await readNotification('u2', unread.id)
  expect(mine('u2').find((n) => n.id === unread.id)?.readAt).not.toBeNull()

  const others = db.get().notifications.filter((n) => n.notifiableId !== 'u2' && !n.readAt).map((n) => n.id)
  expect(others.length).toBeGreaterThan(0)
  await readAllNotifications('u2')
  expect(mine('u2').every((n) => n.readAt)).toBe(true)
  expect(db.get().notifications.filter((n) => others.includes(n.id)).every((n) => !n.readAt)).toBe(true)
})

test('a user cannot mark another user\'s notification', async () => {
  const lettys = mine('u10')[0]
  await expect(readNotification('u2', lettys.id)).rejects.toBeInstanceOf(MockError)
  expect(mine('u10')[0].readAt).toBe(lettys.readAt)
})

test('the API sends each user only their own notifications and refuses acting for someone else', async () => {
  const ana = await login('ana@he4rt.dev')
  const state = (await (await fetch(`${origin}/api/state`, { headers: { cookie: ana } })).json()) as MockDb
  expect(state.notifications.length).toBeGreaterThan(0)
  expect(state.notifications.every((n) => n.notifiableId === 'u2')).toBe(true)

  const visitor = (await (await fetch(`${origin}/api/state`)).json()) as MockDb
  expect(visitor.notifications).toEqual([])

  // The first parameter must be the signed-in user (403); Ana's id with Letícia's notification is a MockError (422).
  expect((await call(NOTIFICATIONS, 'readAllNotifications', ['u10'], ana)).status).toBe(403)
  const letty = seedState.notifications.find((n) => n.notifiableId === 'u10')!
  expect((await call(NOTIFICATIONS, 'readNotification', ['u2', letty.id], ana)).status).toBe(422)
})
