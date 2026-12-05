import { useActionState, useState } from 'react'
import { Link } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { Combobox } from '@/components/ui/combobox'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { ValidationRecord } from '@/components/validation/validation-record'
import { useDebugActions } from '@/debug/use-debug-actions'
import { FEEDBACK_TOPICS } from '@/lib/feedback-topics'
import { AREAS, labelOf } from '@/lib/member-profile'
import { db, useDb, type ValidationArea } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { VALIDATION_AREAS } from '@/mocks/validation'
import { requestProgress } from '@/mocks/validation-nominations'
import { captainedSquad, invitationText, nominableDeliveries, nominateForValidation } from '../actions'
import '@/components/validation/validation-page.css'
import './index.css'

const SAMPLE_QUESTION = 'Olhe como a entrega trata os cenários de erro da integração e diga o que falta para a competência ficar clara.'

/** The captain's own screen: invite a squad member to be validated, and read what came back. */
export default function Index() {
  const state = useDb((s) => s)
  const captainId = state.session?.userId ?? ''
  const squad = captainedSquad(state, captainId)
  const options = nominableDeliveries(state, captainId)
  const [pair, setPair] = useState<string | null>(null)
  const [area, setArea] = useState<ValidationArea | null>(null)
  const [topics, setTopics] = useState<string[]>([])
  const [question, setQuestion] = useState('')
  const nominations = state.validationNominations.filter((n) => n.captainId === captainId).toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
  const [memberId, deliveryId] = (pair ?? '|').split('|')
  const name = (id: string) => state.users.find((u) => u.id === id)?.name ?? 'Membro'

  const [result, submit, pending] = useActionState(async () => {
    try {
      await nominateForValidation(captainId, { memberId, deliveryId, area: area as ValidationArea, topics, question })
      setPair(null)
      setArea(null)
      setTopics([])
      setQuestion('')
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)

  useDebugActions('Indicações para validação', [
    {
      label: 'Preencher indicação válida',
      run: () => {
        const first = options[0]
        setPair(first ? `${first.memberId}|${first.delivery.id}` : null)
        setArea('back-end')
        setTopics([FEEDBACK_TOPICS['back-end'][3]])
        setQuestion(SAMPLE_QUESTION)
      },
    },
    { label: 'Pergunta curta (erro esperado)', run: () => setQuestion('Está bom?') },
    { label: 'Entrar como Rafael (capitão do Loja Comunitária)', run: () => db.set((s) => ({ ...s, session: { userId: 'u6' } })) },
    { label: 'Entrar como Ana (não é capitã)', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' } })) },
    { label: 'Esvaziar as indicações', run: () => db.set((s) => ({ ...s, validationNominations: s.validationNominations.filter((n) => n.captainId !== captainId) })) },
  ])

  if (!squad) return <NotFound />

  const ready = !!pair && !!area && topics.length >= 1 && question.trim().length >= 30

  return (
    <div className="validation-page nominations">
      <PageHeader
        title="Indicações para validação"
        description="Convide alguém do squad para ser validado. Só vai a um validador se a pessoa aceitar."
        parent={{ to: `/app/squads/${squad.slug}`, label: 'Meu squad' }}
      />
      <div className="nominations__layout">
        <Card>
          <CardHeader><h2>Nova indicação</h2></CardHeader>
          {options.length === 0 ? (
            <p className="validation-page__muted">Quando uma entrega de alguém do squad for aceita, você poderá indicar a pessoa aqui.</p>
          ) : (
            <form action={submit} className="validation-page__form">
              <fieldset disabled={pending} className="nominations__fields">
                <Field id="nomination-person" label="Pessoa e entrega aceita">
                  <Combobox id="nomination-person" placeholder="Escolha quem indicar" value={pair}
                    options={options.map((o) => ({ value: `${o.memberId}|${o.delivery.id}`, label: `${name(o.memberId)}: ${o.delivery.title}` }))}
                    onValueChange={setPair} />
                </Field>
                <div className="validation-request__prompt"><h3>Em qual área?</h3></div>
                <RadioCards aria-label="Área da validação" className="nominations__areas" value={area ?? ''} onValueChange={(value) => { setArea(value as ValidationArea); setTopics([]) }}>
                  {VALIDATION_AREAS.map((value) => <RadioCard key={value} value={value} label={labelOf(AREAS, value)} />)}
                </RadioCards>
                <div className="validation-request__prompt"><h3>Onde o validador deve olhar?</h3><p>Escolha de 1 a 3 focos.</p></div>
                {area ? (
                  <ToggleGroup type="multiple" variant="chips" aria-label="Focos" value={topics} onValueChange={setTopics}>
                    {FEEDBACK_TOPICS[area].map((topic) => <ToggleGroupItem key={topic} value={topic} disabled={topics.length >= 3 && !topics.includes(topic)}>{topic}</ToggleGroupItem>)}
                  </ToggleGroup>
                ) : <p className="validation-page__muted">Escolha a área para ver os focos.</p>}
                <Field id="nomination-question" label="O que o validador deve olhar" hint="De 30 a 1000 caracteres. A pessoa lê o mesmo texto antes de aceitar.">
                  <Textarea id="nomination-question" rows={3} maxLength={1000} value={question} onChange={(e) => setQuestion(e.target.value)} />
                </Field>
              </fieldset>
              <p className="validation-page__muted">A pessoa vai ler: “{area ? invitationText(labelOf(AREAS, area)) : 'Quero te indicar para validação em ...'}”</p>
              <FormMessage tone="error">{result}</FormMessage>
              <div className="validation-page__actions">
                <Button type="submit" loading={pending} disabled={!ready}>Enviar convite</Button>
              </div>
            </form>
          )}
        </Card>
        <section className="nominations__list" aria-labelledby="nominations-title">
          <h2 id="nominations-title">Suas indicações ({nominations.length})</h2>
          {nominations.length === 0 ? (
            <p className="validation-page__muted">Nenhuma indicação ainda.</p>
          ) : (
            <ul className="nominations__items">
              {nominations.map((n) => {
                const request = state.validationRequests.find((r) => r.id === n.requestId)
                const validation = state.validations.find((v) => v.requestId === n.requestId && v.status === 'recorded')
                return (
                  <li key={n.id}>
                    <Card className="nominations__item">
                      <CardHeader>
                        <h3 title={name(n.memberId)}>{name(n.memberId)}</h3>
                        {request && n.status === 'accepted'
                          ? <StateChip entity="validation-progress" state={requestProgress(request)} />
                          : <StateChip entity="validation-nomination" state={n.status} />}
                      </CardHeader>
                      <div className="validation-page__chips">
                        <Badge variant="comp">{labelOf(AREAS, n.area)}</Badge>
                        {n.topics.map((t) => <Badge key={t} variant="comp" title={t}>{t}</Badge>)}
                      </div>
                      <p className="validation-page__muted">{n.status === 'declined' ? 'Não aceitou. Nada foi enviado a um validador.' : n.status === 'invited' ? 'Aguardando a resposta da pessoa.' : request && requestProgress(request) === 'awaiting-other-validator' ? 'Aguardando outro validador.' : validation ? '' : 'Aceita. O pedido segue o caminho de qualquer validação.'}</p>
                      {validation && <ValidationRecord validation={validation} showHistory={false} />}
                    </Card>
                  </li>
                )
              })}
            </ul>
          )}
          <Button asChild variant="ghost" size="sm"><Link to="/app/validation">Minhas validações</Link></Button>
        </section>
      </div>
    </div>
  )
}
