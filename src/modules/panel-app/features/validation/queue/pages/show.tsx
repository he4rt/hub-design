import { TriangleAlert } from 'lucide-react'
import { useActionState, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { ProjectSummary } from '@/components/squads/project-summary'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card, CardHeader } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { Textarea } from '@/components/ui/textarea'
import { RequestBrief } from '@/modules/panel-app/components/request-brief'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useDb, type ValidationOutcome } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { recordExpiresAt, requestFocus } from '@/mocks/validation'
import { formatDate } from '@/mocks/squads'
import { declareConflict, newPoint, recordValidation, saveValidationDraft, type PointRow, type ValidationDraft } from '../actions'
import { ContestationContext } from '../components/contestation-context'
import { PointsEditor } from '../components/points-editor'
import '@/components/validation/validation-page.css'
import './show.css'

type Result = { tone: 'error' | 'success'; text: string } | null

/** Record a validation with the project's goal, criteria and the evidence beside the form. */
export default function Show() {
  const { request: requestId } = useParams()
  const navigate = useNavigate()
  const state = useDb((s) => s)
  const userId = state.session?.userId ?? ''
  const request = state.validationRequests.find((r) => r.id === requestId && r.validatorId === userId && r.status === 'assigned')
  const draft = state.validations.find((v) => v.requestId === requestId && v.status !== 'recorded')
  const toRows = (points: { text: string; evidenceRef: string; suggestion?: string }[] | undefined) =>
    points?.length ? points.map((p) => ({ rowId: crypto.randomUUID(), suggestion: '', ...p })) : [newPoint()]

  const [context, setContext] = useState(draft?.context ?? '')
  const [contribution, setContribution] = useState(draft?.contribution ?? '')
  const [answer, setAnswer] = useState(draft?.answer ?? '')
  const [strengths, setStrengths] = useState<PointRow[]>(() => toRows(draft?.strengths))
  const [improvements, setImprovements] = useState<PointRow[]>(() => toRows(draft?.improvements))
  const [conflictDeclared, setConflictDeclared] = useState(draft?.conflictOfInterest.declared ?? false)
  const [conflictDescription, setConflictDescription] = useState(draft?.conflictOfInterest.description ?? '')
  const [insufficientEvidence, setInsufficientEvidence] = useState(draft?.insufficientEvidence ?? false)
  const [blockingConflict, setBlockingConflict] = useState('')
  const [outcome, setOutcome] = useState<ValidationOutcome | null>(draft?.outcome ?? null)
  const [missing, setMissing] = useState(draft?.growth?.missing ?? '')
  const [practice, setPractice] = useState(draft?.growth?.practice ?? '')

  const current = (): ValidationDraft => ({
    context,
    contribution,
    answer,
    strengths: strengths.map(({ text, evidenceRef }) => ({ text: text.trim(), evidenceRef: evidenceRef.trim() })),
    improvements: improvements.map(({ text, evidenceRef, suggestion }) => ({ text: text.trim(), evidenceRef: evidenceRef.trim(), suggestion: suggestion.trim() })),
    conflictDeclared,
    conflictDescription,
    insufficientEvidence,
    outcome: request?.nominationId ? outcome : null,
    growth: outcome === 'grow' ? { missing, practice } : null,
  })

  const [result, submit, pending] = useActionState(async (_: Result, form: FormData): Promise<Result> => {
    try {
      const intent = form.get('intent')
      if (intent === 'draft') {
        await saveValidationDraft(userId, requestId ?? '', current())
        return { tone: 'success', text: 'Rascunho salvo.' }
      }
      if (intent === 'conflict') {
        await declareConflict(userId, requestId ?? '', blockingConflict)
        navigate('/app/validation/queue')
        return null
      }
      await recordValidation(userId, requestId ?? '', current())
      navigate('/app/validation/queue?aba=historico')
      return null
    } catch (e) {
      return { tone: 'error', text: errorMessage(e) }
    }
  }, null)

  useDebugActions('Registrar validação', [
    {
      label: 'Preencher válida',
      run: () => {
        const delivery = state.deliveries.find((d) => request?.deliveryIds.includes(d.id))
        const evidenceRef = delivery?.evidence[0]?.ref ?? ''
        setContext(`Exemplo de análise da entrega ${delivery?.title ?? ''}, considerando ${request?.brief?.topics.join(', ') ?? 'o critério do pedido'}.`)
        setContribution(`Exemplo de observação: ${delivery?.credits.find((c) => c.userId === request?.memberId)?.part ?? 'A participação individual está identificada nas mudanças enviadas.'}`)
        setAnswer({
          'front-end': 'Exemplo de retorno: separe o estado da apresentação e teste os componentes com teclado, conteúdo longo e estados vazios. Isso ajuda a identificar onde a interação precisa de ajustes.',
          'back-end': 'Exemplo de retorno: diferencie erros das regras de negócio de falhas da integração. Teste cada caminho separadamente e devolva uma orientação específica em cada caso.',
          mobile: 'Exemplo de retorno: preserve o estado ao voltar entre telas e teste a navegação com conexão lenta. Mostre o resultado da ação sem bloquear os demais controles.',
        }[request?.brief?.area ?? 'back-end'])
        setStrengths([{ ...newPoint(), text: 'As responsabilidades da implementação estão bem delimitadas.', evidenceRef }])
        setImprovements([{ ...newPoint(), text: 'Os cenários de erro precisam de evidências adicionais.', evidenceRef, suggestion: 'Adicione exemplos reproduzíveis para cada cenário de falha.' }])
      },
    },
    {
      label: 'Ponto de melhoria sem evidência (erro esperado)',
      run: () => setImprovements([{ ...newPoint(), text: 'Poderia testar mais.', suggestion: 'Testar a borda.' }]),
    },
    {
      label: 'Resultado: retorno para crescer (indicação)',
      description: 'Só em pedido nascido de uma indicação do capitão.',
      run: () => {
        setOutcome('grow')
        setMissing('Faltam testes para os cenários de falha da integração com a API.')
        setPractice('Pratique escrever um teste por caminho de erro, começando pelo timeout.')
      },
    },
    { label: 'Texto ofensivo (moderação)', run: () => setStrengths([{ ...newPoint(), text: 'Não é preguiçoso.', evidenceRef: 'loja-checkout#34' }]) },
  ])

  if (!request) return <NotFound />

  const project = state.projects.find((p) => p.id === request.projectId)
  const deliveries = state.deliveries.filter((d) => request.deliveryIds.includes(d.id))
  const member = state.users.find((u) => u.id === request.memberId)
  const evidence = deliveries.flatMap((d) => d.evidence.map((e) => e.ref))
  const name = (id: string) => state.users.find((u) => u.id === id)?.name ?? '?'

  return (
    <div className="validation-page">
      <PageHeader
        title={`${member?.name}: ${requestFocus(state, request)}`}
        description={`Registre até ${formatDate(new Date(recordExpiresAt(request)).toISOString())}. Depois disso o pedido volta para a fila e o rascunho é descartado.`}
        actions={
          <Button asChild variant="secondary">
            <Link to="/app/validation/queue">Voltar para a fila</Link>
          </Button>
        }
      />
      <div className="validation-record-page">
        <div className="validation-record-page__context">
          <ContestationContext request={request} />
          {request.brief && <RequestBrief brief={request.brief} />}
          {project && (
            <Card>
              <CardHeader>
                <h2>Projeto {project.name}</h2>
              </CardHeader>
              <ProjectSummary project={project} />
            </Card>
          )}
          <Card>
            <CardHeader>
              <h2>Entregas e contexto do capitão</h2>
            </CardHeader>
            <ul className="validation-page__list">
              {deliveries.map((d) => (
                <li key={d.id}>
                  <span className="validation-page__name" title={d.title}>
                    {d.title}
                  </span>
                  <ul className="validation-record-page__credits">
                    {d.credits.map((c) => (
                      <li key={c.userId}>
                        <strong>{name(c.userId)}:</strong> {c.part}
                      </li>
                    ))}
                  </ul>
                  <Card variant="inset">
                    <p className="validation-page__text">{d.context}</p>
                    {d.evidence.length > 0 && (
                      <ul className="validation-record-page__evidence" aria-label="Evidências no GitHub">
                        {d.evidence.map((e) => (
                          <li key={e.ref}>
                            <a href={e.url} target="_blank" rel="noreferrer" className="validation-page__mono">
                              {e.ref}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </Card>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <h2>Seu retorno ao membro</h2>
          </CardHeader>
          <form action={submit} className="validation-page__form">
            <datalist id="validation-evidence">
              {evidence.map((ref) => (
                <option key={ref} value={ref} />
              ))}
            </datalist>
            <fieldset className="validation-record-page__fields">
              {request.brief && <Field id="answer" label="Resposta à dúvida do membro" hint="Responda à pergunta do pedido, considerando os focos escolhidos. Use ao menos 20 caracteres.">
                <Textarea id="answer" rows={5} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="O que a pessoa precisa entender para avançar nessa dúvida?" />
              </Field>}
              <Field id="context" label="O que você analisou" hint="Delimite a parte da entrega e as evidências que sustentam seu retorno.">
                <Textarea id="context" value={context} onChange={(e) => setContext(e.target.value)} />
              </Field>
              <Field id="contribution" label="Contribuição observada" hint="O que as evidências mostram sobre a participação descrita no pedido.">
                <Textarea id="contribution" value={contribution} onChange={(e) => setContribution(e.target.value)} />
              </Field>
              {request.nominationId && (
                <fieldset className="validation-record-page__outcome">
                  <legend id="outcome-label">Resultado da indicação do capitão</legend>
                  <RadioCards aria-labelledby="outcome-label" value={outcome ?? ''} onValueChange={(value) => setOutcome(value as ValidationOutcome)} disabled={pending}>
                    <RadioCard value="confirms" label="Confirma a competência" description="O trabalho mostra a competência pedida." />
                    <RadioCard value="grow" label="Retorno para crescer" description="Diga o que falta e o que praticar. A pessoa lê tudo." />
                  </RadioCards>
                  {outcome === 'grow' && (
                    <>
                      <Field id="growth-missing" label="O que falta" hint="Ao menos 20 caracteres, sobre o trabalho e não sobre a pessoa.">
                        <Textarea id="growth-missing" rows={3} value={missing} onChange={(e) => setMissing(e.target.value)} />
                      </Field>
                      <Field id="growth-practice" label="O que praticar" hint="Ao menos 20 caracteres: um caminho concreto.">
                        <Textarea id="growth-practice" rows={3} value={practice} onChange={(e) => setPractice(e.target.value)} />
                      </Field>
                    </>
                  )}
                </fieldset>
              )}
              <PointsEditor legend="Pontos fortes" tone="success" rows={strengths} onChange={setStrengths} evidence={evidence} />
              <PointsEditor legend="Pontos de melhoria" tone="warning" rows={improvements} onChange={setImprovements} evidence={evidence} withSuggestion />
              <label className="validation-page__check">
                <Checkbox checked={insufficientEvidence} onCheckedChange={(c) => setInsufficientEvidence(c === true)} />
                Evidência insuficiente: registre o que faltou como ponto de melhoria
              </label>
              <label className="validation-page__check">
                <Checkbox checked={conflictDeclared} onCheckedChange={(c) => setConflictDeclared(c === true)} />
                Tenho um conflito que não impede a validação
              </label>
              {conflictDeclared && (
                <Field id="conflict" label="Conflito declarado" hint="Aparece junto da validação.">
                  <Textarea id="conflict" value={conflictDescription} onChange={(e) => setConflictDescription(e.target.value)} />
                </Field>
              )}
            </fieldset>
            <Callout variant="warning" icon={<TriangleAlert size={16} aria-hidden />}>
                Registrada, a validação fica imutável. Correção só por novo registro, que não oculta o anterior.
            </Callout>
            <FormMessage tone={result?.tone ?? 'success'}>{result?.text}</FormMessage>
            <div className="validation-page__actions">
                <Button type="submit" name="intent" value="record" loading={pending}>
                  Registrar validação
                </Button>
                <Button type="submit" name="intent" value="draft" variant="secondary" disabled={pending}>
                  Salvar rascunho
                </Button>
              </div>
            <details className="validation-record-page__conflict">
                <summary>Tenho um conflito que impede esta validação</summary>
                <Field id="blocking-conflict" label="Descreva o conflito" hint="Só a staff lê. O pedido volta para a frente da fila e não chega mais a você.">
                  <Textarea id="blocking-conflict" value={blockingConflict} onChange={(e) => setBlockingConflict(e.target.value)} />
                </Field>
                <Button type="submit" name="intent" value="conflict" variant="danger" size="sm" disabled={pending || blockingConflict.trim().length < 10}>
                  Devolver por conflito
                </Button>
              </details>
          </form>
        </Card>
      </div>
    </div>
  )
}
