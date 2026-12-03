import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { NotFound } from '@/components/not-found'
import { Card } from '@/components/ui/card'
import { useDebugActions } from '@/debug/use-debug-actions'
import { db } from '@/mocks/db'
import { useSquadPage } from '../../hooks/use-squad-page'
import { ApplicationReview } from '../components/application-review'
import { useApplicationList } from '../hooks/use-application-list'
import '../../components/squad-page.css'
import './show.css'

/**
 * One application on its own page, the panel at full width. "Anterior" and "Próxima" walk the list the
 * captain came from (same filter and search), so deciding one by one needs no return to the list.
 */
export default function Show() {
  const { application: applicationId } = useParams()
  const { state, userId, squad, manager } = useSquadPage()
  const application = state.applications.find((a) => a.id === applicationId)
  const project = state.projects.find((p) => p.id === application?.projectId)
  const { shown, suffix, filter } = useApplicationList(state, project)
  // The list as it was on arrival: a decided application leaves "Em aberto", but keeps its neighbours here.
  const [arrival] = useState(() => shown.map((a) => a.id))

  const ids = shown.map((a) => a.id)
  if (application && !ids.includes(application.id)) {
    const at = arrival.indexOf(application.id)
    if (at !== -1) {
      const after = arrival.slice(at + 1).find((id) => ids.includes(id))
      ids.splice(after ? ids.indexOf(after) : ids.length, 0, application.id)
    }
  }
  const index = application ? ids.indexOf(application.id) : -1
  const previous = index > 0 ? ids[index - 1] : undefined
  const next = index !== -1 && index < ids.length - 1 ? ids[index + 1] : undefined
  const href = (id: string) => `/app/squads/${squad?.slug}/applications/${id}${suffix}`

  useDebugActions('Candidatura', [
    { label: 'Entrar como Rafael (capitão)', run: () => db.set((s) => ({ ...s, session: { userId: 'u6' } })) },
    { label: 'Entrar como Ana (não é capitã)', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' } })) },
    ...(application
      ? [
          {
            label: 'Pôr esta candidatura como nova (pendente)',
            run: () => db.set((s) => ({ ...s, applications: s.applications.map((a) => (a.id === application.id ? { ...a, status: 'pending' as const, decision: null, evidence: a.evidence.map((e) => ({ ...e, confirmed: null })) } : a)) })),
          },
        ]
      : []),
  ])

  if (!squad) return <NotFound />
  // A captain's section: whoever cannot manage the squad goes back to Meu squad instead of a not-found page.
  // Checked first, since their state never carries other people's applications.
  if (!manager) return <Navigate to={`/app/squads/${squad.slug}`} replace />
  if (!application || project?.squadId !== squad.id) return <NotFound />

  return (
    <div className="squad-page">
      <nav className="application-page__nav" aria-label="Candidaturas">
        <Link viewTransition to={`/app/squads/${squad.slug}/applications${suffix}`} className="application-page__link">
          <ChevronLeft size={16} aria-hidden />
          Candidaturas recebidas
        </Link>
        {/* Both links keep their place at the ends of the list, so the other one never moves under the pointer. */}
        <span className="application-page__steps">
          {previous ? (
            <Link viewTransition to={href(previous)} className="application-page__link">
              <ChevronLeft size={16} aria-hidden />
              Anterior
            </Link>
          ) : (
            <span className="application-page__link" aria-disabled="true">
              <ChevronLeft size={16} aria-hidden />
              Anterior
            </span>
          )}
          {index !== -1 && (
            <span className="application-page__position">
              {index + 1} de {ids.length} {filter === 'answered' ? 'respondidas' : 'em aberto'}
            </span>
          )}
          {next ? (
            <Link viewTransition to={href(next)} className="application-page__link">
              Próxima
              <ChevronRight size={16} aria-hidden />
            </Link>
          ) : (
            <span className="application-page__link" aria-disabled="true">
              Próxima
              <ChevronRight size={16} aria-hidden />
            </span>
          )}
        </span>
      </nav>
      <Card>
        <ApplicationReview key={application.id} state={state} application={application} actorId={userId} />
      </Card>
    </div>
  )
}
