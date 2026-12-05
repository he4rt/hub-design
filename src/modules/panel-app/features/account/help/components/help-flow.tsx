import './help-flow.css'

/**
 * An illustration of a short path, drawn in SVG with the design tokens: one rounded box per step, joined by a
 * line. The text alternative names the path and its steps, so a screen reader and the Markdown copy read the same.
 */
export function HelpFlow({ alt, steps }: { alt: string; steps: string[] }) {
  return (
    <figure className="help-flow">
      <ol className="help-flow__steps" role="img" aria-label={`${alt}: ${steps.join(', depois ')}.`}>
        {steps.map((step, index) => (
          <li key={step} className="help-flow__step" aria-hidden>
            <svg className="help-flow__badge" viewBox="0 0 28 28" width="28" height="28" focusable="false">
              <circle cx="14" cy="14" r="13" className="help-flow__circle" />
              <text x="14" y="18.5" textAnchor="middle" className="help-flow__number">{index + 1}</text>
            </svg>
            <span className="help-flow__text">{step}</span>
          </li>
        ))}
      </ol>
      <figcaption className="help-flow__caption">{alt}</figcaption>
    </figure>
  )
}
