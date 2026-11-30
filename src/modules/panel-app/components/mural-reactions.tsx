import { useOptimistic, useRef, useTransition } from 'react'
import { Link, useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipProvider } from '@/components/ui/tooltip'
import type { MuralPost, MuralReactionType } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { MURAL_REACTIONS } from '@/modules/panel-app/lib/mural'
import { toggleMuralReaction } from '@/modules/panel-app/actions'
import { ReactionIcon } from './reaction-icons/reaction-icon'
import './mural-reactions.css'

/**
 * Three inline reactions; a member marks or takes back as many as they want.
 * Visitors can read the counts and sign in to participate.
 * Never ordered or highlighted by how many reactions a post got.
 */
export function MuralReactions({
  post,
  viewerId,
  onError,
}: {
  post: MuralPost
  viewerId: string | null
  onError: (message: string) => void
}) {
  const [, startReacting] = useTransition()
  const { pathname } = useLocation()
  // The reaction shows the moment it is clicked; it goes back only if the action fails.
  const [reactions, toggleShown] = useOptimistic(post.reactions, (current, type: MuralReactionType) =>
    current.some((r) => r.userId === viewerId && r.type === type)
      ? current.filter((r) => !(r.userId === viewerId && r.type === type))
      : [...current, { userId: viewerId!, type, createdAt: new Date().toISOString() }],
  )
  // A reaction whose action is still on its way ignores a second click, so a double click sends once.
  const pending = useRef(new Set<MuralReactionType>())
  const total = reactions.length
  const mine = new Set(reactions.filter((r) => r.userId === viewerId).map((r) => r.type))

  function react(type: MuralReactionType) {
    if (!viewerId || pending.current.has(type)) return
    pending.current.add(type)
    startReacting(async () => {
      toggleShown(type)
      try {
        await toggleMuralReaction(viewerId, post.id, type)
      } catch (e) {
        onError(errorMessage(e))
      } finally {
        pending.current.delete(type)
      }
    })
  }

  return (
    <TooltipProvider delayDuration={300}>
    <div className="mural-reactions">
        <ul className="mural-reactions__list" aria-label="Reações">
          {MURAL_REACTIONS.map((r) => {
            const count = reactions.filter((x) => x.type === r.value).length
            return (
              <li key={r.value}>
                <Tooltip label={r.label}><span><Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="mural-reactions__option"
                  data-reaction={r.value}
                  aria-pressed={mine.has(r.value)}
                  aria-label={`${r.label}: ${count}`}
                  title={r.label}
                  disabled={!viewerId}
                  onClick={() => react(r.value)}
                >
                  <ReactionIcon reaction={r.value} size={28} />
                  <span className="mural-reactions__count">{count}</span>
                </Button></span></Tooltip>
              </li>
            )
          })}
        </ul>
        <span className="mural-reactions__total">{total} {total === 1 ? 'reação' : 'reações'}</span>
        {!viewerId && (
          <p className="mural-reactions__hint">
            <Link to={`/app/login?redirect=${encodeURIComponent(pathname)}`}>Entre no Hub</Link> para reagir.
          </p>
        )}
    </div>
    </TooltipProvider>
  )
}
