import { useActionState } from 'react'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useDebugActions } from '@/debug/use-debug-actions'
import type { User } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { exportMyData } from '../actions'
import './data-export.css'

type Result = { ok: true; file: string } | { ok: false; error: string } | null

/** "Seus dados": downloads, as a JSON file, what the API holds about the member (account, profile, trajectory, publications, squads, validations, notifications). */
export function DataExport({ account }: { account: User }) {
  const [result, submit, pending] = useActionState(async (): Promise<Result> => {
    try {
      const data = await exportMyData(account.id)
      const file = `he4rt-meus-dados-${String((data as { exportedAt: string }).exportedAt).slice(0, 10)}.json`
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
      const link = document.createElement('a')
      link.href = url
      link.download = file
      link.click()
      URL.revokeObjectURL(url)
      return { ok: true, file }
    } catch (e) {
      return { ok: false, error: errorMessage(e) }
    }
  }, null)

  useDebugActions('Baixar meus dados', [{ label: 'Baixar o arquivo agora', run: () => exportMyData(account.id) }])

  return (
    <Card id="data-export">
      <h2 className="data-export__title">Seus dados</h2>
      <p className="data-export__hint">
        Baixe um arquivo JSON com a sua conta, o perfil, a trajetória, as publicações, as candidaturas, as validações recebidas e dadas e as notificações.
        A senha não vai no arquivo.
      </p>
      <form action={submit} className="data-export">
        <FormMessage tone={result?.ok === false ? 'error' : 'success'}>
          {result && (result.ok ? `Arquivo ${result.file} baixado.` : result.error)}
        </FormMessage>
        <Button type="submit" variant="secondary" loading={pending}>
          Baixar meus dados
        </Button>
      </form>
    </Card>
  )
}
