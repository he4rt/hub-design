import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { TrailLog, TrailLogItem } from '@/components/ui/trail-log'
import type { SquadLogEntry, Project, User } from '@/mocks/db'
import { formatDate, LOG_LABELS } from '@/mocks/squads'
import './squad-log.css'

/** Dot color of each event family: joined or started move, accepted succeeds, the rest is past. */
const TONES: Record<SquadLogEntry['kind'], 'success' | 'move' | 'warning' | 'past'> = {
  'project-started': 'move',
  'project-ended': 'past',
  'member-joined': 'move',
  'member-left': 'past',
  'member-removed': 'past',
  'member-reassigned': 'past',
  'captain-changed': 'past',
  'captain-leaving': 'warning',
  'member-leaving': 'past',
  'member-carried': 'move',
  'project-end-requested': 'warning',
  'project-end-refused': 'past',
  'project-approved': 'success',
  'captain-exited': 'past',
  'captain-leave-started': 'past',
  'captain-leave-ended': 'move',
  'interim-started': 'move',
  'project-paused': 'warning',
  'project-resumed': 'move',
  'captain-invited': 'move',
  'captain-declined': 'past',
  'subcaptain-vote-opened': 'move',
  'subcaptain-changed': 'move',
  'project-extended': 'past',
  'crest-changed': 'past',
  'delivery-accepted': 'success',
}

/**
 * Permanent log of a squad, newest first: what happened, who did it and why. A person with a
 * published profile is a link to it. For a visitor, someone without one stays "um membro".
 */
export function SquadLog({
  entries,
  projects,
  users,
  visitor = false,
}: {
  entries: SquadLogEntry[]
  projects: Project[]
  users: User[]
  visitor?: boolean
}) {
  if (entries.length === 0) return <p className="squad-log__empty">Nada registrado ainda.</p>

  const name = (id: string | null): ReactNode => {
    const user = users.find((u) => u.id === id)
    if (!user) return 'Membro removido'
    if (user.published) return <Link to={`/members/${user.username}`} className="squad-log__person">{user.name}</Link>
    return visitor ? 'um membro' : user.name
  }
  const sorted = [...entries].sort((a, b) => b.at.localeCompare(a.at))

  return (
    <TrailLog className="squad-log">
      {sorted.map((entry) => {
        const about = [entry.subjectId && name(entry.subjectId), entry.detail].filter(Boolean)
        return (
          <TrailLogItem
            key={entry.id}
            tone={TONES[entry.kind]}
            title={
              about.length > 0 ? (
                <>
                  {LOG_LABELS[entry.kind]}: {about.map((part, i) => <span key={i}>{i > 0 && ', '}{part}</span>)}
                </>
              ) : (
                LOG_LABELS[entry.kind]
              )
            }
            meta={
              <>
                {projects.find((p) => p.id === entry.projectId)?.name ?? 'Squad'}, por {name(entry.actorId)}, em{' '}
                <time className="squad-log__date" dateTime={entry.at}>
                  {formatDate(entry.at)}
                </time>
              </>
            }
          >
            {entry.reason && <p className="squad-log__reason">Motivo: {entry.reason}</p>}
          </TrailLogItem>
        )
      })}
    </TrailLog>
  )
}
