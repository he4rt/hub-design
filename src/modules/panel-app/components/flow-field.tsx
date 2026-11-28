import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import './flow-field.css'

/** "Nome | obrigatório": the name, then a quiet note after a vertical rule (never a middle dot). */
function Heading({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <>
      {children}
      {note && (
        <>
          <span className="flow-field__rule" aria-hidden />
          <span className="flow-field__note">{note}</span>
        </>
      )}
    </>
  )
}

/** Typed characters over the limit; yellow near it. */
export function Count({ value, max }: { value: string; max: number }) {
  return (
    <span className="flow-field__count" data-near={value.length >= max - 10 || undefined}>
      {value.length}/{max}
    </span>
  )
}

/**
 * One field of a step-by-step form (Showcase, squad project): the label with its note ("obrigatório", "opcional"), an optional
 * counter on the right, the control, then a hint. `group` labels a set of chips instead of one control.
 */
export function FlowField({
  id,
  label,
  note,
  count,
  hint,
  group = false,
  children,
}: {
  id: string
  label: ReactNode
  note?: ReactNode
  count?: ReactNode
  hint?: ReactNode
  group?: boolean
  children: ReactNode
}) {
  const head = (
    <span className="flow-field__label">
      <Heading note={note}>
        <strong>{label}</strong>
      </Heading>
    </span>
  )
  return (
    <div className="flow-field" role={group ? 'group' : undefined} aria-labelledby={group ? `${id}-label` : undefined}>
      <div className="flow-field__head">
        {group ? <span id={`${id}-label`}>{head}</span> : <label htmlFor={id}>{head}</label>}
        {count}
      </div>
      {children}
      {hint && <p className="flow-field__hint">{hint}</p>}
    </div>
  )
}

/** A part of a step, under a rule: its title with a note, something on the right, and a line of help. */
export function FlowSection({
  id,
  title,
  note,
  aside,
  hint,
  className,
  children,
}: {
  id: string
  title: ReactNode
  note?: ReactNode
  aside?: ReactNode
  hint?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <section className={cn('flow-section', className)} aria-labelledby={id}>
      <div className="flow-section__head">
        <h2 id={id}>
          <Heading note={note}>{title}</Heading>
        </h2>
        {aside && <div className="flow-section__aside">{aside}</div>}
      </div>
      {hint && <p className="flow-section__hint">{hint}</p>}
      {children}
    </section>
  )
}
