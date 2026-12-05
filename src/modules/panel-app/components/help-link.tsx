import { Link } from 'react-router'
import './help-link.css'
import { helpPath } from '@/modules/panel-app/lib/help-content'

/** The end of a HelpPopover: leads to the question of the help center that explains the same rule. */
export function HelpLink({ question }: { question: string }) {
  return (
    <p className="help-link">
      <Link to={helpPath(question)}>Ver na central de ajuda</Link>
    </p>
  )
}
