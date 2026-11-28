import { useState } from 'react'

/**
 * A side column that stays in view only when it fits the window, 24px from the top. A column taller
 * than the window scrolls with the page instead, so its end is never out of reach. Pass the returned
 * ref to the column and set `data-sticky` from the returned flag.
 */
export function useStickyWhenFits(gap = 24) {
  const [fits, setFits] = useState(false)

  function ref(column: HTMLElement | null) {
    if (!column) return
    const check = () => setFits(column.offsetHeight + gap * 2 <= window.innerHeight)
    const observer = new ResizeObserver(check)
    observer.observe(column)
    window.addEventListener('resize', check)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', check)
    }
  }

  return [ref, fits] as const
}
