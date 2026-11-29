import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import './segmented-choice.css'

export type SegmentedOption = { value: string; label: ReactNode; disabled?: boolean; ariaLabel?: string }

/**
 * The design system's segmented control stretched over the row, with the active tab sliding from one
 * option to the next. Used for the level of the area and for the 1 to 10 of each skill.
 */
export function SegmentedChoice({
  options,
  value,
  onChange,
  disabled,
  className,
  ...aria
}: {
  options: SegmentedOption[]
  value: string | null
  onChange: (value: string) => void
  disabled?: boolean
  className?: string
  'aria-label'?: string
  'aria-labelledby'?: string
}) {
  const index = options.findIndex((o) => o.value === value)
  return (
    // Radix answers an empty value when the selected item is clicked again; a choice is never cleared.
    <ToggleGroup
      type="single"
      className={cn('segmented-choice', className)}
      value={value ?? ''}
      onValueChange={(next) => next && onChange(next)}
      disabled={disabled}
      {...aria}
    >
      <span
        className="segmented-choice__thumb"
        aria-hidden
        data-hidden={index < 0 || undefined}
        style={{ '--index': Math.max(index, 0), '--count': options.length } as CSSProperties}
      />
      {options.map((o) => (
        <ToggleGroupItem key={o.value} value={o.value} disabled={o.disabled} aria-label={o.ariaLabel}>
          {o.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
