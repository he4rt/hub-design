import { Link } from 'react-router'
import { Avatar } from '@/components/ui/avatar'
import type { SquadMembership, User } from '@/mocks/db'
import { SQUAD_ROLE_LABELS } from '@/mocks/squads'
import './member-list.css'

/**
 * The people of a project, each with their role (Capitão, Front-end, Back-end…). The captains come
 * first. `visitor` lists only people who published their profile and counts the others.
 */
export function MemberList({
  memberships,
  users,
  captainIds,
  visitor = false,
  roles = true,
}: {
  memberships: SquadMembership[]
  users: User[]
  /** Who led the project: the current captain, or every captain an ended project had. */
  captainIds: string[]
  visitor?: boolean
  /** The role under each name; a list already grouped by role leaves it out. */
  roles?: boolean
}) {
  if (memberships.length === 0) return <p className="member-list__empty">Ninguém neste projeto ainda.</p>

  const listed = visitor ? memberships.filter((m) => users.find((u) => u.id === m.userId)?.published) : memberships
  const hidden = memberships.length - listed.length
  const sorted = [...listed].sort((a, b) => Number(captainIds.includes(b.userId)) - Number(captainIds.includes(a.userId)))

  return (
    <ul className="member-list">
      {sorted.map((m) => {
        const user = users.find((u) => u.id === m.userId)
        return (
          <li key={m.id} className="member-list__item">
            <Avatar name={user?.name ?? '?'} src={user?.photoUrl ?? null} size="sm" />
            <div className="member-list__text">
              <p className="member-list__name">
                {user?.published ? (
                  <Link to={`/members/${user.username}`} title={user.name}>
                    {user.name}
                  </Link>
                ) : (
                  <span title={user?.name}>{user?.name ?? 'Membro removido'}</span>
                )}
              </p>
              {roles && (captainIds.includes(m.userId) || m.roleId) && (
                <p className="member-list__role">{captainIds.includes(m.userId) ? 'Capitão' : SQUAD_ROLE_LABELS[m.roleId!]}</p>
              )}
            </div>
          </li>
        )
      })}
      {hidden > 0 && (
        <li className="member-list__more">
          {listed.length === 0
            ? hidden === 1 ? '1 pessoa neste projeto.' : `${hidden} pessoas neste projeto.`
            : hidden === 1 ? 'E mais 1 pessoa.' : `E mais ${hidden} pessoas.`}
        </li>
      )}
    </ul>
  )
}
