import { Link } from 'react-router'
import { Megaphone, Pin } from 'lucide-react'
import { StateChip } from '@/components/state-chip'
import { Card } from '@/components/ui/card'
import { useNow } from '@/hooks/use-now'
import { startOfDay } from '@/lib/events'
import { formatFullDate } from '@/lib/feed-post'
import type { MuralPost } from '@/mocks/db'
import { applicationState, eventState, formatDeadline, formatEventHour, formatPlace, KIND_LABELS } from '@/modules/panel-app/lib/mural'
import './mural-highlight-list.css'

const monthShort = new Intl.DateTimeFormat('pt-BR', { month: 'short' })
const dayNumber = new Intl.DateTimeFormat('pt-BR', { day: 'numeric' })

/**
 * Today's highlights together in one card, a block each that opens the full post. The date on the
 * left says when each one matters: the notice's publication, the event's day, the applications' end.
 */
export function MuralHighlightList({ posts }: { posts: MuralPost[] }) {
  const now = useNow()
  return (
    <Card className="mural-highlight-list" aria-labelledby="mural-now">
      <header className="mural-highlight-list__header">
        <Megaphone size={22} aria-hidden />
        <h2 id="mural-now">Destaques do dia</h2>
      </header>
      <ul>
        {posts.map((p) => {
          const date = dateOf(p)
          return (
            <li key={p.id}>
              <Link to={`/app/mural/${p.id}`} className="mural-highlight-list__item" data-today={startOfDay(Date.parse(date)) === startOfDay(now) || undefined}>
                <time className="mural-highlight-list__date" dateTime={date} title={formatFullDate(date)}>
                  <span className="mural-highlight-list__day">{dayNumber.format(new Date(date))}</span>
                  <span>{monthShort.format(new Date(date)).replace('.', '')}</span>
                </time>
                <span className="mural-highlight-list__text">
                  <span className="mural-highlight-list__kind">
                    {KIND_LABELS[p.kind]}
                    {p.pinnedAt && <span><Pin size={13} aria-hidden /> Fixado</span>}
                  </span>
                  <span className="mural-highlight-list__title" title={p.title}>{p.title}</span>
                  {p.kind !== 'application' && <span className="mural-highlight-list__body">{p.body}</span>}
                  {detail(p, now) && <span className="mural-highlight-list__detail">{detail(p, now)}</span>}
                </span>
                {p.kind === 'event' && <StateChip entity="mural-event" state={eventState(p, now)} />}
                {p.kind === 'application' && <StateChip entity="mural-application" state={applicationState(p, now)} />}
              </Link>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function dateOf(post: MuralPost): string {
  if (post.kind === 'event') return post.startsAt!
  if (post.kind === 'application') return post.closesAt!
  return post.publishAt!
}

/** What the date block does not say yet; a notice has nothing to add to its publication date. */
function detail(post: MuralPost, now: number): string | null {
  if (post.kind === 'event') return `Às ${formatEventHour(post.startsAt!)}, ${formatPlace(post.place!)}.`
  if (post.kind === 'application') {
    const deadline = formatDeadline(post.closesAt!, now)
    return `As candidaturas ${deadline.replace("fecha ", "fecham ")}.`
  }
  return null
}
