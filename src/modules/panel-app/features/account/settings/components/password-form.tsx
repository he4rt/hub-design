import { useActionState, useState } from 'react'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useDebugActions } from '@/debug/use-debug-actions'
import type { User } from '@/mocks/db'
import { errorMessage, MockError } from '@/mocks/mock-action'
import { PASSWORD_MIN_LENGTH } from '@/modules/panel-app/lib/password'
import { createPassword, updatePassword } from '../actions'
import './password-form.css'

type Result = { ok: true } | { ok: false; error: string; field?: string } | null

/**
 * "Senha" of the settings. An account with a password changes it, confirming the current one; an account that came
 * from a social login creates one, with nothing to confirm. After either, the other sessions end.
 */
export function PasswordForm({ account }: { account: User }) {
  const has = account.hasPassword
  const [form, setForm] = useState({ currentPassword: '', password: '', confirmation: '' })
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))

  const [result, submit, pending] = useActionState(async (): Promise<Result> => {
    try {
      if (has) await updatePassword(account.id, form)
      else await createPassword(account.id, form)
      setForm({ currentPassword: '', password: '', confirmation: '' })
      return { ok: true }
    } catch (e) {
      return { ok: false, error: errorMessage(e), field: e instanceof MockError ? e.field : undefined }
    }
  }, null)

  useDebugActions('Senha', [
    {
      label: has ? 'Preencher troca válida' : 'Preencher senha nova válida',
      run: () => set({ currentPassword: 'password', password: 'nova-senha-123', confirmation: 'nova-senha-123' }),
    },
    { label: 'Senha atual errada (erro esperado)', run: () => set({ currentPassword: 'errada', password: 'nova-senha-123', confirmation: 'nova-senha-123' }) },
    { label: 'Confirmação diferente (erro esperado)', run: () => set({ currentPassword: 'password', password: 'nova-senha-123', confirmation: 'outra-senha-123' }) },
    { label: 'Senha curta (erro esperado)', run: () => set({ currentPassword: 'password', password: 'curta', confirmation: 'curta' }) },
  ])

  const error = result?.ok === false ? result : null
  const invalid = (field: string) => (error?.field === field ? true : undefined)

  return (
    <Card id="password">
      <h2 className="password-form__title">Senha</h2>
      <p className="password-form__hint">
        {has
          ? 'Ao trocar a senha, as outras sessões abertas da sua conta são encerradas.'
          : 'Você entra com um login social e ainda não tem senha. Crie uma para poder entrar também com o e-mail.'}
      </p>
      <form action={submit} className="password-form">
        {has && (
          <div className="password-form__field">
            <Label htmlFor="current-password">Senha atual</Label>
            <Input
              id="current-password"
              type="password"
              autoComplete="current-password"
              required
              value={form.currentPassword}
              aria-invalid={invalid('currentPassword')}
              onChange={(e) => set({ currentPassword: e.target.value })}
            />
          </div>
        )}
        <div className="password-form__field">
          <Label htmlFor="new-password">{has ? 'Nova senha' : 'Senha'}</Label>
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={PASSWORD_MIN_LENGTH}
            value={form.password}
            aria-invalid={invalid('password')}
            onChange={(e) => set({ password: e.target.value })}
          />
          <span className="password-form__hint">Pelo menos {PASSWORD_MIN_LENGTH} caracteres.</span>
        </div>
        <div className="password-form__field">
          <Label htmlFor="new-password-confirmation">Confirmar a senha</Label>
          <Input
            id="new-password-confirmation"
            type="password"
            autoComplete="new-password"
            required
            value={form.confirmation}
            aria-invalid={invalid('confirmation')}
            onChange={(e) => set({ confirmation: e.target.value })}
          />
        </div>
        <FormMessage tone={error ? 'error' : 'success'}>
          {error ? error.error : result?.ok ? (has ? 'Senha trocada. As outras sessões foram encerradas.' : 'Senha criada. As outras sessões foram encerradas.') : null}
        </FormMessage>
        <Button type="submit" variant="secondary" loading={pending}>
          {has ? 'Trocar senha' : 'Criar senha'}
        </Button>
      </form>
    </Card>
  )
}
