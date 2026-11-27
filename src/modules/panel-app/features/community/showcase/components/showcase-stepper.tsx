import { Check } from 'lucide-react'
import './showcase-stepper.css'

const STEPS = ['Área', 'Projeto', 'Sobre e retorno', 'Revisar'] as const
export type Step = 1 | 2 | 3 | 4

/**
 * Where the member is in the publication: numbered circles on a line that fills with brand as they
 * advance. A visited step opens on click; the ones ahead stay disabled.
 */
export function ShowcaseStepper({ step, furthest, onSelect }: { step: Step; furthest: Step; onSelect: (step: Step) => void }) {
  return (
    <nav className="showcase-stepper" aria-label="Etapas">
      <ol>
        {STEPS.map((label, index) => {
          const number = (index + 1) as Step
          const state = number === step ? 'current' : number < step || number <= furthest ? 'done' : 'todo'
          return (
            <li key={label} data-state={state} data-reached={number <= Math.max(step, furthest) || undefined}>
              <button
                type="button"
                disabled={number > furthest}
                aria-current={number === step ? 'step' : undefined}
                onClick={() => onSelect(number)}
              >
                <span className="showcase-stepper__dot">{state === 'done' ? <Check size={16} strokeWidth={2.5} aria-hidden /> : number}</span>
                <span className="showcase-stepper__label">{label}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
