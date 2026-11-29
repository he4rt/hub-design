import { Link } from 'react-router'
import './brand-mark.css'

/**
 * The He4rt Hub wordmark: the He4rt heart in purple and the name in Geist. `ink` sits on the
 * sidebar; `light` on a topbar over the page.
 */
export function BrandMark({
  to,
  name = 'He4rt Hub',
  tagline,
  tone = 'light',
  iconOnly = false,
}: {
  to: string
  name?: string
  tagline?: string
  tone?: 'ink' | 'light'
  iconOnly?: boolean
}) {
  return (
    <Link to={to} className="brand-mark" data-tone={tone} title={name} aria-label={iconOnly ? name : undefined}>
      <svg className="brand-mark__heart" width={28} height={24} viewBox="0 0 700 598" fill="currentColor" aria-hidden>
        <path d="M519.443 0.000391428C495.728 -0.0405337 472.239 4.54188 450.329 13.4838C428.418 22.4257 408.519 35.5506 391.776 52.1026L178.956 261.798L136.401 219.859C130.647 214.388 126.056 207.842 122.897 200.603C119.739 193.365 118.075 185.579 118.003 177.699C117.931 169.82 119.453 162.006 122.48 154.712C125.506 147.419 129.977 140.793 135.631 135.221C141.284 129.65 148.007 125.244 155.408 122.261C162.808 119.278 170.738 117.779 178.733 117.849C186.728 117.92 194.629 119.56 201.974 122.673C209.319 125.786 215.961 130.31 221.512 135.981L306.665 52.1026C272.662 19.4161 226.96 1.24961 179.461 1.539C131.962 1.82838 86.4907 20.5504 52.9003 53.6487C19.3098 86.747 0.305114 131.556 0.00364187 178.367C-0.297831 225.178 18.1283 270.221 51.2897 303.737L178.956 429.554L597.272 17.2987C572.973 5.85644 546.374 -0.0554135 519.443 0.000391428Z" />
        <path d="M682.383 101.218L519.443 261.839L476.887 219.858L391.776 303.736L434.331 345.675L264.109 513.431L349.22 597.351L647.109 303.778C673.512 277.748 691.08 244.294 697.397 208.02C703.714 171.746 698.469 134.433 682.383 101.218Z" />
      </svg>
      {!iconOnly && <span className="brand-mark__text">
        <span className="brand-mark__name">{name}</span>
        {tagline && <span className="brand-mark__tagline">{tagline}</span>}
      </span>}
    </Link>
  )
}
