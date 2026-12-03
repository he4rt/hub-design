import { useTransition } from 'react'
import { Link } from 'react-router'
import { MoreHorizontal, Pin } from 'lucide-react'
import { BrandMark } from '@/components/brand-mark'
import { StateChip } from '@/components/state-chip'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useNow } from '@/hooks/use-now'
import { formatFullDate, formatRelative } from '@/lib/feed-post'
import { useDb, type MuralPost } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { freeSeats } from '@/mocks/squads'
import {
  applicationState,
  eventState,
  formatDay,
  formatDeadline,
  formatDuration,
  formatEventHour,
  formatPlace,
  formatShortDate,
  isPublished,
  KIND_LABELS,
} from '@/modules/panel-app/lib/mural'
import { setMuralPostPinned, unpublishMuralPost } from '@/modules/panel-app/actions'
import { CalendarMenu } from './mural-calendar-menu'
import { MuralReactions } from './mural-reactions'
import './mural-post-card.css'

const monthShort = new Intl.DateTimeFormat('pt-BR', { month: 'short' })
const dayNumber = new Intl.DateTimeFormat('pt-BR', { day: 'numeric' })

/**
 * A post of the Mural da He4rt, signed by He4rt Developers. The state of an event or application
 * follows its dates in place. The staff gets a menu to edit, pin, unpublish and see the history.
 */
