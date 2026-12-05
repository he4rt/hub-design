import { useState, type ReactNode } from 'react'
import { CriterionKind } from '@/components/squads/criterion-kind'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import type { Project, ProjectReview, ProjectReviewChecklist } from '@/mocks/db'
import { REVIEW_CHECKLIST, SQUAD_ROLE_LABELS, formatDate } from '@/mocks/squads'
import './project-review-decision.css'

/**
 * The staff's check of a captain's draft (04/12): what the captain wrote, one checkbox per item of the checklist
 * and the approval. Approving needs every item checked; nothing approves a draft by itself.
 */
export function ProjectReviewDecision({
  project,
  review,
  requesterName,
  pending,
  onApprove,
}: {
  project: Project
  review: ProjectReview
  requesterName: string
  pending: boolean
  onApprove: (checklist: ProjectReviewChecklist) => void
}) {
  const [checked, setChecked] = useState<ProjectReviewChecklist>({ what: false, audience: false, scope: false, stack: false, roles: false })
  const ready = REVIEW_CHECKLIST.every((item) => checked[item.key])
  const facts: Record<(typeof REVIEW_CHECKLIST)[number]['key'], ReactNode> = {
    what: <p>{project.goal}</p>,
    audience: <p>{project.audience || 'Não informado.'}</p>,
    scope: <p>{project.scope || 'Não informado.'}</p>,
    stack: <p>{project.stack.join(', ')}</p>,
    roles: (
      <ul className="project-review__roles">
        {project.roles.map((role) => (
          <li key={role.id}>
            <strong>{SQUAD_ROLE_LABELS[role.id] ?? role.id}</strong> <span className="project-review__muted">{role.seats === 1 ? '1 lugar' : `${role.seats} lugares`}</span>
            <ul className="project-review__criteria">
              {role.criteria.map((c) => (
                <li key={c.id}>
                  {c.text} <CriterionKind essential={c.essential} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    ),
  }

  return (
    <div className="project-review">
      <p className="project-review__muted">
        {requesterName} criou o rascunho em {formatDate(review.createdAt)}. As candidaturas só abrem depois da sua aprovação.
      </p>
      {review.note && (
        <div className="project-review__note">
          <Badge variant="neutral">Observação do capitão</Badge>
          <p>{review.note}</p>
        </div>
      )}
      <ul className="project-review__list" aria-label="Checklist de aprovação">
        {REVIEW_CHECKLIST.map((item) => (
          <li key={item.key}>
            <label className="project-review__item">
              <Checkbox checked={checked[item.key]} disabled={pending} onCheckedChange={(v) => setChecked({ ...checked, [item.key]: v === true })} />
              <span>
                <strong>{item.label}</strong>
                <span className="project-review__muted"> {item.hint}</span>
              </span>
            </label>
            <div className="project-review__fact">{facts[item.key]}</div>
          </li>
        ))}
      </ul>
      {project.definitionOfDone.length > 0 && (
        <p className="project-review__muted">Definição de pronto: {project.definitionOfDone.map((d) => d.text).join('; ')}.</p>
      )}
      <div className="project-review__actions">
        <Button loading={pending} disabled={!ready} onClick={() => onApprove(checked)}>
          Aprovar e abrir as candidaturas
        </Button>
      </div>
    </div>
  )
}
