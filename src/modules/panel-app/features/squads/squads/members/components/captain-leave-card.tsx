import { useActionState, useState } from 'react'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { useActionRunner } from '@/hooks/use-action-runner'
import { useDb, type Squad } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { activeProject, formatDate, openLeave, ruleValue, subcaptainOf, userName } from '@/mocks/squads'
import { returnFromCaptainLeave, startCaptainLeave } from '../actions'
import './captain-leave-card.css'

/**
 * The captain's temporary leave (04/12). The captain steps away with a reason only the staff reads: the subcaptain takes over as
 * interim; without one, the staff invites an interim. The squad reads who is away and who covers; the captain comes back whenever they want.
 */
export function CaptainLeaveCard({ squad, userId }: { squad: Squad; userId: string }) {
  const leave = useDb((s) => openLeave(s, squad.id))
  const subcaptain = useDb((s) => {
    const id = subcaptainOf(s, squad)
    return id ? userName(s, id) : null
  })
  const days = useDb((s) => ruleValue(s, 'captain_leave_days'))
  const interim = useDb((s) => (leave?.interimId ? userName(s, leave.interimId) : null))
  const captainName = useDb((s) => (leave ? userName(s, leave.captainId) : ''))
  const project = useDb((s) => activeProject(s, squad.id))
  const { run, pending, error } = useActionRunner()
  const [open, setOpen] = useState(false)
  const [formError, submit, submitting] = useActionState(async (_: string | null, form: FormData) => {
    try {
      await startCaptainLeave(userId, squad.id, String(form.get('reason') ?? ''))
      setOpen(false)
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)

  if (leave) {
    const away = leave.captainId === userId
    return (
      <Card className="captain-leave-card" aria-label="Afastamento do capitão">
        <h2>{away ? 'Você está afastado' : `${captainName} está afastado`}</h2>
        <p className="captain-leave-card__text">
          Até {formatDate(leave.endsAt)}.{' '}
          {interim ? `${interim} cobre como capitão interino.` : 'O squad espera um interino que a staff convida; a staff cobre entregas e candidaturas enquanto isso.'}
        </p>
        {away && (
          <Button variant="secondary" size="sm" loading={pending} onClick={() => run(() => returnFromCaptainLeave(userId, squad.id))}>
            Voltar a ser capitão
          </Button>
        )}
        <FormMessage tone="error">{error}</FormMessage>
      </Card>
    )
  }

  if (squad.captainId !== userId || project?.status !== 'active') return null
  return (
    <Card className="captain-leave-card" aria-label="Afastamento do capitão">
      <h2>Afastar-se por um tempo</h2>
      <p className="captain-leave-card__text">
        Até {days} dias, com uma prorrogação da staff. {subcaptain ? `${subcaptain}, o subcapitão, cobre como interino.` : 'Sem subcapitão, a staff convida um interino.'} O motivo é só da staff.
      </p>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        Me afastar
      </Button>
      <Dialog open={open} onOpenChange={(o) => !submitting && setOpen(o)}>
        <DialogContent
          title={`Se afastar do ${squad.name}?`}
          description="Você continua no squad como membro e volta a ser capitão quando quiser, dentro do prazo. O squad é avisado de quem cobre, sem o motivo."
          footer={
            <>
              <DialogClose asChild>
                <Button variant="secondary" disabled={submitting}>
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" form="captain-leave" loading={submitting}>
                Me afastar
              </Button>
            </>
          }
        >
          <form id="captain-leave" action={submit} className="captain-leave-card__form">
            <Field id="captain-leave-reason" label="Motivo, para a staff" hint="Só a staff lê. Pelo menos 10 caracteres." required>
              <Textarea id="captain-leave-reason" name="reason" rows={4} minLength={10} required />
            </Field>
            <FormMessage tone="error">{formError}</FormMessage>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
