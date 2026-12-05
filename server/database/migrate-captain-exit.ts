import type { Database } from 'bun:sqlite'

/**
 * The captain's exit with a date ("aviso de saída") was replaced on 04/12 by an exit at once, with a succession.
 * Runs before the schema sync drops `squads.captain_leaves_at` and `squad_captain_invitations.starts_on`:
 * - a captain with an announced day stays captain (the notice is forgotten) and can leave now by the new rule;
 * - an invitation scheduled for that day (accepted, waiting) goes back to pending, so the person is asked again;
 * - the two rules that no longer exist lose their value; their changes stay in the history.
 */
export function migrateCaptainExit(database: Database) {
  const columns = (table: string) => database.query<{ name: string }, []>(`PRAGMA table_info(${table})`).all().map((c) => c.name)
  database.transaction(() => {
    if (columns('squad_captain_invitations').includes('starts_on')) {
      database.run("UPDATE squad_captain_invitations SET status = 'pending', decided_at = NULL WHERE status = 'scheduled'")
    }
    if (columns('squad_rules').length > 0) database.run("DELETE FROM squad_rules WHERE key IN ('captain_exit_notice_days', 'inactivity_repeat_days')")
  })()
}