export function MuralPostCard({
  post,
  viewerId,
  staff,
  showPinned = staff,
  onEdit,
  onHistory,
  onPublish,
  onNotice,
}: {
  post: MuralPost
  viewerId: string | null
  staff: boolean
  /** The "Fixado" label: on top of the Feed it tells why the notice is there; on the Mural only the staff needs it. */
  showPinned?: boolean
  /** Editing, publishing and the history open in the mural; elsewhere the menu only pins and unpublishes. */
  onEdit?: (post: MuralPost) => void
  onHistory?: (post: MuralPost) => void
  onPublish?: (post: MuralPost) => void
  onNotice: (notice: { tone: 'success' | 'error'; text: string }) => void
}) {
  const now = useNow()
  const [busy, startBusy] = useTransition()
  const project = useDb((s) => s.projects.find((p) => p.id === post.projectId))
  const squad = useDb((s) => s.squads.find((q) => q.id === project?.squadId))
  const seats = useDb((s) => (project ? freeSeats(s, project) : 0))
  const published = isPublished(post, now)
  const draft = post.publishAt === null && !post.unpublishedAt
  const scheduled = !published && !draft && !post.unpublishedAt

  function run(action: () => Promise<unknown>, success: string) {
    startBusy(async () => {
      try {
        await action()
        onNotice({ tone: 'success', text: success })
      } catch (e) {
        onNotice({ tone: 'error', text: errorMessage(e) })
      }
    })
  }

  // Every post carries its date block, closed ones too: the event's day, the application's deadline, or the day it went out.
  const date = post.kind === 'event' ? post.startsAt! : post.kind === 'application' ? post.closesAt! : (post.publishAt ?? post.createdAt)

  return (
    <Card className="mural-post" data-kind={post.kind} data-pinned={post.pinnedAt ? true : undefined}>
      <div className="mural-post__layout">
        <div className="mural-post__main">
          <header className="mural-post__header">
            <BrandMark to="/app/mural" name="He4rt Developers" iconOnly />
            <div className="mural-post__identity">
            <p className="mural-post__author">He4rt Developers <Badge variant="neutral">Oficial</Badge></p>
            <p className="mural-post__meta">
              <span className="mural-post__kind">{KIND_LABELS[post.kind]}</span>
              {showPinned && post.pinnedAt && (
                <span className="mural-post__pinned">
                  <Pin size={13} aria-hidden /> Fixado
                </span>
              )}
              <span>
                {post.publishAt ? (
                  <time dateTime={post.publishAt} title={formatFullDate(post.publishAt)}>
                    {published ? formatRelative(post.publishAt, now) : formatFullDate(post.publishAt)}
                  </time>
                ) : (
                  'Não publicado'
                )}
                {post.editedAt && published && <span title={formatFullDate(post.editedAt)}>, editado</span>}
              </span>
            </p>
            </div>
            {staff && draft && <StateChip entity="mural-publication" state="draft" />}
            {staff && scheduled && <StateChip entity="mural-publication" state="scheduled" />}
            {staff && post.unpublishedAt && <StateChip entity="mural-publication" state="unpublished" />}
            {post.kind === 'event' && <StateChip entity="mural-event" state={eventState(post, now)} />}
            {post.kind === 'application' && <StateChip entity="mural-application" state={applicationState(post, now)} />}
            {staff && (
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" loading={busy} aria-label="Ações do post">
                    <MoreHorizontal size={18} aria-hidden />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {onEdit && <DropdownMenuItem onSelect={() => onEdit(post)}>Editar</DropdownMenuItem>}
                  {!published && onPublish && <DropdownMenuItem onSelect={() => onPublish(post)}>Publicar ou agendar</DropdownMenuItem>}
                  {post.kind === 'notice' && published && (
                    <DropdownMenuItem
                      onSelect={() =>
                        run(
                          () => setMuralPostPinned(viewerId!, post.id, !post.pinnedAt),
                          post.pinnedAt ? 'Comunicado desafixado.' : 'Comunicado fixado no mural e no Feed.',
                        )
                      }
                    >
                      {post.pinnedAt ? 'Desafixar' : 'Fixar no topo'}
                    </DropdownMenuItem>
                  )}
                  {onHistory && <DropdownMenuItem onSelect={() => onHistory(post)}>Ver o histórico de edições</DropdownMenuItem>}
                  {!post.unpublishedAt && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="danger"
                        onSelect={() => run(() => unpublishMuralPost(viewerId!, post.id), 'Post despublicado. Ele continua no registro interno.')}
                      >
                        Despublicar
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </header>

          <div className="mural-post__content">
          {date && <time className="mural-post__date" dateTime={date} title={formatFullDate(date)}>
            <span className="mural-post__date-day">{dayNumber.format(new Date(date))}</span>
            <span className="mural-post__date-month">{monthShort.format(new Date(date)).replace('.', '')}</span>
          </time>}
          <div className="mural-post__text">
          <h3 className="mural-post__title">{post.title}</h3>

          {post.kind === 'event' && (
            <p className="mural-post__when">
              {formatDay(post.startsAt!)}, às {formatEventHour(post.startsAt!)}, {formatPlace(post.place!)}. Duração de {formatDuration(post.durationMinutes!)}.
            </p>
          )}
          {post.kind === 'application' && project && (
            <p className="mural-post__when">
              {applicationState(post, now) === 'upcoming'
                ? `Abrem em ${formatShortDate(post.opensAt!)}.`
                : applicationState(post, now) === 'closed'
                  ? `Encerradas em ${formatShortDate(post.closesAt!)}.`
                  : `Abertas até ${formatShortDate(post.closesAt!)}, ${formatDeadline(post.closesAt!, now)}.`}{' '}
              Projeto {project.name}, do squad {squad?.name}.{' '}
              {applicationState(post, now) !== 'closed' && `${seats === 1 ? '1 lugar livre' : `${seats} lugares livres`}.`}
            </p>
          )}

          <p className="mural-post__body">{post.body}</p>

          {post.kind === 'event' && post.place?.mode === 'in-person' && post.place.address && (
            <p className="mural-post__address">
              {post.place.venue}, {post.place.address}
            </p>
          )}
          {post.kind === 'event' && post.place?.mode === 'in-person' && !viewerId && !post.place.address && (
            <p className="mural-post__address">
              <Link to={`/app/login?redirect=${encodeURIComponent(`/app/mural/${post.id}`)}`}>Entre no Hub</Link> para ver o local e o endereço.
            </p>
          )}

            <div className="mural-post__actions">
              <PostAction post={post} now={now} viewerId={viewerId} squadSlug={squad?.slug} projectSlug={project?.slug} />
            </div>
          </div>
          </div>
          {published && <footer className="mural-post__footer">
            <MuralReactions post={post} viewerId={viewerId} onError={(text) => onNotice({ tone: 'error', text })} />
          </footer>}
        </div>
      </div>
    </Card>
  )
}

/** The one clear action of each card: what the member does next with it. */
function PostAction({
  post,
  now,
  viewerId,
  squadSlug,
  projectSlug,
}: {
  post: MuralPost
  now: number
  viewerId: string | null
  squadSlug?: string
  projectSlug?: string
}) {
  if (post.kind === 'news' && post.linkUrl) {
    const external = /^https?:/.test(post.linkUrl)
    return (
      <Button asChild variant="secondary" size="sm">
        {external ? (
          <a href={post.linkUrl} target="_blank" rel="noreferrer">
            Ver o que mudou
          </a>
        ) : (
          <Link to={post.linkUrl}>Ver o que mudou</Link>
        )}
      </Button>
    )
  }
  if (post.kind === 'application' && squadSlug && projectSlug) {
    const closed = applicationState(post, now) === 'closed'
    return (
      <Button asChild variant="secondary" size="sm">
        <Link to={`/squads/${squadSlug}/projects/${projectSlug}`}>{closed ? 'Ver o projeto' : 'Ver vagas e se candidatar'}</Link>
      </Button>
    )
  }
  if (post.kind === 'event') {
    const state = eventState(post, now)
    return <>
      {state === 'past' && (post.recordingUrl ? (
        <Button asChild variant="secondary" size="sm">
          <a href={post.recordingUrl} target="_blank" rel="noreferrer">
            Ver a gravação
          </a>
        </Button>
      ) : (
        <Badge variant="tag">Sem gravação</Badge>
      ))}
      {state !== 'past' && post.place?.mode === 'online' && (
        <Button asChild variant="secondary" size="sm">
          <a href={post.place.url} target="_blank" rel="noreferrer">
            {state === 'live' ? 'Entrar agora' : `Abrir no ${post.place.platform}`}
          </a>
        </Button>
      )}
      {/* Once the event is over there is nothing left to schedule. */}
      {state !== 'past' && <CalendarMenu post={post} viewerId={viewerId} />}
    </>
  }
  return null
}
