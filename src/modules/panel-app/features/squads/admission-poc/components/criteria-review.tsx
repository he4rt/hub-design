import { Badge } from '@/components/ui/badge'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { type Check, type Verdict, isApt, metCount, needed } from '../lib/criteria'
import './criteria-review.css'

/** Light review: one click per criterion. The feedback is a single text, written once at the end. */
export function CriteriaReview({ checks, onChange, disabled }: { checks: Check[]; onChange: (checks: Check[]) => void; disabled?: boolean }) {
  const unmarked = checks.filter((c) => !c.verdict).length
  return (
    <div className="criteria-review">
      <ol className="criteria-review__list" aria-label="Critérios do capitão">
        {checks.map((c, i) => (
          <li key={c.criterion} className="criteria-review__item" data-verdict={c.verdict ?? undefined}>
            <div className="criteria-review__head">
              <span className="criteria-review__criterion">{c.criterion}</span>
              <ToggleGroup
                type="single"
                aria-label={`Conferência de ${c.criterion}`}
                value={c.verdict ?? ''}
                disabled={disabled}
                onValueChange={(v) => onChange(checks.map((x, j) => (j === i ? { ...x, verdict: (v || null) as Verdict | null } : x)))}
              >
                <ToggleGroupItem value="meets">Atende</ToggleGroupItem>
                <ToggleGroupItem value="not-yet">Ainda não</ToggleGroupItem>
              </ToggleGroup>
            </div>
          </li>
        ))}
      </ol>
      <span className="squad-page__muted criteria-review__summary">
        {unmarked
          ? `Falta conferir ${unmarked === 1 ? '1 critério' : `${unmarked} critérios`}. Apta com ${needed(checks)} de ${checks.length}.`
          : `${metCount(checks)} de ${checks.length} atendem. ${isApt(checks) ? 'Apta.' : `Ainda não apta: precisa de ${needed(checks)}.`}`}
      </span>
    </div>
  )
}

/** What the person reads: each criterion as checked. The written feedback comes right below, once. */
export function CriteriaFeedback({ checks }: { checks: Check[] }) {
  return (
    <ol className="criteria-review__list" aria-label="Conferência dos critérios">
      {checks.map((c) => (
        <li key={c.criterion} className="criteria-review__item" data-verdict={c.verdict ?? undefined}>
          <div className="criteria-review__head">
            <span className="criteria-review__criterion">{c.criterion}</span>
            {c.verdict === 'meets' ? <Badge variant="success">Atende</Badge> : <Badge variant="neutral">Ainda não</Badge>}
          </div>
        </li>
      ))}
    </ol>
  )
}
