import { useActionState, useState } from 'react'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { FormMessage } from '@/components/form-message'
import { useDb } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { updateMuralNotifications } from '@/modules/panel-app/actions'
import './mural-notifications.css'

export function MuralNotifications({ userId }: { userId: string }) {
  const optOuts = useDb((s) => s.muralNotificationOptOuts)
  const [preferences, setPreferences] = useState({
    event: !optOuts.some((o) => o.userId === userId && o.kind === 'event'),
    application: !optOuts.some((o) => o.userId === userId && o.kind === 'application'),
  })
  const [result, submit, pending] = useActionState(async (_: { error?: string; ok?: boolean } | null, data: FormData) => {
    try {
      await updateMuralNotifications(userId, { event: data.has('event'), application: data.has('application') })
      return { ok: true }
    } catch (e) { return { error: errorMessage(e) } }
  }, null)
  return <form action={submit} className="mural-notifications">
      <h2>Notificações do mural</h2>
      {(['event', 'application'] as const).map((kind) => <Label key={kind}>
        <span><strong>{kind === 'event' ? 'Eventos' : 'Candidaturas'}</strong>
          <span>{kind === 'event' ? 'Publicação e lembrete 24h antes.' : 'Abertura e lembrete 24h antes do encerramento.'}</span>
        </span>
        <Switch name={kind} checked={preferences[kind]} onCheckedChange={(checked) => setPreferences((p) => ({ ...p, [kind]: checked }))} disabled={pending} aria-label={kind === 'event' ? 'Eventos' : 'Candidaturas'} />
      </Label>)}
      <p>Novidades e comunicados aparecem no mural, sem notificação.</p>
      <p>Simulação da POC: as preferências são salvas, mas nenhum aviso é enviado.</p>
      <Button type="submit" variant="secondary" loading={pending}>Salvar preferências</Button>
      <FormMessage tone={result?.error ? 'error' : 'success'}>{result?.error ?? (result?.ok ? 'Preferências salvas.' : null)}</FormMessage>
    </form>
}
