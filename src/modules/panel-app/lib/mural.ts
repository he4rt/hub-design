import { formatHour, startOfDay } from '@/lib/events'
import type { MockDb, MuralPost, MuralPostKind, MuralReactionType, User } from '@/mocks/db'

/*
 * Rules of the Mural da He4rt that the mural, the Feed and the sidebar share. States that follow
 * dates are computed from the time, never stored: a post changes in place, no new post appears.
 */

export const KIND_LABELS: Record<MuralPostKind, string> = {
  news: 'Novidade',
  notice: 'Comunicado',
  application: 'Candidatura',
  event: 'Evento',
}

/** The three fixed reactions, in the order the buttons show. */
export const MURAL_REACTIONS: { value: MuralReactionType; label: string }[] = [
  { value: 'hype', label: 'Hype' },
  { value: 'wow', label: 'Uau!' },
  { value: 'achievement', label: 'Conquista' },
]

/** Any admin publishes on the mural, always as He4rt Developers. */
export function canPublishMural(user: User | null | undefined): boolean {
  return !!user && user.role !== 'member'
}

/** Members see a post from its publication date until it is unpublished. */
export function isPublished(post: MuralPost, now: number): boolean {
  return post.publishAt !== null && Date.parse(post.publishAt) <= now && !post.unpublishedAt
}

export type EventState = 'soon' | 'today' | 'live' | 'past'
export type ApplicationState = 'upcoming' | 'open' | 'closing-today' | 'closed'

export function eventEnd(post: MuralPost): number {
  return Date.parse(post.startsAt!) + post.durationMinutes! * 60_000
}

export function eventState(post: MuralPost, now: number): EventState {
  const start = Date.parse(post.startsAt!)
  if (eventEnd(post) <= now) return 'past'
  if (start <= now) return 'live'
  return startOfDay(start) === startOfDay(now) ? 'today' : 'soon'
}

export function applicationState(post: MuralPost, now: number): ApplicationState {
  const closes = Date.parse(post.closesAt!)
  if (closes <= now) return 'closed'
  if (Date.parse(post.opensAt!) > now) return 'upcoming'
  return startOfDay(closes) === startOfDay(now) ? 'closing-today' : 'open'
}

/** Whether the post still asks for something: an event to come, an application not closed. */
export function isActive(post: MuralPost, now: number): boolean {
  if (post.kind === 'event') return eventState(post, now) !== 'past'
  if (post.kind === 'application') return applicationState(post, now) !== 'closed'
  return true
}

/** What is worth now: the events to come by date, the open applications by deadline, the pinned notice. */
export function muralNow(posts: MuralPost[], now: number) {
  const published = posts.filter((p) => isPublished(p, now))
  const events = published
    .filter((p) => p.kind === 'event' && eventState(p, now) !== 'past')
    .toSorted((a, b) => a.startsAt!.localeCompare(b.startsAt!))
  const nextEvent = events[0]
  const applications = published
    .filter((p) => p.kind === 'application' && applicationState(p, now) !== 'closed' && applicationState(p, now) !== 'upcoming')
    .toSorted((a, b) => a.closesAt!.localeCompare(b.closesAt!))
  const pinned = published
    .filter((p) => p.pinnedAt)
    .toSorted((a, b) => b.pinnedAt!.localeCompare(a.pinnedAt!))[0]
  return { events, nextEvent, applications, pinned }
}

/** The dot on the mural's sidebar item: a published post the member has not seen yet. */
export function hasUnseenPost(state: MockDb, userId: string, now: number): boolean {
  const seenAt = state.muralReads.find((r) => r.userId === userId)?.seenAt ?? ''
  return state.muralPosts.some((p) => isPublished(p, now) && p.publishAt! > seenAt)
}

/** Planned notices for the POC, not a delivery queue. No messages are sent. */
export function muralNotificationPlan(post: MuralPost): { at: string; label: string }[] {
  if (!post.publishAt || post.unpublishedAt || (post.kind !== 'event' && post.kind !== 'application')) return []
  const publication = Date.parse(post.publishAt)
  const first = post.kind === 'event' ? publication : Math.max(publication, Date.parse(post.opensAt!))
  const boundary = Date.parse(post.kind === 'event' ? post.startsAt! : post.closesAt!)
  if (first >= boundary) return []
  const reminders = boundary - 86_400_000 > first ? [{ at: new Date(boundary - 86_400_000).toISOString(), label: post.kind === 'event' ? 'Lembrete do evento' : 'Lembrete de encerramento' }] : []
  return [{ at: new Date(first).toISOString(), label: post.kind === 'event' ? 'Evento publicado' : 'Candidaturas abertas' }, ...reminders]
}

