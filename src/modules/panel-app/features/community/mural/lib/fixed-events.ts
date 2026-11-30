import type { EventPlace } from '@/lib/events'

/*
 * The community's fixed events. They are not shown on the mural: the publishing form offers them
 * so the staff gets the next date, the time, the length, the place and the text already filled in.
 */

export type FixedEvent = {
  id: string
  title: string
  body: string
  /** weekly: every `weekday`; monthly-last: the last `weekday` of each month. */
  repeats: 'weekly' | 'monthly-last'
  /** 0 is Sunday, as in `Date.getDay`. */
  weekday: number
  /** Start in Brasília time, \"21:00\". */
  time: string
  durationMinutes: number
  place: EventPlace
  /** First day it counts, \"2027-01-01\". */
  startsOn: string
}

const TWITCH: EventPlace = { mode: 'online', platform: 'Twitch', url: 'https://www.twitch.tv/he4rtdevs' }

export const FIXED_EVENTS: FixedEvent[] = [
  {
    id: 'meeting',
    title: 'Reunião semanal',
    body: 'Nosso encontro semanal para compartilhar novidades, alinhar ideias e acompanhar os próximos passos dos projetos. Um espaço aberto para trocar experiências e tirar dúvidas. A conversa continua no Discord: https://discord.com/invite/he4rt',
    repeats: 'weekly',
    weekday: 1,
    time: '21:00',
    durationMinutes: 60,
    place: TWITCH,
    startsOn: '2026-01-05',
  },
  {
    id: 'class',
    title: 'Aulão semanal',
    body: 'Uma aula ao vivo por semana, com tema novo a cada quarta. A conversa continua no Discord: https://discord.com/invite/he4rt',
    repeats: 'weekly',
    weekday: 3,
    time: '19:00',
    durationMinutes: 90,
    place: TWITCH,
    startsOn: '2026-01-07',
  },
  {
    id: 'pub',
    title: 'Pub da He4rt',
    body: 'Encontro presencial da comunidade no último sábado do mês, para conversar fora da tela.',
    repeats: 'monthly-last',
    weekday: 6,
    time: '18:00',
    durationMinutes: 240,
    place: { mode: 'in-person', venue: 'Pub da He4rt', address: '', city: 'Cachoeira Paulista', uf: 'SP' },
    startsOn: '2027-01-01',
  },
]

const DAY = 86_400_000
/** Brasília has no daylight saving time. */
const BRASILIA_OFFSET = 3 * 3_600_000
const WEEKDAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']

/** \"Toda segunda, às 21h.\", \"No último sábado do mês, às 18h.\" */
export function formatFixedEvent(event: FixedEvent): string {
  const name = WEEKDAYS[event.weekday]
  const when = event.repeats === 'monthly-last' ? `No último ${name} do mês` : `${event.weekday === 0 || event.weekday === 6 ? 'Todo' : 'Toda'} ${name}`
  return `${when}, às ${event.time.replace(':00', 'h')}.`
}

/** The start, in UTC, of the next date of the event that has not started at `now`. */
export function nextFixedDate(event: FixedEvent, now: number): string | null {
  const [hour, minute] = event.time.split(':').map(Number)
  const today = Date.parse(`${new Date(now - BRASILIA_OFFSET).toISOString().slice(0, 10)}T00:00:00Z`)
  const first = Math.max(today, Date.parse(`${event.startsOn}T00:00:00Z`))
  for (let day = first; day < first + 400 * DAY; day += DAY) {
    const date = new Date(day)
    if (date.getUTCDay() !== event.weekday) continue
    if (event.repeats === 'monthly-last' && new Date(day + 7 * DAY).getUTCMonth() === date.getUTCMonth()) continue
    const start = day + (hour * 60 + minute) * 60_000 + BRASILIA_OFFSET
    if (start > now) return new Date(start).toISOString()
  }
  return null
}
