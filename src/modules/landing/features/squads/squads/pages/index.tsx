import { PageHeader } from '@/components/page-header'
import { SquadCatalog } from '@/components/squads/squad-catalog'
import { useDebugActions } from '@/debug/use-debug-actions'
import { db, useDb } from '@/mocks/db'
import './show.css'

/** Every squad of the community, open to visitors: the ones with open applications first, the inactive ones last. */
export default function Index() {
  const state = useDb((s) => s)

  useDebugActions('Squads', [
    { label: 'Ver como visitante', run: () => db.set((s) => ({ ...s, session: null })) },
    {
      label: 'Deixar todos os squads inativos',
      run: () => db.set((s) => ({ ...s, squads: s.squads.map((sq) => ({ ...sq, status: 'inactive' as const })) })),
    },
    { label: 'Esvaziar a lista', run: () => db.set((s) => ({ ...s, squads: [] })) },
  ])

  return (
    <main className="squad-show">
      <PageHeader title="Squads" description="Escolha um squad e veja onde há candidaturas abertas." />
      <SquadCatalog state={state} publicPage />
    </main>
  )
}
