import { useActionState, useState } from 'react'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useDb } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { MANDATORY_NOTICES, NOTIFICATION_PREFERENCES } from '@/mocks/notifications'
import { updateNotificationPreferences } from '../../notifications/actions'
import './notification-preferences.css'

type Result = { error?: string; ok?: boolean } | null

/**
 * Which notices the bell shows, by type. Everything starts on. The ones that are decisions about the person or about
 * security are mandatory and listed below, without a switch, so nobody wonders why they cannot turn them off.
 */
export function NotificationPreferences({ userId }: { userId: string }) {
  const optOuts = useDb((s) => s.notificationOptOuts)
  const [on, setOn] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(NOTIFICATION_PREFERENCES.map((p) => [p.key, !optOuts.some((o) => o.userId === userId && o.preference === p.key)])),
  )
  const [result, submit, pending] = useActionState(async (): Promise<Result> => {
    try {
      await updateNotificationPreferences(userId, on)
      return { ok: true }
    } catch (e) {
      return { error: errorMessage(e) }
    }
  }, null)

  useDebugActions('Preferências de notificação', [
    { label: 'Desligar todos os avisos opcionais', run: () => setOn(Object.fromEntries(NOTIFICATION_PREFERENCES.map((p) => [p.key, false]))) },
    { label: 'Ligar todos os avisos opcionais', run: () => setOn(Object.fromEntries(NOTIFICATION_PREFERENCES.map((p) => [p.key, true]))) },
    { label: 'Desligar um aviso obrigatório (erro esperado)', run: () => updateNotificationPreferences(userId, { 'staff-decision': false }) },
  ])

  return (
    <form action={submit} className="notification-preferences">
      <h2>Avisos no sino</h2>
      <p className="notification-preferences__muted">Escolha o que aparece no sino. Tudo começa ligado.</p>
      {NOTIFICATION_PREFERENCES.map((p) => (
        <Label key={p.key} className="notification-preferences__row">
          <span>
            <strong>{p.label}</strong>
            <span>{p.description}</span>
          </span>
          <Switch checked={on[p.key]} disabled={pending} aria-label={p.label} onCheckedChange={(checked) => setOn((current) => ({ ...current, [p.key]: checked }))} />
        </Label>
      ))}
      <div className="notification-preferences__mandatory">
        <h3>Avisos que não desligam</h3>
        <ul>
          {MANDATORY_NOTICES.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
      </div>
      <Button type="submit" variant="secondary" loading={pending}>
        Salvar preferências
      </Button>
      <FormMessage tone={result?.error ? 'error' : 'success'}>{result?.error ?? (result?.ok ? 'Preferências salvas.' : null)}</FormMessage>
    </form>
  )
}
