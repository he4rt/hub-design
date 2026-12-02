import { Link, useSearchParams } from 'react-router'
import { MoreHorizontal } from 'lucide-react'
import { MemberProjectPreview } from '@/components/member-project-preview'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { formatPostDate, OBJECTIVE_PROGRESS } from '@/lib/feed-post'
import { labelOf } from '@/lib/member-profile'
import { useDb, type FeedCollection, type FeedPost } from '@/mocks/db'
import './diary-card.css'

/**
 * Publications shown at first, and how many more each "Carregar mais" adds, the same as the trajectory's rows.
 */
const PAGE = 8
/** Its own URL key, so loading more here does not grow the Trajetória tab's list. */
const LIMIT = 'publicacoes'

/**
 * The member's diary, newest first, filtered by trilha. Members and visitors read the
 * publications the author showed on the profile; the owner reads all of theirs, each marked with
 * who else sees it, and edits them from here. Never their reactions: the profile is a trajectory,
 * not a scoreboard.
 */
export function DiaryCard({
  posts,
  collections,
  empty,
  ownerView,
}: {
  posts: FeedPost[]
  collections: FeedCollection[]
  empty: string
  /** The owner reading as themselves: every publication, with where it shows and the edit menu. */
  ownerView: boolean
}) {
  const [params, setParams] = useSearchParams()
  const projects = useDb((s) => s.memberProjects)
  // A trilha shows only with at least one publication the member showed here.
  const trilhas = collections
    .map((c) => ({ ...c, count: posts.filter((p) => p.collectionIds.includes(c.id)).length }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
  const selected = trilhas.find((c) => c.id === params.get('trilha'))?.id ?? 'all'
  const shown = selected === 'all' ? posts : posts.filter((p) => p.collectionIds.includes(selected))
  const limit = Math.max(PAGE, Number(params.get(LIMIT)) || PAGE)
  const hasMore = shown.length > limit

  return (
    // The tab names the section, so the trilhas and the posts start right under it.
    <section className="public-profile-page__section diary-card" aria-label="Publicações">
      {trilhas.length > 0 && (
        <ToggleGroup
          type="single"
          variant="chips"
          value={selected}
          aria-label="Trilhas"
          onValueChange={(next) =>
            next &&
            setParams(
              (current) => {
                const result = new URLSearchParams(current)
                if (next === 'all') result.delete('trilha')
                else result.set('trilha', next)
                // Another trilha starts from its newest publications again.
                result.delete(LIMIT)
                return result
              },
              { replace: true, preventScrollReset: true },
            )
          }
        >
          <ToggleGroupItem value="all">
            Tudo <span className="diary-card__count">({posts.length})</span>
          </ToggleGroupItem>
          {trilhas.map((c) => (
            <ToggleGroupItem key={c.id} value={c.id} title={c.name}>
              {c.name} <span className="diary-card__count">({c.count})</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}
      {shown.length === 0 ? (
        <p className="diary-card__muted">{empty}</p>
      ) : (
        <ol className="diary-card__posts" data-more={hasMore || undefined}>
          {shown.slice(0, limit).map((post) => (
            <li key={post.id}>
              <div className="diary-card__meta">
                <time dateTime={post.createdAt}>
                  {formatPostDate(post.createdAt)}
                  {post.editedAt && `, editada em ${formatPostDate(post.editedAt)}`}
                </time>
                {ownerView && !post.shownOnProfile && (
                  <Badge>
                    {post.sharedOnFeed ? 'Só no Feed' : 'Privada'}
                  </Badge>
                )}
                {ownerView && (
                  <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="diary-card__menu" aria-label="Ações da publicação">
                        <MoreHorizontal size={16} aria-hidden />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link to={`/app/feed/${post.id}/edit`}>Editar</Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
              {post.projectId ? projects.filter((p) => p.id === post.projectId).map((p) => <div key={p.id}><p className="diary-card__learned">{p.pitch}</p><MemberProjectPreview project={p} /></div>) : <>
                <p className="diary-card__learned">{post.learned}</p>
                <p className="diary-card__muted">Como aplicou: {post.applied}</p>
                {/* The author's own reading of the objective: only they see it. */}
                {ownerView && <p className="diary-card__muted">{labelOf(OBJECTIVE_PROGRESS, post.objectiveProgress)} do objetivo</p>}
              </>}
            </li>
          ))}
        </ol>
      )}
      {hasMore && (
        <Button
          variant="secondary"
          className="diary-card__more"
          onClick={() =>
            setParams(
              (current) => {
                current.set(LIMIT, String(limit + PAGE))
                return current
              },
              { replace: true, preventScrollReset: true },
            )
          }
        >
          Carregar mais
        </Button>
      )}
    </section>
  )
}
