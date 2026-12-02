import type { ShowcaseArea } from '@/mocks/db'

/** The Showcase's areas, read by the Showcase and by the Showcase tab of the public profile. */
export const AREA_LABELS: Record<ShowcaseArea, string> = {
  development: 'Desenvolvimento',
  design: 'Design',
  content: 'Conteúdo',
  data: 'Dados',
  other: 'Outras áreas',
}
