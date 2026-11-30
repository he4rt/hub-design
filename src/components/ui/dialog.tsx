import { X } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Dialog as DialogPrimitive } from 'radix-ui'
import './dialog.css'

export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger
export const DialogClose = DialogPrimitive.Close

type DialogContentProps = Omit<ComponentProps<typeof DialogPrimitive.Content>, 'title'> & {
  title: ReactNode
  description?: ReactNode
  /** Actions pinned under the scrolling body. */
  footer?: ReactNode
  /** `side` slides in from the right at full height, to read a record beside its list. */
  placement?: 'center' | 'side'
}

/** Modal limited to the viewport, centered or as a side panel: the body scrolls, the header and footer stay put. A confirmation can omit the body. */
export function DialogContent({ title, description, footer, placement = 'center', className, children, ...props }: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="ui-dialog__overlay" />
      <DialogPrimitive.Content data-placement={placement} className={cn('ui-dialog', className)} {...(description ? {} : { 'aria-describedby': undefined })} {...props}>
        <header className="ui-dialog__header">
          <DialogPrimitive.Title className="ui-dialog__title">{title}</DialogPrimitive.Title>
          {description && <DialogPrimitive.Description className="ui-dialog__description">{description}</DialogPrimitive.Description>}
          {placement === 'side' && (
            <DialogPrimitive.Close className="ui-dialog__close" aria-label="Fechar">
              <X size={20} aria-hidden />
            </DialogPrimitive.Close>
          )}
        </header>
        {children && <div className="ui-dialog__body">{children}</div>}
        {footer && <footer className="ui-dialog__footer">{footer}</footer>}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}
