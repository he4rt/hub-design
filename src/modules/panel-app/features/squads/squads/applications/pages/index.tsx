import { Navigate, useSearchParams } from 'react-router'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { HelpPopover } from '@/components/ui/help-popover'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useNow } from '@/hooks/use-now'
import { db, newId, type SquadApplication } from '@/mocks/db'
import { INVITE_DAYS, formatDate, inviteExpired } from '@/mocks/squads'
import { useSquadPage } from '../../hooks/use-squad-page'
import { ApplicationReview } from '../components/application-review'
import { ReopenWindow } from '../components/reopen-window'
import '../../components/squad-page.css'
import './index.css'

/** What waits for the captain first: new applications, then the waiting list and offers, then the decided. */
const ORDER = ['pending', 'waitlisted', 'accepted', 'offered', 'declined', 'withdrawn', 'invite-expired', 'ended']

/** Waits for the captain: a new application, the waiting list, or an invite that expired and needs a choice. */
function awaits(a: SquadApplication, now: number) {
  return a.status === 'pending' || a.status === 'waitlisted' || inviteExpired(a, now)
}

/** One row per person: the first application of each person in the given order. */
function onePerPerson(apps: SquadApplication[]) {
  const seen = new Set<string>()
  return apps.filter((a) => !seen.has(a.userId) && !!seen.add(a.userId))
}

