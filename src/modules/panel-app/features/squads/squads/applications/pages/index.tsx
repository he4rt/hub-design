import { ChevronRight, Search } from 'lucide-react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Avatar } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDebugActions } from '@/debug/use-debug-actions'
import { db, newId, type Project, type SquadApplication } from '@/mocks/db'
import { SQUAD_ROLE_LABELS, formatDate, inviteExpired, ruleValue } from '@/mocks/squads'
import { useSquadPage } from '../../hooks/use-squad-page'
import { ReopenWindow } from '../components/reopen-window'
import { useApplicationList } from '../hooks/use-application-list'
import '../../components/squad-page.css'
import './index.css'

/**
 * How far the person meets the role, in one line: the criteria the captain confirmed, or, before the
 * check, the criteria that came with evidence. Nothing for an application without a role.
 */
function criteriaLine(project: Project | undefined, a: SquadApplication) {
  const role = project?.roles.find((r) => r.id === a.roleId)
  if (!role) return null
  const evidence = a.evidence.filter((e) => e.roleId === role.id)
  const checked = evidence.some((e) => e.confirmed != null)
  const count = role.criteria.filter((c) => evidence.find((e) => e.criterionId === c.id)?.[checked ? 'confirmed' : 'met']).length
  return `${count} de ${role.criteria.length} critérios ${checked ? (role.criteria.length === 1 ? 'confirmado' : 'confirmados') : 'com evidência'}`
}

