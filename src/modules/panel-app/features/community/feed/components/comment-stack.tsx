import { Link } from 'react-router'
import { AvatarStack } from '@/components/ui/avatar-stack'
import type { FeedComment, User } from '@/mocks/db'
import './comment-stack.css'

/** The earlier comments as a stack of sheets. It opens the post page: the Feed never grows inside. */
export function CommentStack({ postId, earlier, users }: { postId: string; earlier: FeedComment[]; users: User[] }) {
  // Who commented most recently first, each person once.
  const people = [...new Set(earlier.toReversed().map((c) => c.userId))]
    .map((id) => users.find((u) => u.id === id))
    .filter((u) => u !== undefined)
  const count = earlier.length
  return (
    <Link
      to={`/app/feed/${postId}#comentarios`}
      className="comment-stack"
      aria-label={`Ver ${count === 1 ? 'o comentário anterior' : `os ${count} comentários anteriores`}`}
    >
      <span className="comment-stack__sheet" aria-hidden />
      <span className="comment-stack__sheet" aria-hidden />
      <span className="comment-stack__card">
        <AvatarStack people={people} />
        <span className="comment-stack__count">
          {count === 1 ? '1 comentário anterior' : `${count} comentários anteriores`}
        </span>
        <span className="comment-stack__all">Ver todos</span>
      </span>
    </Link>
  )
}
