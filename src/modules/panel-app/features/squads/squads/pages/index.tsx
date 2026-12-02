import { Link } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { SquadCatalog } from '@/components/squads/squad-catalog'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { db, useDb } from '@/mocks/db'
import { entryTestClosed, inviteAccepted } from '@/mocks/github'
import { activeSquadIds, currentApplication } from '@/mocks/squads'
import { EntryJourney } from '../components/entry-journey'
import '../components/squad-page.css'

/**
 * The catalog of squads, inside the Hub. While the member is not in a squad, or has an application
 * on the way, the page first shows where they are in the entry and what to do next.
 */
export default function Index() {
  const state = useDb((s) => s)
  const userId = state.session?.userId ?? ''
  const active = activeSquadIds(state, userId)
  const app = currentApplication(state, userId)
  const onTheWay = app?.status === 'pending' || (app?.status === 'accepted' && app.githubInvite === 'pending')
  const showJourney = active.length === 0 || onTheWay
  const { run, error } = useActionRunner()
  const signIn = (id: string) => db.set((s) => ({ ...s, session: { userId: id } }))

  useDebugActions('Squads', [
    { label: 'Entrar como Ana (no squad)', run: () => signIn('u2') },
    { label: 'Entrar como Rafael (capitão)', run: () => signIn('u6') },
    { label: 'Entrar como Gustavo (PR aberto)', run: () => signIn('u11') },
    { label: 'Entrar como Pedro (candidatura pendente)', run: () => signIn('u5') },
    { label: 'Entrar como Letícia (recusada com retorno)', run: () => signIn('u10') },
    {
      label: 'Sem teste de entrada',
      description: 'Apaga o teste da conta atual.',
      run: () => db.set((s) => ({ ...s, entryTests: s.entryTests.filter((t) => t.userId !== userId) })),
    },
    { label: 'Staff faz o merge do meu PR', run: () => run(() => entryTestClosed(userId, true)) },
    {
      label: 'Capitão aceita minha candidatura',
      description: 'O que acceptApplication grava; a API não deixa o membro agir como o capitão.',
      run: () =>
        db.set((s) => ({
          ...s,
          applications: s.applications.map((a) =>
            a.id === app?.id && a.status === 'pending' ? { ...a, status: 'accepted' as const, githubInvite: 'pending' as const } : a,
          ),
        })),
    },
    { label: 'Convite do GitHub aceito', run: () => run(() => inviteAccepted(app?.id ?? 'nenhuma')) },
  ])

  return (
    <div className="squad-page">
      <PageHeader
        title="Squads"
        description="Veja os squads da comunidade e onde há candidaturas abertas."
        actions={
          <Button asChild variant="secondary">
            <Link to="/app/squads/applications">Minhas candidaturas</Link>
          </Button>
        }
      />
      {showJourney && <EntryJourney state={state} userId={userId} />}
      <SquadCatalog state={state} />
      {/* Only the debug shortcuts below fail here. */}
      <FormMessage tone="error">{error}</FormMessage>
    </div>
  )
}
