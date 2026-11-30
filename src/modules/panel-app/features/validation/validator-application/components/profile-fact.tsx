import type { ReactNode } from 'react'
import { Link } from 'react-router'
import './profile-fact.css'

/**
 * A piece of the request that already lives on the profile: read here, edited there, so the
 * identity has a single source and the member never types it twice.
 */
export function ProfileFact({ label, value, mono = false }: { label: string; value: ReactNode; mono?: boolean }) {
  return (
    <div className="profile-fact">
      <div className="profile-fact__text">
        <span className="profile-fact__label">{label}</span>
        <span className="profile-fact__value" data-mono={mono || undefined} title={typeof value === 'string' ? value : undefined}>
          {value}
        </span>
      </div>
      <Link to="/app/settings/profile" className="profile-fact__edit">
        Editar
      </Link>
    </div>
  )
}
