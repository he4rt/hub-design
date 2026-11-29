import { CalendarPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { MuralPost } from '@/mocks/db'
import { calendarLinks, muralIcs } from '@/modules/panel-app/lib/mural'
import { addEventToCalendar, type CalendarApp } from '@/modules/panel-app/actions'

/**
 * "Adicionar à agenda": Google, Outlook.com and Microsoft 365 open the event already filled in;
 * Apple Agenda and other apps get the .ics file. Visitors use it too; only members are counted.
 */
export function CalendarMenu({ post, viewerId, size = 'sm' }: { post: MuralPost; viewerId: string | null; size?: 'sm' | 'md' }) {
  function chose(app: CalendarApp) {
    const postUrl = `${window.location.origin}/app/mural/${post.id}`
    const links = calendarLinks(post, postUrl)
    if (viewerId) addEventToCalendar(viewerId, post.id, app).catch(() => undefined)
    if (app === 'apple' || app === 'ics') {
      const url = URL.createObjectURL(new Blob([muralIcs(post, postUrl)], { type: 'text/calendar' }))
      const a = document.createElement('a')
      a.href = url
      a.download = `he4rt-${post.id}.ics`
      a.click()
      URL.revokeObjectURL(url)
      return
    }
    window.open(links[app], '_blank', 'noopener')
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" size={size}>
          <CalendarPlus size={16} aria-hidden />
          Adicionar à agenda
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem onSelect={() => chose('google')}>Google Agenda</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => chose('outlook')}>Outlook.com</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => chose('office365')}>Microsoft 365</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => chose('apple')}>Apple Agenda</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => chose('ics')}>Outros (baixar .ics)</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
