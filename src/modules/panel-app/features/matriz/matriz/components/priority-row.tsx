import { Checkbox } from '@/components/ui/checkbox'
import { LEVEL_GUIDE, LEVEL_MAX, LEVELS, type Skill } from '../lib/skills'
import { SegmentedChoice } from './segmented-choice'
import './priority-row.css'

/**
 * One skill on the goal step, laid out as on the step before. Checked, it is a priority for the next 6
 * months and opens the 1 to 10 with today's level and below dimmed, and what the chosen level means in
 * practice; unchecked, it keeps today's level and shows only its name.
 */
export function PriorityRow({
  skill,
  today,
  selected,
  target,
  locked,
  onSelect,
  onChange,
  disabled,
}: {
  skill: Skill
  today: number
  selected: boolean
  target: number | null
  /** The group already has its priorities: another one waits until one is unchecked. */
  locked: boolean
  onSelect: (selected: boolean) => void
  onChange: (level: number) => void
  disabled?: boolean
}) {
  const id = `priority-${skill.key}`
  const maxed = today >= LEVEL_MAX

  return (
    <div className="priority-row" data-selected={selected || undefined}>
      <div className="priority-row__head">
        <Checkbox
          id={id}
          checked={selected}
          onCheckedChange={(checked) => onSelect(checked === true)}
          disabled={disabled || maxed || (locked && !selected)}
        />
        <label htmlFor={id} className="priority-row__name">
          <span>{skill.label}</span>
          {(selected || maxed) && (
            <span className="priority-row__description">{maxed ? 'Já está no nível mais alto.' : skill.description}</span>
          )}
        </label>
        <span className="priority-row__levels" aria-label={target ? `Hoje ${today}, meta ${target}` : `Hoje ${today}`}>
          <span className="priority-row__today">{today}</span>
          {selected && target !== null && (
            <span key={target} className="priority-row__target">
              {' → '}
              <strong>{target}</strong>
            </span>
          )}
        </span>
      </div>
      {selected && (
        <div className="priority-row__goal">
          <SegmentedChoice
            options={LEVELS.map((level) => ({
              value: String(level),
              label: level,
              disabled: level <= today,
              ariaLabel: `${level}: ${LEVEL_GUIDE[level]}`,
            }))}
            value={target === null ? null : String(target)}
            onChange={(level) => onChange(Number(level))}
            aria-label={`Meta em ${skill.label}`}
            disabled={disabled}
          />
          {/* Reserves its line, so the list does not move while the member picks. */}
          <p className="priority-row__hint" aria-live="polite">
            {target === null ? 'Escolha até onde quer chegar em 6 meses.' : LEVEL_GUIDE[target]}
          </p>
        </div>
      )}
    </div>
  )
}
