import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { HelpPopover } from '@/components/ui/help-popover'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { useNow } from '@/hooks/use-now'
import { db, useDb } from '@/mocks/db'
import { formatDate, staffRequests, STAFF_REQUEST_LABELS, userName, type StaffRequest } from '@/mocks/squads'
import { useAdmin } from '@/modules/panel-admin/hooks/use-admin'
import { decideProjectEnd } from '../../actions'
import { EndRequestDecision } from '../../components/end-request-decision'
import './index.css'

/** A request asked by the captain of an active project, as `requestProjectEnd` records it. */
function fakeEndRequest(projectId: string, requestedBy: string, daysAgo: number) {
  return {
    id: crypto.randomUUID().slice(-12), projectId, requestedBy, reason: 'O projeto entregou o objetivo final.', archiveRepository: false,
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
  const squadOf = (r: StaffRequest) => state.squads.find((s) => s.id === r.squadId)
  const projectOf = (r: StaffRequest) => state.projects.find((p) => p.id === r.projectId)

  const activeProjects = state.projects.filter((p) => p.status === 'active' && !state.projectEndRequests.some((r) => r.projectId === p.id && r.status === 'pending'))
  useDebugActions('Pedidos', [
    {
      label: 'Capitão pede o encerramento (vencido há 2 dias)',
      run: () => {
        const p = activeProjects[0]
        const captain = state.squads.find((s) => s.id === p?.squadId)?.captainId
        if (p && captain) db.set((s) => ({ ...s, projectEndRequests: [...s.projectEndRequests, fakeEndRequest(p.id, captain, 5)] }))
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
              return captain ? [fakeEndRequest(p.id, captain, i)] : []
            }),
          ],
        })),
    },
    { label: 'Preencher motivo da recusa', run: () => setRefusal('Ainda falta o critério de testes do cupom.') },
    { label: 'Recusa curta (erro esperado)', run: () => setRefusal('Não.') },
    { label: 'Esvaziar os pedidos', run: () => db.set((s) => ({ ...s, projectEndRequests: [] })) },
  ])

  if (!admin) return null

  return (
    <div className="staff-requests-page">
      <PageHeader title="Pedidos" description="Decisões que esperam a staff, as mais antigas primeiro." />
      <FormMessage tone={error ? 'error' : 'success'}>{error ?? success}</FormMessage>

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
          <HelpPopover
            label="Dúvidas sobre os pedidos"
            items={[
              { question: 'O que entra aqui?', answer: 'Toda decisão que espera a staff. Hoje, os pedidos de encerramento de projeto feitos pelo capitão.' },
              { question: 'E o prazo?', answer: 'Conta da data do pedido, pela regra "Prazo da staff para decidir um pedido".' },
              { question: 'Recusar', answer: 'Exige um motivo, que o capitão lê em Meu squad.' },
            ]}
          />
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
                    <tr key={r.id}>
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
                        {r.status === 'pending' && (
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

      <Dialog open={!!opened} onOpenChange={(o) => !pending && !o && setOpenId(null)}>
        {opened && (
          <DialogContent title={STAFF_REQUEST_LABELS['project-end']} description={state.projects.find((p) => p.id === opened.projectId)?.name}>
            <EndRequestDecision
              request={opened}
              requesterName={userName(state, opened.requestedBy)}
              refusal={refusal}
              onRefusalChange={setRefusal}
              pending={pending}
              onDecide={(decision) =>
                run(
                  () => decideProjectEnd(admin.id, opened.id, { decision, reason: decision === 'refused' ? refusal : '' }).then(() => setOpenId(null)),
                  decision === 'refused' ? 'Pedido recusado.' : 'Projeto encerrado.',
                )
              }
            />
            <FormMessage tone="error">{error}</FormMessage>
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}
