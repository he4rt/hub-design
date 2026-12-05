import { Box, CircleHelp, Code2, Database, Layers, LayoutTemplate, Smartphone, Target } from 'lucide-react'
import { useActionState, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Combobox } from '@/components/ui/combobox'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useDebugActions } from '@/debug/use-debug-actions'
import { AREAS, labelOf } from '@/lib/member-profile'
import { FlowStepper } from '@/modules/panel-app/components/flow-stepper'
import { FEEDBACK_TOPICS } from '@/lib/feedback-topics'
import { CONTRIBUTION_KINDS, requestBriefError } from '@/modules/panel-app/lib/validation-request'
import { db, useDb, type ValidationArea, type ValidationRequestBrief } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { GITHUB_REQUIRED, githubHandle, projectValidationAreas } from '@/mocks/squads'
import { VALIDATION_AREAS } from '@/mocks/validation'
import { DELIVERY_AREA_REFUSAL, deliveryAreaUsed, improvableValidation, improvementPrError, nominationDuplicateMessage, openNomination } from '@/mocks/validation-nominations'
import { projectRequestOpen, requestValidation, validatableDeliveries } from '../actions'
import '@/components/validation/validation-page.css'
import './create.css'

const AREA_ICONS = { 'front-end': LayoutTemplate, 'back-end': Database, mobile: Smartphone }
const AREA_DESCRIPTIONS = { 'front-end': 'Interfaces para a web', 'back-end': 'Serviços, APIs e dados', mobile: 'Aplicativos móveis' }
const EMPTY_BRIEF: ValidationRequestBrief = { contributionKinds: [], contribution: '', area: 'front-end', topics: [], question: '', reference: '' }
const STEPS = ['Sua contribuição', 'Foco da validação', 'Sua dúvida']

export default function Create() {
  const memberId = useDb((s) => s.session?.userId ?? '')
  return <RequestForm key={memberId} memberId={memberId} />
}

