import { useActionState, useState } from 'react'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useDb, type Squad } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { isStalled, openLeave, ruleValue, squadVoters, subcaptainOf } from '@/mocks/squads'
import { leaveCaptaincy } from '../actions'
import './captain-exit-card.css'

/**
 * The captain's exit (04/12): at once, with no transition. The captain tells the staff why (mandatory; only the staff reads it)
 * and, without a subcaptain, can invite someone of the squad to take over. The whole squad hears who takes over, never the reason.
 * While the succession runs, the squad reads "Aguardando capitão".
 */
export function CaptainExitCard({ squad, userId }: { squad: Squad; userId: string }) {
  const mine = squad.captainId === userId
  const waiting = useDb((s) => isStalled(s, squad.id) && !openLeave(s, squad.id))
  const subcaptain = useDb((s) => {
    const id = subcaptainOf(s, squad)
    return id ? s.users.find((u) => u.id === id)?.name : undefined
  })
  const people = useDb((s) => squadVoters(s, squad.id).filter((id) => id !== userId).map((id) => ({ id, name: s.users.find((u) => u.id === id)?.name ?? 'Alguém' })))
  const days = useDb((s) => ruleValue(s, 'captain_succession_days'))
  const onLeave = useDb((s) => !!openLeave(s, squad.id))
  const [open, setOpen] = useState(false)
  const [inviteeId, setInviteeId] = useState('')
  const [error, submit, pending] = useActionState(async (_: string | null, form: FormData) => {
    try {
      await leaveCaptaincy(userId, squad.id, { reason: String(form.get('reason') ?? ''), inviteeId: inviteeId || null })
      setOpen(false)
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)

  if (waiting) {
    return (
      <Card className="captain-exit-card" aria-label="Aguardando capitão">
        <h2>Aguardando capitão</h2>
        <p className="captain-exit-card__text">
          O capitão deixou a capitania. Quem assume é avisado aqui. A staff cobre as entregas e as candidaturas enquanto isso, e o time segue trabalhando.
        </p>
      </Card>
    )
  }
  if (!mine || onLeave) return null

  return (
    <Card className="captain-exit-card" aria-label="Saída do capitão">
      <h2>Sair da capitania</h2>
      <p className="captain-exit-card__text">
        Sair é um direito seu e o squad não pode parar. Você sai na hora, sem período de transição.{' '}
        {subcaptain ? `${subcaptain}, o subcapitão, assume.` : 'Sem subcapitão, você pode convidar alguém do squad; se não convidar, a staff aloca um capitão temporário.'}
      </p>
      <Button variant="danger" size="sm" onClick={() => setOpen(true)}>
        Sair da capitania
      </Button>
      <Dialog open={open} onOpenChange={(o) => !pending && setOpen(o)}>
        <DialogContent
          title={`Sair da capitania do ${squad.name}?`}
          description="Você sai na hora e passa a ser membro do squad. O squad é avisado de quem assume, sem o motivo."
          footer={
            <>
              <DialogClose asChild>
                <Button variant="secondary" disabled={pending}>
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" form="captain-exit" variant="danger" loading={pending}>
                Sair da capitania
              </Button>
            </>
          }
        >
          <form id="captain-exit" action={submit} className="captain-exit-card__form">
            <Field id="captain-exit-reason" label="Motivo, para a staff" hint="Só a staff lê. Pelo menos 10 caracteres." required>
              <Textarea id="captain-exit-reason" name="reason" rows={4} minLength={10} required />
            </Field>
            {!subcaptain && people.length > 0 && (
              <Field id="captain-exit-invitee" label="Quem assume (opcional)" hint={`A pessoa aceita ou recusa em ${days} dias. Sem escolha, a staff decide.`}>
                <ToggleGroup type="single" variant="chips" aria-label="Quem assume" value={inviteeId} onValueChange={setInviteeId} disabled={pending}>
                  {people.map((p) => (
                    <ToggleGroupItem key={p.id} value={p.id}>
                      {p.name}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </Field>
            )}
            <FormMessage tone="error">{error}</FormMessage>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
