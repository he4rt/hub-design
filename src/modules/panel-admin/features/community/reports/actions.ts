import { track } from '@/mocks/analytics'
import { db } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { notify } from '@/mocks/notifications'
import { isReportHandler, REPORT_HANDLERS_MAX, REPORT_HANDLERS_MIN, REPORT_TARGET_LABELS } from '@/mocks/reports'
import { isStaff, requireText } from '@/mocks/squads'

function handler(actorId: string) {
  const state = db.get()
  if (!isStaff(state.users.find((u) => u.id === actorId)) || !isReportHandler(state, actorId))
    throw new MockError('Só o grupo designado da staff lê denúncias e pedidos.')
  return state
}

function open(actorId: string, reportId: string) {
  const state = handler(actorId)
  const report = state.reports.find((r) => r.id === reportId)
  if (!report) throw new MockError('Pedido não encontrado.')
  if (report.status === 'decided') throw new MockError('Este pedido já foi decidido.')
  return { state, report }
}

/** "Recebemos e estamos olhando": the first answer, due in 3 days (rule `report_first_response_days`). */
export function acknowledgeReport(actorId: string, reportId: string) {
  return mockAction('panel-admin.reports.acknowledgement.store', { actorId, reportId }, () => {
    const { report } = open(actorId, reportId)
    if (report.status !== 'received') throw new MockError('A primeira resposta já foi dada.')
    const now = new Date().toISOString()
    db.set((s) => ({ ...s, reports: s.reports.map((r) => (r.id === reportId ? { ...r, status: 'acknowledged' as const, firstResponseAt: now, firstResponseBy: actorId } : r)) }))
    track('report_acknowledged', { reportId, kind: report.kind })
    notify(report.authorId, 'report', {
      title: report.kind === 'report' ? 'Recebemos sua denúncia e estamos olhando.' : `Recebemos sua mensagem "${report.subject}" e estamos olhando.`,
      url: '/app/staff',
    })
  })
}

export type ReportDecision = { outcome: 'measure' | 'no-measure' | null; facts: string; measureNote: string }

/**
 * Decides a report. Whoever reported hears the status and only whether there was a measure. The person reported hears
 * the decision and the facts, with the chance to appeal, only when there was a measure; none of it carries who reported.
 */
export function decideReport(actorId: string, reportId: string, input: ReportDecision) {
  return mockAction('panel-admin.reports.decision.store', { actorId, reportId, outcome: input.outcome }, () => {
    const { state, report } = open(actorId, reportId)
    if (report.kind !== 'report') throw new MockError('Responda a uma mensagem com a resposta, não com uma decisão.')
    if (input.outcome !== 'measure' && input.outcome !== 'no-measure') throw new MockError('Diga se houve medida.', 'outcome')
    const facts = input.outcome === 'measure' ? requireText(input.facts, 20, 'Escreva os fatos que a pessoa denunciada vai ler, em ao menos 20 caracteres.', 'facts') : ''
    const measureNote = input.outcome === 'measure' ? requireText(input.measureNote, 10, 'Registre a medida, em ao menos 10 caracteres (só a staff lê).', 'measureNote') : input.measureNote.trim()
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      reports: s.reports.map((r) => (r.id === reportId ? {
        ...r, status: 'decided' as const, outcome: input.outcome, facts, measureNote,
        firstResponseAt: r.firstResponseAt ?? now, firstResponseBy: r.firstResponseBy ?? actorId, decidedAt: now, decidedBy: actorId,
      } : r)),
    }))
    track('report_decided', { reportId, outcome: input.outcome, targetType: report.targetType })
    notify(report.authorId, 'report', {
      title: input.outcome === 'measure' ? 'Sua denúncia foi analisada: houve uma medida.' : 'Sua denúncia foi analisada: não houve medida.',
      url: '/app/staff',
    })
    if (input.outcome === 'measure' && report.subjectUserId && report.targetType && state.users.some((u) => u.id === report.subjectUserId)) {
      notify(report.subjectUserId, 'report', {
        title: `A staff tomou uma decisão sobre ${REPORT_TARGET_LABELS[report.targetType].toLowerCase()} seu. Leia os fatos. Você pode recorrer.`,
        url: '/app/staff',
      })
    }
  })
}

/** The staff's answer to a message of "Falar com a staff" or "Ainda com dúvida?". */
export function replyToRequest(actorId: string, requestId: string, reply: string) {
  return mockAction('panel-admin.reports.reply.store', { actorId, requestId }, () => {
    const { report } = open(actorId, requestId)
    if (report.kind === 'report') throw new MockError('Decida uma denúncia com a decisão, não com uma resposta.')
    const text = requireText(reply, 10, 'Escreva a resposta, em ao menos 10 caracteres.', 'reply')
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      reports: s.reports.map((r) => (r.id === requestId ? { ...r, status: 'decided' as const, reply: text, firstResponseAt: r.firstResponseAt ?? now, firstResponseBy: r.firstResponseBy ?? actorId, decidedAt: now, decidedBy: actorId } : r)),
    }))
    track('report_decided', { reportId: requestId, kind: report.kind })
    notify(report.authorId, 'report', { title: `A staff respondeu "${report.subject}". Leia a resposta.`, url: '/app/staff' })
  })
}

/** The super admin designates the two or three staff who read reports and requests. */
export function setReportHandlers(actorId: string, userIds: string[]) {
  return mockAction('panel-admin.report-handlers.update', { actorId, userIds }, () => {
    const state = db.get()
    if (state.users.find((u) => u.id === actorId)?.role !== 'super-admin') throw new MockError('Só o super admin designa o grupo.')
    const ids = [...new Set(userIds)]
    if (ids.length < REPORT_HANDLERS_MIN || ids.length > REPORT_HANDLERS_MAX) throw new MockError(`Designe de ${REPORT_HANDLERS_MIN} a ${REPORT_HANDLERS_MAX} pessoas da staff.`)
    if (ids.some((id) => !isStaff(state.users.find((u) => u.id === id)))) throw new MockError('Só a staff entra no grupo.')
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      reportHandlers: ids.map((userId) => s.reportHandlers.find((h) => h.userId === userId) ?? { userId, designatedBy: actorId, designatedAt: now }),
    }))
    track('report_handlers_updated', { count: ids.length })
  })
}