function RequestForm({ memberId }: { memberId: string }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const state = useDb((s) => s)
  const squad = state.squads.find((s) => s.slug === params.get('squad'))
  const deliveries = validatableDeliveries(state, memberId).filter(
    (d) => !squad || state.projects.find((p) => p.id === d.projectId)?.squadId === squad.id,
  )
  const [deliveryId, setDeliveryId] = useState<string | null>(null)
  const [brief, setBrief] = useState(EMPTY_BRIEF)
  const [area, setArea] = useState<ValidationArea | null>(null)
  const [step, setStep] = useState(1)
  const [prUrl, setPrUrl] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const delivery = deliveries.find((d) => d.id === deliveryId)
  const project = state.projects.find((p) => p.id === delivery?.projectId)
  const blocked = !!delivery && projectRequestOpen(state, memberId, delivery.projectId)
  // 04/12: one validation per delivery and area (a new delivery, or this one marked as the improvement of the last);
  // and the captain's open nomination in the same area is shown, never duplicated.
  const nomination = area ? openNomination(state, memberId, area) : undefined
  const used = !!delivery && !!area && deliveryAreaUsed(state, memberId, delivery.id, area)
  const previous = delivery && area ? improvableValidation(state, memberId, delivery.id, area) : undefined
  const improvementReady = !used || (!!previous && !improvementPrError(prUrl))
  const ready = !!delivery && !!area && !blocked && !nomination && improvementReady && !requestBriefError(brief)
  const contributionReady = !!delivery && !blocked && brief.contributionKinds.length > 0 && brief.contribution.trim().length >= 20 && brief.contribution.trim().length <= 600
  const focusReady = !!area && !nomination && brief.topics.length >= 1 && brief.topics.length <= 3
  const furthest = contributionReady ? (focusReady ? 3 : 2) : 1
  const stepReady = step === 1 ? contributionReady : step === 2 ? contributionReady && focusReady : ready

  function goToStep(next: number) {
    setStep(next)
    requestAnimationFrame(() => heading.current?.focus())
  }

  const [result, submit, pending] = useActionState(async () => {
    try {
      await requestValidation(memberId, { deliveryIds: deliveryId ? [deliveryId] : [], brief, improvement: used ? { prUrl } : null })
      navigate('/app/validation')
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)

  useDebugActions('Pedir validação', [
    {
      label: 'Preencher pedido válido',
      run: () => {
        setDeliveryId(deliveries.find((d) => !projectRequestOpen(state, memberId, d.projectId))?.id ?? deliveries[0]?.id ?? null)
        setArea('back-end')
        setBrief({ contributionKinds: ['logic', 'tests'], contribution: 'Implementei o cálculo de frete e os testes para CEP inválido.', area: 'back-end', topics: ['Regras de negócio', 'Testes'], question: 'O tratamento de CEP inválido cobre os casos de borda? Gostaria de entender quais cenários de teste faltam.', reference: 'PR da entrega, função de cálculo e testes de CEP.' })
      },
    },
    { label: 'Pedir de novo na mesma entrega e área (erro esperado)', description: 'Escolhe a primeira entrega já validada e sem PR da melhoria.', run: () => { const v = state.validations.find((x) => x.memberId === memberId && x.status === 'recorded'); const r = state.validationRequests.find((x) => x.id === v?.requestId); if (r?.brief) { setDeliveryId(r.deliveryIds[0]); setArea(r.brief.area); setBrief({ ...r.brief, topics: r.brief.topics }); setPrUrl('') } } },
    { label: 'Dúvida curta (não envia)', run: () => setBrief((b) => ({ ...b, question: 'Está bom?' })) },
    { label: 'Entrar como Ana (entrega aceita)', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' } })) },
    { label: 'Sem GitHub vinculado (pedido recusado)', description: 'Tira o GitHub da conta atual.', run: () => db.set((s) => ({ ...s, users: s.users.map((u) => (u.id === memberId ? { ...u, linkedAccounts: u.linkedAccounts.filter((a) => a.provider !== 'github') } : u)) })) },
    { label: 'Entrar como Gustavo (sem entregas)', run: () => db.set((s) => ({ ...s, session: { userId: 'u11' } })) },
  ])

  return (
    <div className="validation-page validation-request">
      <PageHeader title="Pedir validação" description="Mostre sua contribuição e a dúvida que você quer aprofundar." parent={{ to: '/app/validation', label: 'Minhas validações' }} />
      {!githubHandle(state.users.find((u) => u.id === memberId)) ? (
        <Card>
          <h2>Vincule o GitHub para pedir validação</h2>
          <p>{GITHUB_REQUIRED.validationRequest} O validador lê o seu trabalho nas evidências da entrega, que vêm do GitHub.</p>
          <Button asChild><Link to="/app/settings/profile#linked-accounts">Vincular o GitHub</Link></Button>
        </Card>
      ) : deliveries.length === 0 ? (
        <Card>
          <h2>Nenhuma entrega disponível</h2>
          <p>Suas entregas aparecem aqui quando forem aceitas pelo capitão e tiverem seu crédito.</p>
          <Button asChild variant="secondary"><Link to="/app/squads">Ver squads</Link></Button>
        </Card>
      ) : (
        <div className="validation-request__layout">
          <Card>
            <form action={submit} className="validation-request__form" onSubmit={(event) => {
              if (step < 3) {
                event.preventDefault()
                if (stepReady) goToStep(step + 1)
              } else if (!ready) event.preventDefault()
            }}>
              <fieldset disabled={pending} className="validation-request__navigation">
                <FlowStepper steps={STEPS} step={step} furthest={furthest} open label="Etapas do pedido" onSelect={goToStep} />
              </fieldset>
              <div className="validation-request__stage" key={step}>
                <h2 ref={heading} tabIndex={-1} className="validation-request__heading">{STEPS[step - 1]}</h2>
              {step === 1 && <fieldset disabled={pending} className="validation-request__section" aria-label="Sua contribuição">
                <Field id="request-delivery" label="Entrega aceita">
                  <Combobox id="request-delivery" placeholder="Selecione uma entrega" value={deliveryId}
                    options={deliveries.map((d) => ({ value: d.id, label: `${d.title} — ${state.projects.find((p) => p.id === d.projectId)?.name}` }))}
                    onValueChange={(id) => { if (id !== deliveryId) { setDeliveryId(id); setBrief(EMPTY_BRIEF); setArea(null) } }} />
                </Field>
                <FormMessage tone="error">{blocked && <>Este projeto já tem um pedido ou uma contestação em andamento. <Link to="/app/validation">Acompanhar pedido</Link></>}</FormMessage>
                <div className="validation-request__prompt"><h3>Em qual parte você participou?</h3><p>Marque sua participação, não a entrega inteira do squad.</p></div>
                <div className="validation-request__contributions" role="group" aria-label="Sua participação">
                  {CONTRIBUTION_KINDS.map((kind) => (
                    <label key={kind.value} className="validation-request__choice" data-checked={brief.contributionKinds.includes(kind.value)}>
                      <Checkbox checked={brief.contributionKinds.includes(kind.value)} onCheckedChange={(checked) => setBrief((b) => ({ ...b, contributionKinds: checked ? [...b.contributionKinds, kind.value] : b.contributionKinds.filter((k) => k !== kind.value) }))} />
                      <span><strong>{kind.label}</strong><small>{kind.description}</small></span>
                    </label>
                  ))}
                </div>
                <Field id="request-contribution" label="Conte qual parte foi sua" hint="De 20 a 600 caracteres. Separe sua contribuição da do time.">
                  <Textarea id="request-contribution" required minLength={20} maxLength={600} rows={3} value={brief.contribution} onChange={(e) => setBrief((b) => ({ ...b, contribution: e.target.value }))} placeholder="Ex.: criei o formulário de checkout e os testes de validação dos campos." />
                </Field>
              </fieldset>}

              {step === 2 && <fieldset disabled={pending} className="validation-request__section" aria-label="Foco da validação">
                <div className="validation-request__prompt"><h3>Em qual área você quer feedback?</h3><p>O pedido vai para um validador habilitado nessa especialidade.</p></div>
                <RadioCards className="validation-request__areas" aria-label="Área do feedback" value={area ?? ''} onValueChange={(value) => {
                  setArea(value as ValidationArea)
                  setBrief((b) => ({ ...b, area: value as ValidationArea, topics: [] }))
                }}>
                  {VALIDATION_AREAS.filter((value) => projectValidationAreas(state, project?.id).includes(value)).map((value) => {
                    const Icon = AREA_ICONS[value]
                    return <RadioCard key={value} value={value} disabled={pending} label={<><Icon size={18} aria-hidden />{labelOf(AREAS, value)}</>} description={AREA_DESCRIPTIONS[value]} />
                  })}
                </RadioCards>
                <FormMessage tone="error">{nomination && <>{nominationDuplicateMessage(nomination)} <Link to="/app/validation">Ver indicação</Link></>}</FormMessage>
                <div className="validation-request__prompt"><h3>Quais pontos merecem atenção?</h3><p>Escolha de 1 a 3 focos.</p></div>
                <div className="validation-request__topics">
                  {area ? (
                    <ToggleGroup type="multiple" variant="chips" aria-label="Focos do feedback" disabled={pending} value={brief.topics} onValueChange={(topics) => setBrief((b) => ({ ...b, topics }))}>
                      {FEEDBACK_TOPICS[area].map((topic) => <ToggleGroupItem key={topic} value={topic} disabled={pending || (brief.topics.length >= 3 && !brief.topics.includes(topic))}>{topic}</ToggleGroupItem>)}
                    </ToggleGroup>
                  ) : <p className="validation-page__muted">Escolha a área acima para ver os focos disponíveis.</p>}
                </div>
              </fieldset>}

              {step === 3 && <fieldset disabled={pending} className="validation-request__section" aria-label="Sua dúvida">
                {used && (
                  <Field id="request-improvement" label="Link do PR que mostra a melhoria" hint={previous ? 'Esta entrega já teve uma validação nesta área. Marque este pedido como a melhoria da anterior, com o PR. O Hub não confere o PR.' : DELIVERY_AREA_REFUSAL}>
                    <Input id="request-improvement" type="url" inputMode="url" required={!!previous} value={prUrl} onChange={(e) => setPrUrl(e.target.value)} placeholder="https://github.com/he4rt/projeto/pull/42" />
                  </Field>
                )}
                <Field id="request-question" label="O que você gostaria de entender melhor?" hint="De 30 a 1000 caracteres. Uma dúvida concreta ajuda a orientar o retorno.">
                  <Textarea id="request-question" required minLength={30} maxLength={1000} rows={4} value={brief.question} onChange={(e) => setBrief((b) => ({ ...b, question: e.target.value }))} placeholder="Ex.: o estado do formulário deveria ficar no componente pai? Tenho dúvida sobre como evitar a duplicação entre os campos." />
                </Field>
                <Field id="request-reference" label="Trecho para olhar (opcional)" hint="Arquivo, componente, tela ou link específico. As evidências da entrega já acompanham o pedido.">
                  <Textarea id="request-reference" rows={2} maxLength={300} value={brief.reference} onChange={(e) => setBrief((b) => ({ ...b, reference: e.target.value }))} placeholder="Ex.: CheckoutForm.tsx, função handleSubmit" />
                </Field>
              </fieldset>}
              </div>
              <footer className="validation-request__footer">
                <FormMessage tone="error">{step === 3 && result}</FormMessage>
                <div className="validation-request__actions">
                  <span className="validation-request__counter">{step} de {STEPS.length}</span>
                  {step > 1 && <Button type="button" variant="secondary" disabled={pending} onClick={() => goToStep(step - 1)}>Voltar</Button>}
                  <Button type="submit" loading={pending} disabled={!stepReady || pending}>{step === 3 ? 'Enviar pedido' : 'Continuar'}</Button>
                </div>
              </footer>
            </form>
          </Card>

          <aside className="validation-request__aside">
            <Card>
              <CardHeader><h2><Code2 size={18} aria-hidden /> Resumo do pedido</h2></CardHeader>
              <dl className="validation-request__summary">
                <div><dt><Box size={16} aria-hidden />Entrega</dt><dd>{delivery ? <><strong>{delivery.title}</strong><span>{project?.name}</span><p className="validation-request__excerpt" title={delivery.credits.find((c) => c.userId === memberId)?.part}>Seu crédito: {delivery.credits.find((c) => c.userId === memberId)?.part}</p></> : 'Selecione uma entrega'}</dd></div>
                <div><dt><Layers size={16} aria-hidden />Sua participação</dt><dd>{brief.contributionKinds.length ? CONTRIBUTION_KINDS.filter((k) => brief.contributionKinds.includes(k.value)).map((k) => k.label).join(', ') : 'Ainda não informada'}{brief.contribution && <p className="validation-request__excerpt" title={brief.contribution}>{brief.contribution}</p>}</dd></div>
                <div><dt><Target size={16} aria-hidden />Foco da validação</dt><dd>{area ? <><strong>{labelOf(AREAS, area)}</strong><span>{brief.topics.length ? brief.topics.join(', ') : 'Escolha os pontos de atenção'}</span></> : 'Ainda não definido'}</dd></div>
                <div><dt><CircleHelp size={16} aria-hidden />Sua dúvida</dt><dd><p className="validation-request__excerpt" title={brief.question || undefined}>{brief.question || 'Ainda não informada'}</p>{brief.reference && <p className="validation-request__excerpt" title={brief.reference}>Onde olhar: {brief.reference}</p>}</dd></div>
              </dl>
              {delivery && <div className="validation-request__evidence"><p>As evidências da entrega acompanham o pedido.</p><ul>{delivery.evidence.map((e) => <li key={e.ref}><a className="validation-page__mono" href={e.url} target="_blank" rel="noreferrer">{e.ref}</a></li>)}</ul></div>}
            </Card>
            <Card variant="inset">
              <CardHeader><h2>Como funciona?</h2></CardHeader>
              <p>Um validador da área analisa seu trabalho a partir da dúvida que você indicar.</p>
              <p className="validation-page__muted">Um pedido aberto por projeto. O retorno é privado; você decide se quer publicar.</p>
              {step === 3 && <p className="validation-page__muted">O retorno trata deste trabalho, não avalia você como profissional nem recomenda contratação. O validador fala por si.</p>}
            </Card>
          </aside>
        </div>
      )}
    </div>
  )
}
