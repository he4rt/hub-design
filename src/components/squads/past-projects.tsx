import { Link } from 'react-router'
import { Avatar } from '@/components/ui/avatar'
import type { Project, SquadMembership, User } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import './past-projects.css'

/**
 * A squad's ended projects, newest first: one squad runs many projects over time, one active at a time.
 * Each keeps its period, its goal and who took part, and opens the project's public page.
 */
export function PastProjects({
  squadSlug,
  projects,
  memberships,
  users,
}: {
  squadSlug: string
  projects: Project[]
  memberships: SquadMembership[]
  users: User[]
}) {
  return (
    <ul className="past-projects">
      {projects.map((p) => {
        const ids = [...new Set(memberships.filter((m) => m.projectId === p.id).map((m) => m.userId))]
        const people = ids.map((id) => users.find((u) => u.id === id)).filter((u) => !!u)
        return (
          <li key={p.id}>
            <div className="past-projects__head">
              <Link to={`/squads/${squadSlug}/projects/${p.slug}`} className="past-projects__name" title={p.name}>
                {p.name}
              </Link>
              <span className="past-projects__dates">
                {formatDate(p.startedAt)} a {formatDate(p.endedAt)}
              </span>
            </div>
            {p.goal && <p className="past-projects__goal">{p.goal}</p>}
            {people.length > 0 && (
              <div className="past-projects__people" title={people.map((u) => u.name).join(', ')}>
                <span className="past-projects__avatars">
                  {people.slice(0, 5).map((u) => (
                    <Avatar key={u.id} name={u.name} src={u.photoUrl} size="sm" />
                  ))}
                </span>
                <span>{people.length === 1 ? '1 pessoa participou' : `${people.length} pessoas participaram`}</span>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
