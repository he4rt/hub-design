import { Navigate, useSearchParams } from 'react-router'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { Card } from '@/components/ui/card'
import { useDebugActions } from '@/debug/use-debug-actions'
import { db, newId } from '@/mocks/db'
import { INVITE_DAYS, formatDate } from '@/mocks/squads'
import { useSquadPage } from '../../hooks/use-squad-page'
import { ApplicationReview } from '../components/application-review'
import { ReopenWindow } from '../components/reopen-window'
import '../../components/squad-page.css'

/** What waits for the captain first: new applications, then the waiting list and offers, then the decided. */
const ORDER = ['pending', 'waitlisted', 'offered', 'accepted', 'declined', 'withdrawn', 'invite-expired', 'ended']

/** Captain's tab: pick applicants by hand, reading each one's profile and answers. */
export default function Index() {
  const { state, userId, squad, project, manager } = useSquadPage()
  const [params, setParams] = useSearchParams()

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
      label: 'Fechar as candidaturas (janela vencida)',
      run: () => db.set((s) => ({ ...s, projects: s.projects.map((p) => (p.id === project?.id && p.applicationWindow ? { ...p, applicationWindow: { ...p.applicationWindow, closesAt: new Date(Date.now() - 86_400_000).toISOString() } } : p)) })),
    },
    ...state.applications
      .filter((a) => a.projectId === project?.id && a.status === 'accepted' && a.githubInvite === 'pending')
      .map((a) => ({
        label: `Vencer o convite de ${state.users.find((u) => u.id === a.userId)?.name ?? 'alguém'}`,
        run: () => db.set((s) => ({ ...s, applications: s.applications.map((x) => (x.id === a.id ? { ...x, invitedAt: new Date(Date.now() - (INVITE_DAYS + 1) * 86_400_000).toISOString() } : x)) })),
      })),
    { label: 'Entrar como Rafael (capitão)', run: () => db.set((s) => ({ ...s, session: { userId: 'u6' } })) },
    { label: 'Entrar como Ana (não é capitã)', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' } })) },
  ])

  if (!squad) return <NotFound />
  // A captain's section: whoever cannot manage the squad goes back to Meu squad instead of a not-found page.
  if (!manager) return <Navigate to={`/app/squads/${squad.slug}`} replace />

  const apps = state.applications
    .filter((a) => a.projectId === project?.id)
    .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || a.createdAt.localeCompare(b.createdAt))
  const selected = apps.find((a) => a.id === params.get('application')) ?? apps.find((a) => a.status === 'pending') ?? apps[0]

  return (
    <div className="squad-page">
      <div className="squad-page__head">
        {/* Reached from the menu's "Gestão do squad" and from Decidir agora: the path leads back to Meu squad. */}
        <PageHeader
          path={[{ to: `/app/squads/${squad.slug}`, label: squad.name }]}
          title="Candidaturas recebidas"
          description={project ? `Projeto atual: ${project.name}.` : 'Sem projeto ativo.'}
        />
      </div>
      <p className="squad-page__muted">Você decide quem entra, pelos critérios de cada função.</p>
      {project && <ReopenWindow state={state} project={project} actorId={userId} />}
      {apps.length === 0 ? (
        <Card>
          <p className="squad-page__muted">Nenhuma candidatura para este projeto ainda.</p>
        </Card>
      ) : (
        <div className="squad-page__split">
          <Card className="squad-page__picker" aria-label="Candidaturas">
            <ul>
              {apps.map((a) => {
                const applicant = state.users.find((u) => u.id === a.userId)?.name
                return (
                  <li key={a.id}>
                    <button
                      type="button"
                      aria-current={a.id === selected?.id || undefined}
                      onClick={() => setParams({ application: a.id }, { replace: true })}
                    >
                      <span className="squad-page__name" title={applicant}>
                        {applicant}
                      </span>
                      <span className="squad-page__row">
                        <span className="squad-page__muted squad-page__num">Enviada em {formatDate(a.createdAt)}</span>
                        <StateChip entity="application" state={a.status} />
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </Card>
          {/* Pins the selection in the URL, so a decision does not jump to another applicant. */}
          <Card onSubmitCapture={() => selected && setParams({ application: selected.id }, { replace: true })}>
            {selected && <ApplicationReview key={selected.id} state={state} application={selected} actorId={userId} />}
          </Card>
        </div>
      )}
    </div>
  )
}
