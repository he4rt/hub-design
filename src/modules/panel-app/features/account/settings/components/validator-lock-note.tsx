import { ShieldCheck } from 'lucide-react'
import { Link } from 'react-router'
import { Callout } from '@/components/ui/callout'

/** Why a validator cannot turn off the public profile or unlink GitHub/LinkedIn, and the way out. */
export function ValidatorLockNote() {
  return (
    <Callout icon={<ShieldCheck size={16} aria-hidden />}>
      Você é validador: seu nome nas validações leva ao seu perfil público, com GitHub e LinkedIn. Para mudar isso, pause ou saia do time em{' '}
      <Link to="/app/validation/queue/settings">configurações do validador</Link>. A mudança fica liberada depois que a staff aprovar.
    </Callout>
  )
}
