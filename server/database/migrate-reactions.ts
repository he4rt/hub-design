import type { Database } from 'bun:sqlite'
import { readFileSync } from 'node:fs'

/**
 * The illustrated reactions replace the old types without resetting the database. The Feed keeps
 * one reaction per old one; the Mural drops the two it no longer has ("Adorei!", "Quero saber mais!").
 */
const TABLES = [
  { table: 'feed_post_reactions', old: 'helped', map: { helped: 'learned', 'learning-too': 'support', 'want-to-learn': 'liked', inspiring: 'inspiring' } },
  { table: 'mural_post_reactions', old: 'excited', map: { excited: 'hype', surprised: 'wow', celebrate: 'achievement' } },
]

export function migrateReactions(database: Database) {
  const schema = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8')
  for (const { table, old, map } of TABLES) {
    const current = database.query<{ sql: string }, [string]>("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = ?").get(table)
    if (!current?.sql.includes(`'${old}'`)) continue
    const ddl = schema.match(new RegExp(`CREATE TABLE ${table} \\([\\s\\S]*?\\n\\);`))![0]
    const cases = Object.entries(map).map(([from, to]) => `WHEN '${from}' THEN '${to}'`).join(' ')
    database.transaction(() => {
      database.run(`ALTER TABLE ${table} RENAME TO ${table}_old`)
      database.run(ddl)
      database.run(`INSERT OR IGNORE INTO ${table} (post_id, user_id, type, created_at)
        SELECT post_id, user_id, CASE type ${cases} END, created_at FROM ${table}_old WHERE type IN (${Object.keys(map).map((k) => `'${k}'`).join(', ')})`)
      database.run(`DROP TABLE ${table}_old`)
    })()
  }
}
