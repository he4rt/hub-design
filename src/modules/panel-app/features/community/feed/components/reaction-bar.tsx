import { useOptimistic, useRef, useState, useTransition, type CSSProperties } from 'react'
import { SmilePlus } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tooltip, TooltipProvider } from '@/components/ui/tooltip'
import { REACTIONS } from '@/lib/feed-post'
import { useDb, type FeedPost, type ReactionType } from '@/mocks/db'
import { ReactionIcon } from '@/modules/panel-app/components/reaction-icons/reaction-icon'
import { errorMessage } from '@/mocks/mock-action'
import { toggleReaction } from '../actions'
import type { Notice } from './post-card'
import './reaction-bar.css'

/**
 * What people marked on the author's own publication, as the same pills readers see, read-only.
 * The author always sees the counts; the pills open the breakdown and who said it helped.
 */
export function ReactionSummary({ post }: { post: FeedPost }) {
  const users = useDb((state) => state.users)
  const counted = REACTIONS.map((r) => ({ ...r, count: post.reactions.filter((x) => x.type === r.value).length })).filter(
    (r) => r.count > 0,
  )
  if (counted.length === 0) return <span />
  const helpers = post.reactions
    .filter((r) => r.type === 'learned')
    .map((r) => users.find((u) => u.id === r.userId)?.name ?? 'Membro')

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="react-button react-button__summary"
          aria-label={`Ver as reações: ${counted.map((r) => `${r.label} ${r.count}`).join(', ')}`}
        >
          {counted.map((r) => {
                        return (
              <span key={r.value} className="react-button__given" data-reaction={r.value}>
                <ReactionIcon reaction={r.value} size={26} />
                <span>{r.count}</span>
              </span>
            )
          })}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" side="top" aria-label="Reações">
        <ul className="reaction-summary__breakdown">
          {REACTIONS.map((r) => {
                        return (
              <li key={r.value}>
                <ReactionIcon reaction={r.value} size={16} />
                <span>{r.label}</span>
                <span className="reaction-summary__total">
                  {post.reactions.filter((x) => x.type === r.value).length}
                </span>
              </li>
            )
          })}
        </ul>
        {helpers.length > 0 && (
          <p className="reaction-summary__hint">
            {helpers.join(', ')} {helpers.length === 1 ? 'disse' : 'disseram'} que aprendeu com isso.
          </p>
        )}
        {/* Only the author sees the counts of a post that hides them, so only then it says so. */}
        {!post.showReactionCounts && <p className="reaction-summary__hint">A contagem de reações está oculta para os outros membros. Você pode mostrá-la pelo menu •••.</p>}
      </PopoverContent>
    </Popover>
  )
}

/**
 * Reacting to a publication: one icon opens the four reactions, each named on hover; the ones
 * already given sit beside it as pills, with their count when the author shows counts.
 * Clicking a pill takes the reader's reaction back or adds it.
 */
export function ReactButton({
  post,
  viewerId,
  onNotice,
}: {
  post: FeedPost
  viewerId: string
  onNotice: (notice: Notice) => void
}) {
  const [, startReacting] = useTransition()
  // The reaction shows the moment it is clicked; it goes back only if the action fails.
  const [reactions, toggleShown] = useOptimistic(post.reactions, (current, type: ReactionType) =>
    current.some((r) => r.userId === viewerId && r.type === type)
      ? current.filter((r) => !(r.userId === viewerId && r.type === type))
      : [...current, { userId: viewerId, type, createdAt: new Date().toISOString() }],
  )
  // A reaction whose action is still on its way ignores a second click, so a double click sends once.
  const pending = useRef(new Set<ReactionType>())
  const [open, setOpen] = useState(false)
  const [addTip, setAddTip] = useState(false)
  // Closing the menu returns focus to the add button; that focus should not pop its label.
  const returningFocus = useRef(false)
  const mine = reactions.filter((r) => r.userId === viewerId).map((r) => r.type)
  const given = REACTIONS.map((r) => ({ ...r, count: reactions.filter((x) => x.type === r.value).length })).filter(
    (r) => r.count > 0,
  )

  function react(type: ReactionType) {
    if (pending.current.has(type)) return
    pending.current.add(type)
    startReacting(async () => {
      toggleShown(type)
      try {
        await toggleReaction(viewerId, post.id, type)
      } catch (e) {
        onNotice({ tone: 'error', text: errorMessage(e) })
      } finally {
        pending.current.delete(type)
      }
    })
  }

  return (
    <TooltipProvider delayDuration={150} disableHoverableContent>
      <div className="react-button" role="group" aria-label="Reações">
        {given.map((r) => {
                    return (
            <Tooltip key={r.value} label={r.label}>
              <button
                type="button"
                className="react-button__given"
                data-reaction={r.value}
                aria-pressed={mine.includes(r.value)}
                aria-label={post.showReactionCounts ? `${r.label}: ${r.count}` : r.label}
                onClick={() => react(r.value)}
              >
                <ReactionIcon reaction={r.value} size={26} />
                {post.showReactionCounts && <span>{r.count}</span>}
              </button>
            </Tooltip>
          )
        })}
        <Popover open={open} onOpenChange={setOpen}>
          <Tooltip
            label="Reagir"
            open={addTip && !open}
            onOpenChange={(next) => {
              if (next && returningFocus.current) {
                returningFocus.current = false
                return
              }
              setAddTip(next)
            }}
          >
            <PopoverTrigger className="react-button__add" aria-label="Reagir">
              <SmilePlus size={19} aria-hidden />
            </PopoverTrigger>
          </Tooltip>
          <PopoverContent
            align="start"
            side="top"
            className="react-button__menu"
            aria-label="Escolha uma reação"
            tabIndex={-1}
            // Focus the menu itself, so opening it does not pop the first option's label.
            onOpenAutoFocus={(event) => {
              event.preventDefault()
              ;(event.currentTarget as HTMLElement).focus()
            }}
            onCloseAutoFocus={() => {
              returningFocus.current = true
            }}
          >
            {REACTIONS.map((r, i) => {
                            return (
                <Tooltip key={r.value} label={r.label}>
                  <button
                    type="button"
                    className="react-button__option"
                    data-reaction={r.value}
                    style={{ '--i': i } as CSSProperties}
                    aria-pressed={mine.includes(r.value)}
                    aria-label={r.label}
                    onClick={() => {
                      setOpen(false)
                      react(r.value)
                    }}
                  >
                    <ReactionIcon reaction={r.value} size={34} />
                  </button>
                </Tooltip>
              )
            })}
          </PopoverContent>
        </Popover>
      </div>
    </TooltipProvider>
  )
}
