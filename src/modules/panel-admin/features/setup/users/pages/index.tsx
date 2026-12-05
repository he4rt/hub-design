import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { normalizeText } from '@/lib/text'
import { useDb, type User } from '@/mocks/db'
import { isStaff } from '@/mocks/squads'
import { useAdmin } from '@/modules/panel-admin/hooks/use-admin'
import { setValidatorApprover } from '@/modules/panel-admin/features/validation/actions'
import { createUsers, deleteUser, reinstateMember, setUserRole, suspendMember } from '../actions'
import { UserDialogs, type UserDialog } from '../components/user-dialogs'
import { UsersTable, type UserAction } from '../components/users-table'
import './index.css'

const FILTERS = { todos: 'Todos', staff: 'Staff', suspensos: 'Suspensos' } as const
type Filter = keyof typeof FILTERS
const PAGE = 25

/**
 * Users of the Hub, for the staff: who each account is, and what the staff can do with it. Suspending and deleting
 * need a reason; the super admin also promotes to staff and qualifies who approves validators.
 */
export default function Users() {
  const admin = useAdmin()
  const state = useDb((s) => s)
  const [params, setParams] = useSearchParams()
  const { run, pending, error, success } = useActionRunner()
  const [dialog, setDialog] = useState<UserDialog | null>(null)

  const all = state.users.filter((u) => !u.deletedAt)
  const q = normalizeText(params.get('q') ?? '')
  const filter: Filter = (Object.keys(FILTERS) as Filter[]).find((f) => f === params.get('filtro')) ?? 'todos'
  const limit = Math.max(PAGE, Number(params.get('limit')) || PAGE)
  const matching = all
    .filter((u) => (filter === 'staff' ? isStaff(u) : filter === 'suspensos' ? !!u.suspension : true))
    .filter((u) => !q || normalizeText(`${u.name} ${u.email} ${u.username}`).includes(q))
  const shown = matching.slice(0, limit)
  const suspended = all.filter((u) => u.suspension).length

  const update = (changes: Record<string, string | null>) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value)
          else next.delete(key)
        }
        return next
      },
      { replace: true, preventScrollReset: true },
    )

  function onAction(action: UserAction, user: User) {
    if (!admin) return
    if (action === 'suspend' || action === 'delete' || action === 'promote' || action === 'demote') setDialog({ kind: action, user })
    else if (action === 'reinstate') run(() => reinstateMember(admin.id, user.id), `${user.name} pode entrar de novo.`)
    else run(() => setValidatorApprover(admin.id, user.id, action === 'qualify'), action === 'qualify' ? 'Qualificada para aprovar validadores.' : 'Qualificação removida.')
  }

  function confirm(reason: string) {
    if (!admin || !dialog) return
    const { kind, user } = dialog
    const work =
      kind === 'suspend' ? () => suspendMember(admin.id, user.id, reason)
      : kind === 'delete' ? () => deleteUser(admin.id, user.id, reason)
      : () => setUserRole(admin.id, user.id, kind === 'promote' ? 'admin' : 'member')
    const done = { suspend: 'Conta suspensa. A pessoa lê o motivo ao tentar entrar.', delete: 'Conta excluída.', promote: 'Promovida à staff.', demote: 'Papel de staff removido.' }[kind]
    run(async () => {
      await work()
      setDialog(null)
    }, done)
  }

  const firstMember = all.find((u) => !isStaff(u) && !u.suspension)
  const firstSuspended = all.find((u) => u.suspension)
  useDebugActions('Usuários', [
    { label: 'Criar 10 usuários', run: () => run(() => createUsers(10)) },
    { label: 'Criar 60 usuários (lista longa)', run: () => run(() => createUsers(60)) },
    {
      label: 'Excluir sem motivo (erro esperado)',
      run: () => admin && firstMember && run(() => deleteUser(admin.id, firstMember.id, '')),
    },
    {
      label: 'Excluir um admin sem ser super admin (erro esperado)',
      description: 'Chama a ação direto, ignorando a UI que esconde o botão.',
      run: () => admin && run(() => deleteUser(admin.id, all.find((u) => u.role === 'admin')?.id ?? 'nenhum', 'Teste do painel de debug.')),
    },
    { label: 'Abrir a suspensão do primeiro membro', run: () => firstMember && admin && onAction('suspend', firstMember) },
    { label: 'Abrir a exclusão do primeiro membro', run: () => firstMember && admin && onAction('delete', firstMember) },
    { label: 'Reativar a primeira conta suspensa', run: () => firstSuspended && admin && run(() => reinstateMember(admin.id, firstSuspended.id)) },
    { label: 'Ver só os suspensos', run: () => update({ filtro: 'suspensos', limit: null }) },
    { label: 'Buscar sem resultado', run: () => update({ q: 'zzzz', filtro: null }) },
    { label: 'Limpar busca e filtros', run: () => update({ q: null, filtro: null, limit: null }) },
  ])

  if (!admin) return null

  return (
    <div className="users-page">
      <PageHeader
        title="Usuários"
        description={`${all.length === 1 ? '1 usuário cadastrado' : `${all.length} usuários cadastrados`}${suspended > 0 ? `, ${suspended} suspenso${suspended === 1 ? '' : 's'}` : ''}.`}
        actions={
          <Button loading={pending && !dialog} onClick={() => run(() => createUsers(1))}>
            Novo usuário
          </Button>
        }
      />
      <FormMessage tone={error && !dialog ? 'error' : 'success'}>{(!dialog && (error ?? success)) || null}</FormMessage>
      <div className="users-page__filters">
        <Tabs value={filter} onValueChange={(value) => update({ filtro: value === 'todos' ? null : value, limit: null })}>
          <TabsList variant="segmented" aria-label="Filtro da lista">
            {(Object.keys(FILTERS) as Filter[]).map((value) => (
              <TabsTrigger key={value} value={value}>
                {FILTERS[value]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <Input
          type="search"
          className="users-page__search"
          placeholder="Buscar por nome, e-mail ou usuário"
          aria-label="Buscar usuários"
          value={params.get('q') ?? ''}
          onChange={(e) => update({ q: e.target.value || null, limit: null })}
        />
      </div>
      <Card>
        {all.length === 0 ? (
          <p className="users-page__empty">Nenhum usuário cadastrado.</p>
        ) : (
          <UsersTable users={shown} actor={admin} disabled={pending} onAction={onAction} />
        )}
        {matching.length > shown.length && (
          <div className="users-page__more">
            <Button variant="secondary" onClick={() => update({ limit: String(limit + PAGE) })}>
              Carregar mais ({matching.length - shown.length})
            </Button>
          </div>
        )}
      </Card>
      <UserDialogs dialog={dialog} actor={admin} state={state} pending={pending} error={error} onCancel={() => setDialog(null)} onConfirm={confirm} />
    </div>
  )
}
