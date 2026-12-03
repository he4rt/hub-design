import type { Database } from 'bun:sqlite'

/**
 * Certifications left the account (03/12): there is one list, the trajectory's "Cursos e certificações".
 * Each certification becomes a public learning declared by the member, with its link, because a
 * validator's certifications always show; then the old table goes.
 */
export function migrateCertifications(database: Database) {
  if (!database.query("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'user_certifications'").get()) return
  const columns = database.query<{ name: string }, []>('PRAGMA table_info(learning_records)').all()
  database.transaction(() => {
    if (!columns.some((column) => column.name === 'url')) database.run('ALTER TABLE learning_records ADD COLUMN url TEXT')
    // A learning belongs to a member profile; an account without one gets it first.
    database.run('INSERT OR IGNORE INTO member_profiles (user_id) SELECT DISTINCT user_id FROM user_certifications')
    database.run(
      `INSERT OR IGNORE INTO learning_records (id, user_id, title, description, origin, completed_at, url, visibility)
       SELECT 'cert-' || id, user_id, name, 'Emitida por ' || issuer, 'member', year || '-01-01T00:00:00.000Z', url, 'public'
       FROM user_certifications ORDER BY user_id, position`,
    )
    database.run('DROP TABLE user_certifications')
  })()
}
