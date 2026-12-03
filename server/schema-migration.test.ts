import { test, expect } from 'bun:test'
import { Database } from 'bun:sqlite'
import { mkdirSync, rmSync } from 'node:fs'
import { migrateResponsibilities } from './database/migrate-responsibilities'

/**
 * A database created before Validators must open with the current code and keep its rows: the API
 * used to answer 500 (`no such table: user_certifications`) until the database was recreated.
 * The connection opens on import, so the check runs in a child process with its own DB_PATH.
 */
if (process.env.HUB_SCHEMA_MIGRATION_CHILD !== '1') test('opens a database from before Validators without losing rows', async () => {
  mkdirSync('.amp/in/orb-backup', { recursive: true })
  const path = `${process.cwd()}/.amp/in/orb-backup/schema-migration-${process.pid}.sqlite`
  const env = { ...process.env, DB_PATH: path, HUB_SCHEMA_MIGRATION_CHILD: '1' }
  const run = async (step: string) => {
    const child = Bun.spawn([process.execPath, import.meta.path, step], { env, stdout: 'pipe', stderr: 'pipe' })
    const [stdout, stderr, code] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited])
    expect(code, stderr).toBe(0)
    return stdout
  }
  try {
    await run('seed')
    downgrade(path)
    const before = snapshot(path)
    expect(await run('check')).toContain('SCHEMA_MIGRATION_OK')
    expectPreserved(before, snapshot(path))
    expect(await run('write')).toContain('SCHEMA_MIGRATION_OK')
    // A second start finds nothing to migrate and keeps the rows the first one wrote.
    expect(await run('reopen')).toContain('SCHEMA_MIGRATION_OK')
  } finally {
    for (const suffix of ['', '-wal', '-shm']) rmSync(path + suffix, { force: true })
  }
}, 120_000)

if (process.env.HUB_SCHEMA_MIGRATION_CHILD !== '1') test('refuses to drop a column whose data no migration moved, and leaves the database as it was', async () => {
  mkdirSync('.amp/in/orb-backup', { recursive: true })
  const path = `${process.cwd()}/.amp/in/orb-backup/schema-migration-lossy-${process.pid}.sqlite`
  const env = { ...process.env, DB_PATH: path, HUB_SCHEMA_MIGRATION_CHILD: '1' }
  const spawn = async (step: string) => {
    const child = Bun.spawn([process.execPath, import.meta.path, step], { env, stdout: 'pipe', stderr: 'pipe' })
    const [stderr, code] = await Promise.all([new Response(child.stderr).text(), child.exited])
    return { stderr, code }
  }
  try {
    expect((await spawn('seed')).code).toBe(0)
    const db = new Database(path)
    db.run('ALTER TABLE validators ADD COLUMN legacy_note TEXT')
    db.run("UPDATE validators SET legacy_note = 'nota antiga'")
    db.close()
    const before = snapshot(path)
    const { stderr, code } = await spawn('check')
    expect(code).not.toBe(0)
    expect(stderr).toContain('validators perderia legacy_note')
    // The migration ran in one transaction: nothing changed, the note is still there.
    expect(snapshot(path)).toEqual(before)
  } finally {
    for (const suffix of ['', '-wal', '-shm']) rmSync(path + suffix, { force: true })
  }
}, 120_000)

if (process.env.HUB_SCHEMA_MIGRATION_CHILD !== '1') test('moves each written responsibility to the squad log before the column is dropped', () => {
  const db = new Database(':memory:')
  db.run('CREATE TABLE squads (id TEXT PRIMARY KEY, captain_id TEXT)')
  db.run('CREATE TABLE squad_memberships (id TEXT, squad_id TEXT, project_id TEXT, user_id TEXT, responsibilities TEXT NOT NULL, joined_at TEXT)')
  db.run('CREATE TABLE squad_log_entries (id TEXT PRIMARY KEY, squad_id TEXT, project_id TEXT, kind TEXT, actor_id TEXT, subject_id TEXT, detail TEXT, reason TEXT, at TEXT)')
  db.run("INSERT INTO squads VALUES ('s1', 'u6')")
  db.run(`INSERT INTO squad_memberships VALUES
    ('m-empty', 's1', 'p1', 'u2', 'Cálculo de frete.', '2026-09-05'),
    ('m-none', 's1', 'p1', 'u7', 'Cupons de desconto.', '2026-09-08'),
    ('m-other', 's1', 'p1', 'u3', 'Busca.', '2026-09-09'),
    ('m-blank', 's1', 'p1', 'u4', '  ', '2026-09-10')`)
  db.run(`INSERT INTO squad_log_entries (id, squad_id, project_id, kind, actor_id, subject_id, detail, at) VALUES
    ('l-empty', 's1', 'p1', 'member-joined', 'u6', 'u2', NULL, '2026-09-05'),
    ('l-other', 's1', 'p1', 'member-joined', 'u6', 'u3', 'Veio do squad Agenda.', '2026-09-09'),
    ('l-left', 's1', 'p1', 'member-left', 'u7', 'u7', NULL, '2026-10-01')`)
  migrateResponsibilities(db)
  const joined = Object.fromEntries((db.query("SELECT subject_id, detail, actor_id FROM squad_log_entries WHERE kind = 'member-joined'").all() as { subject_id: string; detail: string; actor_id: string }[]).map((r) => [r.subject_id, r]))
  expect(joined.u2.detail).toBe('Cálculo de frete.')
  // No "Entrou no squad" yet: one is created, by the captain, so the text is not lost.
  expect(joined.u7).toEqual({ subject_id: 'u7', detail: 'Cupons de desconto.', actor_id: 'u6' })
  // An existing detail is kept, with the responsibility after it.
  expect(joined.u3.detail).toBe('Veio do squad Agenda. Busca.')
  expect(joined.u4).toBeUndefined()
  expect((db.query("SELECT detail FROM squad_log_entries WHERE id = 'l-left'").get() as { detail: null }).detail).toBeNull()
})