/** Captain's tab: pick applicants by hand, reading each one's profile and answers. */
export default function Index() {
  const { state, userId, squad, project, manager } = useSquadPage()
  const [params, setParams] = useSearchParams()
  const now = useNow()
  const filter = params.get('filtro') === 'respondidas' ? 'answered' : 'awaiting'

  useDebugActions('Candidaturas', [
    {
      label: 'Gerar 30 candidaturas',
      run: () =>
        db.set((s) => ({
          ...s,
          applications: [
            ...s.applications,
            ...Array.from({ length: 30 }, (_, i) => ({
              id: newId(),
              projectId: project?.id ?? 'p1',
              userId: i % 2 ? 'u11' : 'u3',
              answers: [{ questionId: 'q1', answer: 'Quero praticar trabalho em time e revisão de código com gente experiente.' }],
              roleId: null,
              evidence: [],
              status: 'pending' as const,
              decision: null,
              githubInvite: 'not-needed' as const,
              createdAt: new Date(Date.now() - i * 3_600_000).toISOString(),
            })),
          ],
        })),
    },
    {
      label: 'Letícia se candidata de novo (já foi recusada)',
      run: () =>
        db.set((s) => ({
          ...s,
          applications: [
            ...s.applications,
            {
              id: newId(),
              projectId: project?.id ?? 'p1',
              userId: 'u10',
              answers: [{ questionId: 'q1', answer: 'Estudei o que faltou da última vez e quero tentar de novo.' }],
              roleId: null,
              evidence: [],
              status: 'pending' as const,
              decision: null,
              githubInvite: 'not-needed' as const,
              createdAt: new Date().toISOString(),
            },
          ],
        })),
    },
    { label: 'Ver as respondidas', run: () => setParams({ filtro: 'respondidas' }, { replace: true }) },
    { label: 'Ver as que aguardam decisão', run: () => setParams({}, { replace: true }) },
    {
      label: 'Fechar as candidaturas (janela vencida)',
      run: () => db.set((s) => ({ ...s, projects: s.projects.map((p) => (p.id === project?.id && p.applicationWindow ? { ...p, applicationWindow: { ...p.applicationWindow, closesAt: new Date(Date.now() - 86_400_000).toISOString() } } : p)) })),
    },
    ...state.applications
      .filter((a) => a.projectId === project?.id && a.status === 'accepted' && a.githubInvite === 'pending')
      .map((a) => ({
        label: `Vencer o convite de ${state.users.find((u) => u.id === a.userId)?.name ?? 'alguém'}`,
        run: () => db.set((s) => ({ ...s, applications: s.applications.map((x) => (x.id === a.id ? { ...x, invitedAt: new Date(Date.now() - (INVITE_DAYS + 1) * 86_400_000).toISOString() } : x)) })),
      })),
    { label: 'Esvaziar as candidaturas', run: () => db.set((s) => ({ ...s, applications: s.applications.filter((a) => a.projectId !== project?.id) })) },
    { label: 'Entrar como Rafael (capitão)', run: () => db.set((s) => ({ ...s, session: { userId: 'u6' } })) },
    { label: 'Entrar como Ana (não é capitã)', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' } })) },
  ])

  if (!squad) return <NotFound />
  // A captain's section: whoever cannot manage the squad goes back to Meu squad instead of a not-found page.
  if (!manager) return <Navigate to={`/app/squads/${squad.slug}`} replace />

  const all = state.applications
    .filter((a) => a.projectId === project?.id)
    .toSorted((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || b.createdAt.localeCompare(a.createdAt))
  const awaiting = onePerPerson(all.filter((a) => awaits(a, now)))
  // Whoever still waits for a decision shows once, there; their earlier answers are in the panel.
  const waitingPeople = new Set(awaiting.map((a) => a.userId))
  const answered = onePerPerson(all.filter((a) => !awaits(a, now) && !waitingPeople.has(a.userId)))
  const apps = filter === 'answered' ? answered : awaiting
  const selected = apps.find((a) => a.id === params.get('application')) ?? apps[0]

  function choose(next: { filtro?: string; application?: string }) {
    const p = new URLSearchParams()
    if (next.filtro) p.set('filtro', next.filtro)
    if (next.application) p.set('application', next.application)
    setParams(p, { replace: true, preventScrollReset: true })
  }
  const filterParam = filter === 'answered' ? 'respondidas' : undefined

  return (
    <div className="squad-page">
      <div className="squad-page__head">
        {/* Reached from the menu's "Gestão do squad" and from Decidir agora: the path leads back to Meu squad. */}
        <PageHeader
          path={[{ to: `/app/squads/${squad.slug}`, label: squad.name }]}
          title="Candidaturas recebidas"
          status={
            <HelpPopover
              label="Dúvidas sobre as candidaturas"
              items={[
                { question: 'Como decido?', answer: 'Confira cada critério da função com a evidência que a pessoa mandou. Apta com o mínimo de critérios, ela pode entrar.' },
                { question: 'Preciso escrever retorno?', answer: 'Sim, em toda decisão, até no aceite. A pessoa lê: diga o que ela já atende, o que faltou e o que fortalecer.' },
                { question: 'E se não houver lugar?', answer: 'Quem é apto vai para a lista de espera. Faltou lugar, não algo na pessoa.' },
                { question: 'Onde ficam as respondidas?', answer: 'No filtro Respondidas. Quem se candidatou antes aparece uma vez só, com o retorno anterior no painel.' },
              ]}
            />
          }
          description={project ? `Projeto atual: ${project.name}. Você decide quem entra.` : 'Sem projeto ativo.'}
        />
      </div>
      {project && <ReopenWindow state={state} project={project} actorId={userId} />}
      <Tabs value={filter} onValueChange={(v) => choose({ filtro: v === 'answered' ? 'respondidas' : undefined })} className="applications-page">
        <TabsList variant="segmented" aria-label="Filtrar candidaturas">
          <TabsTrigger value="awaiting">Em aberto ({awaiting.length})</TabsTrigger>
          <TabsTrigger value="answered">Respondidas ({answered.length})</TabsTrigger>
        </TabsList>
        <TabsContent value={filter}>
          {apps.length === 0 ? (
            <Card>
              <p className="squad-page__muted">
                {filter === 'answered' ? 'Nenhuma candidatura respondida ainda.' : 'Nada aguarda sua decisão agora.'}
              </p>
            </Card>
          ) : (
            <div className="squad-page__split">
              <Card className="applications-page__list" aria-label="Candidaturas">
                <ul>
                  {apps.map((a) => {
                    const applicant = state.users.find((u) => u.id === a.userId)?.name
                    const before = state.applications.some((x) => x.userId === a.userId && x.id !== a.id && x.createdAt < a.createdAt && state.projects.some((p) => p.id === x.projectId && p.squadId === squad.id))
                    return (
                      <li key={a.id}>
                        <button
                          type="button"
                          aria-current={a.id === selected?.id || undefined}
                          onClick={() => choose({ filtro: filterParam, application: a.id })}
                        >
                          <span className="applications-page__top">
                            <span className="squad-page__name" title={applicant}>
                              {applicant}
                            </span>
                            {inviteExpired(a, now) ? <Badge variant="warning">Convite venceu</Badge> : <StateChip entity="application" state={a.status} />}
                          </span>
                          <span className="squad-page__muted squad-page__num">
                            Enviada em {formatDate(a.createdAt)}.{before && ' Já se candidatou antes.'}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </Card>
              {/* Pins the selection in the URL, so a decision does not jump to another applicant. */}
              <Card onSubmitCapture={() => selected && choose({ filtro: filterParam, application: selected.id })}>
                {selected && <ApplicationReview key={selected.id} state={state} application={selected} actorId={userId} />}
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
