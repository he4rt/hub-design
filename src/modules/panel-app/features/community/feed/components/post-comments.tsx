import { useActionState, useId, useRef, useState, useTransition } from 'react'
import { Pencil, Reply, SendHorizontal, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useNow } from '@/hooks/use-now'
import { formatFullDate, formatRelative } from '@/lib/feed-post'
import { useDb, type FeedComment, type FeedPost, type User } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { ReportFlag } from '@/modules/panel-app/components/report-dialog'
import { canDeleteComment, canEditComment, COMMENT_MAX, createComment, deleteComment, updateComment, validateComment } from '../actions'
import { CommentStack } from './comment-stack'
import './post-comments.css'

/** The Feed shows only the latest comments; the rest stays behind the stack, on the post page. */
const PREVIEW_COMMENTS = 2

/**
 * The conversation under a publication, always in the order it was written. In the Feed it is a
 * finite preview: the earlier comments as a stack that opens the post page, the two latest, the
 * field. On the post page (`full`) it is the whole conversation, ending in "Fim da conversa".
 */
export function PostComments({ id, post, comments, viewer, full = false, onClose }: {
  id: string
  post: FeedPost
  comments: FeedComment[]
  viewer: User
  full?: boolean
  onClose?: () => void
}) {
  const users = useDb((state) => state.users)
  const inputId = useId()
  const input = useRef<HTMLInputElement>(null)
  const [body, setBody] = useState('')
  const [error, send, sending] = useActionState(async () => {
    const invalid = validateComment(body)
    if (invalid) return invalid
    try {
      await createComment(viewer.id, post.id, body)
      setBody('')
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)
  const previous = full ? 0 : Math.max(0, comments.length - PREVIEW_COMMENTS)
  const length = body.trim().length

  /** No threads in the Feed: answering someone names them at the start of a new comment. */
  function reply(author: User) {
    const mention = `@${author.username} `
    setBody((current) => (current.startsWith(mention) ? current : mention + current))
    input.current?.focus()
  }

  return (
    <section id={id} className="post-comments" aria-label="Comentários">
      {previous > 0 && (
        <CommentStack postId={post.id} earlier={comments.slice(0, previous)} users={users} />
      )}
      {comments.length > 0 && (
        <ol className="post-comments__list" aria-live="polite">
          {comments.slice(previous).map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              author={users.find((u) => u.id === comment.userId)}
              postAuthorId={post.userId}
              viewerId={viewer.id}
              onReply={reply}
            />
          ))}
        </ol>
      )}
      {full && (
        <p className="post-comments__end">{comments.length > 0 ? 'Fim da conversa.' : 'Ninguém comentou ainda.'}</p>
      )}
      <form action={send} className="post-comments__form">
        <Avatar src={viewer.photoUrl} name={viewer.name} size="sm" />
        <div className="post-comments__compose">
          <div className="post-comments__field">
            <Input
              ref={input}
              id={inputId}
              name="body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Escape' && !body) onClose?.() }}
              placeholder="Escreva um comentário"
              aria-label="Escreva um comentário"
              aria-invalid={error ? true : undefined}
              aria-describedby={`${inputId}-message`}
              maxLength={COMMENT_MAX + 50}
              autoComplete="off"
              disabled={sending}
            />
            {length > 0 && (
              <span className="post-comments__count" data-over={length > COMMENT_MAX || undefined}>
                {length}/{COMMENT_MAX}
              </span>
            )}
            <Button type="submit" variant="ghost" size="sm" className="post-comments__send"
              loading={sending} disabled={length === 0} aria-label="Enviar comentário" title="Enviar comentário">
              <SendHorizontal size={18} aria-hidden />
            </Button>
          </div>
          <div className="post-comments__message" id={`${inputId}-message`}>
            <FormMessage tone="error">{error}</FormMessage>
          </div>
        </div>
      </form>
    </section>
  )
}

