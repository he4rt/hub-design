import { BellOff } from 'lucide-react'
import { Link } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useActionRunner } from '@/hooks/use-action-runner'
import { useStore } from '@/lib/store'
import { useDb, type Notice } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import { markAllNoticesRead, markNoticeRead } from '@/modules/panel-app/features/account/notices/actions'
import { noticesPanel } from '@/modules/panel-app/lib/notices-panel'
import './notices-panel.css'

/**
 * Notices of the Hub (R4): newest first, each with a link to where the work is. Opening one marks it
 * read; reading never accepts nor finishes anything. A notice whose subject is gone stays, dimmed.
 */
export function NoticesPanel() {
  const open = useStore(noticesPanel, (s) => s.open)
  const userId = useDb((s) => s.session?.userId)
  const all = useDb((s) => s.notices)
  const notices = all.filter((n) => n.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const unread = notices.filter((n) => !n.readAt && !n.expiredAt).length
  const { run, pending, error } = useActionRunner()
  const close = () => noticesPanel.set(() => ({ open: false }))

  return (
    <Dialog open={open} onOpenChange={(next) => noticesPanel.set(() => ({ open: next }))}>
      <DialogContent
        placement="side"
        title="Avisos"
        description={unread > 0 ? `${unread} ${unread === 1 ? 'aviso não lido' : 'avisos não lidos'}.` : 'Tudo lido.'}
        footer={
          <div className="notices-panel__footer">
            <FormMessage tone="error">{error}</FormMessage>
            <Button variant="secondary" disabled={unread === 0} loading={pending} onClick={() => run(() => markAllNoticesRead(userId ?? ''))}>
              Marcar todos como lidos
            </Button>
          </div>
        }
      >
        {notices.length === 0 ? (
          <div className="notices-panel__empty">
            <BellOff size={28} aria-hidden />
            <p>Nenhum aviso por enquanto. Decisões, pedidos e prazos aparecem aqui.</p>
          </div>
        ) : (
          <ul className="notices-panel">
            {notices.map((notice) => (
              <NoticeRow key={notice.id} notice={notice} onOpen={() => {
                if (!notice.readAt) run(() => markNoticeRead(userId ?? '', notice.id))
                close()
              }} />
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  )
}

function NoticeRow({ notice, onOpen }: { notice: Notice; onOpen: () => void }) {
  const state = notice.expiredAt ? 'expired' : notice.readAt ? 'read' : 'unread'
  return (
    <li className="notices-panel__item" data-state={state}>
      <Link to={notice.href} onClick={onOpen} className="notices-panel__link">
        <span className="notices-panel__dot" aria-hidden />
        <span className="notices-panel__text">
          <strong>{notice.title}</strong>
          <span>{notice.expiredAt ? 'Não está mais disponível.' : notice.body}</span>
          <time dateTime={notice.createdAt}>{formatDate(notice.createdAt)}</time>
        </span>
        {state === 'unread' && <span className="notices-panel__sr">Não lido</span>}
      </Link>
    </li>
  )
}
