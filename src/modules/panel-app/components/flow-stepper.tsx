import type { CSSProperties } from 'react'
import { Check } from 'lucide-react'
import './flow-stepper.css'

/**
 * Where the person is in a step-by-step form: numbered circles on a line that fills with brand as they
 * advance. A visited step opens on click; the ones ahead stay disabled. Steps count from 1.
 */
export function FlowStepper({
  steps,
  step,
  furthest,
  onSelect,
}: {
  steps: readonly string[]
  step: number
  furthest: number
  onSelect: (step: number) => void
}) {
  return (
    <nav className="flow-stepper" aria-label="Etapas" style={{ '--flow-steps': steps.length } as CSSProperties}>
      <ol>
        {steps.map((label, index) => {
          const number = index + 1
          const state = number === step ? 'current' : number < step || number <= furthest ? 'done' : 'todo'
          return (
            <li key={label} data-state={state} data-reached={number <= Math.max(step, furthest) || undefined}>
              <button
                type="button"
                disabled={number > furthest}
                aria-current={number === step ? 'step' : undefined}
                onClick={() => onSelect(number)}
              >
                <span className="flow-stepper__dot">{state === 'done' ? <Check size={16} strokeWidth={2.5} aria-hidden /> : number}</span>
                <span className="flow-stepper__label">{label}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
