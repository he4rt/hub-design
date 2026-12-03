import { Navigate } from 'react-router'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { PastProjects } from '@/components/squads/past-projects'
import { SquadCrest } from '@/components/squads/squad-crest'
import { SquadLog } from '@/components/squads/squad-log'
import { StateChip } from '@/components/state-chip'
import { useDebugActions } from '@/debug/use-debug-actions'
import { db } from '@/mocks/db'
import { SquadTabs } from '../components/squad-tabs'
import { useSquadPage } from '../hooks/use-squad-page'
import '../components/squad-page.css'
import './show.css'

/** The "Histórico" tab of Meu squad: the squad's past projects and its log, for everyone in the squad. */
export default function History() {
  const { state, squad, manager, member } = useSquadPage()

  useDebugActions('Histórico do squad', [
    { label: 'Entrar como Ana (membro)', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' } })) },
    { label: 'Entrar como Rafael (capitão)', run: () => db.set((s) => ({ ...s, session: { userId: 'u6' } })) },
    {
      label: 'Esvaziar o histórico deste squad',
      run: () => db.set((s) => ({ ...s, squadLog: s.squadLog.filter((e) => e.squadId !== squad?.id) })),
    },
  ])

  if (!squad) return <NotFound />
  if (!member && !manager) return <Navigate to={`/squads/${squad.slug}`} replace />

  const log = state.squadLog.filter((e) => e.squadId === squad.id)
  const pastProjects = state.projects
    .filter((p) => p.squadId === squad.id && p.status === 'ended')
    .sort((a, b) => (b.endedAt ?? '').localeCompare(a.endedAt ?? ''))

  return (
    <div className="squad-page">
      <div className="squad-page__head">
        <PageHeader
          kind="Meu squad"
          title={squad.name}
          description={squad.description}
          status={
            <>
              {squad.crest && <SquadCrest crest={squad.crest} size="sm" />}
              <StateChip entity="squad" state={squad.status} />
            </>
          }
        />
        <SquadTabs squad={squad} />
      </div>

      <main className="my-squad__main">
        {pastProjects.length > 0 && (
          <section className="my-squad__section" aria-labelledby="past-title">
            <h2 id="past-title">Projetos anteriores</h2>
            <PastProjects squadSlug={squad.slug} projects={pastProjects} memberships={state.memberships} users={state.users} log={state.squadLog} />
          </section>
        )}
        <section className="my-squad__section" aria-labelledby="log-title">
          <h2 id="log-title">Histórico</h2>
          {log.length === 0 ? (
            <p className="squad-page__muted">Nada registrado ainda.</p>
          ) : (
            <SquadLog entries={log} projects={state.projects} users={state.users} />
          )}
        </section>
      </main>
    </div>
  )
}
