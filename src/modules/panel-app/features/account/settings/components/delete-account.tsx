import { useActionState, useState } from 'react'
import { useNavigate } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useDebugActions } from '@/debug/use-debug-actions'
import { deletionBlocker } from '@/mocks/account-deletion'
import { useDb, type User } from '@/mocks/db'
import { errorMessage, MockError } from '@/mocks/mock-action'
import { deleteAccount } from '../actions'
import './delete-account.css'

const LEAVES = [
  'Seu nome, e-mail, data de nascimento, bio, objetivo, situação, redes vinculadas e sessões.',
  'Seu perfil e a trajetória, a Matriz, as candidaturas, o teste de entrada e as notificações.',
  'O que você escreveu no Feed e não compartilhou com a comunidade.',
]
const STAYS = [
  'O que era público e coletivo, como publicações compartilhadas, comentários, discussões e projetos publicados no Showcase, assinado por “Um membro”.',
  'As suas contribuições nos squads, que permanecem no log e nas entregas.',
  'As validações que você recebeu ou deu, que permanecem sem o seu nome.',
]

/**
 * "Excluir conta": lists what leaves and what stays (the terms of use, section 5), then asks for the password, or for the
 * e-mail on an account that has none. A captain or an active validator reads what to do first, in place of the button.
 */
export function DeleteAccount({ account }: { account: User }) {
  const blocker = useDb((s) => deletionBlocker(s, account.id))
  const [open, setOpen] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useDebugActions('Excluir conta', [
    { label: 'Abrir a confirmação de exclusão', run: () => setOpen(true) },
    { label: 'Excluir com a senha errada (erro esperado)', run: () => deleteAccount(account.id, { password: 'senha-errada', email: 'errado@example.com' }) },
  ])

  return (
    <Card id="delete-account">
      <h2 className="delete-account__title">Excluir conta</h2>
      <p className="delete-account__hint">
        A exclusão não tem volta. Sua conta fica anonimizada e o que é público e coletivo continua, assinado por “Um membro”.
      </p>
      {blocker ? (
        <p className="delete-account__blocker" role="status">{blocker}</p>
      ) : (
        <Button
          variant="danger"
          onClick={() => {
            setAttempt((n) => n + 1)
            setOpen(true)
          }}
        >
          Excluir minha conta
        </Button>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DeleteDialog key={attempt} account={account} onClose={() => setOpen(false)} />
      </Dialog>
    </Card>
  )
}

function DeleteDialog({ account, onClose }: { account: User; onClose: () => void }) {
  const navigate = useNavigate()
  const has = account.hasPassword
  const [value, setValue] = useState('')
  const [error, submit, pending] = useActionState(async (): Promise<{ message: string; field?: string } | null> => {
    try {
      await deleteAccount(account.id, has ? { password: value } : { email: value })
      onClose()
      await navigate('/app/login')
      return null
    } catch (e) {
      return { message: errorMessage(e), field: e instanceof MockError ? e.field : undefined }
    }
  }, null)

  useDebugActions('Confirmar exclusão', [
    { label: has ? 'Preencher a senha errada' : 'Preencher outro e-mail', run: () => setValue(has ? 'senha-errada' : 'outro@example.com') },
    { label: has ? 'Preencher a senha certa' : 'Preencher o e-mail da conta', run: () => setValue(has ? 'password' : account.email) },
  ])

  return (
    <DialogContent
      title="Excluir sua conta?"
      description="Leia o que sai e o que fica. Depois de confirmar, não dá para desfazer."
      footer={
        <>
          <DialogClose asChild>
            <Button variant="secondary" disabled={pending}>
              Cancelar
            </Button>
          </DialogClose>
          <Button type="submit" form="delete-account-form" variant="danger" loading={pending}>
            Excluir conta
          </Button>
        </>
      }
    >
      <form id="delete-account-form" action={submit} className="delete-account">
        <section className="delete-account__section">
          <h3>O que sai</h3>
          <ul>{LEAVES.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
        <section className="delete-account__section">
          <h3>O que fica</h3>
          <ul>{STAYS.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
        <Field
          id="delete-account-confirmation"
          label={has ? 'Sua senha' : 'Seu e-mail'}
          hint={has ? 'Confirme com a senha da conta.' : `Sua conta não tem senha. Digite ${account.email} para confirmar.`}
        >
          <Input
            id="delete-account-confirmation"
            type={has ? 'password' : 'email'}
            autoComplete={has ? 'current-password' : 'email'}
            required
            value={value}
            aria-invalid={error?.field === (has ? 'password' : 'email') ? true : undefined}
            onChange={(e) => setValue(e.target.value)}
          />
        </Field>
        <FormMessage tone="error">{error?.message}</FormMessage>
      </form>
    </DialogContent>
  )
}
