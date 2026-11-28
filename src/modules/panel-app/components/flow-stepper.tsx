import type { CSSProperties } from 'react'
import { Check } from 'lucide-react'
import './flow-stepper.css'

/**
 * Where the person is in a step-by-step flow: numbered circles on a line that fills with brand as they
 * advance, the name under each and an optional hint. Steps count from 1. `furthest` is the last step
 * that opens (a form opens only the steps already visited); `open` opens every step and marks done
 * only the ones before the current, as on a page read in steps.
 */
export function FlowStepper({
  steps,
  step,
  furthest = steps.length,
  open = false,
  label = 'Etapas',
  onSelect,
}: {
  steps: readonly (string | { label: string; hint?: string })[]
  step: number
  furthest?: number
  open?: boolean
  label?: string
  onSelect: (step: number) => void
}) {
  return (
    <nav className="flow-stepper" aria-label={label} style={{ '--flow-steps': steps.length } as CSSProperties}>
      <ol>
        {steps.map((item, index) => {
          const { label: name, hint } = typeof item === 'string' ? { label: item, hint: undefined } : item
          const number = index + 1
          const done = number < step || (!open && number <= furthest && number !== step)
          const state = number === step ? 'current' : done ? 'done' : 'todo'
          const reached = number <= (open ? step : Math.max(step, furthest))
          const status = state === 'current' ? ' (atual)' : state === 'done' ? ' (concluída)' : ''
          return (
            <li key={name} data-state={state} data-reached={reached || undefined}>
              <button
                type="button"
                disabled={number > furthest}
                aria-current={number === step ? 'step' : undefined}
                aria-label={`Etapa ${number} de ${steps.length}: ${name}${status}`}
                onClick={() => onSelect(number)}
              >
                <span className="flow-stepper__dot" aria-hidden>
                  {state === 'done' ? <Check size={16} strokeWidth={2.5} /> : number}
                </span>
                <span className="flow-stepper__label" aria-hidden>
                  {name}
                </span>
                {hint && (
                  <span className="flow-stepper__hint" aria-hidden>
                    {hint}
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
