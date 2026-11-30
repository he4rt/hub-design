import { CodeXml, Server, Smartphone, type LucideIcon } from 'lucide-react'
import type { ValidationArea } from '@/mocks/db'

/** Each validation area with the stroke icon the Matriz uses beside its name. */
export const AREA_OPTIONS: Record<ValidationArea, { name: string; covers: string; icon: LucideIcon }> = {
  'front-end': { name: 'Front-end', covers: 'Interfaces, acessibilidade e performance', icon: CodeXml },
  'back-end': { name: 'Back-end', covers: 'APIs, banco de dados e arquitetura', icon: Server },
  mobile: { name: 'Mobile', covers: 'Apps nativos e multiplataforma', icon: Smartphone },
}
