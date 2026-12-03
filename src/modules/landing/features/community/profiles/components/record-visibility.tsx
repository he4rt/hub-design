import { Globe, Lock, Users } from 'lucide-react'
import type { Visibility } from '@/mocks/db'
import { visibilityOptions } from '@/lib/trajectory/visibility'
import './record-visibility.css'

const ICONS = { private: Lock, community: Users, public: Globe }

/** Shown only to the owner, inside a record: who sees it. The profile only records; it changes in Configurações. */
export function RecordVisibility({ visibility }: { visibility: Visibility }) {
  const Icon = ICONS[visibility]
  const current = visibilityOptions.find((option) => option.value === visibility)
  return (
    <span className="record-visibility">
      <Icon size={14} aria-hidden />
      {current?.label}
    </span>
  )
}
