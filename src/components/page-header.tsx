import type { ReactNode } from 'react'
import { Link } from 'react-router'
import './page-header.css'

/**
 * Header of a page, in this order: the path (where the page sits), the kind of page, the title and its
 * description. `kind` shows only when the title is a name ("Página do squad" above "Loja Comunitária").
 */
export function PageHeader({
  title,
  description,
  actions,
  parent,
  path,
  kind,
  status,
  children,
}: {
  title: string
  description?: string
  actions?: ReactNode
  /** The page this one belongs to, kept on screen as the way back ("Feed / Salvos"). */
  parent?: { to: string; label: string }
  /** The pages above this one, without the current one ("Squads / Loja Comunitária"). */
  path?: { to: string; label: string }[]
  /** What kind of page this is, when the title is a name. */
  kind?: string
  /** Chips beside the title, such as the squad's state. */
  status?: ReactNode
  /** Lines below the description, such as the captain. */
  children?: ReactNode
}) {
  return (
    <header className="page-header">
      <div>
        {parent && (
          <nav className="page-header__path" aria-label="Caminho">
            <Link viewTransition to={parent.to}>
              {parent.label}
            </Link>
            <span aria-hidden>/</span>
            <span aria-current="page">{title}</span>
          </nav>
        )}
        {path && path.length > 0 && (
          <nav className="page-header__path" aria-label="Caminho">
            {path.map((p, i) => (
              <span key={p.to} className="page-header__step">
                {i > 0 && <span aria-hidden>/</span>}
                <Link viewTransition to={p.to} title={p.label}>
                  {p.label}
                </Link>
              </span>
            ))}
          </nav>
        )}
        {kind && <p className="page-header__kind">{kind}</p>}
        <div className="page-header__title">
          <h1 title={title}>{title}</h1>
          {status}
        </div>
        {description && <p>{description}</p>}
        {children}
      </div>
      {actions}
    </header>
  )
}
