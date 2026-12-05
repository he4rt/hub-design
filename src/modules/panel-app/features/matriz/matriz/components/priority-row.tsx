import { RadioGroup } from 'radix-ui'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { GOAL_MAX_GAIN, GOAL_PACES, LEVEL_GUIDE, LEVEL_MAX, LEVELS, type Skill } from '../lib/skills'
import './priority-row.css'

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1)

/** Where a point of the 1 to 10 stands against today and the goal, for its dot and the line before it. */
function stepOf(level: number, today: number, target: number | null) {
  if (level < today) return 'past'
  if (level === today) return 'today'
  if (target === null) return 'ahead'
  if (level === target) return 'goal'
  if (level < target) return 'reach'
  return level <= today + GOAL_MAX_GAIN ? 'option' : 'ahead'
}

/**
 * One skill on the goal step, drawn as a trail from 1 to 10: purple up to today and, once it is a
 * priority, dashed blue up to the goal. The points 1 to 3 above today are the goals to pick from.
 */
export function PriorityRow({
  skill,
  today,
  target,
  suggested,
  locked,
  onSelect,
  onChange,
}: {
  skill: Skill
  today: number
  /** The goal while the skill is a priority; null otherwise. */
  target: number | null
  suggested: boolean
  /** The group already has its priorities: another one waits until one is unchecked. */
  locked: boolean
  onSelect: (selected: boolean) => void
  onChange: (level: number) => void
}) {
  const id = `priority-${skill.key}`
  const selected = target !== null
  const maxed = today >= LEVEL_MAX
  const pace = GOAL_PACES.find((p) => p.gain === (target ?? 0) - today)

  const stops = LEVELS.map((level) => {
    const step = stepOf(level, today, target)
    const content = (
      <>
        <span className="priority-row__dot" aria-hidden />
        <span className="priority-row__number">{level}</span>
      </>
    )
    return selected && level > today && level <= Math.min(today + GOAL_MAX_GAIN, LEVEL_MAX) ? (
      <RadioGroup.Item
        key={level}
        value={String(level)}
        className="priority-row__stop"
        data-step={step}
        aria-label={`Chegar ao ${level}: ${LEVEL_GUIDE[level]}`}
      >
        {content}
      </RadioGroup.Item>
    ) : (
      <span key={level} className="priority-row__stop" data-step={step} aria-hidden>
        {content}
      </span>
    )
  })

  return (
    <div className="priority-row" data-selected={selected || undefined} data-locked={(locked && !selected) || maxed || undefined}>
      <label className="priority-row__head" htmlFor={id}>
        <Checkbox
          id={id}
          className="priority-row__check"
          checked={selected}
          onCheckedChange={(checked) => onSelect(checked === true)}
          disabled={maxed || (locked && !selected)}
        />
        <span className="priority-row__name">
          <span title={skill.label}>{skill.label}</span>
          <span className="priority-row__now">{maxed ? 'Já está no ponto mais alto.' : `Hoje: ${lowerFirst(LEVEL_GUIDE[today])}`}</span>
        </span>
        <span className="priority-row__meta">
          {suggested && <Badge variant="neutral">Sugerida</Badge>}
          {selected && (
            <span className="priority-row__levels">
              de {today} para{' '}
              <strong key={target} className="priority-row__target">
                {target}
              </strong>
            </span>
          )}
        </span>
      </label>
      {selected ? (
        <RadioGroup.Root
          className="priority-row__track"
          value={String(target)}
          onValueChange={(level) => onChange(Number(level))}
          aria-label={`Até onde você quer chegar em ${skill.label} em 6 meses`}
          orientation="horizontal"
        >
          {stops}
        </RadioGroup.Root>
      ) : (
        <div className="priority-row__track">{stops}</div>
      )}
      {selected && pace && (
        <p className="priority-row__pick" aria-live="polite">
          <span key={target} className="priority-row__pick-text">
            Chegar ao {target}, {pace.name.toLowerCase()}.<span>{LEVEL_GUIDE[target]}</span>
          </span>
        </p>
      )}
    </div>
  )
}
