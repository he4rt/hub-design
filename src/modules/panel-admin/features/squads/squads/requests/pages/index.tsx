import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { useNow } from '@/hooks/use-now'
import { db, useDb } from '@/mocks/db'
import { formatDate, projectReviewOf, staffRequests, STAFF_REQUEST_LABELS, userName, type StaffRequest } from '@/mocks/squads'
import { useAdmin } from '@/modules/panel-admin/hooks/use-admin'
import { Field } from '@/components/field'
import { Input } from '@/components/ui/input'
import { decideProjectEnd, decideProjectExtension, approveProjectDraft } from '../../actions'
import { decideEntryTestIssueSuggestion } from '../../../entry-tests/actions'
import { EndRequestDecision } from '../../components/end-request-decision'
import { ProjectReviewDecision } from '../../components/project-review-decision'
import './index.css'

/** A request asked by the captain of an active project, as `requestProjectEnd` records it. */
function fakeEndRequest(projectId: string, requestedBy: string, daysAgo: number, criteriaMet: string[]) {
  return {
    id: crypto.randomUUID().slice(-12), projectId, requestedBy, reason: 'O projeto entregou o objetivo final.', criteriaMet, archiveRepository: false,
    status: 'pending' as const, decidedBy: null, decidedAt: null, refusalReason: null, createdAt: new Date(Date.now() - daysAgo * 86_400_000).toISOString(),
  }
}

/**
 * Pedidos: one queue of the decisions that wait for the staff, the oldest first, each with its deadline.
 * Today only the captain's request to end a project; other kinds join `staffRequests`.
 */
