import { useSearchParams } from 'react-router'
import { useNow } from '@/hooks/use-now'
import { normalizeText } from '@/lib/text'
import type { MockDb, Project, SquadApplication } from '@/mocks/db'
import { inviteExpired } from '@/mocks/squads'

/** What waits for the captain first: new applications, then the waiting list and offers, then the decided. */
const ORDER = ['pending', 'waitlisted', 'accepted', 'offered', 'declined', 'withdrawn', 'invite-expired', 'ended']

/** Waits for the captain: a new application, the waiting list, or an invite that expired and needs a choice. */
function awaits(a: SquadApplication, now: number) {
  return a.status === 'pending' || a.status === 'waitlisted' || inviteExpired(a, now)
}

/** One row per person: the first application of each person in the given order. */
function onePerPerson(apps: SquadApplication[]) {
  const seen = new Set<string>()
  return apps.filter((a) => !seen.has(a.userId) && !!seen.add(a.userId))
}

/**
 * The captain's list as the URL asks for it: "Em aberto" or "Respondidas" (`?filtro=`) and a search by the
 * person's name (`?nome=`), ignoring accents and case. The list page shows it; the review page walks it.
 */
export function useApplicationList(state: MockDb, project: Project | undefined) {
  const [params] = useSearchParams()
  const now = useNow()
  const filter = params.get('filtro') === 'respondidas' ? 'answered' : 'awaiting'
  const query = params.get('nome') ?? ''

  const all = state.applications
    .filter((a) => a.projectId === project?.id)
    .toSorted((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || b.createdAt.localeCompare(a.createdAt))
  const awaiting = onePerPerson(all.filter((a) => awaits(a, now)))
  // Whoever still waits for a decision shows once, there; their earlier answers are in the panel.
  const waitingPeople = new Set(awaiting.map((a) => a.userId))
  const answered = onePerPerson(all.filter((a) => !awaits(a, now) && !waitingPeople.has(a.userId)))
  const apps = filter === 'answered' ? answered : awaiting

  const term = normalizeText(query.trim())
  const shown = term ? apps.filter((a) => normalizeText(state.users.find((u) => u.id === a.userId)?.name ?? '').includes(term)) : apps

  // The list's filters, kept in every link between the list and the review page.
  const search = new URLSearchParams()
  if (filter === 'answered') search.set('filtro', 'respondidas')
  if (query) search.set('nome', query)
  const suffix = search.size ? `?${search}` : ''

  return { filter, query, awaiting, answered, apps, shown, suffix, now } as const
}
