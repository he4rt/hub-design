import { track } from '@/mocks/analytics'
import { db, newId, type MockDb, type ReportReason, type ReportTargetType } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { notify } from '@/mocks/notifications'
import { REPORT_MESSAGE_MAX, REPORT_MESSAGE_MIN, REPORT_REASONS, REPORT_TARGET_LABELS, targetOwner } from '@/mocks/reports'
import { requireText } from '@/mocks/squads'

const URL_PATTERN = /^https:\/\/\S+$/

/** A report needs proof: a link (a print goes as a link too) or a description of what happened. */
export type ReportInput = { targetType: ReportTargetType; targetId: string; reason: ReportReason | null; message: string; evidenceUrl: string }

/** Tells the designated group a new item waits; the staff reads it in the /admin queue. */
function notifyHandlers(state: MockDb, title: string) {
  for (const h of state.reportHandlers ?? []) notify(h.userId, 'report', { title, url: '/admin/community/reports' })
}

/**
 * "Denunciar": anonymous to the person reported, known to the designated staff. It lands in the queue of reports
 * and requests. The captain never reads it (04/12).
 */
export function createReport(userId: string, input: ReportInput) {
  return mockAction('panel-app.reports.store', { userId, ...input }, () => {
    const state = db.get()
    if (!(input.targetType in REPORT_TARGET_LABELS)) throw new MockError('Escolha o que denunciar.')
    const subjectUserId = targetOwner(state, input.targetType, input.targetId)
    if (!subjectUserId) throw new MockError('Este conteúdo não existe mais.')
    if (subjectUserId === userId) throw new MockError('Você não pode denunciar o que você mesmo publicou.')
    if (!input.reason || !(input.reason in REPORT_REASONS)) throw new MockError('Escolha o motivo da denúncia.', 'reason')
    const link = input.evidenceUrl.trim()
    const message = input.message.trim()
    if (link && !URL_PATTERN.test(link)) throw new MockError('Use um link que comece com https://.', 'evidenceUrl')
    if (!link && message.length < REPORT_MESSAGE_MIN) throw new MockError(`Traga uma prova: um link ou a descrição do que aconteceu, com ao menos ${REPORT_MESSAGE_MIN} caracteres.`, 'message')
    if (message.length > REPORT_MESSAGE_MAX) throw new MockError(`Use até ${REPORT_MESSAGE_MAX} caracteres.`, 'message')
    if (state.reports.some((r) => r.kind === 'report' && r.authorId === userId && r.targetType === input.targetType && r.targetId === input.targetId && r.status !== 'decided'))
      throw new MockError('Você já denunciou isto. A staff está analisando.')
    const id = newId()
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      reports: [...s.reports, {
        id, kind: 'report', authorId: userId, subjectUserId, targetType: input.targetType, targetId: input.targetId, reason: input.reason,
        subject: '', message, evidenceUrl: link || null, status: 'received', firstResponseAt: null, firstResponseBy: null, outcome: null,
        facts: '', measureNote: '', reply: '', decidedAt: null, decidedBy: null, appealText: null, appealedAt: null, createdAt: now,
      }],
    }))
    track('report_created', { reportId: id, targetType: input.targetType, reason: input.reason })
    notifyHandlers(state, 'Nova denúncia na fila. Responda em até 3 dias.')
    return { id }
  })
}

/** "Falar com a staff" and "Ainda com dúvida?" of the help center: a message to the same queue. */
export function createStaffRequest(userId: string, input: { kind: 'support' | 'help'; subject: string; message: string }) {
  return mockAction('panel-app.staff-requests.store', { userId, ...input }, () => {
    const state = db.get()
    if (input.kind !== 'support' && input.kind !== 'help') throw new MockError('Escolha o tipo do pedido.')
    const subject = input.kind === 'help' ? input.subject.trim() || 'Dúvida da central de ajuda' : requireText(input.subject, 5, 'Diga o assunto, em ao menos 5 caracteres.', 'subject')
    const message = requireText(input.message, 20, 'Conte o que você precisa, em ao menos 20 caracteres.', 'message')
    if (subject.length > 120) throw new MockError('Use até 120 caracteres no assunto.', 'subject')
    if (message.length > REPORT_MESSAGE_MAX) throw new MockError(`Use até ${REPORT_MESSAGE_MAX} caracteres.`, 'message')
    const id = newId()
    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      reports: [...s.reports, {
        id, kind: input.kind, authorId: userId, subjectUserId: null, targetType: null, targetId: null, reason: null, subject, message,
        evidenceUrl: null, status: 'received', firstResponseAt: null, firstResponseBy: null, outcome: null, facts: '', measureNote: '', reply: '',
        decidedAt: null, decidedBy: null, appealText: null, appealedAt: null, createdAt: now,
      }],
    }))
    track('staff_request_created', { reportId: id, kind: input.kind })
    notifyHandlers(state, input.kind === 'help' ? 'Nova dúvida da central de ajuda na fila.' : 'Nova mensagem para a staff na fila.')
    return { id }
  })
}

/** The person reported appeals a measure, once. Who analyzes the appeal, and how soon, is still open. */
export function appealReport(userId: string, reportId: string, text: string) {
  return mockAction('panel-app.reports.appeal.store', { userId, reportId }, () => {
    const state = db.get()
    const report = state.reports.find((r) => r.id === reportId && r.kind === 'report' && r.subjectUserId === userId)
    if (!report || report.status !== 'decided' || report.outcome !== 'measure') throw new MockError('Não há uma decisão sobre você para recorrer.')
    if (report.appealedAt) throw new MockError('Você já recorreu desta decisão.')
    const reason = requireText(text, 20, 'Conte por que você discorda, em ao menos 20 caracteres.', 'appeal')
    if (reason.length > REPORT_MESSAGE_MAX) throw new MockError(`Use até ${REPORT_MESSAGE_MAX} caracteres.`, 'appeal')
    const now = new Date().toISOString()
    db.set((s) => ({ ...s, reports: s.reports.map((r) => (r.id === reportId ? { ...r, appealText: reason, appealedAt: now } : r)) }))
    track('report_appealed', { reportId })
    notifyHandlers(state, 'Uma pessoa recorreu de uma decisão de denúncia.')
    return { reportId }
  })
}
