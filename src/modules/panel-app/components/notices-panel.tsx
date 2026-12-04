import { BellOff } from 'lucide-react'
import { Link } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useActionRunner } from '@/hooks/use-action-runner'
import { useDb, type UserNotification } from '@/mocks/db'
import { isPending } from '@/mocks/notifications'
import { formatDate } from '@/mocks/squads'
import { readAllNotifications, readNotification } from '@/modules/panel-app/features/account/notifications/actions'
import './notices-panel.css'

/**
 * The validation notifications of the bell, at the side of the validator's screens: newest first,
 * each with a line of detail and a link to where the work is. Opening one marks it read; reading never
 * accepts nor finishes anything. One whose subject is gone stays, dimmed.
 */
export function NoticesPanel({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const userId = useDb((s) => s.session?.userId) ?? ''
  const all = useDb((s) => s.notifications)
  const notices = all.filter((n) => n.notifiableId === userId && n.type === 'validation').toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
  const unread = notices.filter(isPending).length
  const { run, pending, error } = useActionRunner()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        placement="side"
        title="Avisos da validação"
        description={unread > 0 ? `${unread} ${unread === 1 ? 'aviso não lido' : 'avisos não lidos'}.` : 'Tudo lido.'}
        footer={
          <div className="notices-panel__footer">
            <FormMessage tone="error">{error}</FormMessage>
            <Button variant="secondary" disabled={unread === 0} loading={pending} onClick={() => run(() => readAllNotifications(userId, 'validation'))}>
              Marcar todos como lidos
            </Button>
          </div>
        }
      >
        {notices.length === 0 ? (
          <div className="notices-panel__empty">
            <BellOff size={28} aria-hidden />
            <p>Nenhum aviso por enquanto. Pedidos, prazos e decisões aparecem aqui e no sino.</p>
          </div>
        ) : (
          <ul className="notices-panel">
            {notices.map((notice) => (
              <NoticeRow key={notice.id} notice={notice} onOpen={() => {
                if (!notice.readAt) run(() => readNotification(userId, notice.id))
                onOpenChange(false)
              }} />
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  )
}

function NoticeRow({ notice, onOpen }: { notice: UserNotification; onOpen: () => void }) {
  const state = notice.data.expiredAt ? 'expired' : notice.readAt ? 'read' : 'unread'
  return (
    <li className="notices-panel__item" data-state={state}>
      <Link to={notice.data.url} onClick={onOpen} className="notices-panel__link">
        <span className="notices-panel__dot" aria-hidden />
        <span className="notices-panel__text">
          <strong>{notice.data.title}</strong>
          <span>{notice.data.expiredAt ? 'Não está mais disponível.' : notice.data.body}</span>
          <time dateTime={notice.createdAt}>{formatDate(notice.createdAt)}</time>
        </span>
        {state === 'unread' && <span className="notices-panel__sr">Não lido</span>}
      </Link>
    </li>
  )
}
