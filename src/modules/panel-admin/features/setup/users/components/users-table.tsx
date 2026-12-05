import { MoreHorizontal } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { User } from '@/mocks/db'
import { formatDate, isStaff, isSuperAdmin, ROLE_LABELS } from '@/mocks/squads'
import './users-table.css'

export type UserAction = 'suspend' | 'reinstate' | 'promote' | 'demote' | 'qualify' | 'unqualify' | 'delete'

/** Which actions the menu offers for this row; the same rules the actions check, so a refused one never shows. */
export function availableActions(actor: User, user: User): UserAction[] {
  if (user.id === actor.id || user.deletedAt) return []
  const actions: UserAction[] = []
  if (user.suspension) actions.push('reinstate')
  else if (!isStaff(user)) actions.push('suspend')
  if (isSuperAdmin(actor) && user.role !== 'super-admin') {
    actions.push(user.role === 'admin' ? 'demote' : 'promote')
    if (user.role === 'admin') actions.push(user.approvesValidators ? 'unqualify' : 'qualify')
  }
  if (user.role !== 'super-admin' && (!isStaff(user) || isSuperAdmin(actor))) actions.push('delete')
  return actions
}

const LABELS: Record<UserAction, string> = {
  suspend: 'Suspender',
  reinstate: 'Reativar',
  promote: 'Promover à staff',
  demote: 'Tirar da staff',
  qualify: 'Qualificar para aprovar validadores',
  unqualify: 'Tirar a qualificação',
  delete: 'Excluir conta',
}

export function UsersTable({
  users,
  actor,
  disabled,
  onAction,
}: {
  users: User[]
  actor: User
  /** Disables the row actions while another action runs. */
  disabled: boolean
  onAction: (action: UserAction, user: User) => void
}) {
  if (users.length === 0) {
    return <p className="users-table__empty">Nenhum usuário encontrado.</p>
  }

  return (
    <div className="users-table__scroll">
      <table className="users-table">
        <thead>
          <tr>
            <th>Nome</th>
            <th>E-mail</th>
            <th>Papel</th>
            <th>Situação</th>
            <th>Aberto a oportunidades</th>
            <th>Criado em</th>
            <th aria-label="Ações" />
          </tr>
        </thead>
        <tbody>
          {users.map((user) => {
            const actions = availableActions(actor, user)
            return (
              <tr key={user.id}>
                <td className="users-table__name" title={user.name}>
                  {user.name}
                </td>
                <td className="users-table__email" title={user.email}>
                  {user.email}
                </td>
                <td>
                  {ROLE_LABELS[user.role]}
                  {user.role === 'admin' && user.approvesValidators && <span className="users-table__note"> · aprova validadores</span>}
                </td>
                <td>
                  {user.suspension ? (
                    <Badge variant="warning" title={`Motivo: ${user.suspension.reason}`}>
                      Suspensa
                    </Badge>
                  ) : (
                    <Badge variant="success">Ativa</Badge>
                  )}
                </td>
                <td className="users-table__muted">{user.openToOpportunities ? 'Sim' : 'Não'}</td>
                <td className="users-table__date">{formatDate(user.createdAt)}</td>
                <td>
                  {actions.length > 0 && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" disabled={disabled} aria-label={`Ações para ${user.name}`}>
                          <MoreHorizontal size={16} aria-hidden />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        {actions.map((action) => (
                          <div key={action}>
                            {action === 'delete' && <DropdownMenuSeparator />}
                            <DropdownMenuItem variant={action === 'delete' ? 'danger' : 'default'} onSelect={() => onAction(action, user)}>
                              {LABELS[action]}
                            </DropdownMenuItem>
                          </div>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
