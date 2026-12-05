import { Check, Copy } from 'lucide-react'
import { useActionState, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { useDebugActions } from '@/debug/use-debug-actions'
import { errorMessage } from '@/mocks/mock-action'
import { helpAsMarkdown, HELP_TOPICS } from '@/modules/panel-app/lib/help-content'
import { useAccount } from '@/modules/panel-app/hooks/use-account'
import { createStaffRequest } from '@/modules/panel-app/features/community/reports/actions'
import { HelpFlow } from '../components/help-flow'
import './index.css'

/**
 * Central de ajuda: the questions by topic, with images, and "Copiar como Markdown" for the whole page. At the end,
 * "Ainda com dúvida?" sends a message to the staff's queue. A question has its own anchor, so a help icon leads to it.
 */
export default function Index() {
  const account = useAccount()
  const { hash } = useLocation()
  const [copied, setCopied] = useState<'copied' | 'failed' | null>(null)
  const [message, setMessage] = useState('')
  const [result, submit, pending] = useActionState(async (): Promise<{ ok: boolean; text: string } | null> => {
    try {
      await createStaffRequest(account?.id ?? '', { kind: 'help', subject: '', message })
      setMessage('')
      return { ok: true, text: 'Mensagem enviada à staff. Você acompanha a resposta pelo sino.' }
    } catch (e) {
      return { ok: false, text: errorMessage(e) }
    }
  }, null)

  // A question opened from a help icon scrolls into view once the page is there.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
  }, [hash])

  async function copy() {
    try {
      await navigator.clipboard.writeText(helpAsMarkdown())
      setCopied('copied')
    } catch {
      setCopied('failed')
    }
  }

  useDebugActions('Central de ajuda', [
    { label: 'Ir para a pergunta sobre pedir de novo', run: () => document.getElementById('val-de-novo')?.scrollIntoView({ block: 'start' }) },
    { label: 'Preencher dúvida válida', run: () => setMessage('Não entendi por que meu pedido de validação está aguardando outro validador.') },
    { label: 'Dúvida curta (erro esperado)', run: () => setMessage('Ajuda') },
  ])

  return (
    <div className="help-page">
      <PageHeader
        title="Central de ajuda"
        description="Respostas curtas sobre squads, candidatura, inatividade, validação e perfil."
        actions={
          <Button variant="secondary" onClick={copy}>
            {copied === 'copied' ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
            Copiar como Markdown
          </Button>
        }
      />
      <FormMessage tone={copied === 'failed' ? 'error' : 'success'}>{copied === 'copied' ? 'Página copiada como Markdown.' : copied === 'failed' ? 'Não deu para copiar. Seu navegador bloqueou o acesso à área de transferência.' : null}</FormMessage>
      <div className="help-page__layout">
        <nav className="help-page__topics" aria-label="Tópicos">
          <ul>
            {HELP_TOPICS.map((topic) => (
              <li key={topic.id}><a href={`#${topic.id}`}>{topic.title}</a></li>
            ))}
            <li><a href="#duvida">Ainda com dúvida?</a></li>
          </ul>
        </nav>
        <div className="help-page__content">
          {HELP_TOPICS.map((topic) => (
            <section key={topic.id} id={topic.id} className="help-page__topic" aria-labelledby={`${topic.id}-title`}>
              <h2 id={`${topic.id}-title`}>{topic.title}</h2>
              {topic.questions.map((q) => (
                <Card key={q.id} id={q.id} className="help-page__question">
                  <h3>{q.question}</h3>
                  <p>{q.answer}</p>
                  {q.flow && <HelpFlow alt={q.flow.alt} steps={q.flow.steps} />}
                </Card>
              ))}
            </section>
          ))}
          <section id="duvida" className="help-page__topic" aria-labelledby="duvida-title">
            <h2 id="duvida-title">Ainda com dúvida?</h2>
            <Card>
              <CardHeader><h3>Envie uma mensagem à staff</h3></CardHeader>
              <form action={submit} className="help-page__form">
                <Field id="help-message" label="Sua dúvida" hint="A fila da staff recebe e responde pelo sino.">
                  <Textarea id="help-message" rows={4} maxLength={1000} value={message} disabled={pending} onChange={(e) => setMessage(e.target.value)} />
                </Field>
                <FormMessage tone={result?.ok === false ? 'error' : 'success'}>{result?.text}</FormMessage>
                <div className="help-page__actions">
                  <Button type="submit" loading={pending} disabled={message.trim().length < 20}>Enviar dúvida</Button>
                  <Button asChild variant="ghost"><Link to="/app/staff">Ver o que já enviei</Link></Button>
                </div>
              </form>
            </Card>
          </section>
        </div>
      </div>
    </div>
  )
}
