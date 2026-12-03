import { useEffect, useRef } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { BrandMark } from '@/components/brand-mark'
import { CommunityChannels } from '@/components/community-channels'
import { Button } from '@/components/ui/button'
import { useDb } from '@/mocks/db'
import './landing-layout.css'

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
      const band = [...document.querySelectorAll('[data-band="ink"]')].find((b) => {
        const rect = b.getBoundingClientRect()
        return rect.top <= line && rect.bottom >= line
      })
      el.toggleAttribute('data-scrolled', window.scrollY > 4)
      el.toggleAttribute('data-on-ink', !!band)
      // The bar takes the color of the band under it, such as a squad's own color.
      if (band) el.style.setProperty('--header-ink', getComputedStyle(band).backgroundColor)
      else el.style.removeProperty('--header-ink')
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
          <CommunityChannels className="landing-layout__channels" />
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
