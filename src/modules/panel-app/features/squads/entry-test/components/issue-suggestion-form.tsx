import { useActionState, useState } from 'react'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useDebugActions } from '@/debug/use-debug-actions'
import { errorMessage } from '@/mocks/mock-action'
import { suggestEntryTestIssue } from '../actions'
import './issue-suggestion-form.css'

/** A member proposes an improvement in a He4rt repository: the staff decides in Pedidos, and the member hears it in the bell. */
export function IssueSuggestionForm({ userId }: { userId: string }) {
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')

  const [result, submit, pending] = useActionState(async () => {
    try {
      await suggestEntryTestIssue(userId, { url, title, note })
      setUrl('')
      setTitle('')
      setNote('')
      return { tone: 'success' as const, text: 'Sugestão enviada. A staff decide e você é avisado no sino.' }
    } catch (e) {
      return { tone: 'error' as const, text: errorMessage(e) }
    }
  }, null)

  useDebugActions('Sugerir issue', [
    {
      label: 'Preencher válido',
      run: () => {
        setUrl('https://github.com/he4rt/hub/issues/42')
        setTitle('Melhorar a mensagem de erro do login')
        setNote('A mensagem de erro some rápido demais e não diz qual campo está errado.')
      },
    },
    {
      label: 'Link de fora da He4rt (erro esperado)',
      run: () => {
        setUrl('https://github.com/outra-org/repo/issues/1')
        setTitle('Melhorar a mensagem de erro do login')
        setNote('A mensagem de erro some rápido demais e não diz qual campo está errado.')
      },
    },
  ])

  return (
    <form action={submit} className="issue-suggestion-form">
      <Field id="suggestion-url" label="Link da issue ou do repositório" hint="Uma issue ou um repositório da organização He4rt no GitHub.">
        <Input id="suggestion-url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://github.com/he4rt/hub/issues/42" />
      </Field>
      <Field id="suggestion-title" label="Título">
        <Input id="suggestion-title" value={title} onChange={(e) => setTitle(e.target.value)} />
      </Field>
      <Field id="suggestion-note" label="O que melhorar" hint="Até 280 caracteres.">
        <Textarea id="suggestion-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={280} />
      </Field>
      <FormMessage tone={result?.tone ?? 'error'}>{result?.text}</FormMessage>
      <div>
        <Button type="submit" variant="secondary" loading={pending}>
          Enviar sugestão
        </Button>
      </div>
    </form>
  )
}
