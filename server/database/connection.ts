import { Database } from 'bun:sqlite'
import { randomUUIDv7 } from 'bun'
import { readFileSync } from 'node:fs'
import { migrateGithub } from '../github-queue'
import { migrateCaptainExit } from './migrate-captain-exit'
import { migrateCertifications } from './migrate-certifications'
import { migrateFeed } from './migrate-feed'
import { migrateFeedRemoval } from './migrate-feed-removal'
import { migrateMural } from './migrate-mural'
import { migrateProfileAbout } from './migrate-profile-about'
import { migrateProfileCover } from './migrate-profile-cover'
import { migrateReactions } from './migrate-reactions'
import { migrateResponsibilities } from './migrate-responsibilities'
import { migrateSpokenLanguages } from './migrate-spoken-languages'

const DATABASE_PATH = process.env.DB_PATH ?? new URL('./hub.sqlite', import.meta.url).pathname
const SCHEMA_PATH = new URL('./schema.sql', import.meta.url).pathname

export type Row = Record<string, string | number | null>

function open(): Database {
  const database = new Database(DATABASE_PATH, { create: true, strict: true })
  database.run('PRAGMA journal_mode = WAL')
  database.run('PRAGMA foreign_keys = ON')
  database.run('PRAGMA busy_timeout = 5000')
  migrateGithub(database)
  // A fresh database has no tables yet: the seed creates them from the schema.
  if (database.query("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'users'").get()) {
    // Data migrations read old columns and values, so they run before the schema sync drops them.
    for (const migrate of [migrateProfileAbout, migrateFeed, migrateProfileCover, migrateFeedRemoval, migrateSpokenLanguages, migrateMural, migrateReactions, migrateResponsibilities, migrateCertifications, migrateValidationReview, migrateCaptainExit])
      migrate(database)
    migrateSchema(database)
    migrateNotices(database)
  }
  return database
}

/**
 * The review of the first validations was removed: one waiting for it goes back to its validator
 * as a draft, to be recorded without review. Runs before the schema drops the `in-review` status.
 */
function migrateValidationReview(database: Database) {
  const ddl = database.query<{ sql: string }, []>("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'validations'").get()?.sql ?? ''
  if (ddl.includes("'in-review'")) database.run("UPDATE validations SET status = 'draft' WHERE status = 'in-review'")
}

/**
 * The validation notices had their own table; they are now notifications of the bell, of type
 * `validation`, with the detail, the event key and the expiry in `data`. Runs after the schema sync,
 * which creates `notifications` and leaves the old table alone.
 */
function migrateNotices(database: Database) {
  if (!database.query("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'notices'").get()) return
  database.transaction(() => {
    database.run(`INSERT OR IGNORE INTO notifications (id, type, notifiable_id, data, read_at, created_at)
      SELECT id, 'validation', user_id,
        json_object('title', title, 'url', href, 'body', body, 'key', key), read_at, created_at
      FROM notices`)
    database.run(`UPDATE notifications SET data = json_set(data, '$.expiredAt', (SELECT expired_at FROM notices WHERE notices.id = notifications.id))
      WHERE id IN (SELECT id FROM notices WHERE expired_at IS NOT NULL)`)
    database.run('DROP TABLE notices')
  })()
}

/**
 * Values for NOT NULL columns a table gains without a default, read from the old row (`old`). Technical
 * IDs may derive from an existing key. Domain values must come from the member or staff: never infer
 * a consent, an approval or an area. Unknown stays null, as a pending decision.
 */
const BACKFILL: Record<string, Record<string, string>> = {
  // The free text the member sent with the request, the one answer the old form had.
  validator_applications: { mentoring: 'old.summary' },
  // The two decline fields and the captain's notes, joined into the one feedback, in the order the member read them.
  squad_applications: {
    decision_feedback: `nullif(trim(replace(replace(
      coalesce(old.decision_reason, '') || char(10) || char(10) || coalesce(old.decision_next_steps, '') || char(10) || char(10) ||
      coalesce('Pontos fortes: ' || old.notes_strengths, '') || char(10) || char(10) || coalesce('Pontos de melhoria: ' || old.notes_improvements, ''),
      char(10) || char(10) || char(10) || char(10), char(10) || char(10)), char(10) || char(10) || char(10) || char(10), char(10) || char(10)),
      char(10)), '')`,
  },
  // The old key was (project_id, position), with position 0 or 1. Its encoding is unique and repeatable.
  // Used only when the id column is absent; existing IDs and feedback references are copied unchanged.
  showcase_help_requests: { id: "'legacy-showcase-help:' || old.project_id || ':' || old.position" },
}