/** Captain's tab: everyone who applied, one row each; a row opens the application on its own page. */
export default function Index() {
  const { state, userId, squad, project, manager } = useSquadPage()
  const [params, setParams] = useSearchParams()
  const { filter, query, awaiting, answered, apps, shown, suffix, now } = useApplicationList(state, project)

  /** Changes one filter of the URL, keeping the other; typing replaces the entry, so Back leaves the page. */
  function setParam(name: 'filtro' | 'nome', value: string | null) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value) next.set(name, value)
        else next.delete(name)
        return next
      },
      { replace: true, preventScrollReset: true },
    )
  }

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
    {
      label: 'Letícia se candidata a Front-end, com evidências',
      description: 'Três critérios com link e texto, um ainda sem evidência, e uma resposta opcional.',
      run: () =>
        db.set((s) => ({
          ...s,
          applications: [
            ...s.applications,
            {
              id: newId(),
              projectId: project?.id ?? 'p1',
              userId: 'u10',
              answers: [{ questionId: 'q1', answer: 'Quero praticar revisão de código e testes de interface com o time.' }],
              roleId: 'front-end' as const,
              evidence: [
                { roleId: 'front-end' as const, criterionId: 'fe1', met: true, text: 'Montei a tela de agenda do squad anterior a partir do Figma.', url: 'https://github.com/he4rt/agenda/pull/12', confirmed: null },
                { roleId: 'front-end' as const, criterionId: 'fe2', met: true, text: 'Revisei a acessibilidade do formulário de inscrição.', url: 'https://github.com/he4rt/agenda/pull/18', confirmed: null },
                { roleId: 'front-end' as const, criterionId: 'fe3', met: true, text: 'Escrevi os testes de componente do calendário.', url: 'https://leticia.dev/testes-calendario', confirmed: null },
                { roleId: 'front-end' as const, criterionId: 'fe4', met: false, text: '', url: null, confirmed: null },
              ],
              status: 'pending' as const,
              decision: null,
              githubInvite: 'not-needed' as const,
              createdAt: new Date().toISOString(),
            },
          ],
        })),
    },
    { label: 'Ver as respondidas', run: () => setParam('filtro', 'respondidas') },
    { label: 'Ver as que aguardam decisão', run: () => setParam('filtro', null) },
    { label: 'Buscar "leticia" (sem acento)', run: () => setParam('nome', 'leticia') },
    { label: 'Buscar por nome sem resultado', run: () => setParam('nome', 'Zuleica Inexistente') },
    {
      label: 'Fechar as candidaturas (janela vencida)',
      run: () => db.set((s) => ({ ...s, projects: s.projects.map((p) => (p.id === project?.id && p.applicationWindow ? { ...p, applicationWindow: { ...p.applicationWindow, closesAt: new Date(Date.now() - 86_400_000).toISOString() } } : p)) })),
    },
    ...state.applications
      .filter((a) => a.projectId === project?.id && a.status === 'accepted' && a.githubInvite === 'pending')
      .map((a) => ({
        label: `Vencer o convite de ${state.users.find((u) => u.id === a.userId)?.name ?? 'alguém'}`,
        run: () => db.set((s) => ({ ...s, applications: s.applications.map((x) => (x.id === a.id ? { ...x, invitedAt: new Date(Date.now() - (ruleValue(s, 'invite_days') + 1) * 86_400_000).toISOString() } : x)) })),
      })),
    { label: 'Esvaziar as candidaturas', run: () => db.set((s) => ({ ...s, applications: s.applications.filter((a) => a.projectId !== project?.id) })) },
    { label: 'Entrar como Rafael (capitão)', run: () => db.set((s) => ({ ...s, session: { userId: 'u6' } })) },
    { label: 'Entrar como Ana (não é capitã)', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' } })) },
  ])

  if (!squad) return <NotFound />
  // A captain's section: whoever cannot manage the squad goes back to Meu squad instead of a not-found page.
  if (!manager) return <Navigate to={`/app/squads/${squad.slug}`} replace />
  // The application used to open beside the list (`?application=`); old links land on its own page.
  const legacy = params.get('application')
  if (legacy) return <Navigate to={`/app/squads/${squad.slug}/applications/${legacy}${suffix}`} replace />

  const emptyText = query.trim()
    ? 'Ninguém com esse nome.'
    : filter === 'answered'
      ? 'Nenhuma candidatura respondida ainda.'
      : apps.length === 0
        ? 'Nada aguarda sua decisão agora.'
        : ''

  return (
    <div className="squad-page">
      <div className="squad-page__head">
        {/* Reached from the menu's "Gestão do squad" and from Decidir agora: the path leads back to Meu squad. */}
        <PageHeader
          path={[{ to: `/app/squads/${squad.slug}`, label: squad.name }]}
          title="Candidaturas recebidas"
          description={project ? 'Confira os critérios e decida com um retorno.' : 'Sem projeto ativo.'}
        />
      </div>
      {project && <ReopenWindow state={state} project={project} actorId={userId} />}
      <Tabs value={filter} onValueChange={(v) => setParam('filtro', v === 'answered' ? 'respondidas' : null)} className="applications-page">
        <div className="applications-page__filters">
          <TabsList variant="segmented" aria-label="Filtrar candidaturas">
            <TabsTrigger value="awaiting">Em aberto ({awaiting.length})</TabsTrigger>
            <TabsTrigger value="answered">Respondidas ({answered.length})</TabsTrigger>
          </TabsList>
          <label className="applications-page__search">
            <Search size={18} aria-hidden />
            <Input
              type="search"
              value={query}
              placeholder="Buscar por nome"
              aria-label="Buscar candidatura por nome"
              onChange={(event) => setParam('nome', event.target.value || null)}
            />
          </label>
        </div>
        <TabsContent value={filter}>
          {shown.length === 0 ? (
            <Card className="applications-page__empty">
              <p className="squad-page__muted">{emptyText}</p>
              {query.trim() && (
                <Button variant="secondary" size="sm" onClick={() => setParam('nome', null)}>
                  Limpar a busca
                </Button>
              )}
            </Card>
          ) : (
            <Card className="applications-page__list">
              <ul aria-label="Candidaturas">
                {shown.map((a) => {
                  const applicant = state.users.find((u) => u.id === a.userId)
                  const role = a.roleId ? SQUAD_ROLE_LABELS[a.roleId] : null
                  const criteria = criteriaLine(project, a)
                  return (
                    <li key={a.id}>
                      <Link viewTransition to={`/app/squads/${squad.slug}/applications/${a.id}${suffix}`} className="applications-page__item">
                        <Avatar src={applicant?.photoUrl ?? null} name={applicant?.name ?? '?'} size="md" />
                        <span className="applications-page__main">
                          <span className="squad-page__name" title={applicant?.name}>
                            {applicant?.name}
                          </span>
                          <span className="squad-page__muted squad-page__num">
                            {role ? `${role}, ` : ''}
                            {formatDate(a.createdAt)}
                          </span>
                        </span>
                        <span className="applications-page__end">
                          {criteria && <span className="squad-page__muted squad-page__num">{criteria}</span>}
                          {inviteExpired(a, now) ? <Badge variant="warning">Convite venceu</Badge> : <StateChip entity="application" state={a.status} />}
                        </span>
                        <ChevronRight size={16} className="applications-page__go" aria-hidden />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
