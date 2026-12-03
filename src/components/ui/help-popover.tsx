import type { ComponentProps, ReactNode } from 'react'
import { CircleHelp } from 'lucide-react'
import { Popover as PopoverPrimitive } from 'radix-ui'
import { cn } from '@/lib/cn'
import './help-popover.css'

export type HelpItem = { question: string; answer: ReactNode }

/**
 * The explanation of a screen, behind a small question-mark button next to its heading. The screen keeps
 * one short line; the why and the how go here, as questions and answers or free text in `children`.
 * Radix Popover: width limited, kept inside the viewport and scrolling inside when taller than it.
 */
export function HelpPopover({
  label,
  title,
  items,
  children,
  className,
  align = 'start',
  side = 'bottom',
  sideOffset = 8,
  collisionPadding = 16,
  ...content
}: Omit<ComponentProps<typeof PopoverPrimitive.Content>, 'title' | 'children'> & {
  /** Accessible name of the button and of the popover, such as "Dúvidas sobre as entregas". */
  label: string
  /** Optional heading inside the popover. */
  title?: ReactNode
  /** Questions and answers, in the order members ask them. */
  items?: HelpItem[]
  /** Free content, after the items. */
  children?: ReactNode
}) {
  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger className="ui-help-popover__trigger" aria-label={label} title={label}>
        <CircleHelp size={16} aria-hidden />
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align={align}
          side={side}
          sideOffset={sideOffset}
          collisionPadding={collisionPadding}
          aria-label={label}
          className={cn('ui-help-popover', className)}
          {...content}
        >
          {title && <p className="ui-help-popover__title">{title}</p>}
          {items && items.length > 0 && (
            <dl className="ui-help-popover__list">
              {items.map((item) => (
                <div key={item.question}>
                  <dt>{item.question}</dt>
                  <dd>{item.answer}</dd>
                </div>
              ))}
            </dl>
          )}
          {children}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}
