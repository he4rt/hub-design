import { Badge } from '@/components/ui/badge'

/** Essencial or Desejável (04/12): whoever applies must meet every essential criterion and half of the desirable ones. */
export function CriterionKind({ essential }: { essential: boolean }) {
  return <Badge variant={essential ? 'info' : 'neutral'}>{essential ? 'Essencial' : 'Desejável'}</Badge>
}
