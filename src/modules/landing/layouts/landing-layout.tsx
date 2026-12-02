import { useEffect, useRef } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { siDevdotto, siDiscord, siInstagram, siTwitch, siX } from 'simple-icons'
import { BrandMark } from '@/components/brand-mark'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipProvider } from '@/components/ui/tooltip'
import { useDb } from '@/mocks/db'
import './landing-layout.css'

/** simple-icons no longer ships the LinkedIn mark, so its glyph lives here. */
const LINKEDIN =
  'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z'

const CHANNELS = [
  { icon: siInstagram, label: '@heartdevs', url: 'https://instagram.com/heartdevs', name: 'Instagram' },
  { icon: siTwitch, label: 'twitch.tv/he4rtdevs', url: 'https://twitch.tv/he4rtdevs', name: 'Twitch' },
  { icon: siDiscord, label: 'discord.gg/he4rt', url: 'https://discord.gg/he4rt', name: 'Discord' },
  { icon: siX, label: '@he4rtdevs', url: 'https://x.com/he4rtdevs', name: 'X' },
  { icon: siDevdotto, label: 'dev.to/he4rt', url: 'https://dev.to/he4rt', name: 'DEV' },
  { icon: { path: LINKEDIN }, label: 'linkedin.com/company/he4rt', url: 'https://www.linkedin.com/company/he4rt', name: 'LinkedIn' },
]

/** The address stays in the link only: the page never prints it. */
const CONTACT = 'mailto:he4rtdevs@gmail.com'

export function LandingLayout() {
  const signedIn = useDb((db) => db.session !== null)
  const header = useRef<HTMLElement>(null)
  const { pathname, hash } = useLocation()

  // The bar floats over the page: clear at the top, frosted once the page scrolls, and dark while a
  // dark band passes under it. It writes data attributes on the header instead of state, so the page
  // does not render on every scroll.
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const el = header.current
      if (!el) return
      const line = el.offsetHeight / 2
      const onInk = [...document.querySelectorAll('[data-band="ink"]')].some((band) => {
        const rect = band.getBoundingClientRect()
        return rect.top <= line && rect.bottom >= line
      })
      el.toggleAttribute('data-scrolled', window.scrollY > 4)
      el.toggleAttribute('data-on-ink', onInk)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [pathname])

  // A link to a section of the home (/#squads) scrolls to it, also when it comes from another page.
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
  }, [pathname, hash])

  return (
    <div className="landing-layout">
      <header ref={header} className="landing-layout__header">
        <BrandMark to="/" />
        <nav>
          <Button asChild variant="ghost" className="landing-layout__squads">
            <Link to="/squads">Squads</Link>
          </Button>
          {signedIn ? (
            <Button asChild>
              <Link to="/app">Ir para o Hub</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link to="/app/login">Entrar</Link>
              </Button>
              <Button asChild>
                <Link to="/app/register">Criar conta</Link>
              </Button>
            </>
          )}
        </nav>
      </header>
      <div className="landing-layout__content">
        <Outlet />
      </div>
      <footer className="landing-layout__footer">
        <div className="landing-layout__footer-top">
          <BrandMark to="/" />
          <TooltipProvider delayDuration={150}>
            <ul className="landing-layout__channels">
              {CHANNELS.map((c) => (
                <li key={c.name}>
                  <Tooltip label={c.label}>
                    <a href={c.url} target="_blank" rel="noreferrer" aria-label={`${c.name}: ${c.label}`}>
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden>
                        <path d={c.icon.path} />
                      </svg>
                    </a>
                  </Tooltip>
                </li>
              ))}
            </ul>
          </TooltipProvider>
        </div>
        <div className="landing-layout__footer-base">
          <span>He4rt Developers. Da comunidade para a comunidade.</span>
          <span className="landing-layout__footer-links">
            <Link to="/squads">Squads</Link>
            <span>
              Quer apoiar a comunidade? <a href={CONTACT}>Fale com a gente</a>.
            </span>
          </span>
        </div>
      </footer>
    </div>
  )
}
