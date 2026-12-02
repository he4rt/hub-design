import { siDevdotto, siDiscord, siInstagram, siTwitch, siWhatsapp, siX } from 'simple-icons'
import { Tooltip, TooltipProvider } from '@/components/ui/tooltip'
import { cn } from '@/lib/cn'
import './community-channels.css'

/** simple-icons no longer ships the LinkedIn mark, so its glyph lives here. */
const LINKEDIN =
  'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z'

const CHANNELS = [
  { path: siInstagram.path, label: '@heartdevs', url: 'https://instagram.com/heartdevs', name: 'Instagram' },
  { path: siTwitch.path, label: 'twitch.tv/he4rtdevs', url: 'https://twitch.tv/he4rtdevs', name: 'Twitch' },
  { path: siDiscord.path, label: 'discord.gg/he4rt', url: 'https://discord.gg/he4rt', name: 'Discord' },
  { path: siX.path, label: '@he4rtdevs', url: 'https://x.com/he4rtdevs', name: 'X' },
  { path: siDevdotto.path, label: 'dev.to/he4rt', url: 'https://dev.to/he4rt', name: 'DEV' },
  { path: LINKEDIN, label: 'linkedin.com/company/he4rt', url: 'https://www.linkedin.com/company/he4rt', name: 'LinkedIn' },
]

/**
 * The He4rt channels as icons, the name in a tooltip. `whatsapp` adds the official group first, when the
 * staff has set its invite.
 */
export function CommunityChannels({ whatsapp = null, className }: { whatsapp?: string | null; className?: string }) {
  const channels = whatsapp
    ? [{ path: siWhatsapp.path, label: 'Grupo da He4rt no WhatsApp', url: whatsapp, name: 'WhatsApp' }, ...CHANNELS]
    : CHANNELS
  return (
    <TooltipProvider delayDuration={150}>
      <ul className={cn('community-channels', className)} aria-label="Canais da He4rt">
        {channels.map((c) => (
          <li key={c.name}>
            <Tooltip label={c.label}>
              <a href={c.url} target="_blank" rel="noreferrer" aria-label={`${c.name}: ${c.label}`}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden>
                  <path d={c.path} />
                </svg>
              </a>
            </Tooltip>
          </li>
        ))}
      </ul>
    </TooltipProvider>
  )
}
