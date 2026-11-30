import type { CSSProperties } from 'react'
import { CircleCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import './application-sent-dialog.css'

/** How long the confirmation stays before the page turns into the status of the request. */
export const SENT_DELAY_MS = 3000

/** Right after the request is sent, over the form: what happens now, then the way to the status. */
export function ApplicationSentDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="application-sent"
        style={{ '--sent-delay': `${SENT_DELAY_MS}ms` } as CSSProperties}
        title={
          <span className="application-sent__title">
            <CircleCheck size={40} strokeWidth={1.75} aria-hidden className="application-sent__icon" />
            Pedido enviado
          </span>
        }
        description="A staff analisa seu pedido pelos critérios do roteiro. Você acompanha cada etapa na página do pedido."
        footer={
          <div className="application-sent__footer">
            <div className="application-sent__progress" aria-hidden>
              <span />
            </div>
            <p className="application-sent__hint" aria-live="polite">
              Abrindo o status do pedido…
            </p>
            <DialogClose asChild>
              <Button className="application-sent__action">Ver status agora</Button>
            </DialogClose>
          </div>
        }
      />
    </Dialog>
  )
}