export default function Index() {
  const admin = useAdmin()
  const state = useDb((s) => s)
  const now = useNow()
  const [params, setParams] = useSearchParams()
  const decided = params.get('estado') === 'decididos'
  const [openId, setOpenId] = useState<string | null>(null)
  const [refusal, setRefusal] = useState('')
  const { run, pending, error, success } = useActionRunner()

  const all = staffRequests(state)
  const rows = all.filter((r) => (decided ? r.status !== 'pending' : r.status === 'pending'))
  const pendingCount = all.filter((r) => r.status === 'pending').length
  const opened = state.projectEndRequests.find((r) => r.id === openId && r.status === 'pending')
  const openedExtension = state.projectExtensions.find((e) => e.id === openId && e.status === 'pending')
  const openedDraft = state.projects.find((p) => p.id === openId && p.status === 'draft')
  const openedReview = openedDraft ? projectReviewOf(state, openedDraft.id) : undefined
  const openedSuggestion = state.entryTestIssueSuggestions.find((g) => g.id === openId && g.status === 'pending')
  const overdue = all.filter((r) => r.status === 'pending' && new Date(r.deadline).getTime() < now)
  const squadOf = (r: StaffRequest) => state.squads.find((s) => s.id === r.squadId)
  const projectOf = (r: StaffRequest) => state.projects.find((p) => p.id === r.projectId)

  const activeProjects = state.projects.filter((p) => p.status === 'active' && !state.projectEndRequests.some((r) => r.projectId === p.id && r.status === 'pending'))
  useDebugActions('Pedidos', [
    {
      label: 'Capitão pede o encerramento (vencido há 2 dias)',
      run: () => {
        const p = activeProjects[0]
        const captain = state.squads.find((s) => s.id === p?.squadId)?.captainId
        if (p && captain) db.set((s) => ({ ...s, projectEndRequests: [...s.projectEndRequests, fakeEndRequest(p.id, captain, 5, p.acceptanceCriteria.map((c) => c.id))] }))
      },
    },
    {
      label: 'Pedidos em todos os projetos ativos',
      run: () =>
        db.set((s) => ({
          ...s,
          projectEndRequests: [
            ...s.projectEndRequests,
            ...activeProjects.flatMap((p, i) => {
              const captain = s.squads.find((q) => q.id === p.squadId)?.captainId
              return captain ? [fakeEndRequest(p.id, captain, i, [])] : []
            }),
          ],
        })),
    },
    {
      label: 'Sugestão de issue de um membro (vencida há 4 dias)',
      run: () =>
        db.set((s) => ({
          ...s,
          entryTestIssueSuggestions: [...s.entryTestIssueSuggestions, { id: crypto.randomUUID().slice(-12), userId: 'u3', url: 'https://github.com/he4rt/hub/issues/77', title: 'Ajustar o contraste do chip de estado', note: 'Boa para quem está começando em CSS.', status: 'pending', decidedBy: null, decidedAt: null, refusalReason: null, createdAt: new Date(Date.now() - 7 * 86_400_000).toISOString() }],
        })),
    },
    { label: 'Preencher motivo da recusa', run: () => setRefusal('Ainda falta o critério de testes do cupom.') },
    { label: 'Recusa curta (erro esperado)', run: () => setRefusal('Não.') },
    {
      label: 'Capitão pede a terceira extensão',
      run: () => {
        const p = state.projects.find((x) => x.status === 'active')
        const captain = state.squads.find((q) => q.id === p?.squadId)?.captainId
        if (p && captain && !state.projectExtensions.some((e) => e.projectId === p.id && e.status === 'pending'))
          db.set((s) => ({
            ...s,
            projectExtensions: [...s.projectExtensions, { id: crypto.randomUUID().slice(-12), projectId: p.id, weeks: 2, reason: 'A integração de frete atrasou por causa da API dos Correios.', requestedBy: captain, status: 'pending', decidedBy: null, decidedAt: null, refusalReason: null, createdAt: new Date().toISOString() }],
          }))
      },
    },
    {
      label: 'Convidado recusa ser capitão do Bot do Discord',
      run: () =>
        db.set((s) => ({
          ...s,
          captainInvitations: [...s.captainInvitations, { id: crypto.randomUUID().slice(-12), squadId: 's3', userId: 'u7', invitedBy: 'u8', reason: null, startsOn: null, status: 'declined', createdAt: new Date(Date.now() - 86_400_000).toISOString(), decidedAt: new Date().toISOString() }],
        })),
    },
    { label: 'Esvaziar os pedidos', run: () => db.set((s) => ({ ...s, projectEndRequests: [], projectExtensions: s.projectExtensions.filter((e) => e.status === 'approved'), captainInvitations: [] })) },
  ])

  if (!admin) return null

  return (
    <div className="staff-requests-page">
      <PageHeader title="Pedidos" description="Decisões que esperam a staff, as mais antigas primeiro." />
      <FormMessage tone={error ? 'error' : 'success'}>{error ?? success}</FormMessage>
      {overdue.length > 0 && !decided && (
        <p className="staff-requests__alert" role="alert">
          {overdue.length === 1 ? '1 pedido passou do prazo.' : `${overdue.length} pedidos passaram do prazo.`} Nada é aprovado sozinho: decida os destacados primeiro.
        </p>
      )}

      <Card>
        <CardHeader>
          <ToggleGroup
            type="single"
            variant="chips"
            aria-label="Estado"
            value={decided ? 'decididos' : 'pendentes'}
            onValueChange={(v) => v && setParams(v === 'decididos' ? { estado: 'decididos' } : {}, { replace: true })}
          >
            <ToggleGroupItem value="pendentes">
              Pendentes <span className="staff-requests__num">{pendingCount}</span>
            </ToggleGroupItem>
            <ToggleGroupItem value="decididos">Decididos</ToggleGroupItem>
          </ToggleGroup>
        </CardHeader>
        {rows.length === 0 ? (
          <p className="staff-requests__muted">{decided ? 'Nenhum pedido decidido ainda.' : 'Nenhum pedido esperando a staff.'}</p>
        ) : (
          <div className="staff-requests__scroll">
            <table className="staff-requests">
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Squad</th>
                  <th>Projeto</th>
                  <th>Pedido por</th>
                  <th>Prazo</th>
                  <th>Estado</th>
                  <th>Decisão</th>
                  <th aria-label="Ações" />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const squad = squadOf(r)
                  const late = r.status === 'pending' && new Date(r.deadline).getTime() < now
                  return (
                    <tr key={r.id} data-late={late || undefined}>
                      <td>{STAFF_REQUEST_LABELS[r.kind]}</td>
                      <td className="staff-requests__name">
                        {squad && (
                          <Link to={`/admin/squads/${squad.slug}`} title={squad.name}>
                            {squad.name}
                          </Link>
                        )}
                      </td>
                      <td className="staff-requests__name" title={projectOf(r)?.name}>{projectOf(r)?.name ?? '—'}</td>
                      <td className="staff-requests__name" title={userName(state, r.requestedBy)}>{userName(state, r.requestedBy)}</td>
                      <td>
                        {r.status === 'pending' ? (
                          <Badge variant={late ? 'warning' : 'neutral'}>{late ? `Venceu em ${formatDate(r.deadline)}` : `Até ${formatDate(r.deadline)}`}</Badge>
                        ) : (
                          <span className="staff-requests__muted">—</span>
                        )}
                      </td>
                      <td>
                        <StateChip entity="staff-request" state={r.status} />
                      </td>
                      <td className="staff-requests__decision" title={r.decision ?? undefined}>
                        {r.status === 'pending'
                          ? '—'
                          : `${userName(state, r.decidedBy)} em ${formatDate(r.decidedAt)}${r.decision ? `: ${r.decision}` : ''}`}
                      </td>
                      <td className="staff-requests__action">
                        {r.status === 'pending' && r.kind === 'captain-allocation' && squad && (
                          <Button asChild variant="secondary" size="sm">
                            <Link to={`/admin/squads/${squad.slug}#captain`}>Alocar capitão</Link>
                          </Button>
                        )}
                        {r.status === 'pending' && r.kind !== 'captain-allocation' && (
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={pending}
                            onClick={() => {
                              setRefusal('')
                              setOpenId(r.id)
                            }}
                          >
                            Decidir
                          </Button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Dialog open={!!openedDraft && !!openedReview} onOpenChange={(o) => !pending && !o && setOpenId(null)}>
        {openedDraft && openedReview && (
          <DialogContent title={STAFF_REQUEST_LABELS['project-review']} description={openedDraft.name}>
            <ProjectReviewDecision
              key={openedDraft.id}
              project={openedDraft}
              review={openedReview}
              requesterName={userName(state, openedReview.requestedBy)}
              pending={pending}
              onApprove={(checklist) => run(() => approveProjectDraft(admin.id, openedDraft.id, { checklist }).then(() => setOpenId(null)), 'Projeto aprovado. As candidaturas abrem em seguida.')}
            />
            <FormMessage tone="error">{error}</FormMessage>
          </DialogContent>
        )}
      </Dialog>

      <Dialog open={!!openedSuggestion} onOpenChange={(o) => !pending && !o && setOpenId(null)}>
        {openedSuggestion && (
          <DialogContent title={STAFF_REQUEST_LABELS['entry-test-issue']} description={openedSuggestion.title}>
            <div className="staff-requests__decision-body">
              <p>
                {userName(state, openedSuggestion.userId)} sugeriu esta issue para o teste de entrada: {openedSuggestion.note}
              </p>
              <p>
                <a href={openedSuggestion.url} target="_blank" rel="noreferrer" className="staff-requests__link">
                  {openedSuggestion.url.replace('https://github.com/', '')}
                </a>
              </p>
              <Field id="suggestion-refusal" label="Motivo da recusa" hint="Obrigatório para recusar; a pessoa lê no sino.">
                <Input id="suggestion-refusal" value={refusal} onChange={(e) => setRefusal(e.target.value)} />
              </Field>
              <div className="staff-requests__buttons">
                <Button
                  variant="secondary"
                  disabled={pending}
                  onClick={() => run(() => decideEntryTestIssueSuggestion(admin.id, openedSuggestion.id, { decision: 'refused', reason: refusal }).then(() => setOpenId(null)), 'Sugestão recusada.')}
                >
                  Recusar
                </Button>
                <Button
                  loading={pending}
                  onClick={() => run(() => decideEntryTestIssueSuggestion(admin.id, openedSuggestion.id, { decision: 'approved', reason: '' }).then(() => setOpenId(null)), 'Issue incluída na lista do teste de entrada.')}
                >
                  Aprovar
                </Button>
              </div>
              <FormMessage tone="error">{error}</FormMessage>
            </div>
          </DialogContent>
        )}
      </Dialog>

      <Dialog open={!!opened} onOpenChange={(o) => !pending && !o && setOpenId(null)}>
        {opened && (
          <DialogContent title={STAFF_REQUEST_LABELS['project-end']} description={state.projects.find((p) => p.id === opened.projectId)?.name}>
            <EndRequestDecision
              request={opened}
              criteria={state.projects.find((p) => p.id === opened.projectId)?.acceptanceCriteria ?? []}
              requesterName={userName(state, opened.requestedBy)}
              refusal={refusal}
              onRefusalChange={setRefusal}
              pending={pending}
              onDecide={(decision) =>
                run(
                  () => decideProjectEnd(admin.id, opened.id, { decision, reason: decision === 'refused' ? refusal : '' }).then(() => setOpenId(null)),
                  decision === 'refused' ? 'Pedido devolvido ao capitão.' : 'Projeto encerrado.',
                )
              }
            />
            <FormMessage tone="error">{error}</FormMessage>
          </DialogContent>
        )}
      </Dialog>

      <Dialog open={!!openedExtension} onOpenChange={(o) => !pending && !o && setOpenId(null)}>
        {openedExtension && (
          <DialogContent title={STAFF_REQUEST_LABELS['project-extension']} description={state.projects.find((p) => p.id === openedExtension.projectId)?.name}>
            <div className="staff-requests__decision-body">
              <p>
                {userName(state, openedExtension.requestedBy)} pediu mais {openedExtension.weeks} {openedExtension.weeks === 1 ? 'semana' : 'semanas'}: {openedExtension.reason}
              </p>
              <Field id="extension-refusal" label="Motivo da recusa" hint="Obrigatório para recusar; o capitão lê.">
                <Input id="extension-refusal" value={refusal} onChange={(e) => setRefusal(e.target.value)} />
              </Field>
              <div className="staff-requests__buttons">
                <Button
                  variant="secondary"
                  disabled={pending}
                  onClick={() => run(() => decideProjectExtension(admin.id, openedExtension.id, { decision: 'refused', reason: refusal }).then(() => setOpenId(null)), 'Extensão recusada.')}
                >
                  Recusar
                </Button>
                <Button
                  loading={pending}
                  onClick={() => run(() => decideProjectExtension(admin.id, openedExtension.id, { decision: 'approved', reason: '' }).then(() => setOpenId(null)), 'Extensão aprovada.')}
                >
                  Aprovar
                </Button>
              </div>
              <FormMessage tone="error">{error}</FormMessage>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}
