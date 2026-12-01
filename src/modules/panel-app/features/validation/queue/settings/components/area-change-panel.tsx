import { BriefcaseBusiness, CodeXml, MessagesSquare } from 'lucide-react'
import { useActionState, useState } from 'react'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { Textarea } from '@/components/ui/textarea'
import type { ValidationArea, Validator } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { STEP_BACK_MIN, VALIDATION_AREAS } from '@/mocks/validation'
import { AreaLabel } from '@/modules/panel-app/components/validation-area'
import { AREA_OPTIONS } from '@/modules/panel-app/lib/validation-areas'
import { requestAreaChange } from '../actions'
import './area-change-panel.css'

const REASON_MAX = 500

export function AreaChangePanel({ validator, open, onClose }: { validator: Validator; open: boolean; onClose: () => void }) {
  return open ? <AreaChangeForm validator={validator} onClose={onClose} /> : null
}

function AreaChangeForm({ validator, onClose }: { validator: Validator; onClose: () => void }) {
  const [area, setArea] = useState<ValidationArea | null>(null)
  const [reason, setReason] = useState('')
  const [error, submit, pending] = useActionState(async () => {
    try {
      await requestAreaChange(validator.userId, { area, reason })
      onClose()
      return null
    } catch (error) {
      return errorMessage(error)
    }
  }, null)
  const ready = area !== null && !validator.approvedAreas.includes(area) && reason.trim().length >= STEP_BACK_MIN

  return (
    <DialogContent
      placement="side"
      title="Adicionar especialização"
      description="Amplie suas áreas de atuação. Suas especializações atuais continuam aprovadas."
      footer={
        <div className="area-change-panel__footer">
          <FormMessage tone="error">{error}</FormMessage>
          <div className="area-change-panel__actions">
            <Button variant="secondary" disabled={pending} onClick={onClose}>Cancelar</Button>
            <Button type="submit" form="area-request" loading={pending} disabled={!ready || pending}>Enviar solicitação</Button>
          </div>
        </div>
      }
    >
      <form id="area-request" action={submit} className="area-change-panel">
        <div className="area-change-panel__role">
          <h3 id="change-area">Qual especialização deseja adicionar?</h3>
          <RadioCards aria-labelledby="change-area" className="area-change-panel__areas" value={area ?? ''} onValueChange={(value) => setArea(value as ValidationArea)}>
            {VALIDATION_AREAS.filter((value) => !validator.approvedAreas.includes(value)).map((value) => (
              <RadioCard key={value} value={value} disabled={pending} label={<AreaLabel icon={AREA_OPTIONS[value].icon} name={AREA_OPTIONS[value].name} />} description={AREA_OPTIONS[value].covers} />
            ))}
          </RadioCards>
        </div>
        <Field id="change-reason" label="Sua experiência nessa área" hint={`${reason.trim().length} / ${REASON_MAX}. Ao menos ${STEP_BACK_MIN} caracteres.`}>
          <Textarea id="change-reason" rows={5} maxLength={REASON_MAX} value={reason} disabled={pending} placeholder="Conte onde você atua e inclua links de projetos ou contribuições que demonstrem seu domínio."
            onChange={(e) => setReason(e.target.value)} />
        </Field>
        <SpecializationCriteria />
      </form>
    </DialogContent>
  )
}

export function SpecializationCriteria() {
  return (
    <Dialog>
      <DialogTrigger asChild><Button type="button" variant="ghost" size="sm">Ver critérios de análise</Button></DialogTrigger>
      <DialogContent title="Critérios para adicionar uma especialização" description="A staff avalia seu perfil e as evidências enviadas para a nova área." footer={<DialogClose asChild><Button variant="secondary">Entendi</Button></DialogClose>}>
        <ul className="area-change-panel__criteria">
          <li><BriefcaseBusiness size={20} aria-hidden /><div><strong>Experiência prática</strong><p>Projetos e contribuições que mostrem sua atuação na área.</p></div></li>
          <li><CodeXml size={20} aria-hidden /><div><strong>Domínio técnico</strong><p>Conhecimento para analisar as soluções e os limites do projeto.</p></div></li>
          <li><MessagesSquare size={20} aria-hidden /><div><strong>Capacidade de orientação</strong><p>Retornos claros que ajudem outros membros a melhorar.</p></div></li>
        </ul>
      </DialogContent>
    </Dialog>
  )
}
