import { useState } from 'react'
import { Link } from 'react-router'
import { Check } from 'lucide-react'
import { RadioGroup } from 'radix-ui'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { useActionRunner } from '@/hooks/use-action-runner'
import type { ShowcaseArea } from '@/mocks/db'
import { startShowcaseDraft } from '../actions'
import { AREA_DESCRIPTIONS, AREA_LABELS, AREAS } from '../lib/showcase'
import { AreaIllustration } from './area-illustration'
import './area-step.css'

/** Step 1: one area, as five cards. Continuing creates the draft, or moves the existing one to the area. */
export function AreaStep({ userId, area, onDone }: { userId: string; area: ShowcaseArea | null; onDone: () => void }) {
  const [picked, setPicked] = useState(area)
  const { run, pending, error } = useActionRunner()

  return (
    <section className="area-step" aria-labelledby="area-step-title">
      <h1 id="area-step-title">Que tipo de projeto você vai apresentar?</h1>
      <p>Cada área tem um formulário próprio, com as perguntas que fazem sentido para ela.</p>
      {/* Radix has no card radio with an illustration; the group keeps the arrow keys and role="radio". */}
      <RadioGroup.Root
        className="area-step__options"
        aria-labelledby="area-step-title"
        value={picked ?? ''}
        onValueChange={(value) => setPicked(value as ShowcaseArea)}
      >
        {AREAS.map((value) => (
          <RadioGroup.Item key={value} value={value} className="area-step__option">
            <RadioGroup.Indicator className="area-step__check">
              <Check size={14} strokeWidth={3} aria-hidden />
            </RadioGroup.Indicator>
            <AreaIllustration area={value} />
            <span className="area-step__name">{AREA_LABELS[value]}</span>
            <span className="area-step__description">{AREA_DESCRIPTIONS[value]}</span>
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
      <div className="area-step__actions">
        <Button variant="secondary" asChild>
          <Link to="/app/showcase">Voltar</Link>
        </Button>
        <Button
          disabled={!picked}
          loading={pending}
          onClick={() => picked && run(() => startShowcaseDraft(userId, picked), onDone)}
        >
          {picked ? `Continuar com ${AREA_LABELS[picked]}` : 'Escolha uma área'}
        </Button>
      </div>
      <FormMessage tone="error">{error}</FormMessage>
    </section>
  )
}
