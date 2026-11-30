import { expect, test } from 'bun:test'
import { Database } from 'bun:sqlite'
import { seedState } from '../src/mocks/db'
import { applicationState, calendarLinks, eventState, isPublished, muralIcs, muralNotificationPlan } from '../src/modules/panel-app/lib/mural'
import { migrateMural } from '../server/database/migrate-mural'
import { FIXED_EVENTS, nextFixedDate } from '../src/modules/panel-app/features/community/mural/lib/fixed-events'

test('mural time boundaries change the same card and short-notice events do not duplicate reminders', () => {
  const event = { ...seedState.muralPosts.find((p) => p.kind === 'event')!, startsAt: '2030-03-12T20:00:00Z', durationMinutes: 90, publishAt: '2030-03-10T12:00:00Z' }
  expect(eventState(event, Date.parse('2030-03-12T20:00:00Z'))).toBe('live')
  expect(eventState(event, Date.parse('2030-03-12T21:29:59Z'))).toBe('live')
  expect(eventState(event, Date.parse('2030-03-12T21:30:00Z'))).toBe('past')
  expect(isPublished(event, Date.parse('2030-03-10T11:59:59Z'))).toBe(false)
  expect(isPublished(event, Date.parse(event.publishAt))).toBe(true)
  expect(muralNotificationPlan(event).map((p) => p.at)).toEqual(['2030-03-10T12:00:00.000Z', '2030-03-11T20:00:00.000Z'])
  expect(muralNotificationPlan({ ...event, publishAt: '2030-03-12T04:00:00Z' })).toHaveLength(1)
  const application = { ...seedState.muralPosts.find((p) => p.kind === 'application')!, opensAt: '2030-03-12T20:00:00Z', closesAt: '2030-03-14T20:00:00Z', publishAt: '2030-03-10T12:00:00Z' }
  expect(applicationState(application, Date.parse(application.opensAt) - 1)).toBe('upcoming')
  expect(applicationState(application, Date.parse(application.opensAt))).toBe('open')
  expect(applicationState(application, Date.parse(application.closesAt))).toBe('closed')
  expect(muralNotificationPlan(application).map((p) => p.at)).toEqual(['2030-03-12T20:00:00.000Z', '2030-03-13T20:00:00.000Z'])
})

test('calendar exports preserve UTC duration, escape text and link back to the post', () => {
  const post = { ...seedState.muralPosts.find((p) => p.kind === 'event')!, title: 'Workshop, testes; revisão', body: 'Linha um\nLinha dois', startsAt: '2030-03-12T23:30:00Z', durationMinutes: 90 }
  const url = 'https://hub.example/app/mural/mp3'
  const google = new URL(calendarLinks(post, url).google)
  expect(google.searchParams.get('dates')).toBe('20300312T233000Z/20300313T010000Z')
  expect(google.searchParams.get('details')).toContain(url)
  const outlook = new URL(calendarLinks(post, url).office365)
  expect(outlook.searchParams.get('enddt')).toBe('2030-03-13T01:00:00.000Z')
  const ics = muralIcs(post, url)
  expect(ics).toContain('SUMMARY:Workshop\\, testes\\; revisão\r\n')
  expect(ics).toContain('DTEND:20300313T010000Z')
  expect(ics).toContain(`URL:${url}`)
})

test('existing announcements migrate once, preserving content, staff and pin without duplicate storage', () => {
  const database = new Database(':memory:')
  try {
    database.run('CREATE TABLE feed_announcements (id TEXT, author_id TEXT, title TEXT, body TEXT, created_at TEXT, pinned_at TEXT)')
    database.run("INSERT INTO feed_announcements VALUES ('old', 'u1', 'Aviso', 'Texto original', '2026-11-01T12:00:00Z', '2026-11-02T12:00:00Z')")
    migrateMural(database)
    migrateMural(database)
    expect(database.query('SELECT id, kind, title, created_by, pinned_at FROM mural_posts').all()).toEqual([{ id: 'old', kind: 'notice', title: 'Aviso', created_by: 'u1', pinned_at: '2026-11-02T12:00:00Z' }])
    expect(database.query("SELECT name FROM sqlite_master WHERE name='feed_announcements'").all()).toEqual([])
  } finally { database.close() }
})

test('fixed events fill the next date in Brasília time, the pub on the last Saturday from its first month', () => {
  const event = (id: string) => FIXED_EVENTS.find((f) => f.id === id)!
  // Monday 30 Nov, 20:00 in Brasília: tonight's meeting at 21h is still ahead.
  expect(nextFixedDate(event('meeting'), Date.parse('2026-11-30T23:00:00Z'))).toBe('2026-12-01T00:00:00.000Z')
  // Once it started, the next one is a week later.
  expect(nextFixedDate(event('meeting'), Date.parse('2026-12-01T00:00:00Z'))).toBe('2026-12-08T00:00:00.000Z')
  expect(nextFixedDate(event('class'), Date.parse('2026-11-30T23:00:00Z'))).toBe('2026-12-02T22:00:00.000Z')
  // No pub in 2026; January 2027 has five Saturdays and the pub is on the last, the 30th.
  expect(nextFixedDate(event('pub'), Date.parse('2026-11-30T23:00:00Z'))).toBe('2027-01-30T21:00:00.000Z')
})
