import { Pencil, Undo2 } from 'lucide-react'
import { useActionState, useState } from 'react'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { Textarea } from '@/components/ui/textarea'
import type { SquadDelivery, MockDb } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { acceptDelivery, onlyCaptain, returnDelivery } from '../actions'
import { names, prRoles } from '../lib/people'
import { DecisionHistory, GithubFacts } from './delivery-parts'
import { DeliverySection } from './delivery-section'
import './delivery-review.css'

/** The action asks for at least this much in the reason of a return. */
const REASON_MIN = 10

/**
 * One delivery the merge could not accept on its own, as one flow: what GitHub says (to read), who did
 * what (to complete), and one decision at the end, accept or return.
 */
export function DeliveryReview({ state, delivery, actorId }: { state: MockDb; delivery: SquadDelivery; actorId: string }) {
  const project = state.projects.find((p) => p.id === delivery.projectId)
  const [credits, setCredits] = useState(delivery.credits)
  // Who the captain chose to edit; a missing part is always a field.
  const [editing, setEditing] = useState<string[]>([])
  const [outcome, setOutcome] = useState<'accept' | 'return'>('accept')
  const [reason, setReason] = useState('')
  const user = (id: string) => state.users.find((u) => u.id === id)
  const name = (id: string) => user(id)?.name ?? '?'
  const roleOf = prRoles(state, delivery)
  const captainId = state.squads.find((s) => s.id === project?.squadId)?.captainId ?? null
  const filled = credits.filter((c) => c.part.trim())
  const blank = credits.filter((c) => !c.part.trim()).map((c) => name(c.userId))
  const inactive = project?.status !== 'active'
  // The same checks as acceptDelivery, said in one line.
  const blocker = inactive
    ? 'O projeto não está ativo.'
    : filled.length === 0
      ? 'Escreva a parte de ao menos uma pessoa.'
      : onlyCaptain(captainId, filled)
        ? 'Entrega só sua: quem aceita é quem aprova o PR no GitHub.'
        : null
  const reasonShort = reason.trim().length < REASON_MIN

  const [result, submit, pending] = useActionState(async (_: string | null, form: FormData) => {
    try {
      if (form.get('intent') === 'return') await returnDelivery(actorId, delivery.id, reason)
      else await acceptDelivery(actorId, delivery.id, { credits })
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)

  const setPart = (userId: string, part: string) => setCredits(credits.map((x) => (x.userId === userId ? { ...x, part } : x)))

  return (
    <form action={submit} className="delivery-review">
      <DeliverySection
        id={`github-${delivery.id}`}
        title="No GitHub"
        subtitle="Vem do PR, só para conferir."
      >
        <GithubFacts state={state} delivery={delivery} />
      </DeliverySection>

      <DeliverySection
        id={`credits-${delivery.id}`}
        title="Quem fez o quê"
        subtitle="Quem ficar em branco não recebe crédito."
      >
        <ul className="delivery-credits" aria-label="Parte de cada pessoa">
          {credits.map((c) => {
            const original = delivery.credits.find((x) => x.userId === c.userId)?.part ?? ''
            const missing = !original
            const field = missing || editing.includes(c.userId)
            const inputId = `credit-${delivery.id}-${c.userId}`
            const person = name(c.userId)
            const role = roleOf(c.userId)
            return (
              <li key={c.userId} className="delivery-credits__row">
                <div className="delivery-credits__who">
                  <Avatar src={user(c.userId)?.photoUrl ?? null} name={person} size="sm" />
                  <span className="delivery-credits__name">
                    {field ? (
                      <label htmlFor={inputId} className="delivery-review__label" title={person}>
                        {person}
                      </label>
                    ) : (
                      <span className="delivery-review__label" title={person}>
                        {person}
                      </span>
                    )}
                    {role && <span className="squad-page__muted">{role}</span>}
                  </span>
                </div>
                <div className="delivery-credits__part">
                  {field ? (
                    <Input
                      id={inputId}
                      value={c.part}
                      placeholder={`O que ${person.split(' ')[0]} fez nesta tarefa`}
                      autoFocus={!missing}
                      onChange={(e) => setPart(c.userId, e.target.value)}
                    />
                  ) : (
                    <p className="squad-page__text">{c.part}</p>
                  )}
                </div>
                <div className="delivery-credits__end">
                  {missing ? (
                    <Badge variant="warning">Falta</Badge>
                  ) : field ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setPart(c.userId, original)
                        setEditing(editing.filter((id) => id !== c.userId))
                      }}
                    >
                      <Undo2 size={16} aria-hidden />
                      Desfazer
                    </Button>
                  ) : (
                    <Button type="button" variant="ghost" size="sm" aria-label={`Editar a parte de ${person}`} onClick={() => setEditing([...editing, c.userId])}>
                      <Pencil size={16} aria-hidden />
                      Editar
                    </Button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </DeliverySection>

      <DeliverySection
        id={`decision-${delivery.id}`}
        title="Decisão"
        subtitle="Aceite ou devolva com o que falta."
      >
        <RadioCards
          value={outcome}
          onValueChange={(v) => setOutcome(v as 'accept' | 'return')}
          aria-label="Decisão sobre a entrega"
          className="delivery-decision__choice"
        >
          <RadioCard value="accept" label="Aceitar" description="Entra no histórico de quem fez." />
          <RadioCard value="return" label="Devolver" description="Volta para o board com o que falta." />
        </RadioCards>

        {outcome === 'accept' ? (
          <div className="delivery-decision__body">
            <p className="delivery-decision__note">
              {blocker ??
                (blank.length > 0
                  ? `${names(blank)} ${blank.length > 1 ? 'ficam' : 'fica'} fora dos créditos.`
                  : `Crédito para ${names(filled.map((c) => name(c.userId)))}.`)}
            </p>
            <div className="squad-page__actions">
              <Button type="submit" name="intent" value="accept" loading={pending} disabled={!!blocker}>
                Aceitar entrega
              </Button>
            </div>
          </div>
        ) : (
          <div className="delivery-decision__body">
            <Field
              id={`reason-${delivery.id}`}
              label="O que falta para aceitar"
              required
              hint={<span className="squad-page__num">A pessoa lê este motivo. {reason.trim().length}/{REASON_MIN}</span>}
            >
              <Textarea
                id={`reason-${delivery.id}`}
                value={reason}
                autoFocus
                placeholder="Ex.: faltaram os testes do cupom expirado."
                onChange={(e) => setReason(e.target.value)}
              />
            </Field>
            <div className="squad-page__actions">
              <Button type="submit" name="intent" value="return" variant="danger" loading={pending} disabled={inactive || reasonShort}>
                Devolver entrega
              </Button>
            </div>
          </div>
        )}
        <FormMessage tone="error">{result}</FormMessage>
      </DeliverySection>

      <DecisionHistory state={state} delivery={delivery} />
    </form>
  )
}
