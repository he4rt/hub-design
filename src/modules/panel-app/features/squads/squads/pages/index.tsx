import { Link } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/page-header'
import { SquadCatalog } from '@/components/squads/squad-catalog'
import { Card } from '@/components/ui/card'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { db, useDb } from '@/mocks/db'
import { entryTestClosed, inviteAccepted } from '@/mocks/github'
import { activeSquadIds, currentApplication, INACTIVITY_REASON, myCaptainInvitations } from '@/mocks/squads'
import { ExploreTabs } from '@/modules/panel-app/components/explore-tabs'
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
  // The captain did not carry this person to the next project: the project ended for them, with a feedback.
  const notCarried = state.memberships
    .filter((m) => m.userId === userId && m.nextProjectId && m.exitFeedback)
    .sort((a, b) => (b.leftAt ?? '').localeCompare(a.leftAt ?? ''))[0]
  const endedProject = state.projects.find((p) => p.id === notCarried?.projectId)
  const nextProject = state.projects.find((p) => p.id === notCarried?.nextProjectId)
  const nextSquad = state.squads.find((s) => s.id === nextProject?.squadId)
  // The captain freed this person's seat after days without activity: they read why, privately, here.
  const freed = state.memberships
    .filter((m) => m.userId === userId && m.leftReason === INACTIVITY_REASON && m.exitFeedback)
    .sort((a, b) => (b.leftAt ?? '').localeCompare(a.leftAt ?? ''))[0]
  const freedSquad = state.squads.find((s) => s.id === freed?.squadId)
  // A captain invitation is answered in Meu squad of the invited squad; this points there from anywhere.
  const invitedSquads = myCaptainInvitations(state, userId).flatMap((i) => state.squads.filter((sq) => sq.id === i.squadId))

  useDebugActions('Explorar squads', [
    { label: 'Entrar como Ana (no squad)', run: () => signIn('u2') },
    { label: 'Entrar como Rafael (capitão)', run: () => signIn('u6') },
    { label: 'Entrar como Gustavo (PR aberto)', run: () => signIn('u11') },
    { label: 'Entrar como Pedro (candidatura pendente)', run: () => signIn('u5') },
    { label: 'Entrar como Letícia (recusada com retorno)', run: () => signIn('u10') },
    {
      label: 'Sem GitHub vinculado',
      description: 'Tira o GitHub da conta atual.',
      run: () =>
        db.set((s) => ({
          ...s,
          users: s.users.map((u) => (u.id === userId ? { ...u, linkedAccounts: u.linkedAccounts.filter((a) => a.provider !== 'github') } : u)),
        })),
    },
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
    {
      label: 'Não segui para o projeto novo (com retorno)',
      description: 'Marca a última participação encerrada como não levada para o projeto ativo do squad.',
      run: () =>
        db.set((s) => {
          const last = s.memberships.filter((m) => m.userId === userId && m.leftAt).sort((a, b) => (b.leftAt ?? '').localeCompare(a.leftAt ?? ''))[0]
          const next = s.projects.find((p) => p.squadId === last?.squadId && p.status !== 'ended') ?? s.projects.find((p) => p.status === 'active')
          return {
            ...s,
            memberships: s.memberships.map((m) =>
              m.id === last?.id ? { ...m, nextProjectId: next?.id ?? null, exitFeedback: 'Suas entregas no checkout foram sólidas; o próximo projeto precisa de outra função.' } : m,
            ),
          }
        }),
    },
  ])

  return (
    <div className="squad-page">
      <ExploreTabs>
        <PageHeader title="Explorar squads" description="Veja os squads da comunidade e onde há candidaturas abertas." />
      </ExploreTabs>
      {invitedSquads.map((sq) => (
        <Card key={sq.id} className="squad-page__not-carried" aria-label="Convite para capitão">
          <p>A staff convidou você para ser capitão do {sq.name}.</p>
          <div className="squad-page__actions">
            <Button asChild size="sm">
              <Link to={`/app/squads/${sq.slug}`}>Ver o convite</Link>
            </Button>
          </div>
        </Card>
      ))}
      {freed && freedSquad && active.length === 0 && (
        <Card className="squad-page__not-carried" aria-label="Lugar livre">
          <p>Seu lugar no {freedSquad.name} ficou livre. O que você fez continua no seu histórico.</p>
          <p className="squad-page__muted">Retorno do capitão: {freed.exitFeedback}</p>
        </Card>
      )}
      {notCarried && endedProject && nextProject && active.length === 0 && (
        <Card className="squad-page__not-carried" aria-label="Projeto encerrado">
          <p>
            O {endedProject.name} terminou. Você pode se candidatar ao {nextProject.name}.
          </p>
          <p className="squad-page__muted">Retorno do capitão: {notCarried.exitFeedback}</p>
          {nextSquad && (
            <div className="squad-page__actions">
              <Button asChild variant="secondary" size="sm">
                <Link to={`/squads/${nextSquad.slug}`}>Ver o {nextProject.name}</Link>
              </Button>
            </div>
          )}
        </Card>
      )}
      {showJourney && <EntryJourney state={state} userId={userId} />}
      <SquadCatalog state={state} />
      {/* Only the debug shortcuts below fail here. */}
      <FormMessage tone="error">{error}</FormMessage>
    </div>
  )
}
