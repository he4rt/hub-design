import { Badge } from '@/components/ui/badge'
import { AREAS, labelOf } from '@/lib/member-profile'
import { CONTRIBUTION_KINDS } from '@/modules/panel-app/lib/validation-request'
import type { ValidationRequestBrief } from '@/mocks/db'
import './request-brief.css'

/** The member's own account, kept separate from the validator's observations and captain's credits. */
export function RequestBrief({ brief, title = 'Pedido do membro' }: { brief: ValidationRequestBrief; title?: string }) {
  return (
    <section className="request-brief" aria-label={title}>
      <h3>{title}</h3>
      <div className="request-brief__tags">
        <Badge variant="comp">{labelOf(AREAS, brief.area)}</Badge>
        {brief.topics.map((topic) => <Badge key={topic} variant="comp">{topic}</Badge>)}
      </div>
      <dl>
        <div><dt>O que fez</dt><dd>{brief.contributionKinds.map((kind) => CONTRIBUTION_KINDS.find((option) => option.value === kind)?.label ?? kind).join(', ')}</dd><dd>{brief.contribution}</dd></div>
        <div><dt>Dúvida que quer esclarecer</dt><dd>{brief.question}</dd></div>
        {brief.reference && <div><dt>Onde olhar</dt><dd>{brief.reference}</dd></div>}
      </dl>
    </section>
  )
}
