import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { githubHandle } from '@/mocks/squads'
import { useAccount } from '@/modules/panel-app/hooks/use-account'

/**
 * "Pedir validação". Asking needs the GitHub (the action refuses without it), so a member without it
 * is led to link it instead of to a form that would be refused.
 */
export function RequestValidationButton({ squadSlug, variant }: { squadSlug?: string; variant?: 'secondary' }) {
  const account = useAccount()
  const linked = !!githubHandle(account)
  return (
    <Button asChild variant={variant}>
      {linked ? (
        <Link to={`/app/validation/requests/create${squadSlug ? `?squad=${squadSlug}` : ''}`}>Pedir validação</Link>
      ) : (
        <Link to="/app/settings/profile#linked-accounts" title="Pedir validação precisa do GitHub vinculado">
          Vincular o GitHub para pedir validação
        </Link>
      )}
    </Button>
  )
}