/**
 * Columns the schema dropped, each with where its data went. A rebuild refuses to drop any other
 * column that still exists, so no data leaves the database without a decision written here.
 */
const DROPPED: Record<string, Record<string, string>> = {
  validator_applications: {
    summary: 'BACKFILL: mentoring',
    // The old "show my employer" choice does not cover certifications nor the new terms; the request
    // keeps employer_consent_at null and cannot be approved until the member consents again.
    show_employer: 'replaced by employer_consent_at, left null',
  },
  // A pending application with notes keeps them in decision_feedback; the member reads them with the decision.
  squad_applications: {
    decision_reason: 'BACKFILL: decision_feedback',
    decision_next_steps: 'BACKFILL: decision_feedback',
    notes_strengths: 'BACKFILL: decision_feedback',
    notes_improvements: 'BACKFILL: decision_feedback',
    notes_author_id: 'the captain who decides signs the feedback (decided_by)',
    notes_updated_at: 'replaced by decided_at',
    second_role: 'MVP has one role per application (03/12); old applications count by their main role',
  },
  // The announced exit day and the invitation's start day left the model (04/12): the captain leaves at once now.
  squads: { captain_leaves_at: 'the notice of an exit with a date was dropped by migrateCaptainExit; the captain stays' },
  squad_captain_invitations: { starts_on: 'the exit day is gone: the captain leaves at once; scheduled invitations went back to pending' },
  squad_memberships: {
    responsibilities: 'moved to the squad log by migrateResponsibilities, as the detail of "Entrou no squad"',
    // The automatic notice had no text nor author; the captain now writes the message (inactivity_message*).
    inactivity_notice_at: 'replaced by the captain\'s message (inactivity_message_at), left null',
  },
  // Job title and company always show on validations (PRODUCT.md); the old opt-out has no use.
  validators: { show_employer: 'always shown now' },
  // The review of a new validator's first validations was removed (P15); its outcome is not read anymore.
  validations: {
    review_reviewer_id: 'review step removed',
    review_decision: 'review step removed',
    review_note: 'review step removed',
    reviewed_at: 'review step removed',
  },
}

/**
 * Brings an existing database to schema.sql without losing rows, as Laravel migrations would: creates
 * the tables it lacks, and rebuilds a table whose definition changed (columns added or dropped, a new
 * CHECK), copying every row.
 */
