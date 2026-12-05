import { useSearchParams } from 'react-router'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useDebugActions } from '@/debug/use-debug-actions'
import { ACTIVITY_LABELS } from '@/mocks/activity'
import { db, useDb } from '@/mocks/db'
import { formatDateTime } from '@/mocks/squads'
import './index.css'

const PAGE = 20

/** What the staff did to people and community content, newest first. Only the staff reads it (docs/staff.md). */
export default function Activity() {
  const log = useDb((s) => s.activityLog)
  const users = useDb((s) => s.users)
  const [params, setParams] = useSearchParams()
  const limit = Math.max(PAGE, Number(params.get('limit')) || PAGE)
  const entries = log.toSorted((a, b) => b.at.localeCompare(a.at))
  const shown = entries.slice(0, limit)
  const name = (id: string) => users.find((u) => u.id === id)?.name ?? 'Conta removida'
  // A user subject reads by name; the others by what they are.
  const subject = (e: (typeof log)[number]) => (e.subjectType === 'user' ? ` ${name(e.subjectId)}` : '')

  useDebugActions('Atividade', [
    {
      label: 'Gerar 40 registros',
      run: () =>
        db.set((s) => ({
          ...s,
          activityLog: [
            ...s.activityLog,
            ...Array.from({ length: 40 }, (_, i) => ({
              id: crypto.randomUUID(),
              actorId: s.adminSession?.userId ?? s.users[0].id,
              action: 'user.suspended' as const,
              subjectType: 'user' as const,
              subjectId: s.users[i % s.users.length].id,
              reason: `Registro gerado ${i + 1} para testar a lista longa.`,
              at: new Date(Date.now() - i * 3_600_000).toISOString(),
            })),
          ],
        })),
    },
    { label: 'Esvaziar o log', run: () => db.set((s) => ({ ...s, activityLog: [] })) },
  ])

  return (
    <div className="activity-page">
      <PageHeader title="Atividade" description="O que a staff fez com pessoas e com o conteúdo da comunidade: suspensões, papéis, remoções do Feed e conquistas. Só a staff lê." />
      <Card>
        {entries.length === 0 ? (
          <p className="activity-page__muted">Nada registrado ainda. Suspender, excluir, mudar papéis ou remover do Feed aparece aqui.</p>
        ) : (
          <ol className="activity-page__list">
            {shown.map((e) => (
              <li key={e.id} className="activity-page__row">
                <p className="activity-page__title" title={`${name(e.actorId)}: ${ACTIVITY_LABELS[e.action]}${subject(e)}`}>
                  <strong>{name(e.actorId)}</strong> {ACTIVITY_LABELS[e.action].toLowerCase()}
                  {subject(e)}
                </p>
                {e.reason && <p className="activity-page__muted">{e.reason}</p>}
                <time className="activity-page__muted" dateTime={e.at}>
                  {formatDateTime(e.at)}
                </time>
              </li>
            ))}
          </ol>
        )}
        {entries.length > shown.length && (
          <div className="activity-page__more">
            <Button variant="secondary" onClick={() => setParams({ limit: String(limit + PAGE) }, { replace: true, preventScrollReset: true })}>
              Carregar mais ({entries.length - shown.length})
            </Button>
          </div>
        )}
      </Card>
    </div>
  )
}
