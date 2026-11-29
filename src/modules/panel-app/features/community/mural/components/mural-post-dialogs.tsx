import { useActionState, useState } from 'react'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { formatFullDate } from '@/lib/feed-post'
import { useDb, type MuralPost } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { publishMuralPost } from '../actions'
import { muralNotificationPlan } from '@/modules/panel-app/lib/mural'
import './mural-post-dialogs.css'

/** The internal record of a post, for the staff: who created, published, edited and unpublished it. */
export function MuralHistory({ post, onClose }: { post: MuralPost; onClose: () => void }) {
  const users = useDb((s) => s.users)
  const name = (id: string | null) => users.find((u) => u.id === id)?.name ?? 'Alguém da staff'
  const entries = [
    { at: post.createdAt, text: `${name(post.createdBy)} criou o post.` },
    ...(post.publishAt && post.publishedBy ? [{ at: post.publishAt, text: `${name(post.publishedBy)} publicou como He4rt Developers.` }] : []),
    ...post.revisions.map((r) => ({
      at: r.replacedAt,
      text: `${name(r.editedBy)} editou. Antes, o título era “${r.content.title}”.${r.notifiedMembers === true ? ' Aviso simulado, sem envio.' : r.notifiedMembers === false ? ' Sem aviso aos membros.' : ''}`,
      content: r.content,
    })),
    ...(post.unpublishedAt ? [{ at: post.unpublishedAt, text: `${name(post.unpublishedBy)} despublicou.` }] : []),
  ].toSorted((a, b) => a.at.localeCompare(b.at))

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        title="Histórico do post"
        description="Para a comunidade, o autor é sempre a He4rt Developers."
        footer={
          <Button variant="secondary" onClick={onClose}>
            Fechar
          </Button>
        }
      >
        <ol className="mural-history">
          {entries.map((e) => (
            <li key={`${e.at}-${e.text}`}>
              <time dateTime={e.at}>{formatFullDate(e.at)}</time>
              <p>{e.text}</p>
              {'content' in e && <>
                <p>{e.content.body}</p>
                {e.content.startsAt && <p>Data anterior: {formatFullDate(e.content.startsAt)}, {e.content.durationMinutes} minutos.</p>}
                {e.content.place && <p>Local anterior: {e.content.place.mode === 'online' ? e.content.place.url : `${e.content.place.venue}, ${e.content.place.address}`}</p>}
                {e.content.linkUrl && <p>Link anterior: {e.content.linkUrl}</p>}
                {e.content.opensAt && <p>Abertura anterior: {formatFullDate(e.content.opensAt)}. Encerramento: {formatFullDate(e.content.closesAt!)}.</p>}
              </>}
            </li>
          ))}
        </ol>
        {muralNotificationPlan(post).length > 0 && <>
          <h3>Notificações simuladas</h3>
          <p>Nenhum aviso é enviado nesta POC. As preferências por tipo ficam nas configurações.</p>
          <ul className="mural-history">{muralNotificationPlan(post).map((n) => <li key={n.label}><time>{formatFullDate(n.at)}</time><p>{n.label}</p></li>)}</ul>
        </>}
      </DialogContent>
    </Dialog>
  )
}

/** Publishes a draft or an unpublished post now, or schedules it. */
export function MuralPublish({ post, userId, onClose, onDone }: { post: MuralPost; userId: string; onClose: () => void; onDone: (text: string) => void }) {
  const [mode, setMode] = useState<'now' | 'schedule'>('now')
  const [publishAt, setPublishAt] = useState('')
  const [error, submit, pending] = useActionState(async () => {
    try {
      await publishMuralPost(userId, post.id, mode === 'now' ? { mode } : { mode, publishAt: publishAt ? new Date(publishAt).toISOString() : '' })
      onDone(mode === 'now' ? 'Publicado no mural como He4rt Developers.' : 'Post agendado.')
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)

  return (
    <Dialog open onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent
        title="Publicar como He4rt Developers?"
        description={post.title}
        footer={
          <>
            <FormMessage tone="error">{error}</FormMessage>
            <Button variant="secondary" disabled={pending} onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" form="mural-publish" loading={pending}>
              {mode === 'now' ? 'Publicar agora' : 'Agendar'}
            </Button>
          </>
        }
      >
        <form id="mural-publish" action={submit} className="mural-publish">
          <ToggleGroup type="single" aria-label="Quando" value={mode} onValueChange={(v) => v && setMode(v as 'now' | 'schedule')}>
            <ToggleGroupItem value="now">Publicar agora</ToggleGroupItem>
            <ToggleGroupItem value="schedule">Agendar</ToggleGroupItem>
          </ToggleGroup>
          {mode === 'schedule' && (
            <Field id="mural-publish-when" label="Publicar em">
              <Input id="mural-publish-when" type="datetime-local" value={publishAt} onChange={(e) => setPublishAt(e.target.value)} />
            </Field>
          )}
        </form>
      </DialogContent>
    </Dialog>
  )
}
