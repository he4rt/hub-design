import type { Database } from 'bun:sqlite'

/**
 * The captain's free-text responsibility of each participation left the model (03/12): the role says what
 * the person does, and the deliveries say what they did. Each text written goes to the squad log, as the
 * detail of the person's "Entrou no squad", so nothing is lost before the schema sync drops the column.
 */
export function migrateResponsibilities(database: Database) {
  const columns = database.query<{ name: string }, []>('PRAGMA table_info(squad_memberships)').all()
  if (!columns.some((column) => column.name === 'responsibilities')) return
  const rows = database
    .query<{ id: string; squad_id: string; project_id: string; user_id: string; responsibilities: string; joined_at: string; captain_id: string | null }, []>(
      `SELECT m.id, m.squad_id, m.project_id, m.user_id, m.responsibilities, m.joined_at, s.captain_id
       FROM squad_memberships m JOIN squads s ON s.id = m.squad_id
       WHERE trim(m.responsibilities) <> ''`,
    )
    .all()
  database.transaction(() => {
    for (const row of rows) {
      const text = row.responsibilities.trim()
      const joined = database
        .query<{ id: string; detail: string | null }, [string, string]>(
          "SELECT id, detail FROM squad_log_entries WHERE kind = 'member-joined' AND project_id = ? AND subject_id = ? ORDER BY at LIMIT 1",
        )
        .get(row.project_id, row.user_id)
      if (joined && !joined.detail) {
        database.query('UPDATE squad_log_entries SET detail = ? WHERE id = ?').run(text, joined.id)
      } else if (!joined) {
        database
          .query(
            "INSERT INTO squad_log_entries (id, squad_id, project_id, kind, actor_id, subject_id, detail, at) VALUES (?, ?, ?, 'member-joined', ?, ?, ?, ?)",
          )
          .run(`responsibility-${row.id}`, row.squad_id, row.project_id, row.captain_id ?? row.user_id, row.user_id, text, row.joined_at)
      } else if (joined.detail !== text) {
        database.query('UPDATE squad_log_entries SET detail = ? WHERE id = ?').run(`${joined.detail} ${text}`, joined.id)
      }
    }
  })()
}
