import type { CSSProperties } from 'react'
import './scatter-grid.css'

const CELL = 14
const STEP = CELL + 4

/** A fixed hash, so the art never changes between renders. */
function shade(col: number, row: number, seed: number) {
  const n = Math.sin(col * 12.9898 + row * 78.233 + seed * 37.719) * 43758.5453
  return n - Math.floor(n)
}

/**
 * Loose contribution-graph squares behind a dark band, faint and slow, coming and going like
 * activity on a graph. Decoration only; the band positions it.
 */
export function ScatterGrid({ className }: { className?: string }) {
  // Sized so each square matches the home's heart at the hero's width.
  const cols = 115
  const rows = 64
  const cells: { col: number; row: number; level: number; wave: number }[] = []
  for (let col = 0; col < cols; col++) {
    for (let row = 0; row < rows; row++) {
      const r = shade(col, row, 11)
      if (r < 0.93) continue
      cells.push({ col, row, level: r < 0.97 ? 1 : 2, wave: col + row })
    }
  }
  return (
    <svg
      className={className ? `scatter-grid ${className}` : 'scatter-grid'}
      viewBox={`0 0 ${cols * STEP - 4} ${rows * STEP - 4}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      {cells.map((c) => (
        <rect
          key={`${c.col}-${c.row}`}
          x={c.col * STEP}
          y={c.row * STEP}
          width={CELL}
          height={CELL}
          data-level={c.level}
          style={{ '--wave': c.wave } as CSSProperties}
        />
      ))}
    </svg>
  )
}
