import { useActionState, useState } from 'react'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useDb } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { useAdmin } from '@/modules/panel-admin/hooks/use-admin'
import { updateWhatsappInvite } from '../actions'
import './show.css'

type Result = { tone: 'success' | 'error'; text: string } | null

/** Settings of the community the staff keeps current: today, the invite to the WhatsApp group. */
export default function Show() {
  const admin = useAdmin()
  const settings = useDb((s) => s.communitySettings)
  const editor = useDb((s) => s.users.find((u) => u.id === s.communitySettings.whatsappInviteUpdatedBy))
  const [url, setUrl] = useState(settings.whatsappInviteUrl ?? '')

  const [result, submit, pending] = useActionState(async (): Promise<Result> => {
    try {
      await updateWhatsappInvite(admin?.id ?? '', url)
      return { tone: 'success', text: url.trim() ? 'Convite atualizado.' : 'Convite removido do Hub.' }
    } catch (e) {
      return { tone: 'error', text: errorMessage(e) }
    }
  }, null)

  useDebugActions('Configurações', [
    { label: 'Preencher convite válido', run: () => setUrl('https://chat.whatsapp.com/He4rtComunidade2026') },
    { label: 'Link que não é do WhatsApp (erro esperado)', run: () => setUrl('https://discord.gg/he4rt') },
    { label: 'Esvaziar o campo', description: 'Salvar tira o convite do Hub.', run: () => setUrl('') },
  ])

  return (
    <div className="admin-settings">
      <PageHeader title="Configurações" description="O que a staff mantém atualizado para a comunidade." />
      <Card>
        <CardHeader>
          <h2>Grupo do WhatsApp</h2>
        </CardHeader>
        <form action={submit} className="admin-settings__form">
          <Field
            id="whatsapp-invite"
            label="Link de convite"
            hint="Aparece para todos nos links do Mural da He4rt e no fim do cadastro. Deixe vazio para tirar o convite do Hub."
          >
            <Input
              id="whatsapp-invite"
              type="url"
              inputMode="url"
              placeholder="https://chat.whatsapp.com/…"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </Field>
          <p className="admin-settings__muted">
            {settings.whatsappInviteUpdatedAt
              ? `Última troca em ${new Date(settings.whatsappInviteUpdatedAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}${editor ? `, por ${editor.name}` : ''}.`
              : 'Nenhum convite cadastrado ainda.'}
          </p>
          <FormMessage tone={result?.tone ?? 'success'}>{result?.text}</FormMessage>
          <div>
            <Button type="submit" loading={pending}>
              Salvar convite
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
