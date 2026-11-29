import { LEVEL_GUIDE, LEVELS, type Skill } from '../lib/skills'
import { SegmentedChoice } from './segmented-choice'
import './skill-rating.css'

/** One skill of the Matriz with its level from 1 to 10 and, under it, what that level means in practice. */
export function SkillRating({
  skill,
  value,
  onChange,
  disabled,
}: {
  skill: Skill
  value: number | null
  onChange: (level: number) => void
  disabled?: boolean
}) {
  const id = `skill-${skill.key}`

  return (
    <div className="skill-rating" role="group" aria-labelledby={`${id}-name`}>
      <div className="skill-rating__head">
        <div className="skill-rating__name">
          <span id={`${id}-name`}>{skill.label}</span>
          <span className="skill-rating__description">{skill.description}</span>
        </div>
        <span key={value ?? 'none'} className="skill-rating__value" data-empty={value === null || undefined}>
          {value ?? '–'}
        </span>
      </div>
      <SegmentedChoice
        options={LEVELS.map((level) => ({
          value: String(level),
          label: level,
          ariaLabel: `${level}: ${LEVEL_GUIDE[level]}`,
        }))}
        value={value === null ? null : String(value)}
        onChange={(level) => onChange(Number(level))}
        aria-label={`Nível em ${skill.label}`}
        disabled={disabled}
      />
      {/* Reserves its line, so the list does not move while the member picks. */}
      <p className="skill-rating__hint" aria-live="polite">
        {value === null ? null : LEVEL_GUIDE[value]}
      </p>
    </div>
  )
}
