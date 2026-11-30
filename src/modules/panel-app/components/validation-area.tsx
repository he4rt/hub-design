import type { LucideIcon } from 'lucide-react'
import './validation-area.css'

/** Icon and name of an area inside a radio card; the icon turns purple when the card is checked. */
export function AreaLabel({ icon: Icon, name }: { icon: LucideIcon; name: string }) {
  return (
    <span className="validation-area">
      <Icon size={18} aria-hidden className="validation-area__icon" />
      {name}
    </span>
  )
}
