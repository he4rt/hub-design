import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import './draft-field.css'

/** "Nome | obrigatório": the name, then a quiet note after a vertical rule (never a middle dot). */
function Heading({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <>
      {children}
      {note && (
        <>
          <span className="draft-field__rule" aria-hidden />
          <span className="draft-field__note">{note}</span>
        </>
      )}
    </>
  )
}

/** Typed characters over the limit; yellow near it. */
export function Count({ value, max }: { value: string; max: number }) {
  return (
    <span className="draft-field__count" data-near={value.length >= max - 10 || undefined}>
      {value.length}/{max}
    </span>
  )
}

/**
 * One field of the publication form: the label with its note ("obrigatório", "opcional"), an optional
 * counter on the right, the control, then a hint. `group` labels a set of chips instead of one control.
 */
export function DraftField({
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
    <span className="draft-field__label">
      <Heading note={note}>
        <strong>{label}</strong>
      </Heading>
    </span>
  )
  return (
    <div className="draft-field" role={group ? 'group' : undefined} aria-labelledby={group ? `${id}-label` : undefined}>
      <div className="draft-field__head">
        {group ? <span id={`${id}-label`}>{head}</span> : <label htmlFor={id}>{head}</label>}
        {count}
      </div>
      {children}
      {hint && <p className="draft-field__hint">{hint}</p>}
    </div>
  )
}

/** A part of a step, under a rule: its title with a note, something on the right, and a line of help. */
export function DraftSection({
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
    <section className={cn('draft-section', className)} aria-labelledby={id}>
      <div className="draft-section__head">
        <h2 id={id}>
          <Heading note={note}>{title}</Heading>
        </h2>
        {aside && <div className="draft-section__aside">{aside}</div>}
      </div>
      {hint && <p className="draft-section__hint">{hint}</p>}
      {children}
    </section>
  )
}
