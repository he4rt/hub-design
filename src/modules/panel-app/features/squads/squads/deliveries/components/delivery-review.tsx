import { useActionState, useState } from 'react'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { DeliveryHistory } from '@/components/squads/delivery-history'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { SquadDelivery, MockDb } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { acceptDelivery, onlyCaptain, returnDelivery } from '../actions'
import './delivery-review.css'

/** One delivery the merge could not accept on its own: the captain completes who did what and accepts. */
export function DeliveryReview({ state, delivery, actorId }: { state: MockDb; delivery: SquadDelivery; actorId: string }) {
  const project = state.projects.find((p) => p.id === delivery.projectId)
  const [credits, setCredits] = useState(delivery.credits)
  const [reason, setReason] = useState('')
  const name = (id: string) => state.users.find((u) => u.id === id)?.name ?? '?'
  const captainId = state.squads.find((s) => s.id === project?.squadId)?.captainId ?? null
  const missing = delivery.credits.filter((c) => !c.part).map((c) => name(c.userId))
  const ownWork = onlyCaptain(captainId, credits.filter((c) => c.part.trim()))
  const blocker = project?.status !== 'active' ? 'O projeto não está ativo.' : ownWork ? 'A entrega só do capitão é aceita no GitHub, pela aprovação de outra pessoa do time no PR.' : null

  const [result, submit, pending] = useActionState(async (_: string | null, form: FormData) => {
    try {
      if (form.get('intent') === 'return') await returnDelivery(actorId, delivery.id, reason)
      else await acceptDelivery(actorId, delivery.id, { credits })
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)

  return (
    <form action={submit} className="delivery-review">
      {missing.length > 0 && (
        <p className="squad-page__text">
          O merge não aceitou sozinho: falta a parte de {missing.join(', ')} no "Quem fez o quê" do PR.
        </p>
      )}

      <Card variant="inset">
        <span className="delivery-review__kicker">No GitHub</span>
        {delivery.evidence.length > 0 && (
          <ul className="delivery-review__evidence" aria-label="Evidências no GitHub">
            {delivery.evidence.map((e) => (
              <li key={e.ref}>
                <a href={e.url} target="_blank" rel="noreferrer" className="squad-page__mono">
                  {e.ref}
                </a>
              </li>
            ))}
          </ul>
        )}
      </Card>
      {delivery.returnedReason && <p className="squad-page__text">Devolvida antes: {delivery.returnedReason}</p>}
      <DeliveryHistory delivery={delivery} users={state.users} />

      <fieldset className="delivery-review__credits">
        <legend>Quem fez o quê</legend>
        <p className="squad-page__muted">Pré-preenchido com o "Quem fez o quê" do PR; quem aprovou o PR entra com "Revisão do PR". Complete e edite. Deixe em branco quem não participou.</p>
        {credits.map((c, i) => (
          <Field key={c.userId} id={`credit-${delivery.id}-${c.userId}`} label={name(c.userId)}>
            <Input
              id={`credit-${delivery.id}-${c.userId}`}
              value={c.part}
              placeholder="O que esta pessoa fez"
              onChange={(e) => setCredits(credits.map((x, j) => (j === i ? { ...x, part: e.target.value } : x)))}
            />
          </Field>
        ))}
      </fieldset>

      <div className="squad-page__actions">
        <Button type="submit" name="intent" value="accept" loading={pending} disabled={!!blocker}>
          Aceitar entrega
        </Button>
      </div>

      <div className="delivery-review__return">
        <Field
          id={`reason-${delivery.id}`}
          label="O que falta para aceitar"
          required
          hint="Só se for devolver. A pessoa lê e a entrega volta para o board."
        >
          <Textarea
            id={`reason-${delivery.id}`}
            value={reason}
            placeholder="Aponte o que falta na tarefa"
            onChange={(e) => setReason(e.target.value)}
          />
        </Field>
        <div className="squad-page__actions">
          <Button type="submit" name="intent" value="return" variant="danger" disabled={pending || project?.status !== 'active' || reason.trim().length < 10}>
            Devolver
          </Button>
        </div>
      </div>
      <FormMessage tone="error">{result ?? blocker}</FormMessage>
    </form>
  )
}
