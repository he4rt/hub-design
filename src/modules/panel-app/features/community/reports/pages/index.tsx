import { useActionState, useState } from 'react'
import { Link } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { db, newId, useDb, type StaffReport } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { REPORT_KIND_LABELS, REPORT_MESSAGE_MAX, REPORT_TARGET_LABELS } from '@/mocks/reports'
import { formatDate } from '@/mocks/squads'
import { useAccount } from '@/modules/panel-app/hooks/use-account'
import { appealReport, createStaffRequest } from '../actions'
import './index.css'

/** What the person who sent it reads once decided: the status and, in a report, only whether there was a measure. */
function answerOf(r: StaffReport): string {
  if (r.status !== 'decided') return r.status === 'acknowledged' ? 'Recebemos e estamos olhando.' : 'A staff responde que recebeu em até 3 dias.'
  if (r.kind === 'report') return r.outcome === 'measure' ? 'Houve uma medida.' : 'Não houve medida.'
  return r.reply
}

/**
 * Falar com a staff: send a message to the same queue as the reports, and follow what you sent. A person who was
 * reported and received a decision reads the facts here, and can appeal.
 */
export default function Index() {
  const account = useAccount()
  const userId = account?.id ?? ''
  const reports = useDb((s) => s.reports)
  const mine = reports.filter((r) => r.authorId === userId).toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
  const about = reports.filter((r) => r.kind === 'report' && r.subjectUserId === userId && r.status === 'decided').toSorted((a, b) => (b.decidedAt ?? '').localeCompare(a.decidedAt ?? ''))
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [result, submit, pending] = useActionState(async (): Promise<{ ok: boolean; text: string } | null> => {
    try {
      await createStaffRequest(userId, { kind: 'support', subject, message })
      setSubject('')
      setMessage('')
      return { ok: true, text: 'Mensagem enviada. Você acompanha a resposta pelo sino.' }
    } catch (e) {
      return { ok: false, text: errorMessage(e) }
    }
  }, null)

  useDebugActions('Falar com a staff', [
    { label: 'Preencher mensagem válida', run: () => { setSubject('Dúvida sobre o meu squad'); setMessage('Quero entender como pedir a troca de função no projeto em que estou.') } },
    { label: 'Mensagem curta (erro esperado)', run: () => { setSubject('Oi'); setMessage('Ajuda') } },
    {
      label: 'Gerar 12 envios',
      run: () => db.set((s) => ({
        ...s,
        reports: [...s.reports, ...Array.from({ length: 12 }, (_, i): StaffReport => ({
          id: newId(), kind: 'support', authorId: userId, subjectUserId: null, targetType: null, targetId: null, reason: null, subject: `Pergunta ${i + 1} sobre o Hub`,
          message: 'Mensagem de exemplo gerada pelo debug.', evidenceUrl: null, status: i % 3 === 0 ? 'decided' : i % 3 === 1 ? 'acknowledged' : 'received',
          firstResponseAt: null, firstResponseBy: null, outcome: null, facts: '', measureNote: '', reply: i % 3 === 0 ? 'Resolvido: veja Meu squad.' : '', decidedAt: null, decidedBy: null,
          appealText: null, appealedAt: null, createdAt: new Date(Date.now() - i * 86_400_000).toISOString(),
        })),
        ],
      })),
    },
    {
      label: 'Receber uma decisão sobre mim (fatos e recurso)',
      run: () => db.set((s) => ({
        ...s,
        reports: [...s.reports, {
          id: newId(), kind: 'report', authorId: s.users.find((u) => u.id !== userId && u.role === 'member')?.id ?? '', subjectUserId: userId, targetType: 'feed-comment', targetId: 'x', reason: 'offensive',
          subject: '', message: 'Texto da denúncia.', evidenceUrl: null, status: 'decided', firstResponseAt: new Date().toISOString(), firstResponseBy: null, outcome: 'measure',
          facts: 'Um comentário seu usou linguagem ofensiva com outra pessoa. O comentário foi removido.', measureNote: 'Comentário removido.', reply: '', decidedAt: new Date().toISOString(), decidedBy: null,
          appealText: null, appealedAt: null, createdAt: new Date().toISOString(),
        }],
      })),
    },
    { label: 'Esvaziar meus envios', run: () => db.set((s) => ({ ...s, reports: s.reports.filter((r) => r.authorId !== userId && r.subjectUserId !== userId) })) },
  ])

  if (!account) return null
  return (
    <div className="staff-contact">
      <PageHeader title="Falar com a staff" description="Pedidos, dúvidas e denúncias que você enviou. Só a staff designada lê; o capitão nunca vê." />
      {about.map((r) => <AppealCard key={r.id} report={r} userId={userId} />)}
      <div className="staff-contact__layout">
        <Card>
          <CardHeader><h2>Nova mensagem</h2></CardHeader>
          <form action={submit} className="staff-contact__form">
            <Field id="staff-subject" label="Assunto"><Input id="staff-subject" value={subject} maxLength={120} disabled={pending} onChange={(e) => setSubject(e.target.value)} /></Field>
            <Field id="staff-message" label="Mensagem" hint="Conte o que você precisa. Para denunciar algo, use Denunciar no próprio conteúdo.">
              <Textarea id="staff-message" rows={5} maxLength={REPORT_MESSAGE_MAX} value={message} disabled={pending} onChange={(e) => setMessage(e.target.value)} />
            </Field>
            <FormMessage tone={result?.ok === false ? 'error' : 'success'}>{result?.text}</FormMessage>
            <div><Button type="submit" loading={pending} disabled={subject.trim().length < 5 || message.trim().length < 20}>Enviar à staff</Button></div>
          </form>
          <p className="staff-contact__muted">Tem uma dúvida sobre regras? Veja antes a <Link to="/app/help">central de ajuda</Link>.</p>
        </Card>
        <section className="staff-contact__list" aria-labelledby="staff-contact-sent">
          <h2 id="staff-contact-sent">Seus envios ({mine.length})</h2>
          {mine.length === 0 ? (
            <p className="staff-contact__muted">Você ainda não enviou nada à staff.</p>
          ) : (
            <ul className="staff-contact__items">
              {mine.map((r) => (
                <li key={r.id}>
                  <Card className="staff-contact__item">
                    <CardHeader>
                      <h3 title={r.subject || (r.targetType ? REPORT_TARGET_LABELS[r.targetType] : '')}>{r.subject || (r.targetType ? `Denúncia: ${REPORT_TARGET_LABELS[r.targetType].toLowerCase()}` : REPORT_KIND_LABELS[r.kind])}</h3>
                      <StateChip entity="staff-report" state={r.status} />
                    </CardHeader>
                    <p className="staff-contact__muted">{REPORT_KIND_LABELS[r.kind]}, enviada em {formatDate(r.createdAt)}.</p>
                    <p className="staff-contact__text">{answerOf(r)}</p>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

/** A decision about the person: the facts, never who reported nor the proof, and one chance to appeal. */
function AppealCard({ report, userId }: { report: StaffReport; userId: string }) {
  const { run, pending, error } = useActionRunner()
  const [text, setText] = useState('')
  return (
    <Card className="staff-contact__decision">
      <CardHeader><h2>Uma decisão da staff sobre {report.targetType ? REPORT_TARGET_LABELS[report.targetType].toLowerCase() : 'conteúdo'} seu</h2></CardHeader>
      <p className="staff-contact__text">{report.facts}</p>
      <p className="staff-contact__muted">Decidida em {formatDate(report.decidedAt)}. Por regra, não mostramos quem denunciou.</p>
      {report.appealedAt ? (
        <p className="staff-contact__muted">Você recorreu em {formatDate(report.appealedAt)}. A staff responde pelo sino.</p>
      ) : (
        <>
          <Field id={`appeal-${report.id}`} label="Quer recorrer?" hint="Conte por que você discorda, em ao menos 20 caracteres.">
            <Textarea id={`appeal-${report.id}`} rows={3} maxLength={REPORT_MESSAGE_MAX} value={text} disabled={pending} onChange={(e) => setText(e.target.value)} />
          </Field>
          <FormMessage tone="error">{error}</FormMessage>
          <div><Button loading={pending} disabled={text.trim().length < 20} onClick={() => run(() => appealReport(userId, report.id, text))}>Recorrer da decisão</Button></div>
        </>
      )}
    </Card>
  )
}
