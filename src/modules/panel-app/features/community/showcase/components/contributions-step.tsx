import { useActionState, useState, useTransition } from 'react'
import { useSearchParams } from 'react-router'
import { ChevronDown, Ellipsis, MessageSquare, Plus, Reply, Target, ThumbsUp, Trash2 } from 'lucide-react'
import { FormMessage } from '@/components/form-message'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Textarea } from '@/components/ui/textarea'
import { Toggle } from '@/components/ui/toggle'
import { Tooltip, TooltipProvider } from '@/components/ui/tooltip'
import { useNow } from '@/hooks/use-now'
import { formatRelative } from '@/lib/dates'
import { formatFullDate } from '@/lib/feed-post'
import { useDb, type ShowcaseFeedback, type ShowcaseProject, type User } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { MarkdownText } from '@/modules/panel-app/components/markdown-text'
import { ReportButton } from '@/modules/panel-app/components/report-dialog'
import { canDeleteShowcaseFeedback, createShowcaseFeedback, deleteShowcaseFeedback, unvoteShowcaseFeedback, voteShowcaseFeedback } from '../actions'
import { feedbackFilters, filterFeedbacks, helpLabel, LIMITS } from '../lib/showcase'
import './contributions-step.css'

/** Long enough to fold: more than about eight lines of text. */
const isLong = (body: string) => body.length > 420 || body.split('\n').length > 12

/**
 * "Contribuições": what the community said, filtered by the question each feedback cites. The
 * conversation keeps the order it happened in, newest first; "Útil" never reorders it.
 */
export function ContributionsStep({
  project,
  authorFirstName,
  viewerId,
  published,
  onKnow,
  onContribute,
}: {
  project: ShowcaseProject
  authorFirstName: string
  viewerId: string
  /** Right after publishing: the confirmation, with the new feedback on top. */
  published: boolean
  onKnow: () => void
  onContribute: () => void
}) {
  const [params, setParams] = useSearchParams()
  const allFeedbacks = useDb((state) => state.showcaseFeedbacks)
  const feedbacks = allFeedbacks
    .filter((f) => f.projectId === project.id && f.parentId === null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const filters = feedbacks.length ? feedbackFilters(project, feedbacks) : []
  const filter = filters.some((f) => f.value === params.get('pergunta')) ? params.get('pergunta')! : 'all'
  const shown = filterFeedbacks(project, feedbacks, filter)
  const active = filters.find((f) => f.value === filter)
  function setFilter(value: string) {
    setParams((current) => {
      const next = new URLSearchParams(current)
      if (value === 'all') next.delete('pergunta')
      else next.set('pergunta', value)
      return next
    })
  }

  return (
    <section className="contributions-step" aria-labelledby="contributions-step-title">
      <header className="contributions-step__header">
        <h2 id="contributions-step-title">
          O que a comunidade já disse
          <Badge variant="comp">
            <MessageSquare size={14} aria-hidden />
            {feedbacks.length === 0 ? 'Nenhum retorno' : feedbacks.length === 1 ? '1 retorno' : `${feedbacks.length} retornos`}
          </Badge>
        </h2>
        <p>
          {filters.length
            ? `Filtre pelos pontos que ${authorFirstName} pediu. Concorda com alguém? Marque como útil e guarde o seu retorno para algo novo.`
            : feedbacks.length
              ? 'Concorda com alguém? Marque como útil e guarde o seu retorno para algo novo.'
              : `Tudo o que a comunidade disser a ${authorFirstName} aparece aqui, na ordem em que foi escrito.`}
        </p>
      </header>

      {filters.length > 0 && (
        <div className="contributions-step__filters" role="group" aria-label="Filtrar por pergunta">
          {filters.map((f) => (
            <Toggle
              key={f.value}
              className="contributions-step__filter"
              pressed={filter === f.value}
              onPressedChange={() => setFilter(f.value)}
            >
              {f.question && <Target size={14} aria-hidden />}
              {f.label}
              <span className="contributions-step__count" data-zero={f.count === 0 || undefined}>
                {f.count}
              </span>
            </Toggle>
          ))}
        </div>
      )}

      {published && <FormMessage tone="success">Retorno publicado. Ele está no topo da conversa.</FormMessage>}

      <p className="contributions-step__live" aria-live="polite">
        {filters.length > 0 && `${shown.length === 1 ? '1 retorno' : `${shown.length} retornos`} em ${active?.label}`}
      </p>

      {feedbacks.length === 0 ? (
        <EmptyState
          title="Ninguém comentou ainda"
          text={`Seja a primeira pessoa a contar a ${authorFirstName} o que encontrou.`}
          action="Dar o primeiro retorno"
          onAction={onContribute}
        />
      ) : shown.length === 0 ? (
        active?.question ? (
          <EmptyState
            title="Ninguém respondeu a este ponto ainda"
            text={`${authorFirstName} perguntou isso e ainda espera um retorno.`}
            action="Ser a primeira pessoa"
            onAction={onContribute}
          />
        ) : (
          <EmptyState title="Nenhum retorno fora das perguntas" text="Todos os retornos respondem a algo que foi perguntado." />
        )
      ) : (
        <ol className="contributions-step__thread">
          {shown.map((feedback) => (
            <FeedbackItem key={feedback.id} project={project} feedback={feedback} viewerId={viewerId} allFeedbacks={allFeedbacks} />
          ))}
          <li className="contributions-step__write">
            <button type="button" onClick={onContribute}>
              <span className="contributions-step__plus" aria-hidden>
                <Plus size={16} />
              </span>
              <strong>Escrever o seu retorno</strong>
              <span className="contributions-step__rule" aria-hidden />
              entre na conversa
            </button>
          </li>
        </ol>
      )}

      <nav className="contributions-step__nav" aria-label="Etapas">
        <Button variant="secondary" onClick={onKnow}>
          Conhecer o projeto
        </Button>
        <Button variant={shown.length ? 'primary' : 'secondary'} onClick={onContribute}>
          Próximo: contribuir
        </Button>
      </nav>
    </section>
  )
}

function EmptyState({
  title,
  text,
  action,
  onAction,
}: {
  title: string
  text: string
  action?: string
  onAction?: () => void
}) {
  return (
    <div className="contributions-step__empty">
      <span className="contributions-step__empty-icon" aria-hidden>
        <MessageSquare size={20} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action && <Button onClick={onAction}>{action}</Button>}
    </div>
  )
}

