import { GitMerge } from 'lucide-react'
import { useActionState, useState } from 'react'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { HelpPopover } from '@/components/ui/help-popover'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { SquadDelivery, MockDb } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { acceptDelivery, onlyCaptain, returnDelivery } from '../actions'
import { DecisionList, GithubEvidence } from './delivery-parts'
import { DeliverySection } from './delivery-section'
import './delivery-review.css'

/** One delivery the merge could not accept on its own: the captain completes who did what and accepts, or returns it. */
export function DeliveryReview({ state, delivery, actorId }: { state: MockDb; delivery: SquadDelivery; actorId: string }) {
  const project = state.projects.find((p) => p.id === delivery.projectId)
  const [credits, setCredits] = useState(delivery.credits)
  const [reason, setReason] = useState('')
  const name = (id: string) => state.users.find((u) => u.id === id)?.name ?? '?'
  const captainId = state.squads.find((s) => s.id === project?.squadId)?.captainId ?? null
  const missing = delivery.credits.filter((c) => !c.part).map((c) => name(c.userId))
  const ownWork = onlyCaptain(captainId, credits.filter((c) => c.part.trim()))
  const inactive = project?.status !== 'active'
  const blocker = inactive ? 'O projeto não está ativo.' : ownWork ? 'A entrega só do capitão é aceita no GitHub, pela aprovação de outra pessoa do time no PR.' : null

  const [result, submit, pending] = useActionState(async (_: { intent: string; text: string } | null, form: FormData) => {
    const intent = String(form.get('intent'))
    try {
      if (intent === 'return') await returnDelivery(actorId, delivery.id, reason)
      else await acceptDelivery(actorId, delivery.id, { credits })
      return null
    } catch (e) {
      return { intent, text: errorMessage(e) }
    }
  }, null)

  return (
    <form action={submit} className="delivery-review">
      {missing.length > 0 && (
        <Callout variant="warning" icon={<GitMerge size={16} aria-hidden />}>
          O merge não aceitou sozinho: falta a parte de {missing.join(', ')}.
        </Callout>
      )}

      <DeliverySection id={`github-${delivery.id}`} title="No GitHub" subtitle="O PR e as revisões desta tarefa.">
        <GithubEvidence delivery={delivery} />
      </DeliverySection>

      <DeliverySection
        id={`credits-${delivery.id}`}
        title="Quem fez o quê"
        subtitle="Deixe em branco quem não participou."
        help={
          <HelpPopover
            label="Dúvidas sobre o Quem fez o quê"
            items={[
              { question: 'De onde vem o texto?', answer: 'Do "Quem fez o quê" do PR. Quem aprovou o PR entra com "Revisão do PR".' },
              { question: 'Posso editar?', answer: 'Sim. Complete a parte que falta e corrija o que precisar antes de aceitar.' },
              { question: 'E quem não participou?', answer: 'Deixe o campo em branco: a pessoa não entra nos créditos da entrega.' },
            ]}
          />
        }
      >
        <div className="delivery-review__credits">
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
        </div>
      </DeliverySection>

      <DeliverySection id={`accept-${delivery.id}`} title="Aceitar" subtitle="A entrega entra no histórico de quem fez.">
        <div className="squad-page__actions">
          <Button type="submit" name="intent" value="accept" loading={pending} disabled={!!blocker}>
            Aceitar entrega
          </Button>
        </div>
        <FormMessage tone="error">{result?.intent === 'accept' ? result.text : blocker}</FormMessage>
      </DeliverySection>

      <DeliverySection
        id={`return-${delivery.id}`}
        title="Devolver"
        subtitle="Só se faltar algo na tarefa."
        help={
          <HelpPopover
            label="Dúvidas sobre devolver"
            items={[
              { question: 'O que acontece ao devolver?', answer: 'A pessoa lê o que falta e a entrega volta para o board.' },
              { question: 'A devolução some depois?', answer: 'Não. Ela fica no histórico de decisões, mesmo depois de aceita.' },
            ]}
          />
        }
      >
        {delivery.returnedReason && <p className="squad-page__text">Devolvida antes: {delivery.returnedReason}</p>}
        <Field id={`reason-${delivery.id}`} label="O que falta para aceitar" required>
          <Textarea
            id={`reason-${delivery.id}`}
            value={reason}
            placeholder="Aponte o que falta na tarefa"
            onChange={(e) => setReason(e.target.value)}
          />
        </Field>
        <div className="squad-page__actions">
          <Button type="submit" name="intent" value="return" variant="danger" disabled={pending || inactive || reason.trim().length < 10}>
            Devolver
          </Button>
        </div>
        <FormMessage tone="error">{result?.intent === 'return' ? result.text : null}</FormMessage>
      </DeliverySection>

      {(delivery.decisions?.length ?? 0) > 0 && (
        <DeliverySection id={`history-${delivery.id}`} title="Histórico de decisões" subtitle="Cada decisão fica registrada.">
          <DecisionList state={state} delivery={delivery} />
        </DeliverySection>
      )}
    </form>
  )
}
