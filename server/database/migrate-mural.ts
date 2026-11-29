import type { Database } from 'bun:sqlite'
import { readFileSync } from 'node:fs'

const TABLES = ['mural_posts', 'mural_post_revisions', 'mural_post_reactions', 'mural_reads', 'mural_notification_opt_outs']

/**
 * The Feed's announcements become notices of the Mural da He4rt, without resetting the database:
 * creates the mural tables and moves each announcement, pin included, signed by the same staff member.
 */
export function migrateMural(database: Database) {
  const schema = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8')
  database.transaction(() => {
    for (const table of TABLES) {
      const ddl = schema.match(new RegExp(`CREATE TABLE ${table} \\([\\s\\S]*?\\n\\);`))?.[0]
      if (ddl) database.run(ddl.replace('CREATE TABLE ', 'CREATE TABLE IF NOT EXISTS '))
    }
    if (database.query('PRAGMA table_info(feed_announcements)').all().length === 0) return
    database.run(`INSERT OR IGNORE INTO mural_posts (id, kind, title, body, pinned_at, created_by, created_at, published_by, publish_at)
      SELECT id, 'notice', title, body, pinned_at, author_id, created_at, author_id, created_at FROM feed_announcements`)
    database.run('DROP TABLE feed_announcements')
  })()
}
