import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { useNow } from '@/hooks/use-now'
import { db, newId, useDb, type StaffReport } from '@/mocks/db'
import { firstResponseDue, isReportHandler, pendingReports, REPORT_HANDLERS_MAX, REPORT_HANDLERS_MIN, REPORT_KIND_LABELS, REPORT_REASONS, REPORT_TARGET_LABELS, targetPreview } from '@/mocks/reports'
import { formatDate, isStaff, userName } from '@/mocks/squads'
import { useAdmin } from '@/modules/panel-admin/hooks/use-admin'
import { acknowledgeReport, decideReport, replyToRequest, setReportHandlers } from '../actions'
import './index.css'

const DAY = 86_400_000

/** A sample for the debug shortcuts: `daysAgo` makes the first answer overdue. */
function sample(kind: StaffReport['kind'], authorId: string, state: ReturnType<typeof db.get>, daysAgo: number): StaffReport {
  const post = state.feedPosts.find((p) => !p.deletedAt && p.userId !== authorId)
  return {
    id: newId(), kind, authorId, subjectUserId: kind === 'report' ? post?.userId ?? null : null,
    targetType: kind === 'report' ? 'feed-post' : null, targetId: kind === 'report' ? post?.id ?? null : null,
    reason: kind === 'report' ? 'offensive' : null, subject: kind === 'report' ? '' : 'Pergunta sobre o meu squad',
    message: kind === 'report' ? 'O texto chama outra pessoa da comunidade de incompetente, em tom de ataque pessoal.' : 'Não consegui entender por que minha candidatura virou Projeto encerrado.',
    evidenceUrl: kind === 'report' ? 'https://github.com/he4rt/hub/issues/12#issuecomment-1' : null, status: 'received',
    firstResponseAt: null, firstResponseBy: null, outcome: null, facts: '', measureNote: '', reply: '', decidedAt: null, decidedBy: null,
    appealText: null, appealedAt: null, createdAt: new Date(Date.now() - daysAgo * DAY).toISOString(),
  }
}

/**
 * Denúncias e pedidos: one queue for what members send the staff (reports, "Falar com a staff", "Ainda com dúvida?").
 * Only the two or three designated staff read it; the super admin designates them. The first answer is due in 3 days.
 */
