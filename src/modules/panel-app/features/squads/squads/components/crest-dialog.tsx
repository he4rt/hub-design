import { useActionState, useState } from 'react'
import { CrestPicker } from '@/components/squads/crest-picker'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { DEFAULT_CREST, type Crest } from '@/lib/squad-crest'
import type { Squad } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { updateSquadCrest } from '../actions'

/** The captain changes the squad's crest: shape, symbol and color, with the crest as it will look. */
export function CrestDialog({ squad, userId }: { squad: Squad; userId: string }) {
  const [open, setOpen] = useState(false)
  const [crest, setCrest] = useState<Crest>(squad.crest ?? DEFAULT_CREST)
  const [error, submit, pending] = useActionState(async () => {
    try {
      await updateSquadCrest(userId, squad.id, crest)
      setOpen(false)
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)

  return (
    <>
      <Button
        variant="secondary"
        onClick={() => {
          setCrest(squad.crest ?? DEFAULT_CREST)
          setOpen(true)
        }}
      >
        Mudar o brasão
      </Button>
      <Dialog open={open} onOpenChange={(o) => !pending && setOpen(o)}>
        <DialogContent
          title="Brasão do squad"
          footer={
            <>
              <DialogClose asChild>
                <Button variant="secondary" disabled={pending}>
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" form="squad-crest" loading={pending}>
                Salvar
              </Button>
            </>
          }
        >
          <form id="squad-crest" action={submit}>
            <CrestPicker value={crest} onChange={setCrest} disabled={pending} />
            <FormMessage tone="error">{error}</FormMessage>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