type Snapshot = Record<string, { columns: string[]; rows: Record<string, unknown>[] }>

function snapshot(path: string): Snapshot {
  const db = new Database(path, { readonly: true })
  const tables = (db.query("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all() as { name: string }[]).map((t) => t.name)
  const result = Object.fromEntries(tables.map((t) => [t, {
    columns: (db.query(`PRAGMA table_info("${t}")`).all() as { name: string }[]).map((c) => c.name),
    rows: db.query(`SELECT * FROM "${t}"`).all() as Record<string, unknown>[],
  }]))
  db.close()
  return result
}

/**
 * Every table keeps every row, and every value of every column the schema kept is the same; only the
 * dropped columns declared in DROPPED may be gone. A row count alone would not catch a wrong copy.
 */
function expectPreserved(before: Snapshot, after: Snapshot) {
  const declaredDrops: Record<string, string[]> = { validator_applications: ['summary', 'show_employer'] }
  for (const [table, old] of Object.entries(before)) {
    const now = after[table]
    expect(now, table).toBeDefined()
    expect(old.columns.filter((c) => !now.columns.includes(c)), table).toEqual(declaredDrops[table] ?? [])
    const common = old.columns.filter((c) => now.columns.includes(c))
    const project = (rows: Record<string, unknown>[]) => rows.map((r) => JSON.stringify(common.map((c) => r[c]))).sort()
    expect(project(now.rows), table).toEqual(project(old.rows))
  }
  // The dropped summary is the request's mentoring text now.
  const summary = before.validator_applications.rows.find((r) => r.id === 'old-app')!.summary
  expect(after.validator_applications.rows.find((r) => r.id === 'old-app')!.mentoring).toBe(summary)
}

if (import.meta.main && process.env.HUB_SCHEMA_MIGRATION_CHILD === '1') await child(process.argv[2])

/** Puts the validation tables back as they were before Validators, with rows in the old shape. */
function downgrade(path: string) {
  const db = new Database(path)
  db.run('PRAGMA foreign_keys = OFF')
  db.transaction(() => {
    for (const table of ['user_certifications', 'validator_approved_areas', 'validation_request_declines', 'validation_request_contributions', 'validation_request_topics']) db.run(`DROP TABLE ${table}`)
    for (const column of ['feedback_area', 'contribution', 'feedback_question', 'feedback_reference']) db.run(`ALTER TABLE validation_requests DROP COLUMN ${column}`)
    db.run('ALTER TABLE validations DROP COLUMN read_at')
    db.run('ALTER TABLE validations DROP COLUMN answer')
    db.run('DROP TABLE validator_application_links')
    db.run('DROP TABLE validator_applications')
    db.run(`CREATE TABLE validator_applications (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users (id), summary TEXT NOT NULL, job_title TEXT NOT NULL,
  company TEXT NOT NULL, show_employer INTEGER NOT NULL CHECK (show_employer IN (0, 1)),
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'declined')), decision_reason TEXT,
  decided_by TEXT REFERENCES users (id), decided_at TEXT, created_at TEXT NOT NULL
)`)
    db.run(`CREATE TABLE validator_application_links (
  application_id TEXT NOT NULL REFERENCES validator_applications (id) ON DELETE CASCADE, url TEXT NOT NULL,
  position INTEGER NOT NULL, PRIMARY KEY (application_id, url)
)`)
    // The member had chosen to hide the employer: nothing may turn that into consent.
    db.run(`INSERT INTO validator_applications VALUES ('old-app', 'u10', 'Revisei PRs de dois squads como mantenedora.', 'Dev', 'Exemplo', 0, 'pending', NULL, NULL, NULL, '2026-11-11T12:00:00Z')`)
    db.run('ALTER TABLE validators RENAME TO validators_current')
    db.run(`CREATE TABLE validators (
  user_id TEXT PRIMARY KEY REFERENCES users (id), approved_at TEXT NOT NULL, job_title TEXT NOT NULL, company TEXT NOT NULL,
  show_employer INTEGER NOT NULL CHECK (show_employer IN (0, 1)), suspension_reason TEXT, suspended_by TEXT REFERENCES users (id),
  suspended_at TEXT, last_assigned_at TEXT
)`)
    db.run('INSERT INTO validators SELECT user_id, approved_at, job_title, company, show_employer, suspension_reason, suspended_by, suspended_at, last_assigned_at FROM validators_current')
    db.run('DROP TABLE validators_current')
    // The old status CHECK had no 'offered'.
    db.run("UPDATE validation_requests SET status = 'queued', validator_id = NULL WHERE status = 'offered'")
    const ddl = (db.query("SELECT sql FROM sqlite_master WHERE name = 'validation_requests'").get() as { sql: string }).sql
    db.run('ALTER TABLE validation_requests RENAME TO validation_requests_current')
    db.run(ddl.replace("'queued', 'offered',", "'queued',").replace(/\n\s*offered_at TEXT,/, ''))
    const columns = (db.query('PRAGMA table_info(validation_requests)').all() as { name: string }[]).map((c) => c.name).join(', ')
    db.run(`INSERT INTO validation_requests SELECT ${columns} FROM validation_requests_current`)
    db.run('DROP TABLE validation_requests_current')
  })()
  db.close()
}

async function child(step: string) {
  await import('./runtime')
  if (step === 'seed') return (await import('./database/seed')).seed()
  const { replaceRows } = await import('./database/connection')
  const { readState } = await import('./database/read-state')
  const { writeState } = await import('./database/write-state')
  const { approvalBlocker, isEligible } = await import('@/mocks/validation')
  const state = readState()
  const app = state.validatorApplications.find((a) => a.id === 'old-app')
  if (step === 'check') {
    if (state.validations.some((v) => v.answer !== undefined)) throw new Error('invented answer in old validation')
    // No specialty and no consent were ever given: they stay unknown, and the staff cannot approve it.
    if (app?.mentoring !== 'Revisei PRs de dois squads como mantenedora.') throw new Error(`summary lost: ${JSON.stringify(app)}`)
    if (app.primaryArea !== null || app.employerConsentAt !== null) throw new Error(`invented specialty or consent: ${JSON.stringify(app)}`)
    if (!approvalBlocker(app)) throw new Error('a request without specialty or consent can be approved')
    // Validators enabled before the specialty keep no area until the staff decides one, and get no offers.
    if (state.validators.length !== 2) throw new Error(`validators: ${state.validators.length}`)
    const queued = { ...state.validationRequests[0], status: 'queued' as const, validatorId: null, memberId: 'u2' }
    for (const v of state.validators) {
      if (v.primaryArea !== null || v.approvedAreas.length !== 0) throw new Error(`invented area: ${JSON.stringify(v)}`)
      if (isEligible(state, v.userId, queued)) throw new Error(`${v.userId} gets offers without an approved area`)
    }
  } else if (step === 'write') {    // Writing the whole state back needs the new columns, tables and CHECK.
    state.validations[0].answer = 'Resposta explícita à dúvida, diferente do contexto original.'
    state.validationRequests.push({
      ...state.validationRequests[0],
      id: 'offered-request',
      status: 'offered',
      validatorId: 'u9',
      offeredAt: '2026-12-01T12:00:00Z',
      assignedAt: null,
      supersedesId: null,
      conflicts: [],
      declines: [{ validatorId: 'u1', reason: 'no-time', note: '', at: '2026-12-01T11:00:00Z' }],
    })
    replaceRows(() => writeState(state))
  } else {
    if (state.validations[0].answer !== 'Resposta explícita à dúvida, diferente do contexto original.') throw new Error('answer lost on reopening')
    const offered = state.validationRequests.find((r) => r.status === 'offered')
    if (offered?.declines?.[0]?.reason !== 'no-time' || app?.employerConsentAt !== null) throw new Error(`write lost: ${JSON.stringify(offered)}`)
  }
  console.log('SCHEMA_MIGRATION_OK')
}
