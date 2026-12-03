import { useActionState, useState } from 'react'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useNow } from '@/hooks/use-now'
import { useDb, type Squad } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { dayOf, formatDate, ruleValue } from '@/mocks/squads'
import { announceCaptainExit } from '../actions'
import './captain-exit-card.css'

const DAY = 24 * 60 * 60 * 1000

/**
 * The captain's exit, in its own card. The captain says the day they leave (the recommended notice is
 * suggested, a closer day is allowed) and confirms it, because the day does not change afterwards; once
 * said, the whole squad reads the day and what happens on it.
 */
export function CaptainExitCard({ squad, userId, captainName }: { squad: Squad; userId: string; captainName: string }) {
  const now = useNow()
  const mine = squad.captainId === userId
  // The recommended notice is a squad rule (Regras dos squads).
  const notice = useDb((s) => ruleValue(s, 'captain_exit_notice_days'))
  const [leavesAt, setLeavesAt] = useState(() => dayOf(now + notice * DAY))
  const [confirming, setConfirming] = useState(false)
  const [error, submit, pending] = useActionState(async () => {
    try {
      await announceCaptainExit(userId, squad.id, leavesAt)
      return null
    } catch (e) {
      return errorMessage(e)
    } finally {
      setConfirming(false)
    }
  }, null)

  if (squad.captainLeavesAt) {
    return (
      <Card className="captain-exit-card" aria-label="Saída do capitão">
        <h2>
          {mine ? 'Você' : captainName} sai do squad em {formatDate(squad.captainLeavesAt)}
        </h2>
        <p className="captain-exit-card__text">
          Até lá, {mine ? 'você continua' : 'continua'} como capitão e ninguém assume o lugar. Nesse dia, a staff aloca o novo capitão. Até
          ele assumir, o squad fica inativo e o projeto para, sem perder nada do que o time fez.
        </p>
        {mine && <p className="captain-exit-card__text">Se mudar de ideia, fale com a staff.</p>}
      </Card>
    )
  }

  if (!mine) return null
  return (
    <Card className="captain-exit-card" aria-label="Saída do capitão">
      <h2>Sair da capitania</h2>
      <p className="captain-exit-card__text">
        Avise o dia em que você sai. Recomendamos {notice} dias de aviso; se precisar, escolha um dia mais próximo. Até
        lá, você continua como capitão. Depois de avisar, o dia não muda.
      </p>
      <form id="captain-exit" action={submit} className="captain-exit-card__form">
        <Label htmlFor="captain-exit-day">Dia em que você sai</Label>
        <Input
          id="captain-exit-day"
          type="date"
          className="captain-exit-card__day"
          min={dayOf(now + DAY)}
          value={leavesAt}
          onChange={(e) => setLeavesAt(e.target.value)}
        />
        <Button type="button" variant="danger" size="sm" loading={pending} disabled={!leavesAt} onClick={() => setConfirming(true)}>
          Avisar saída
        </Button>
        <FormMessage tone="error">{error}</FormMessage>
      </form>
      <Dialog open={confirming} onOpenChange={(open) => !pending && setConfirming(open)}>
        <DialogContent
          title={`Sair do squad em ${formatDate(leavesAt)}?`}
          description="Depois de avisar, o dia não muda. O squad inteiro vê a data, e a staff aloca o novo capitão nesse dia. Se mudar de ideia, fale com a staff."
          footer={
            <>
              <DialogClose asChild>
                <Button variant="secondary" disabled={pending}>
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" form="captain-exit" variant="danger" loading={pending}>
                Avisar saída
              </Button>
            </>
          }
        />
      </Dialog>
    </Card>
  )
}