function migrateSchema(database: Database) {
  const tablesOf = (db: Database) =>
    db.query<{ name: string; sql: string }, []>("SELECT name, sql FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()
  const existing = new Map(tablesOf(database).map((t) => [t.name, t.sql]))
  const canonical = new Database(':memory:')
  canonical.run(readFileSync(SCHEMA_PATH, 'utf8'))
  const columnsOf = (db: Database, table: string) => db.query<{ name: string; notnull: number; dflt_value: string | null }, []>(`PRAGMA table_info("${table}")`).all()
  // ALTER TABLE rewrites the name as "name"; compare from the column list on.
  const body = (ddl: string) => ddl.slice(ddl.indexOf('('))
  database.run('PRAGMA foreign_keys = OFF')
  try {
    database.transaction(() => {
      for (const { name, sql: ddl } of tablesOf(canonical)) {
        const current = existing.get(name)
        if (!current) {
          database.run(ddl)
          continue
        }
        if (body(current) === body(ddl)) continue
        const old = new Set(columnsOf(database, name).map((c) => c.name))
        const kept = new Set(columnsOf(canonical, name).map((c) => c.name))
        const lost = [...old].filter((c) => !kept.has(c) && !DROPPED[name]?.[c])
        if (lost.length) throw new Error(`Migração: ${name} perderia ${lost.join(', ')}; migre os dados antes e declare em DROPPED.`)
        const copied = columnsOf(canonical, name).flatMap((c) => {
          if (old.has(c.name)) return [[c.name, `old."${c.name}"`]]
          const fill = BACKFILL[name]?.[c.name]
          if (fill) return [[c.name, fill]]
          if (c.notnull && c.dflt_value === null) throw new Error(`Migração: ${name}.${c.name} é NOT NULL sem default; adicione-a em BACKFILL.`)
          return []
        })
        const next = `${name}__next`
        database.run(`CREATE TABLE "${next}" ${body(ddl)}`)
        database.run(`INSERT INTO "${next}" (${copied.map(([c]) => `"${c}"`).join(', ')}) SELECT ${copied.map(([, e]) => e).join(', ')} FROM "${name}" AS old`)
        database.run(`DROP TABLE "${name}"`)
        database.run(`ALTER TABLE "${next}" RENAME TO "${name}"`)
      }
      // A rebuilt table loses its indexes; create every index the schema declares.
      for (const { sql: ddl } of canonical.query<{ sql: string }, []>("SELECT sql FROM sqlite_master WHERE type = 'index' AND sql IS NOT NULL").all())
        database.run(ddl.replace(/^CREATE (UNIQUE )?INDEX /, 'CREATE $1INDEX IF NOT EXISTS '))
      const broken = database.query('PRAGMA foreign_key_check').all()
      if (broken.length > 0) throw new Error(`Migração quebrou chaves estrangeiras: ${JSON.stringify(broken.slice(0, 3))}`)
    })()
  } finally {
    database.run('PRAGMA foreign_keys = ON')
    canonical.close()
  }
}

/** The single SQLite connection. Foreign keys are off by default in SQLite, so turn them on. */
export const sql = open()

/** Drops every table and runs the schema again, like `php artisan migrate:fresh`. */
export function migrateFresh() {
  sql.run('PRAGMA foreign_keys = OFF')
  const tables = sql.query<{ name: string }, []>("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()
  for (const { name } of tables) sql.run(`DROP TABLE "${name}"`)
  sql.run(readFileSync(SCHEMA_PATH, 'utf8'))
  migrateGithub(sql)
  sql.run('PRAGMA foreign_keys = ON')
}

/** Tables that hold the model; the session tables are kept when the model is rewritten. */
const SESSION_TABLES = ['sessions', 'pending_social_identities', 'login_attempts', 'github_jobs', 'github_resources', 'github_identities', 'action_receipts']

/**
 * Replaces every model row in one transaction, then checks every foreign key before committing.
 * Foreign keys are off meanwhile, so deleting users does not cascade to their sessions.
 */
export function replaceRows(write: () => void) {
  sql.run('PRAGMA foreign_keys = OFF')
  try {
    transaction(() => {
      const tables = sql
        .query<{ name: string }, []>("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
        .all()
        .filter(({ name }) => !SESSION_TABLES.includes(name))
      for (const { name } of tables) sql.run(`DELETE FROM "${name}"`)
      write()
      sql.run('DELETE FROM sessions WHERE user_id IS NOT NULL AND user_id NOT IN (SELECT id FROM users)')
      const broken = sql.query('PRAGMA foreign_key_check').all()
      if (broken.length > 0) throw new Error(`Chave estrangeira quebrada: ${JSON.stringify(broken.slice(0, 3))}`)
    })
  } finally {
    sql.run('PRAGMA foreign_keys = ON')
  }
}

export function hasSchema(): boolean {
  return !!sql.query("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'users'").get()
}

/** Inserts one row; keys are column names. */
export function insert(table: string, row: Record<string, unknown>) {
  const columns = Object.keys(row)
  sql
    .query(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map((c) => `$${c}`).join(', ')})`)
    .run(Object.fromEntries(columns.map((c) => [c, toSql(row[c])])) as Row)
}

export function update(table: string, where: Record<string, unknown>, values: Record<string, unknown>) {
  const set = Object.keys(values).map((c) => `${c} = $set_${c}`)
  const conditions = Object.keys(where).map((c) => `${c} = $where_${c}`)
  sql.query(`UPDATE ${table} SET ${set.join(', ')} WHERE ${conditions.join(' AND ')}`).run({
    ...Object.fromEntries(Object.entries(values).map(([c, v]) => [`set_${c}`, toSql(v)])),
    ...Object.fromEntries(Object.entries(where).map(([c, v]) => [`where_${c}`, toSql(v)])),
  } as Row)
}

/** Runs a query and returns every row. */
export function all<T = Row>(query: string, params: Record<string, unknown> = {}): T[] {
  return sql.query(query).all(params as Row) as T[]
}

export function first<T = Row>(query: string, params: Record<string, unknown> = {}): T | undefined {
  return (sql.query(query).get(params as Row) as T | null) ?? undefined
}

export function transaction<T>(work: () => T): T {
  return sql.transaction(work)()
}

/** Short random id for new rows, like the prototype's `newId()`. */
export function newId(): string {
  return randomUUIDv7().replaceAll('-', '').slice(-12)
}

export function now(): string {
  return new Date().toISOString()
}

function toSql(value: unknown): string | number | null {
  if (value === undefined || value === null) return null
  if (typeof value === 'boolean') return value ? 1 : 0
  if (typeof value === 'string' || typeof value === 'number') return value
  return JSON.stringify(value)
}
