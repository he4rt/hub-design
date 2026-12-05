import { LEVEL_MAX, type Skill } from '../lib/skills'
import './matrix-radar.css'

const SIZE = 400
const CENTER = SIZE / 2
const RADIUS = 120
const RINGS = [2, 4, 6, 8, 10]
const GUIDED_RINGS = [10 / 3, 20 / 3, 10]

type Point = [number, number]

/** A long name on two lines, split at the space nearest its middle, so larger labels still fit. */
function lines(label: string): string[] {
  if (label.length <= 10 || !label.includes(' ')) return [label]
  const middle = label.length / 2
  let split = -1
  for (let i = 0; i < label.length; i++) if (label[i] === ' ' && (split < 0 || Math.abs(i - middle) < Math.abs(split - middle))) split = i
  return [label.slice(0, split), label.slice(split + 1)]
}

function pointAt(index: number, count: number, level: number): Point {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count
  const r = (Math.max(level, 0) / LEVEL_MAX) * RADIUS
  return [CENTER + r * Math.cos(angle), CENTER + r * Math.sin(angle)]
}

function pathOf(levels: number[]): string {
  return `${levels.map((level, index) => `${index === 0 ? 'M' : 'L'}${pointAt(index, levels.length, level).map((n) => n.toFixed(1)).join(' ')}`).join(' ')} Z`
}

/** The path as an attribute and as the CSS `d`, which animates between shapes where the browser can. */
function Shape({ d, className }: { d: string; className: string }) {
  return <path d={d} style={{ d: `path('${d}')` }} className={className} />
}

/**
 * The Matriz drawn as a radar: one axis per skill, today's levels filled and the 6-month goal in blue under them.
 * A skill without a level sits at the center. The list beside it carries the same data in text.
 */
export function MatrixRadar({
  skills,
  current,
  target,
  values = true,
  guided = false,
  focus,
}: {
  skills: Skill[]
  current: Record<string, number | null>
  target?: Record<string, number | null>
  /** Levels under each name; off where the list beside already shows them. */
  values?: boolean
  /** While the member answers: a decorative drawing on a plate, with the skill being asked marked. */
  guided?: boolean
  focus?: string
}) {
  const count = skills.length
  const levels = skills.map((s) => current[s.key] ?? 0)
  const goals = target && skills.map((s) => target[s.key] ?? current[s.key] ?? 0)
  const summary = skills.map((s) => `${s.label}: ${current[s.key] ?? 'sem nível'}${target?.[s.key] ? `, meta ${target[s.key]}` : ''}`).join('; ')

  return (
    <svg
      className="matrix-radar"
      viewBox={guided ? '-60 35 520 330' : `-50 0 ${SIZE + 100} ${SIZE}`}
      data-guided={guided || undefined}
      {...(guided ? { 'aria-hidden': true } : { role: 'img', 'aria-label': `Matriz. ${summary}.` })}
    >
      {guided && <path className="matrix-radar__plate" d={pathOf(skills.map(() => LEVEL_MAX))} />}
      {(guided ? GUIDED_RINGS : RINGS).map((ring) => (
        <path key={ring} className="matrix-radar__ring" d={pathOf(skills.map(() => ring))} />
      ))}
      {skills.map((skill, index) => {
        const [x, y] = pointAt(index, count, LEVEL_MAX)
        return <line key={skill.key} className="matrix-radar__axis" x1={CENTER} y1={CENTER} x2={x} y2={y} />
      })}
      {goals && <Shape d={pathOf(goals)} className="matrix-radar__target" />}
      <Shape d={pathOf(levels)} className="matrix-radar__current" />
      {skills.map((skill, index) => {
        const [x, y] = pointAt(index, count, levels[index])
        return <circle key={skill.key} className="matrix-radar__dot" cx={x} cy={y} r={levels[index] ? 4 : 0} />
      })}
      {focus !== undefined &&
        skills.map((skill, index) => {
          if (skill.key !== focus) return null
          const [x, y] = pointAt(index, count, levels[index])
          return <circle key="focus" className="matrix-radar__focus" cx={x} cy={y} r={6} />
        })}
      {skills.map((skill, index) => {
        const [x, y] = pointAt(index, count, LEVEL_MAX + 2.2)
        const cos = (x - CENTER) / RADIUS
        const anchor = cos > 0.2 ? 'start' : cos < -0.2 ? 'end' : 'middle'
        const value = current[skill.key]
        return (
          <text
            key={skill.key}
            className="matrix-radar__label"
            data-hard={skill.area !== null || undefined}
            data-focus={skill.key === focus || undefined}
            x={x}
            y={y} textAnchor={anchor} dominantBaseline="middle">
            {guided ? (
              lines(skill.short).map((line, i, all) => (
                <tspan key={line} x={x} dy={i === 0 ? `${-(all.length - 1) * 0.55}em` : '1.1em'}>
                  {line}
                </tspan>
              ))
            ) : (
              <tspan x={x} dy={values ? '-0.6em' : 0}>
                {skill.short}
              </tspan>
            )}
            {values && (
            <tspan className="matrix-radar__value" x={x} dy="1.25em">
              {value ?? '–'}
              {goals && value !== null && value !== undefined && target?.[skill.key] && target[skill.key] !== value && (
                <tspan className="matrix-radar__goal"> para {target[skill.key]}</tspan>
              )}
            </tspan>
            )}
          </text>
        )
      })}
    </svg>
  )
}