function CommentItem({ comment, author, postAuthorId, viewerId, onReply }: {
  comment: FeedComment
  author: User | undefined
  postAuthorId: string
  viewerId: string
  onReply: (author: User) => void
}) {
  const now = useNow()
  const [confirming, setConfirming] = useState(false)
  const [deleting, startDeleting] = useTransition()
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(comment.body)
  const [editError, save, saving] = useActionState(async () => {
    const invalid = validateComment(text)
    if (invalid) return invalid
    try {
      await updateComment(viewerId, comment.id, text)
      setEditing(false)
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)
  const name = author?.name ?? 'Membro'
  const mine = !comment.removal && canEditComment(comment, viewerId)

  function remove() {
    startDeleting(async () => {
      try {
        await deleteComment(viewerId, comment.id)
        setConfirming(false)
      } catch (e) {
        setDeleteError(errorMessage(e))
      }
    })
  }

  return (
    <li className="post-comments__item">
      <Avatar src={author?.photoUrl ?? null} name={name} size="sm" />
      <div className="post-comments__content">
        <p className="post-comments__meta">
          {author ? (
            <Link to={`/members/${author.username}`} className="post-comments__name" title={name}>{name}</Link>
          ) : <strong className="post-comments__name">{name}</strong>}
          {comment.userId === postAuthorId && <Badge variant="neutral">Quem publicou</Badge>}
          <time dateTime={comment.createdAt} title={formatFullDate(comment.createdAt)}>{formatRelative(comment.createdAt, now)}</time>
          {comment.editedAt && !comment.removal && (
            <span className="post-comments__edited" title={`Editado em ${formatFullDate(comment.editedAt)}`}>editado</span>
          )}
        </p>
        {comment.removal ? (
          <p className="post-comments__removed">Removido pela moderação. Motivo: {comment.removal.reason}</p>
        ) : editing ? (
          <form action={save} className="post-comments__edit">
            <Input
              name="body"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Escape') { setEditing(false); setText(comment.body) } }}
              aria-label="Editar comentário"
              aria-invalid={editError ? true : undefined}
              maxLength={COMMENT_MAX + 50}
              autoComplete="off"
              autoFocus
              disabled={saving}
            />
            <div className="post-comments__edit-actions">
              <Button type="button" variant="ghost" size="sm" disabled={saving} onClick={() => { setEditing(false); setText(comment.body) }}>Cancelar</Button>
              <Button type="submit" variant="secondary" size="sm" loading={saving} disabled={text.trim().length === 0}>Salvar</Button>
            </div>
            <FormMessage tone="error">{editError}</FormMessage>
          </form>
        ) : (
          <p className="post-comments__body">{comment.body}</p>
        )}
        {author && author.id !== viewerId && !comment.removal && (
          <Button variant="ghost" size="sm" className="post-comments__reply" aria-label={`Responder a ${name}`}
            onClick={() => onReply(author)}>
            <Reply size={15} aria-hidden />
            Responder
          </Button>
        )}
        {!editing && (
          <div className="post-comments__tools">
            {!mine && !comment.removal && comment.userId !== viewerId && <ReportFlag targetType="feed-comment" targetId={comment.id} userId={viewerId} className="post-comments__tool" />}
            {mine && (
              <button type="button" className="post-comments__tool" aria-label="Editar comentário"
                title="Editar comentário" onClick={() => { setText(comment.body); setEditing(true) }}>
                <Pencil size={14} aria-hidden />
              </button>
            )}
            {canDeleteComment(comment, viewerId) && (
              <button type="button" className="post-comments__tool" data-danger aria-label="Excluir comentário"
                title="Excluir comentário" onClick={() => setConfirming(true)}>
                <Trash2 size={14} aria-hidden />
              </button>
            )}
          </div>
        )}
      </div>
      <Dialog open={confirming} onOpenChange={(open) => !deleting && setConfirming(open)}>
        <DialogContent title="Excluir comentário?" description="Ele some para todos. Não dá para desfazer."
          footer={
            <>
              <DialogClose asChild><Button variant="secondary" disabled={deleting}>Cancelar</Button></DialogClose>
              <Button variant="danger" loading={deleting} onClick={remove}>Excluir</Button>
            </>
          }>
          <p className="post-comments__quote">{comment.body}</p>
          <FormMessage tone="error">{deleteError}</FormMessage>
        </DialogContent>
      </Dialog>
    </li>
  )
}
