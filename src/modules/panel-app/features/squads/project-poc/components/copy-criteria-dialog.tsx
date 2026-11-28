import { Copy } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import './copy-criteria-dialog.css'

/** Projects where this captain wrote criteria, in any squad. Other captains' criteria stay out (common catalogue, later). */
const PAST: { id: string; label: string; description: string; criteria: Record<string, string[]> }[] = [
  {
    id: 'checkout',
    label: 'Checkout',
    description: 'Loja Comunitária, encerrado em 20/11.',
    criteria: {
      'Back-end': ['Modela regra de negócio com teste em Pest', 'Revisa o PR de outra pessoa', 'Escreve migration reversível'],
      'Front-end': ['Monta telas em Livewire a partir do design', 'Escreve teste de componente', 'Explica as escolhas no PR', 'Cuida de acessibilidade básica'],
    },
  },
  {
    id: 'lembretes',
    label: 'Lembretes',
    description: 'Agenda He4rt, quando você foi capitão lá. Encerrado em 03/2026.',
    criteria: {
      'Back-end': ['Agenda jobs com fila e teste', 'Documenta a API no README'],
      'Full-stack': ['Entrega uma feature da API à tela, com teste nas duas pontas'],
    },
  },
]

/**
 * The captain copies criteria he already wrote. Nothing comes filled in by itself: he picks project and items,
 * and edits them before opening applications. The copy becomes version 1 of the new project.
 */
export function CopyCriteriaDialog({ roles, onCopy }: { roles: string[]; onCopy: (byRole: Record<string, string[]>, from: string) => void }) {
  const [projectId, setProjectId] = useState(PAST[0].id)
  const project = PAST.find((p) => p.id === projectId) ?? PAST[0]
  const available = roles.filter((r) => project.criteria[r]?.length)
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const key = (role: string, c: string) => `${role}\u0000${c}`
  const toggle = (k: string, on: boolean) =>
    setPicked((prev) => {
      const next = new Set(prev)
      if (on) next.add(k)
      else next.delete(k)
      return next
    })
  const chosen = Object.fromEntries(available.map((r) => [r, project.criteria[r].filter((c) => picked.has(key(r, c)))]))
  const count = Object.values(chosen).flat().length

  return (
    <Dialog onOpenChange={(open) => open && setPicked(new Set())}>
      <DialogTrigger asChild>
        <Button type="button" variant="secondary" size="sm">
          <Copy size={16} aria-hidden /> Usar critérios de outro projeto
        </Button>
      </DialogTrigger>
      <DialogContent
        title="Usar critérios de outro projeto"
        description="Escolha só o que vale para este projeto. Depois você edita cada um antes de abrir as candidaturas."
        footer={
          <>
            <DialogClose asChild>
              <Button variant="ghost">Cancelar</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button disabled={count === 0} onClick={() => onCopy(chosen, project.label)}>
                {count === 0 ? 'Copiar critérios' : count === 1 ? 'Copiar 1 critério' : `Copiar ${count} critérios`}
              </Button>
            </DialogClose>
          </>
        }
      >
        <div className="copy-criteria">
          <RadioCards aria-label="Projeto" value={projectId} onValueChange={(v) => (setProjectId(v), setPicked(new Set()))}>
            {PAST.map((p) => (
              <RadioCard key={p.id} value={p.id} label={p.label} description={p.description} />
            ))}
          </RadioCards>
          {available.length === 0 ? (
            <p className="copy-criteria__empty">Este projeto não tem critérios das funções deste projeto.</p>
          ) : (
            available.map((role) => (
              <fieldset key={role} className="copy-criteria__role">
                <legend>{role}</legend>
                {project.criteria[role].map((c) => {
                  const k = key(role, c)
                  const id = `copy-${projectId}-${role}-${c}`
                  return (
                    <label key={k} htmlFor={id} className="copy-criteria__item">
                      <Checkbox id={id} checked={picked.has(k)} onCheckedChange={(v) => toggle(k, v === true)} />
                      <span>{c}</span>
                    </label>
                  )
                })}
              </fieldset>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
