import { Link, useSearchParams } from 'react-router'
import { ArrowUpRight, CalendarClock, CalendarDays } from 'lucide-react'
import { useNow } from '@/hooks/use-now'
import { eventWhen, formatEventDay, formatHour, labEvents, placeLabel, type HubEvent } from '@/lib/events'
import { memberJourney } from '@/mocks/achievements'
import { useDb } from '@/mocks/db'
import { freeSeats } from '@/mocks/squads'
import { useAccount } from '@/modules/panel-app/hooks/use-account'
import './feed-aside.css'

const SHOWN = 3

/** The highlight shows in the last hour before an event, and while it happens. */
const SOON_MINUTES = 60

/**
 * POC B's column beside the Feed: what the member can do next in the Hub, not what is popular.
 * Their next step on the journey, projects and squads that have room, and the next He4rt events.
 */
export function FeedAside() {
  const account = useAccount()
  const now = useNow()
  const state = useDb((s) => s)
  // Debug only (`?evento=breve|agora`): an event close to now, since the seed agenda is fixed at 20h.
  const [params] = useSearchParams()
  const debugEvent = params.get('evento')
  if (!account) return null

  const squadOf = (id: string) => state.squads.find((s) => s.id === id)
  const openProjects = state.projects
    .filter((p) => p.status === 'active' && freeSeats(state, p) > 0)
    .slice(0, SHOWN)
  const vacancies = state.squads.filter((s) => s.status === 'active' && !s.captainId).slice(0, SHOWN)
  const upcoming = labEvents(now, { liveNow: debugEvent === 'agora', startsIn: debugEvent === 'breve' ? 25 : 0 })
    .filter((e) => eventWhen(e, now) !== 'past')
    .toSorted((a, b) => a.startsAt.localeCompare(b.startsAt))
  // The event about to start (or happening) leaves the list and gets its own block on top.
  const soon = upcoming.find((e) => new Date(e.startsAt).getTime() - now <= SOON_MINUTES * 60_000)
  const events = upcoming.filter((e) => e !== soon).slice(0, SHOWN)

  // One action, the one that moves the member to the next kind of evidence.
  const stage = memberJourney(state, account.id).stage
  const mySquad = state.squads.find((s) => state.memberships.some((m) => m.userId === account.id && m.squadId === s.id && m.leftAt === null))
  const step =
    account.completeness.percent < 100
      ? { title: 'Completar o perfil', text: `Seu perfil está ${account.completeness.percent}% preenchido.`, to: '/app/settings/profile' }
      : stage === 'member'
        ? { title: 'Fazer o teste de entrada', text: 'É o que abre as candidaturas aos squads.', to: '/app/squads/entry-test' }
        : stage === 'prepared'
          ? { title: 'Candidatar-se a um projeto', text: 'Pratique o que estudou num squad.', to: '/squads' }
          : stage === 'practicing'
            ? { title: 'Entregar no seu squad', text: 'A primeira entrega aceita entra na sua trajetória.', to: mySquad ? `/app/squads/${mySquad.slug}` : '/app/squads' }
            : { title: 'Pedir uma validação', text: 'Um validador registra a competência que você mostrou.', to: '/app/validation/requests/create' }

  return (
    <aside className="feed-aside" aria-label="Para fazer no Hub">
      {soon && <SoonEvent event={soon} now={now} />}
      <section className="feed-aside__group" aria-labelledby="feed-aside-step">
        <h2 id="feed-aside-step">Seu próximo passo</h2>
        <Link to={step.to} className="feed-aside__step">
          <span className="feed-aside__title">{step.title}</span>
          <span className="feed-aside__meta">{step.text}</span>
        </Link>
      </section>

      <section className="feed-aside__group" aria-labelledby="feed-aside-open">
        <h2 id="feed-aside-open">Com vaga</h2>
        {openProjects.length === 0 && vacancies.length === 0 ? (
          <p className="feed-aside__empty">Nenhum projeto com lugar livre agora.</p>
        ) : (
          <ul>
            {openProjects.map((p) => {
              const squad = squadOf(p.squadId)
              const seats = freeSeats(state, p)
              return (
                <li key={p.id}>
                  <Link to={`/squads/${squad?.slug}/projects/${p.slug}`} className="feed-aside__item">
                    <span className="feed-aside__title">{p.name}</span>
                    <span className="feed-aside__meta">
                      {seats === 1 ? '1 lugar livre' : `${seats} lugares livres`}, squad {squad?.name}
                    </span>
                  </Link>
                </li>
              )
            })}
            {vacancies.map((s) => (
              <li key={s.id}>
                <Link to={`/squads/${s.slug}`} className="feed-aside__item">
                  <span className="feed-aside__title">{s.name}</span>
                  <span className="feed-aside__meta">Squad sem capitão</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Link to="/squads" className="feed-aside__all">Ver squads</Link>
      </section>

      <section className="feed-aside__group" aria-labelledby="feed-aside-events">
        <h2 id="feed-aside-events">Próximos eventos</h2>
        <ul>
          {events.map((e) => (
            <li key={e.id}>
              <Link to="/design-lab/eventos" className="feed-aside__item" title={e.title}>
                <span className="feed-aside__title">{e.title}</span>
                <span className="feed-aside__meta">
                  <CalendarDays size={13} aria-hidden />
                  {eventWhen(e, now) === 'now' ? 'Agora' : `${formatEventDay(e.startsAt, now)}, ${formatHour(e.startsAt)}`}
                </span>
                <span className="feed-aside__meta" data-mode={e.place.mode}>{placeLabel(e.place)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/design-lab/eventos" className="feed-aside__all">
          Ver agenda <ArrowUpRight size={14} aria-hidden />
        </Link>
      </section>
    </aside>
  )
}

/**
 * The He4rt event about to start, in whole minutes: it sends the member to the event, out of the Hub.
 * No seconds ticking and no alert color; it says when and where, once.
 */
function SoonEvent({ event, now }: { event: HubEvent; now: number }) {
  const minutes = Math.max(1, Math.ceil((new Date(event.startsAt).getTime() - now) / 60_000))
  const live = eventWhen(event, now) === 'now'
  const url = event.place.mode === 'online' ? event.place.url : null
  return (
    <section className="feed-aside__soon" aria-labelledby="feed-aside-soon">
      <p id="feed-aside-soon" className="feed-aside__soon-when">
        <CalendarClock size={16} aria-hidden />
        <span>
          {live ? 'Acontecendo agora' : <>Começa em <span className="feed-aside__num">{minutes}</span> {minutes === 1 ? 'minuto' : 'minutos'}</>}
        </span>
      </p>
      <span className="feed-aside__title" title={event.title}>
        {event.title}
      </span>
      <span className="feed-aside__meta">Evento da He4rt Developers, {placeLabel(event.place)}</span>
      {url ? (
        <a href={url} target="_blank" rel="noreferrer" className="feed-aside__soon-link">
          {live ? 'Entrar agora' : 'Abrir o evento'} <ArrowUpRight size={14} aria-hidden />
          <span className="feed-aside__sr"> (nova aba)</span>
        </a>
      ) : (
        <Link to="/design-lab/eventos" className="feed-aside__soon-link">
          Ver o endereço
        </Link>
      )}
    </section>
  )
}
