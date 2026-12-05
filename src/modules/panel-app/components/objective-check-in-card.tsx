import { useActionState, useState } from 'react'
import { Link } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { Textarea } from '@/components/ui/textarea'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useNow } from '@/hooks/use-now'
import { labelOf, OBJECTIVES } from '@/lib/member-profile'
import { useDb, type Objective, type ObjectiveCheckInProgress } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { CHECK_IN_NOTE_MAX, CHECK_IN_SCALE, checkInDue } from '@/mocks/objective-check-ins'
import { answerObjectiveCheckIn, dismissObjectiveCheckIn } from '@/modules/panel-app/features/matriz/matriz/check-ins/actions'
import { objectiveCheckInDebugActions } from './objective-check-in-debug'
import './objective-check-in-card.css'

/**
 * The monthly poll of the objective, on the Início: once a month, until the member answers or dismisses the month.
 * The answer is only theirs; the objective is written below, as the answer will save it. Renders nothing when not due.
 */
export function ObjectiveCheckInCard({ userId }: { userId: string }) {
  const state = useDb((s) => s)
  const now = useNow()
  useDebugActions('Enquete do objetivo', objectiveCheckInDebugActions(userId, () => undefined))
  if (!checkInDue(state, userId, now)) return null
  return <CheckInForm userId={userId} objective={state.users.find((u) => u.id === userId)?.objective ?? null} />
}

function CheckInForm({ userId, objective }: { userId: string; objective: Objective | null }) {
  const [progress, setProgress] = useState<ObjectiveCheckInProgress | null>(null)
  const [note, setNote] = useState('')
  const [dismissing, setDismissing] = useState(false)
  const [error, submit, pending] = useActionState(async () => {
    try {
      await answerObjectiveCheckIn(userId, { progress, note })
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)

  async function dismiss() {
    setDismissing(true)
    try {
      await dismissObjectiveCheckIn(userId)
    } finally {
      setDismissing(false)
    }
  }

  return (
    <Card className="objective-check-in" aria-labelledby="objective-check-in-title">
      <form action={submit} className="objective-check-in__form">
        <h2 id="objective-check-in-title" className="objective-check-in__title">Como você está em relação ao seu objetivo?</h2>
        <RadioCards
          aria-labelledby="objective-check-in-title"
          className="objective-check-in__scale"
          value={progress ?? ''}
          onValueChange={(value) => setProgress(value as ObjectiveCheckInProgress)}
          disabled={pending}
        >
          {CHECK_IN_SCALE.map((option) => (
            <RadioCard key={option.value} value={option.value} label={option.label} />
          ))}
        </RadioCards>
        <Textarea
          name="note"
          rows={2}
          maxLength={CHECK_IN_NOTE_MAX}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Quer deixar uma nota para você? (opcional)"
          aria-label="Nota opcional"
          disabled={pending}
        />
        <FormMessage tone="error">{error}</FormMessage>
        <div className="objective-check-in__actions">
          <Button type="submit" loading={pending} disabled={!progress || dismissing}>Responder</Button>
          <Button type="button" variant="ghost" loading={dismissing} disabled={pending} onClick={dismiss}>Agora não</Button>
        </div>
        <p className="objective-check-in__objective">
          {objective ? <>Seu objetivo: {labelOf(OBJECTIVES, objective)}. Só você vê sua resposta. </> : <>Você ainda não definiu um objetivo. <Link to="/app/settings/profile">Definir no perfil</Link>. </>}
        </p>
      </form>
    </Card>
  )
}
