import { useActionState, useState } from 'react'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useNow } from '@/hooks/use-now'
import type { MockDb, Project } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { applicationWindow, dayOf, formatDate, reopenBlocker } from '@/mocks/squads'
import { reopenApplications } from '../../projects/actions'
import './reopen-window.css'

const DAY = 24 * 60 * 60 * 1000

/**
 * With the window closed, the captain opens a new one. The waiting list comes first: while someone is in
 * line, the button stays disabled with the reason, and it frees once the list is empty and a seat is free.
 */
export function ReopenWindow({ state, project, actorId }: { state: MockDb; project: Project; actorId: string }) {
  const now = useNow()
  const [closesOn, setClosesOn] = useState(() => dayOf(now + 7 * DAY))
  const window = applicationWindow(state, project, now)
  const blocker = reopenBlocker(state, project, now)
  const [error, submit, pending] = useActionState(async () => {
    try {
      await reopenApplications(actorId, project.id, closesOn)
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)

  if (project.roles.length === 0 || (window && window.status !== 'closed')) return null
  return (
    <Card className="reopen-window" aria-label="Candidaturas fechadas">
      <h2>Candidaturas fechadas</h2>
      <p className="squad-page__muted">
        {window ? `A última janela fechou em ${formatDate(window.closesAt)}. ` : ''}
        Abra outra quando houver lugar livre e ninguém na lista de espera. Quem entrar apta e sem lugar vai para o fim da fila.
      </p>
      <form action={submit} className="reopen-window__form">
        <Label htmlFor="reopen-closes-on">Fecham em</Label>
        <Input id="reopen-closes-on" type="date" className="reopen-window__day" min={dayOf(now + DAY)} value={closesOn} onChange={(e) => setClosesOn(e.target.value)} />
        <Button type="submit" size="sm" loading={pending} disabled={!!blocker || !closesOn}>
          Reabrir candidaturas
        </Button>
      </form>
      <FormMessage tone="error">{error ?? blocker}</FormMessage>
    </Card>
  )
}
