import { useState } from 'react'
import { TriangleAlert } from 'lucide-react'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import type { MockDb, User } from '@/mocks/db'
import { deletionBlocker, MIN_REASON, roleBlocker, suspensionBlocker } from '../actions'
import './user-dialogs.css'

export type UserDialog = { kind: 'suspend' | 'delete' | 'promote' | 'demote'; user: User }

type Props = {
  dialog: UserDialog | null
  actor: User
  state: MockDb
  pending: boolean
  error: string | null
  onCancel: () => void
  onConfirm: (reason: string) => void
}

/**
 * The confirmations of the Usuários page. Suspending and deleting ask for the reason (the activity log keeps it; the
 * member reads the suspension one). Deleting says it is permanent and what stays, as the terms of use do.
 */
export function UserDialogs({ dialog, ...props }: Props) {
  // A new target starts with an empty reason.
  return <UserDialogBody key={dialog ? `${dialog.kind}-${dialog.user.id}` : 'closed'} dialog={dialog} {...props} />
}

function UserDialogBody({ dialog, actor, state, pending, error, onCancel, onConfirm }: Props) {
  const [reason, setReason] = useState('')
  const user = dialog?.user
  const asks = dialog?.kind === 'suspend' || dialog?.kind === 'delete'
  const blocker = !dialog || !user
    ? null
    : dialog.kind === 'delete'
      ? deletionBlocker(state, actor, user)
      : dialog.kind === 'suspend'
        ? suspensionBlocker(user)
        : roleBlocker(actor, user, dialog.kind === 'promote' ? 'admin' : 'member')
  const tooShort = asks && reason.trim().length < MIN_REASON

  const copy = {
    suspend: {
      title: `Suspender ${user?.name ?? ''}`,
      description: 'A pessoa não entra no Hub enquanto estiver suspensa e lê o motivo ao tentar entrar. A staff reativa quando quiser.',
      action: 'Suspender conta',
    },
    delete: {
      title: `Excluir a conta de ${user?.name ?? ''}`,
      description: 'Quem pediu a exclusão por e-mail confere o pedido antes. O motivo fica só no log de atividade da staff.',
      action: 'Excluir para sempre',
    },
    promote: {
      title: `Promover ${user?.name ?? ''} à staff`,
      description: 'A pessoa passa a entrar na administração com a mesma senha e a moderar o Feed, os squads e a validação. Sem a qualificação, não aprova validadores.',
      action: 'Promover à staff',
    },
    demote: {
      title: `Tirar ${user?.name ?? ''} da staff`,
      description: 'A pessoa segue no Hub como membro, perde a administração na hora e deixa de aprovar validadores.',
      action: 'Tirar da staff',
    },
  }[dialog?.kind ?? 'suspend']

  return (
    <Dialog open={dialog !== null} onOpenChange={(open) => !open && !pending && onCancel()}>
      <DialogContent
        title={copy.title}
        description={copy.description}
        footer={
          <>
            <Button variant="secondary" disabled={pending} onClick={onCancel}>
              Cancelar
            </Button>
            <Button variant={dialog?.kind === 'promote' ? 'primary' : 'danger'} loading={pending} disabled={!!blocker || tooShort} onClick={() => onConfirm(reason)}>
              {copy.action}
            </Button>
          </>
        }
      >
        {dialog?.kind === 'delete' && (
          <Callout variant="warning" icon={<TriangleAlert size={16} aria-hidden />}>
            <strong>A exclusão é permanente. Não dá para desfazer.</strong> O nome, o e-mail, o perfil, a trajetória, as candidaturas e as notificações saem com a conta. As contribuições nos squads permanecem no log do
            squad, e as validações dadas ou recebidas permanecem, sem o nome do titular.
          </Callout>
        )}
        {blocker && <p className="user-dialogs__blocker">{blocker}</p>}
        {asks && (
          <Field
            id="user-reason"
            label="Motivo"
            required
            hint={dialog?.kind === 'suspend' ? `Ao menos ${MIN_REASON} caracteres. A pessoa lê este texto.` : `Ao menos ${MIN_REASON} caracteres.`}
          >
            <Textarea id="user-reason" rows={4} value={reason} disabled={pending || !!blocker} onChange={(e) => setReason(e.target.value)} />
          </Field>
        )}
        <FormMessage tone="error">{dialog ? error : null}</FormMessage>
      </DialogContent>
    </Dialog>
  )
}
