import { Link } from 'react-router'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import type { SquadMembership, User } from '@/mocks/db'
import './member-list.css'

/**
 * Members of a project with what each one answered for. The captain comes first. `visitor` lists only
 * people who published their profile, without what they answer for, and counts the others.
 */
export function MemberList({
  memberships,
  users,
  captainId,
  visitor = false,
  responsibilities = !visitor,
}: {
  memberships: SquadMembership[]
  users: User[]
  captainId: string | null
  visitor?: boolean
  /** What each one answers for; the squad's public page leaves it to Meu squad. */
  responsibilities?: boolean
}) {
  if (memberships.length === 0) return <p className="member-list__empty">Ninguém neste projeto ainda.</p>

  const listed = visitor ? memberships.filter((m) => users.find((u) => u.id === m.userId)?.published) : memberships
  const hidden = memberships.length - listed.length
  const sorted = [...listed].sort((a, b) => Number(b.userId === captainId) - Number(a.userId === captainId))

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
                {m.userId === captainId && <Badge>Capitão</Badge>}
              </p>
              {responsibilities && (
                <p className="member-list__role">{m.responsibilities || 'Responsabilidades a definir pelo capitão.'}</p>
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
