import { useState } from 'react'
import { FormMessage } from '@/components/form-message'
import { Card, CardHeader } from '@/components/ui/card'
import { useDebugActions } from '@/debug/use-debug-actions'
import { formatMonth } from '@/lib/dates'
import { labelOf, OBJECTIVES } from '@/lib/member-profile'
import { useDb } from '@/mocks/db'
import { CHECK_IN_SCALE } from '@/mocks/objective-check-ins'
import { objectiveCheckInDebugActions } from './objective-check-in-debug'
import './objective-history.css'

/**
 * "Seu objetivo, mês a mês" on the Matriz: the member's monthly answers in words, newest first. No score, no
 * average, no chart that ranks: only the member reads it.
 */
export function ObjectiveHistory({ userId }: { userId: string }) {
  const answers = useDb((s) => s.objectiveCheckIns.filter((c) => c.userId === userId).toSorted((a, b) => b.answeredAt.localeCompare(a.answeredAt)))
  const [error, setError] = useState<string | null>(null)
  useDebugActions('Enquete do objetivo', objectiveCheckInDebugActions(userId, setError))
  return (
    <Card className="objective-history" aria-labelledby="objective-history-title">
      <CardHeader>
        <h2 id="objective-history-title">Seu objetivo, mês a mês</h2>
      </CardHeader>
      <p className="objective-history__hint">Uma resposta por mês, só sua. A staff vê apenas totais, sem nomes.</p>
      <FormMessage tone="error">{error}</FormMessage>
      {answers.length === 0 ? (
        <p className="objective-history__empty">Você ainda não respondeu. A pergunta aparece no Início uma vez por mês.</p>
      ) : (
        <ol className="objective-history__list">
          {answers.map((a) => (
            <li key={a.id} className="objective-history__item">
              <time dateTime={a.answeredAt} className="objective-history__month">{formatMonth(a.answeredAt)}</time>
              <span className="objective-history__answer">{CHECK_IN_SCALE.find((o) => o.value === a.progress)?.label}</span>
              <span className="objective-history__objective" title={labelOf(OBJECTIVES, a.objective)}>{labelOf(OBJECTIVES, a.objective)}</span>
              {a.note && <p className="objective-history__note">{a.note}</p>}
            </li>
          ))}
        </ol>
      )}
    </Card>
  )
}
