import { MENTORING_EXCELLENT, MENTORING_MAX, MENTORING_MIN } from '../actions'
import './answer-meter.css'

type Level = 'weak' | 'good' | 'excellent'

/** Three bands of equal width: each fills across its own range, so "boa" and "excelente" read as goals. */
const BANDS: { level: Level; label: string; from: number; to: number }[] = [
  { level: 'weak', label: 'Fraca', from: 0, to: MENTORING_MIN },
  { level: 'good', label: 'Boa', from: MENTORING_MIN, to: (MENTORING_MIN + MENTORING_EXCELLENT) / 2 },
  { level: 'excellent', label: 'Excelente', from: (MENTORING_MIN + MENTORING_EXCELLENT) / 2, to: MENTORING_EXCELLENT },
]

const HINTS: Record<Level, string> = {
  weak: 'Faltam {n} caracteres para poder enviar.',
  good: 'Já dá para enviar. Um exemplo real deixa a resposta excelente.',
  excellent: 'Resposta completa. Não precisa chegar ao limite.',
}

function levelOf(length: number): Level {
  if (length < MENTORING_MIN) return 'weak'
  return length < BANDS[2].from ? 'good' : 'excellent'
}

/** How far an open answer is from a useful one: fraca until it can be sent, boa, then excelente. */
export function AnswerMeter({ length }: { length: number }) {
  const level = levelOf(length)

  return (
    <div className="answer-meter" data-level={level} data-empty={length === 0 || undefined}>
      <div className="answer-meter__bands" aria-hidden>
        {BANDS.map((band) => {
          const fill = Math.max(0, Math.min(1, (length - band.from) / (band.to - band.from)))
          return (
            <div key={band.level} className="answer-meter__band" data-current={band.level === level || undefined}>
              <span className="answer-meter__track">
                <span className="answer-meter__fill" style={{ transform: `scaleX(${fill})` }} />
              </span>
              <span className="answer-meter__band-label">{band.label}</span>
            </div>
          )
        })}
      </div>
      <div className="answer-meter__text" aria-live="polite">
        <span>
          <strong className="answer-meter__label">{BANDS.find((b) => b.level === level)?.label}.</strong>{' '}
          {HINTS[level].replace('{n}', String(MENTORING_MIN - length))}
        </span>
        <span className="answer-meter__count" data-over={length > MENTORING_MAX || undefined}>
          {length} / {MENTORING_MAX}
        </span>
      </div>
    </div>
  )
}
