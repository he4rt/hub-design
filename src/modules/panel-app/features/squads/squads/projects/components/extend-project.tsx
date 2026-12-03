import { useActionState, useState } from 'react'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { MockDb, Project } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { EXTENSION_WEEKS, extensionBlocker, extensionNeedsStaff } from '@/mocks/squads'
import { extendProject } from '../actions'
import './extend-project.css'

/** The captain's "Estender prazo": weeks and a reason. Past the captain's own extensions, it is a request to the staff. */
export function ExtendProject({ state, project, userId }: { state: MockDb; project: Project; userId: string }) {
  const [open, setOpen] = useState(false)
  const [weeks, setWeeks] = useState('2')
  const staff = extensionNeedsStaff(state, project)
  const [error, submit, pending] = useActionState(async (_: string | null, form: FormData) => {
    try {
      await extendProject(userId, project.id, { weeks: Number(weeks), reason: String(form.get('reason') ?? '') })
      setOpen(false)
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)
  // The button hides when the action would refuse (a request already waits, no planned duration).
  if (extensionBlocker(state, project)) return null

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {staff ? 'Pedir extensão à staff' : 'Estender prazo'}
      </Button>
      <Dialog open={open} onOpenChange={(o) => !pending && setOpen(o)}>
        <DialogContent
          title={staff ? 'Pedir extensão à staff' : 'Estender prazo'}
          description={staff ? 'Suas extensões acabaram; a staff decide esta.' : 'A extensão fica no histórico do squad.'}
          footer={
            <>
              <DialogClose asChild>
                <Button variant="secondary" disabled={pending}>
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" form="extend-project" loading={pending}>
                {staff ? 'Pedir' : 'Estender'}
              </Button>
            </>
          }
        >
          <form id="extend-project" action={submit} className="extend-project">
            <Field id="extend-weeks" label="Semanas a mais">
              <ToggleGroup id="extend-weeks" type="single" variant="chips" aria-label="Semanas a mais" value={weeks} onValueChange={(v) => v && setWeeks(v)}>
                {EXTENSION_WEEKS.map((w) => (
                  <ToggleGroupItem key={w} value={String(w)}>
                    {w}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </Field>
            <Field id="extend-reason" label="Motivo" required>
              <Textarea id="extend-reason" name="reason" rows={3} minLength={10} required />
            </Field>
            <FormMessage tone="error">{error}</FormMessage>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
