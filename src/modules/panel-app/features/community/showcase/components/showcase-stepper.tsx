import { FlowStepper } from '@/modules/panel-app/components/flow-stepper'

const STEPS = ['Área', 'Projeto', 'Sobre e retorno', 'Revisar'] as const
export type Step = 1 | 2 | 3 | 4

/** The four steps of the publication, on the shared stepper. */
export function ShowcaseStepper({ step, furthest, onSelect }: { step: Step; furthest: number; onSelect: (step: Step) => void }) {
  return <FlowStepper steps={STEPS} step={step} furthest={furthest} onSelect={(n) => onSelect(n as Step)} />
}