export default function Index() {
  const admin = useAdmin()
  const state = useDb((s) => s)
  const now = useNow()
  const [params, setParams] = useSearchParams()
  const decided = params.get('estado') === 'decididas'
  const [openId, setOpenId] = useState<string | null>(null)
  const { run, pending, error, success } = useActionRunner()
  const handler = isReportHandler(state, admin?.id)

  const all = state.reports.toSorted((a, b) => a.createdAt.localeCompare(b.createdAt))
  const rows = all.filter((r) => (decided ? r.status === 'decided' : r.status !== 'decided')).toSorted((a, b) => (decided ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt)))
  const opened = state.reports.find((r) => r.id === openId)
  const overdue = all.filter((r) => r.status === 'received' && new Date(firstResponseDue(state, r)).getTime() < now)

  useDebugActions('Denúncias e pedidos', [
    { label: 'Uma denúncia chega', run: () => db.set((s) => ({ ...s, reports: [...s.reports, sample('report', s.users.find((u) => u.role === 'member')?.id ?? '', s, 0)] })) },
    { label: 'Mensagem à staff chega', run: () => db.set((s) => ({ ...s, reports: [...s.reports, sample('support', s.users.find((u) => u.role === 'member')?.id ?? '', s, 0)] })) },
    { label: 'Denúncia sem resposta há 4 dias (vencida)', run: () => db.set((s) => ({ ...s, reports: [...s.reports, sample('report', s.users.find((u) => u.role === 'member')?.id ?? '', s, 4)] })) },
    { label: 'Gerar 25 pedidos', run: () => db.set((s) => ({ ...s, reports: [...s.reports, ...Array.from({ length: 25 }, (_, i) => sample(i % 3 === 0 ? 'report' : 'support', s.users.find((u) => u.role === 'member')?.id ?? '', s, i % 6))] })) },
    { label: 'Esvaziar a fila', run: () => db.set((s) => ({ ...s, reports: [] })) },
    { label: 'Tirar o acesso do grupo (só staff de fora)', run: () => db.set((s) => ({ ...s, reportHandlers: [] })) },
  ])

  if (!admin) return null

  return (
    <div className="admin-reports">
      <PageHeader title="Denúncias e pedidos" description="O que as pessoas enviam à staff. Só o grupo designado lê; o capitão nunca vê." />
      <FormMessage tone={error ? 'error' : 'success'}>{error ?? success}</FormMessage>
      {admin.role === 'super-admin' && <Handlers adminId={admin.id} />}
      {!handler ? (
        <Card>
          <p className="admin-reports__muted">Você não está no grupo designado para ler denúncias e pedidos. O super admin designa de {REPORT_HANDLERS_MIN} a {REPORT_HANDLERS_MAX} pessoas da staff.</p>
        </Card>
      ) : (
        <>
          {overdue.length > 0 && !decided && (
            <p className="admin-reports__alert" role="alert">
              {overdue.length === 1 ? '1 item passou' : `${overdue.length} itens passaram`} do prazo da primeira resposta. Diga &ldquo;recebemos e estamos olhando&rdquo;.
            </p>
          )}
          <Card>
            <CardHeader>
              <ToggleGroup type="single" variant="chips" aria-label="Estado" value={decided ? 'decididas' : 'pendentes'} onValueChange={(v) => v && setParams(v === 'decididas' ? { estado: 'decididas' } : {}, { replace: true })}>
                <ToggleGroupItem value="pendentes">Pendentes <span className="admin-reports__num">{pendingReports(state)}</span></ToggleGroupItem>
                <ToggleGroupItem value="decididas">Decididas</ToggleGroupItem>
              </ToggleGroup>
            </CardHeader>
            {rows.length === 0 ? (
              <p className="admin-reports__muted">{decided ? 'Nada decidido ainda.' : 'Nenhuma denúncia ou pedido esperando a staff.'}</p>
            ) : (
              <div className="admin-reports__scroll">
                <table className="admin-reports__table">
                  <thead>
                    <tr><th>Tipo</th><th>Enviado por</th><th>Sobre</th><th>Primeira resposta</th><th>Estado</th><th aria-label="Ações" /></tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => {
                      const late = r.status === 'received' && new Date(firstResponseDue(state, r)).getTime() < now
                      return (
                        <tr key={r.id} data-late={late || undefined}>
                          <td>{REPORT_KIND_LABELS[r.kind]}</td>
                          <td className="admin-reports__name" title={userName(state, r.authorId)}>{userName(state, r.authorId)}</td>
                          <td className="admin-reports__name" title={r.targetType ? REPORT_TARGET_LABELS[r.targetType] : r.subject}>{r.targetType ? `${REPORT_TARGET_LABELS[r.targetType]} de ${userName(state, r.subjectUserId)}` : r.subject}</td>
                          <td>
                            {r.status === 'received'
                              ? <Badge variant={late ? 'warning' : 'neutral'}>{late ? `Venceu em ${formatDate(firstResponseDue(state, r))}` : `Até ${formatDate(firstResponseDue(state, r))}`}</Badge>
                              : <span className="admin-reports__muted">{r.firstResponseAt ? formatDate(r.firstResponseAt) : '—'}</span>}
                          </td>
                          <td><StateChip entity="staff-report" state={r.status} /></td>
                          <td className="admin-reports__action"><Button variant="secondary" size="sm" onClick={() => setOpenId(r.id)}>Abrir</Button></td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
      <Dialog open={!!opened} onOpenChange={(o) => !pending && !o && setOpenId(null)}>
        {opened && (
          <DialogContent title={REPORT_KIND_LABELS[opened.kind]} description={opened.targetType ? `${REPORT_TARGET_LABELS[opened.targetType]} de ${userName(state, opened.subjectUserId)}` : opened.subject}>
            <ReportDetail key={opened.id + opened.status} report={opened} adminId={admin.id} onDone={(message) => run(async () => undefined, message)} />
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}

/** Opened item: what was sent, the proof, and the one next step. */
function ReportDetail({ report, adminId, onDone }: { report: StaffReport; adminId: string; onDone: (message: string) => void }) {
  const state = useDb((s) => s)
  const { run, pending, error } = useActionRunner()
  const [outcome, setOutcome] = useState<'measure' | 'no-measure' | null>(null)
  const [facts, setFacts] = useState('')
  const [measure, setMeasure] = useState('')
  const [reply, setReply] = useState('')
  const isReport = report.kind === 'report'
  return (
    <div className="admin-reports__detail">
      <dl className="admin-reports__facts">
        <div><dt>Enviado por</dt><dd>{userName(state, report.authorId)}, em {formatDate(report.createdAt)}</dd></div>
        {report.reason && <div><dt>Motivo</dt><dd>{REPORT_REASONS[report.reason]}</dd></div>}
        {report.targetType && report.targetId && <div><dt>Conteúdo</dt><dd className="admin-reports__quote">{targetPreview(state, report.targetType, report.targetId)}</dd></div>}
        <div><dt>{isReport ? 'O que aconteceu' : 'Mensagem'}</dt><dd className="admin-reports__quote">{report.message || 'Só o link, sem descrição.'}</dd></div>
        {report.evidenceUrl && <div><dt>Prova</dt><dd><a href={report.evidenceUrl} target="_blank" rel="noreferrer" className="admin-reports__link">{report.evidenceUrl}</a></dd></div>}
        {report.appealText && <div><dt>Recurso da pessoa denunciada</dt><dd className="admin-reports__quote">{report.appealText}</dd></div>}
      </dl>
      {report.status === 'decided' ? (
        <dl className="admin-reports__facts">
          <div><dt>Decisão</dt><dd>{userName(state, report.decidedBy)} em {formatDate(report.decidedAt)}</dd></div>
          {isReport && <div><dt>Houve medida?</dt><dd>{report.outcome === 'measure' ? 'Sim' : 'Não'}</dd></div>}
          {report.facts && <div><dt>Fatos que a pessoa denunciada leu</dt><dd className="admin-reports__quote">{report.facts}</dd></div>}
          {report.measureNote && <div><dt>Medida (só a staff lê)</dt><dd className="admin-reports__quote">{report.measureNote}</dd></div>}
          {report.reply && <div><dt>Resposta</dt><dd className="admin-reports__quote">{report.reply}</dd></div>}
        </dl>
      ) : (
        <>
          {report.status === 'received' && (
            <div className="admin-reports__step">
              <p className="admin-reports__muted">Primeira resposta: a pessoa lê &ldquo;recebemos e estamos olhando&rdquo; no sino.</p>
              <Button variant="secondary" loading={pending} onClick={() => run(() => acknowledgeReport(adminId, report.id).then(() => onDone('Primeira resposta enviada.')))}>Recebemos e estamos olhando</Button>
            </div>
          )}
          {isReport ? (
            <div className="admin-reports__step">
              <RadioCards aria-label="Houve medida?" value={outcome ?? ''} onValueChange={(v) => setOutcome(v as 'measure' | 'no-measure')} disabled={pending}>
                <RadioCard value="measure" label="Houve medida" description="Quem denunciou lê só que houve. A pessoa denunciada lê os fatos e pode recorrer." />
                <RadioCard value="no-measure" label="Sem medida" description="Só quem denunciou é avisada." />
              </RadioCards>
              {outcome === 'measure' && (
                <>
                  <Field id="report-facts" label="Fatos" hint="A pessoa denunciada lê. Sem nada que mostre quem denunciou nem a prova."><Textarea id="report-facts" rows={3} value={facts} onChange={(e) => setFacts(e.target.value)} /></Field>
                  <Field id="report-measure" label="Medida" hint="Só a staff lê."><Textarea id="report-measure" rows={2} value={measure} onChange={(e) => setMeasure(e.target.value)} /></Field>
                </>
              )}
              <FormMessage tone="error">{error}</FormMessage>
              <Button loading={pending} disabled={!outcome} onClick={() => run(() => decideReport(adminId, report.id, { outcome, facts, measureNote: measure }).then(() => onDone('Decisão registrada.')))}>Registrar decisão</Button>
            </div>
          ) : (
            <div className="admin-reports__step">
              <Field id="report-reply" label="Resposta" hint="A pessoa lê no sino e em Falar com a staff."><Textarea id="report-reply" rows={3} value={reply} onChange={(e) => setReply(e.target.value)} /></Field>
              <FormMessage tone="error">{error}</FormMessage>
              <Button loading={pending} onClick={() => run(() => replyToRequest(adminId, report.id, reply).then(() => onDone('Resposta enviada.')))}>Responder</Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

/** The super admin picks the two or three staff who read the queue. */
function Handlers({ adminId }: { adminId: string }) {
  const staff = useDb((s) => s.users.filter((u) => isStaff(u)))
  const current = useDb((s) => s.reportHandlers)
  const [draft, setDraft] = useState<string[] | null>(null)
  const { run, pending, error, success } = useActionRunner()
  const chosen = draft ?? current.map((h) => h.userId)
  const valid = chosen.length >= REPORT_HANDLERS_MIN && chosen.length <= REPORT_HANDLERS_MAX
  return (
    <Card>
      <CardHeader><h2>Grupo designado</h2></CardHeader>
      <p className="admin-reports__muted">De {REPORT_HANDLERS_MIN} a {REPORT_HANDLERS_MAX} pessoas da staff leem denúncias e pedidos. Ninguém mais lê, nem o capitão.</p>
      <ul className="admin-reports__handlers">
        {staff.map((u) => (
          <li key={u.id}>
            <label className="admin-reports__handler">
              <Checkbox checked={chosen.includes(u.id)} disabled={pending} onCheckedChange={(on) => setDraft(on ? [...chosen, u.id] : chosen.filter((id) => id !== u.id))} />
              <span title={u.name}>{u.name}</span>
            </label>
          </li>
        ))}
      </ul>
      <FormMessage tone={error ? 'error' : 'success'}>{error ?? success}</FormMessage>
      <div><Button loading={pending} disabled={!valid || draft === null} onClick={() => run(() => setReportHandlers(adminId, chosen).then(() => setDraft(null)), 'Grupo designado.')}>Salvar grupo</Button></div>
    </Card>
  )
}
