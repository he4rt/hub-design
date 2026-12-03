import { useState } from 'react'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { Textarea } from '@/components/ui/textarea'
import { useActionRunner } from '@/hooks/use-action-runner'
import type { Validation } from '@/mocks/db'
import { contestValidation } from '../actions'
import './contest-dialog.css'

/**
 * Contesting a validation: the points the member disagrees with, why, and, in round 1, who looks
 * again. Round 2 goes to the staff, who decides for good.
 */
export function ContestDialog({ validation, round, memberId }: { validation: Validation; round: 1 | 2; memberId: string }) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary">Contestar</Button>
      </DialogTrigger>
      {open && <ContestForm validation={validation} round={round} memberId={memberId} onDone={() => setOpen(false)} />}
    </Dialog>
  )
}

function ContestForm({ validation, round, memberId, onDone }: { validation: Validation; round: 1 | 2; memberId: string; onDone: () => void }) {
  const { run, pending, error } = useActionRunner()
  const [points, setPoints] = useState<string[]>([])
  const [reason, setReason] = useState('')
  const [target, setTarget] = useState<'same' | 'other' | null>(null)
  const all = [
    ...validation.strengths.map((p) => ({ kind: 'Ponto forte', text: p.text })),
    ...validation.improvements.map((p) => ({ kind: 'Ponto de melhoria', text: p.text })),
  ]
  const toggle = (text: string, on: boolean) => setPoints((current) => (on ? [...current, text] : current.filter((p) => p !== text)))
  const submit = () => run(() => contestValidation(memberId, validation.id, { points, reason, target: round === 1 ? target : null }), onDone)

  return (
    <DialogContent
      title={round === 1 ? 'Contestar validação' : 'Pedir a decisão da staff'}
      description={
        round === 1
          ? 'O pedido volta para a fila com o seu motivo. Quem avaliar de novo registra um novo retorno; o atual continua no histórico.'
          : 'Esta é a segunda contestação. A staff decide se mantém o registro ou envia para outro validador. A decisão é final.'
      }
      footer={
        <div className="contest-dialog__footer">
          <FormMessage tone="error">{error}</FormMessage>
          <div className="contest-dialog__actions">
            <DialogClose asChild>
              <Button variant="secondary" disabled={pending}>
                Cancelar
              </Button>
            </DialogClose>
            <Button loading={pending} disabled={points.length === 0 || (round === 1 && !target)} onClick={submit}>
              Enviar contestação
            </Button>
          </div>
        </div>
      }
    >
      <div className="contest-dialog">
        <fieldset className="contest-dialog__points">
          <legend>De quais pontos você discorda?</legend>
          {all.map((point) => (
            <label key={point.text} className="contest-dialog__point">
              <Checkbox checked={points.includes(point.text)} onCheckedChange={(c) => toggle(point.text, c === true)} />
              <span>
                <small>{point.kind}</small>
                {point.text}
              </span>
            </label>
          ))}
        </fieldset>
        <Field id="contest-reason" label="Por que você discorda" hint="Aponte o que o retorno não considerou, com a evidência. Ao menos 20 caracteres.">
          <Textarea id="contest-reason" rows={4} value={reason} onChange={(e) => setReason(e.target.value)} />
        </Field>
        {round === 1 && (
          <div className="contest-dialog__target">
            <h3 id="contest-target">Quem avalia de novo</h3>
            <RadioCards aria-labelledby="contest-target" value={target ?? ''} onValueChange={(value) => value && setTarget(value as 'same' | 'other')}>
              <RadioCard value="same" label="O mesmo validador" description="Ele relê o pedido com o seu motivo. Se estiver indisponível, outro validador assume com todo o contexto." />
              <RadioCard value="other" label="Outro validador" description={`Alguém da mesma área, que não é ${validation.validator.name}, lê o retorno original e o seu motivo.`} />
            </RadioCards>
          </div>
        )}
      </div>
    </DialogContent>
  )
}