const BRASILIA = 'America/Sao_Paulo'
const longDay = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'short' })
const shortDate = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })
const brasiliaHour = new Intl.DateTimeFormat('pt-BR', { timeZone: BRASILIA, hour: 'numeric', minute: '2-digit' })

/** "Sexta-feira, 4 de dez." in the reader's time zone, as a sentence, never a chain with "·". */
export function formatDay(iso: string): string {
  const text = longDay.format(new Date(iso))
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** "04/12". */
export function formatShortDate(iso: string): string {
  return shortDate.format(new Date(iso))
}

/** "20h"; with "(20h no horário de Brasília)" when the reader is in another time zone. */
export function formatEventHour(iso: string): string {
  const local = formatHour(iso)
  const [h, m] = brasiliaHour.format(new Date(iso)).split(':')
  const brasilia = m === '00' ? `${Number(h)}h` : `${Number(h)}h${m}`
  const sameZone = Intl.DateTimeFormat().resolvedOptions().timeZone === BRASILIA
  return sameZone || local === brasilia ? local : `${local} (${brasilia} no horário de Brasília)`
}

/** "1h30", "2h", "45 minutos". */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} minutos`
  const rest = minutes % 60
  return rest ? `${Math.floor(minutes / 60)}h${String(rest).padStart(2, '0')}` : `${minutes / 60}h`
}

/** "na Twitch", "no Discord", "em São Paulo, SP". */
export function formatPlace(place: NonNullable<MuralPost['place']>): string {
  if (place.mode === 'in-person') return `em ${place.city}, ${place.uf}`
  return place.platform === 'Twitch' ? 'na Twitch' : `no ${place.platform}`
}

/** "fecha hoje", "fecha amanhã", "fecha em 3 dias". */
export function formatDeadline(closesAt: string, now: number): string {
  const days = Math.round((startOfDay(Date.parse(closesAt)) - startOfDay(now)) / 86_400_000)
  if (days <= 0) return 'fecha hoje'
  if (days === 1) return 'fecha amanhã'
  return `fecha em ${days} dias`
}

const stamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

function eventLocation(post: MuralPost): string {
  const place = post.place!
  return place.mode === 'online' ? place.url : [place.venue, place.address, place.city, place.uf].filter(Boolean).join(', ')
}

function eventDetails(post: MuralPost, postUrl: string): string {
  return `${post.body}\n\nNo mural da He4rt: ${postUrl}`
}

/** Links that open the event already filled in, with the time in UTC and a link back to the post. */
export function calendarLinks(post: MuralPost, postUrl: string) {
  const start = post.startsAt!
  const end = new Date(eventEnd(post)).toISOString()
  const google = new URLSearchParams({
    action: 'TEMPLATE',
    text: post.title,
    dates: `${stamp(start)}/${stamp(end)}`,
    details: eventDetails(post, postUrl),
    location: eventLocation(post),
  })
  const outlook = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: post.title,
    startdt: start,
    enddt: end,
    body: eventDetails(post, postUrl),
    location: eventLocation(post),
  })
  return {
    google: `https://calendar.google.com/calendar/render?${google}`,
    outlook: `https://outlook.live.com/calendar/0/deeplink/compose?${outlook}`,
    office365: `https://outlook.office.com/calendar/0/deeplink/compose?${outlook}`,
  }
}

/** The .ics file for Apple Agenda and other apps. The UID stays the same, so an edit updates it. */
export function muralIcs(post: MuralPost, postUrl: string): string {
  const escape = (text: string) => text.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//He4rt Hub//Mural//PT-BR',
    'BEGIN:VEVENT',
    `UID:mural-${post.id}@hub.he4rt.com`,
    `DTSTAMP:${stamp(new Date().toISOString())}`,
    `DTSTART:${stamp(post.startsAt!)}`,
    `DTEND:${stamp(new Date(eventEnd(post)).toISOString())}`,
    `SUMMARY:${escape(post.title)}`,
    `DESCRIPTION:${escape(eventDetails(post, postUrl))}`,
    `LOCATION:${escape(eventLocation(post))}`,
    `URL:${postUrl}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}
