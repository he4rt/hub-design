import { useActionState, useState } from 'react'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { errorMessage } from '@/mocks/mock-action'
import { INACTIVITY_MESSAGE_MIN, suggestedInactivityMessage } from '@/mocks/squads'
import { freeInactiveSeat, sendInactivityMessage } from '../actions'
import './inactivity-actions.css'

/**
 * The captain's "Mandar mensagem": a short form with the suggested text, editable. The person reads it in
 * Meu squad, from the captain, and answers "Vou continuar" or "Quero sair".
 */
export function SendInactivityMessage({
  userId,
  membershipId,
  name,
  projectName,
  repeat,
  className,
}: {
  userId: string
  membershipId: string
  name: string
  projectName: string
  /** The person said "Vou continuar" before: the suggested text says the seat may be freed. */
  repeat: boolean
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const [error, submit, pending] = useActionState(async (_: string | null, form: FormData) => {
    try {
      await sendInactivityMessage(userId, membershipId, String(form.get('message') ?? ''))
      setOpen(false)
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)
  const formId = `inactivity-message-${membershipId}`

  return (
    <>
      <Button variant="secondary" size="sm" className={className} onClick={() => setOpen(true)}>
        Mandar mensagem
      </Button>
      <Dialog open={open} onOpenChange={(o) => !pending && setOpen(o)}>
        <DialogContent
          title={`Mensagem para ${name}`}
          description="Só a pessoa lê, em Meu squad, e responde se continua ou sai."
          footer={
            <>
              <DialogClose asChild>
                <Button variant="secondary" disabled={pending}>
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" form={formId} loading={pending}>
                Mandar
              </Button>
            </>
          }
        >
          {/* The dialog unmounts when closed, so the suggested text comes back each time it opens. */}
          <form id={formId} action={submit} className="inactivity-actions__form">
            <Field id={`${formId}-text`} label="Mensagem" hint={`Pelo menos ${INACTIVITY_MESSAGE_MIN} caracteres.`} required>
              <Textarea
                id={`${formId}-text`}
                name="message"
                rows={6}
                minLength={INACTIVITY_MESSAGE_MIN}
                required
                defaultValue={suggestedInactivityMessage(name, projectName, repeat)}
              />
            </Field>
            <FormMessage tone="error">{error}</FormMessage>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}

/**
 * The captain's "Liberar o lugar", after the free days without activity and without an answer. Confirmed in
 * a dialog: the participation closes, the history stays and the seat goes to the waiting list.
 */
export function FreeInactiveSeat({ userId, membershipId, name, className }: { userId: string; membershipId: string; name: string; className?: string }) {
  const [open, setOpen] = useState(false)
  const [error, submit, pending] = useActionState(async (_: string | null, form: FormData) => {
    try {
      await freeInactiveSeat(userId, membershipId, String(form.get('feedback') ?? ''))
      setOpen(false)
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)

  return (
    <>
      <Button variant="secondary" size="sm" className={className} onClick={() => setOpen(true)}>
        Liberar o lugar
      </Button>
      <Dialog open={open} onOpenChange={(o) => !pending && setOpen(o)}>
        <DialogContent
          title={`Liberar o lugar de ${name}?`}
          description="A pessoa sai do projeto e perde o acesso ao repositório. O lugar vai para a lista de espera, e o que ela fez continua no histórico."
          footer={
            <>
              <DialogClose asChild>
                <Button variant="secondary" disabled={pending}>
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" form={`free-seat-${membershipId}`} variant="danger" loading={pending}>
                Liberar o lugar
              </Button>
            </>
          }
        >
          <form id={`free-seat-${membershipId}`} action={submit} className="inactivity-actions__form">
            <Field id={`free-seat-${membershipId}-text`} label={`Retorno para ${name}`} hint="Só a pessoa lê. Pelo menos 30 caracteres." required>
              <Textarea id={`free-seat-${membershipId}-text`} name="feedback" rows={5} minLength={30} required />
            </Field>
            <FormMessage tone="error">{error}</FormMessage>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