function FeedbackItem({
  project,
  feedback,
  viewerId,
  allFeedbacks,
}: {
  project: ShowcaseProject
  feedback: ShowcaseFeedback
  viewerId: string
  allFeedbacks: ShowcaseFeedback[]
}) {
  const now = useNow()
  const users = useDb((state) => state.users)
  const votes = useDb((state) => state.showcaseFeedbackVotes)
  const [replying, setReplying] = useState(false)
  const [newReplyId, setNewReplyId] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [showReplies, setShowReplies] = useState(false)
  const [voting, setVoting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const author = users.find((u) => u.id === feedback.authorId)
  const replies = allFeedbacks
    .filter((f) => f.parentId === feedback.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  const mine = votes.filter((v) => v.feedbackId === feedback.id)
  const voted = mine.some((v) => v.userId === viewerId)
  const own = feedback.authorId === viewerId
  const topics = project.helpRequests
    .map((request, index) => ({ request, index }))
    .filter(({ request }) => feedback.questionIds.includes(request.id))
  if (!author) return null
  const deletable = canDeleteShowcaseFeedback(feedback, viewerId)
  // Only who published answers a feedback; everyone else joins with a feedback of their own.
  const canReply = viewerId === project.authorId
  const folded = !expanded && isLong(feedback.body)
  const repliesOpen = showReplies || replying || newReplyId !== null

  async function toggleVote() {
    setVoting(true)
    setError(null)
    try {
      await (voted ? unvoteShowcaseFeedback(viewerId, feedback.id) : voteShowcaseFeedback(viewerId, feedback.id))
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setVoting(false)
    }
  }

  return (
    <li className="feedback-item">
      <div className="feedback-item__rail">
        <Avatar src={author.photoUrl} name={author.name} size="md" />
      </div>
      <div className="feedback-item__content">
        <div className="feedback-item__message">
          <p className="feedback-item__meta">
            <strong>{author.name}</strong>
            {own ? <Badge variant="neutral">Você</Badge> : author.id === project.authorId && <Badge variant="comp">Quem publicou</Badge>}
            <time dateTime={feedback.createdAt} title={formatFullDate(feedback.createdAt)}>{formatRelative(feedback.createdAt, now)}</time>
            {deletable && <DeleteFeedback viewerId={viewerId} feedback={feedback} replies={replies.length} />}
          </p>
          {topics.length > 0 && (
            <p className="feedback-item__topics">
              {topics.map(({ request, index }) => (
                <span key={request.id} className="feedback-item__topic">
                  <Target size={14} aria-hidden />
                  Responde a: {helpLabel(request, index)}
                </span>
              ))}
            </p>
          )}
          <div className="feedback-item__body" data-folded={folded || undefined}>
            <MarkdownText>{feedback.body}</MarkdownText>
          </div>
          {isLong(feedback.body) && (
            <button type="button" className="feedback-item__more" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
              {expanded ? 'Mostrar menos' : 'Ler o retorno inteiro'}
              <ChevronDown size={16} aria-hidden />
            </button>
          )}
          <div className="feedback-item__actions">
            <TooltipProvider delayDuration={150}>
              <Tooltip label={voted ? 'Desmarcar útil' : 'Marcar como útil'}>
                <Toggle
                  className="feedback-item__action"
                  pressed={voted}
                  disabled={own || voting}
                  onPressedChange={toggleVote}
                  aria-label={`Útil, ${mine.length} ${mine.length === 1 ? 'marcação' : 'marcações'}`}
                  title={own ? 'Seu próprio retorno não recebe o seu “Útil”' : undefined}
                >
                  <ThumbsUp size={16} aria-hidden />
                  {mine.length > 0 && <span className="feedback-item__votes">{mine.length}</span>}
                </Toggle>
              </Tooltip>
            </TooltipProvider>
            {!own && <ReportButton targetType="showcase-feedback" targetId={feedback.id} userId={viewerId} className="feedback-item__action" />}
            {canReply && (
              <Button variant="ghost" size="sm" className="feedback-item__action" aria-expanded={replying} onClick={() => setReplying(!replying)}>
                <Reply size={15} aria-hidden />
                Responder
              </Button>
            )}
          </div>
          <FormMessage tone="error">{error}</FormMessage>
        </div>

        {!repliesOpen && replies.length > 0 && (
          <RepliesSummary replies={replies} users={users} projectAuthorId={project.authorId} onOpen={() => setShowReplies(true)} />
        )}
        {repliesOpen && (replies.length > 0 || replying) && (
          <ol className="feedback-item__replies" aria-label={`Respostas a ${author.name}`}>
            {replies.map((reply) => (
              <ReplyItem
                key={reply.id}
                reply={reply}
                author={users.find((u) => u.id === reply.authorId)}
                projectAuthorId={project.authorId}
                viewerId={viewerId}
                isNew={reply.id === newReplyId}
              />
            ))}
            {replying && (
              <li>
                <ReplyForm
                  projectId={project.id}
                  parentId={feedback.id}
                  viewerId={viewerId}
                  authorName={author.name.split(' ')[0]}
                  onDone={(id) => {
                    setReplying(false)
                    if (id) setNewReplyId(id)
                  }}
                />
              </li>
            )}
          </ol>
        )}
      </div>
    </li>
  )
}

function ReplyItem({
  reply,
  author,
  projectAuthorId,
  viewerId,
  isNew,
}: {
  reply: ShowcaseFeedback
  author: User | undefined
  projectAuthorId: string
  viewerId: string
  /** Posted just now by the viewer: it flashes once so the eye finds it. */
  isNew: boolean
}) {
  const now = useNow()
  if (!author) return null
  return (
    <li className="feedback-item__reply" data-new={isNew || undefined}>
      <Avatar src={author.photoUrl} name={author.name} size="xs" />
      <div>
        <p className="feedback-item__meta">
          <strong>{author.name}</strong>
          {author.id === viewerId ? <Badge variant="neutral">Você</Badge> : author.id === projectAuthorId && <Badge variant="comp">Quem publicou</Badge>}
          <time dateTime={reply.createdAt} title={formatFullDate(reply.createdAt)}>{formatRelative(reply.createdAt, now)}</time>
          {canDeleteShowcaseFeedback(reply, viewerId) && <DeleteFeedback viewerId={viewerId} feedback={reply} replies={0} />}
        </p>
        <MarkdownText>{reply.body}</MarkdownText>
      </div>
    </li>
  )
}

/** The replies folded into who answered, so the next feedback is one glance away. */
function RepliesSummary({
  replies,
  users,
  projectAuthorId,
  onOpen,
}: {
  replies: ShowcaseFeedback[]
  users: User[]
  projectAuthorId: string
  onOpen: () => void
}) {
  const people = [...new Set(replies.map((r) => r.authorId))].map((id) => users.find((u) => u.id === id)).filter((u) => u !== undefined)
  const names = people.map((u) => u.name.split(' ')[0])
  const who = names.length <= 2 ? names.join(' e ') : `${names.slice(0, 2).join(', ')} e mais ${names.length - 2}`
  const fromAuthor = people.some((u) => u.id === projectAuthorId)
  return (
    <button type="button" className="feedback-item__summary" onClick={onOpen}>
      <span className="feedback-item__faces" aria-hidden>
        {people.slice(0, 3).map((u) => (
          <Avatar key={u.id} src={u.photoUrl} name={u.name} size="xs" />
        ))}
      </span>
      <strong>{replies.length === 1 ? '1 resposta' : `${replies.length} respostas`}</strong>
      <span>de {who}</span>
      {fromAuthor && <Badge variant="comp">Quem publicou respondeu</Badge>}
    </button>
  )
}

/** The "•••" menu on what the viewer wrote, with a confirmation that says what leaves with it. */
function DeleteFeedback({
  viewerId,
  feedback,
  replies,
}: {
  viewerId: string
  feedback: ShowcaseFeedback
  replies: number
}) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [deleting, startDeleting] = useTransition()
  const reply = feedback.parentId !== null
  const label = reply ? 'Apagar resposta' : 'Apagar retorno'

  function remove() {
    setError(null)
    startDeleting(async () => {
      try {
        await deleteShowcaseFeedback(viewerId, feedback.id)
        setOpen(false)
      } catch (e) {
        setError(errorMessage(e))
      }
    })
  }

  return (
    <>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="feedback-item__menu" aria-label={reply ? 'Ações da resposta' : 'Ações do retorno'}>
              <Ellipsis size={18} aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem variant="danger" onSelect={() => setOpen(true)}>
              <Trash2 size={16} aria-hidden />
              {label}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      <Dialog open={open} onOpenChange={(next) => !deleting && setOpen(next)}>
        <DialogContent
          title={reply ? 'Apagar sua resposta?' : 'Apagar seu retorno?'}
          description={
            reply
              ? 'Ela sai da conversa para todos. Não dá para desfazer.'
              : replies > 0
                ? `Ele sai da conversa para todos, junto com ${replies === 1 ? 'a resposta' : `as ${replies} respostas`} que recebeu. Não dá para desfazer.`
                : 'Ele sai da conversa para todos. Não dá para desfazer.'
          }
          footer={
            <>
              <DialogClose asChild>
                <Button variant="secondary" disabled={deleting}>
                  Cancelar
                </Button>
              </DialogClose>
              <Button variant="danger" loading={deleting} onClick={remove}>
                Apagar
              </Button>
            </>
          }
        >
          <p className="feedback-item__quote">{feedback.body}</p>
          <FormMessage tone="error">{error}</FormMessage>
        </DialogContent>
      </Dialog>
    </>
  )
}

function ReplyForm({
  projectId,
  parentId,
  viewerId,
  authorName,
  onDone,
}: {
  projectId: string
  parentId: string
  viewerId: string
  authorName: string
  onDone: (postedId?: string) => void
}) {
  const [body, setBody] = useState('')
  const [error, submit, pending] = useActionState(async () => {
    try {
      const { id } = await createShowcaseFeedback(viewerId, projectId, body, parentId)
      onDone(id)
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)

  return (
    <form className="feedback-item__form" action={submit}>
      <Textarea
        aria-label={`Responder a ${authorName}`}
        autoFocus
        rows={3}
        maxLength={LIMITS.reply}
        placeholder={`Responda a ${authorName}`}
        value={body}
        onChange={(event) => setBody(event.target.value)}
      />
      <div>
        <FormMessage tone="error">{error}</FormMessage>
        <Button type="button" variant="ghost" size="sm" onClick={() => onDone()}>
          Cancelar
        </Button>
        <Button type="submit" size="sm" loading={pending} disabled={!body.trim()}>
          Responder
        </Button>
      </div>
    </form>
  )
}
