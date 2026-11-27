import type { ReactNode } from 'react'
import type { ShowcaseArea } from '@/mocks/db'
import './area-illustration.css'

/* Drawn by Daniel for the area picker; the colors are the design system's, so they follow the theme. */
const ART: Record<ShowcaseArea, ReactNode> = {
  design: (
    <>
      <path d="M24 6C35 6 43 13.5 43 22.5C43 28.5 38.5 31 34 30.5C30.5 30 28.5 32 29.5 35.5C30.5 39 28 42 23.5 42C12.5 42 5 34 5 24C5 14 13.5 6 24 6Z" strokeWidth="2.5" className="f-paper s-ink" />
      <circle cx="17" cy="15" r="3.2" className="f-brand" />
      <circle cx="26" cy="12.5" r="3.2" className="f-mid" />
      <circle cx="33" cy="19" r="3.2" className="f-soft" />
      <circle cx="11.75" cy="22.75" r="3" className="f-ink" />
      <circle cx="19.5" cy="30.5" r="3.2" className="f-brand" />
    </>
  ),
  content: (
    <>
      <path d="M12 6H30L40 16V38A4 4 0 0 1 36 42H12A4 4 0 0 1 8 38V10A4 4 0 0 1 12 6Z" strokeWidth="2.5" className="f-paper s-ink" />
      <path d="M30 6V13A3 3 0 0 0 33 16H40Z" strokeWidth="2.25" className="f-brand s-ink" />
      <path d="M13.5 23.5L17.5 12.5L21.5 23.5M15.2 19.5H19.8" strokeWidth="2.6" className="s-ink" />
      <path d="M13 28.5H33M13 32.5H33M13 36.5H27" strokeWidth="2.2" className="s-mid" />
    </>
  ),
  development: (
    <>
      <rect x="5" y="10" width="38" height="28" rx="5" className="f-ink" />
      <rect x="7.25" y="16.5" width="33.5" height="19.25" rx="2.75" className="f-paper" />
      <circle cx="9.75" cy="13.25" r="1.35" className="f-paper" />
      <circle cx="13.5" cy="13.25" r="1.35" className="f-paper" />
      <circle cx="17.25" cy="13.25" r="1.35" className="f-paper" />
      <path d="M12.5 21L17 25.5L12.5 30" strokeWidth="2.6" className="s-brand" />
      <path d="M21.5 30H28.5" strokeWidth="2.6" className="s-ink" />
    </>
  ),
  data: (
    <>
      <rect x="12" y="34.5" width="5" height="4.5" rx="1" className="f-soft" />
      <rect x="19.5" y="28" width="6" height="11" rx="1.2" className="f-mid" />
      <rect x="28" y="28.5" width="6" height="10.5" rx="1.2" className="f-mid" />
      <rect x="36.5" y="21.5" width="6" height="17.5" rx="1.2" className="f-brand" />
      <path d="M9 9V40H42" strokeWidth="2.4" className="s-ink" />
      <path d="M13.5 31L20 24.5L27 26.5L35.5 16.5" strokeWidth="2.2" className="s-ink" />
      <circle cx="13.5" cy="31" r="1.9" strokeWidth="2" className="f-paper s-ink" />
      <circle cx="20" cy="24.5" r="2.3" strokeWidth="2" className="f-paper s-ink" />
      <circle cx="27" cy="26.5" r="2.3" strokeWidth="2" className="f-paper s-ink" />
      <circle cx="36.5" cy="15.5" r="3.2" strokeWidth="2.2" className="f-paper s-ink" />
    </>
  ),
  other: (
    <>
      <path d="M20.5 18.1L15.5 26.9M27.5 18.1L32.5 26.9M19 33H29" strokeWidth="2.2" className="s-ink" />
      <circle cx="24" cy="12" r="7" strokeWidth="2.5" className="f-paper s-ink" />
      <circle cx="12" cy="33" r="7" strokeWidth="2.5" className="f-paper s-ink" />
      <circle cx="36" cy="33" r="7" strokeWidth="2.5" className="f-paper s-ink" />
      <path d="M22.2 9.5L24.9 12L22.2 14.5" strokeWidth="2.2" className="s-brand" />
      <path d="M8.75 31.2H15.25M8.75 34.8H15.25" strokeWidth="2.2" className="s-brand" />
      <path d="M32.75 31.2H39.25M32.75 34.8H39.25" strokeWidth="2.2" className="s-brand" />
    </>
  ),
}

export function AreaIllustration({ area }: { area: ShowcaseArea }) {
  return (
    <svg className="area-illustration" viewBox="0 0 48 48" width="72" height="72" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ART[area]}
    </svg>
  )
}
