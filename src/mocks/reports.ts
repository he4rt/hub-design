import type { MockDb, ReportReason, ReportTargetType, StaffReport, User } from './db'
import { ruleAt } from './squads'

export const REPORT_TARGET_LABELS: Record<ReportTargetType, string> = {
  'feed-post': 'Publicação do Feed',
  'feed-comment': 'Comentário do Feed',
  'showcase-project': 'Projeto do Showcase',
  'showcase-feedback': 'Retorno do Showcase',
}

/** Prototype list of reasons: the team has not decided it (docs/denuncias-e-pedidos.md, Em aberto). */
export const REPORT_REASONS: Record<ReportReason, string> = {
  offensive: 'Ofensivo ou desrespeitoso',
  spam: 'Spam ou propaganda',
  'private-data': 'Dados pessoais de alguém',
  other: 'Outro',
}

export const REPORT_KIND_LABELS: Record<StaffReport['kind'], string> = {
  report: 'Denúncia',
  support: 'Mensagem à staff',
  help: 'Dúvida da central de ajuda',
}

export const REPORT_HANDLERS_MIN = 2
export const REPORT_HANDLERS_MAX = 3

/** Description of what happened, when there is no link; with a link, the description is optional. */
export const REPORT_MESSAGE_MIN = 30
export const REPORT_MESSAGE_MAX = 1000

/** The staff the super admin designated: only they read reports and requests (04/12). */
export function isReportHandler(state: MockDb, userId: string | null | undefined): boolean {
  return !!userId && (state.reportHandlers ?? []).some((h) => h.userId === userId)
}

/** The first answer is due this many days after the report, by the rule in force the day it was made. */
export function firstResponseDue(state: MockDb, report: Pick<StaffReport, 'createdAt'>): string {
  const days = ruleAt(state, 'report_first_response_days', report.createdAt)
  return new Date(new Date(report.createdAt).getTime() + days * 86_400_000).toISOString()
}

/** The person who owns the target, whom the report is about; null when the target is gone. */
export function targetOwner(state: MockDb, type: ReportTargetType, id: string): string | null {
  if (type === 'feed-post') return state.feedPosts.find((p) => p.id === id && !p.deletedAt)?.userId ?? null
  if (type === 'feed-comment') return state.feedComments.find((c) => c.id === id && !c.deletedAt)?.userId ?? null
  if (type === 'showcase-project') return state.showcaseProjects.find((p) => p.id === id && !p.deletedAt)?.authorId ?? null
  return state.showcaseFeedbacks.find((f) => f.id === id)?.authorId ?? null
}

/** What the person who reported reads: the status, and after the decision only whether there was a measure. */
function asAuthor(r: StaffReport): StaffReport {
  const decided = r.status === 'decided'
  return {
    ...r, subjectUserId: null, facts: '', measureNote: '', outcome: decided ? r.outcome : null, reply: decided ? r.reply : '',
    firstResponseBy: null, decidedBy: null, appealText: null, appealedAt: null,
  }
}

/** What the person reported reads: the decision and the facts, never who reported nor the proof. Only when there was a measure. */
function asSubject(r: StaffReport): StaffReport {
  return { ...r, authorId: '', message: '', evidenceUrl: null, subject: '', measureNote: '', firstResponseBy: null, decidedBy: null }
}

/**
 * The reports and the designated group, as the API sends them: the designated staff read every one; the others
 * read only what is theirs, cut as above. The captain, the squad and the rest of the staff never read the rest.
 */
export function reportsFor(state: MockDb, me: string | null, staff: User | undefined): Pick<MockDb, 'reports' | 'reportHandlers'> {
  const reports = state.reports ?? []
  const handlers = state.reportHandlers ?? []
  if (staff && isReportHandler(state, staff.id)) return { reports, reportHandlers: handlers }
  const own = reports.flatMap((r) => {
    if (!me) return []
    if (r.authorId === me) return [asAuthor(r)]
    if (r.kind === 'report' && r.subjectUserId === me && r.status === 'decided' && r.outcome === 'measure') return [asSubject(r)]
    return []
  })
  // The super admin designates the group, so reads who is in it; nobody else does.
  return { reports: own, reportHandlers: staff?.role === 'super-admin' ? handlers : [] }
}

/** A short reading of the reported content, for the staff: who reads it already knows who reported. */
export function targetPreview(state: MockDb, type: ReportTargetType, id: string): string {
  const text =
    type === 'feed-post' ? state.feedPosts.find((p) => p.id === id)?.learned
    : type === 'feed-comment' ? state.feedComments.find((c) => c.id === id)?.body
    : type === 'showcase-project' ? state.showcaseProjects.find((p) => p.id === id)?.title
    : state.showcaseFeedbacks.find((f) => f.id === id)?.body
  return text?.trim() ? text.trim().slice(0, 280) : 'O conteúdo não existe mais.'
}

/** Reports and requests waiting for the first answer or the decision: what the menu counts for the designated staff. */
export function pendingReports(state: MockDb): number {
  return (state.reports ?? []).filter((r) => r.status !== 'decided').length
}
