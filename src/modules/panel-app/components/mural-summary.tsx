import { Link } from 'react-router'
import { BrandMark } from '@/components/brand-mark'
import { Card } from '@/components/ui/card'
import { useNow } from '@/hooks/use-now'
import { useDb } from '@/mocks/db'
import { formatDay, formatEventHour, formatPlace, muralNow } from '@/modules/panel-app/lib/mural'
import './mural-summary.css'

const SHOWN = 3

/** The Feed's window on the mural, about learning: the next aulões, lives and meetings. */
export function MuralSummary() {
  const posts = useDb((s) => s.muralPosts)
  const now = useNow()
  const { events } = muralNow(posts, now)
  return (
    <Card className="mural-summary">
      <header>
        <BrandMark to="/app/mural" name="He4rt Developers" iconOnly />
        <h2>Próximos encontros</h2>
      </header>
      {events.length > 0 ? (
        <ul>
          {events.slice(0, SHOWN).map((e) => (
            <li key={e.id}>
              <Link to={`/app/mural/${e.id}`} title={e.title}>{e.title}</Link>
              <p>{formatDay(e.startsAt!)}, às {formatEventHour(e.startsAt!)}, {formatPlace(e.place!)}.</p>
            </li>
          ))}
        </ul>
      ) : (
        <p>Nenhum aulão, live ou reunião marcado agora.</p>
      )}
      <Link className="mural-summary__all" to="/app/mural?tipo=event">Ver agenda no mural</Link>
    </Card>
  )
}
