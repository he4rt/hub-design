import { ChevronDown, ChevronRight, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { StateChip } from '@/components/state-chip'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { db, newId, useDb, type Validation } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import { evaluationCriterion } from '@/mocks/validation'
import { ValidationHeader } from '@/modules/panel-app/components/validation-header'
import { useAccount } from '@/modules/panel-app/hooks/use-account'
import { cancelValidationRequest } from '../../requests/actions'
import { hasOpenContestation } from '../actions'
import '@/components/validation/validation-page.css'
import './index.css'

function fakeValidation(memberId: string, insufficient: boolean, i = 0): Validation {
  return {
    id: newId(),
    requestId: 'debug',
    memberId,
    validatorId: 'u9',
    validator: { name: 'Diego Ramos', jobTitle: 'Engenheiro de software', company: 'Empresa Exemplo' },
    projectId: 'p1',
    competency: i % 2 ? 'Revisão de código' : 'Comunicação no time',
    context: 'Gerada pelo painel de debug.',
    contribution: 'Atualizou o board e respondeu às revisões no mesmo dia.',
    strengths: [{ text: 'Descrições de PR claras, com o porquê da mudança.', evidenceRef: 'loja-checkout#34' }],
    improvements: [
      {
        text: insufficient ? 'As entregas não mostram revisão de código feita por você.' : 'Respostas às revisões sem link para o commit que corrige.',
        evidenceRef: 'loja-checkout#34',
        suggestion: 'Responda cada comentário com o commit que resolve.',
      },
    ],
    conflictOfInterest: { declared: false, description: '' },
    insufficientEvidence: insufficient,
    status: 'recorded',
    review: null,
    recordedAt: new Date().toISOString(),
    readAt: null,
    published: false,
    publishedAt: null,
    supersedesId: null,
  }
}

/** The member's requests and validations; each one is published or kept private by the member. */
export default function Index() {
  const account = useAccount()
  const state = useDb((s) => s)
  const { run, pending, error } = useActionRunner()
  const memberId = account?.id ?? ''
  const requests = state.validationRequests.filter((r) => r.memberId === memberId && (r.status === 'queued' || r.status === 'offered' || r.status === 'assigned'))
  const validations = state.validations
    .filter((v) => v.memberId === memberId && v.status === 'recorded')
    .sort((a, b) => (b.recordedAt ?? '').localeCompare(a.recordedAt ?? ''))

  useDebugActions('Minhas validações', [
    { label: 'Receber validação', run: () => db.set((s) => ({ ...s, validations: [...s.validations, fakeValidation(memberId, false)] })) },
    {
      label: 'Receber validação com evidência insuficiente',
      run: () => db.set((s) => ({ ...s, validations: [...s.validations, fakeValidation(memberId, true)] })),
    },
    {
      label: 'Gerar 20 validações',
      run: () =>
        db.set((s) => ({ ...s, validations: [...s.validations, ...Array.from({ length: 20 }, (_, i) => fakeValidation(memberId, false, i))] })),
    },
    { label: 'Entrar como Ana', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' } })) },
  ])

  return (
    <div className="validation-page">
      <ValidationHeader
        actions={
          <Button asChild>
            <Link to="/app/validation/requests/create">
              <Plus size={16} aria-hidden />
              Pedir validação
            </Link>
          </Button>
        }
      />

      <Collapsible defaultOpen className="validations">
        <CollapsibleTrigger className="validations__trigger">
          <span className="validations__heading">
            <h2>Recebidas ({validations.length})</h2>
            <span className="validation-page__muted">Validações sobre o seu trabalho nas entregas aceitas.</span>
          </span>
          <ChevronDown size={18} aria-hidden className="validations__chevron" />
        </CollapsibleTrigger>
        <CollapsibleContent className="validations__content">
          {validations.length === 0 ? (
            <p className="validations__empty">Nenhuma validação ainda. Elas chegam aqui, privadas, quando um validador registra.</p>
          ) : (
            <ul className="validations__list">
              {validations.map((v) => (
                <li key={v.id} className="validations__item" data-link>
                  <div className="validations__main">
                    <Link to={`/app/validation/${v.id}`} className="validations__name" title={v.competency}>
                      {v.competency}
                    </Link>
                    <p className="validation-page__muted">
                      Registrada por {v.validator.name} em {formatDate(v.recordedAt)}.
                    </p>
                    {(v.insufficientEvidence || hasOpenContestation(state.contestations, v.id)) && (
                      <span className="validation-page__chips">
                        {v.insufficientEvidence && <StateChip entity="validation" state="insufficient-evidence" />}
                        {hasOpenContestation(state.contestations, v.id) && <StateChip entity="contestation" state="open" />}
                      </span>
                    )}
                  </div>
                  <div className="validations__side">
                    <StateChip
                      entity="validation-publication"
                      state={v.readAt === null ? 'unread' : v.published ? 'published' : 'private'}
                    />
                    <ChevronRight size={18} aria-hidden className="validations__go" />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CollapsibleContent>
      </Collapsible>

      <Collapsible defaultOpen className="validations">
        <CollapsibleTrigger className="validations__trigger">
          <span className="validations__heading">
            <h2>Pedidos ({requests.length})</h2>
            <span className="validation-page__muted">Pedidos que ainda não viraram validação. Validadores são voluntários, sem prazo prometido.</span>
          </span>
          <ChevronDown size={18} aria-hidden className="validations__chevron" />
        </CollapsibleTrigger>
        <CollapsibleContent className="validations__content">
          {requests.length === 0 ? (
            <div className="validations__empty" data-variant="action">
              <p>Nenhum pedido aberto. Peça validação a partir de uma entrega aceita no seu squad.</p>
              <Button asChild variant="secondary">
                <Link to="/app/validation/requests/create">Pedir validação</Link>
              </Button>
            </div>
          ) : (
            <ul className="validations__list">
              {requests.map((r) => (
                <li key={r.id} className="validations__item">
                  <div className="validations__main">
                    <span className="validations__name" title={evaluationCriterion(state, r)?.competency}>
                      {evaluationCriterion(state, r)?.competency}
                    </span>
                    <p className="validation-page__muted">
                      Projeto {state.projects.find((p) => p.id === r.projectId)?.name}, pedido em {formatDate(r.createdAt)}.
                    </p>
                  </div>
                  <div className="validations__side">
                    <StateChip entity="validation-request" state={r.status} />
                    {r.status === 'queued' && (
                      <Button variant="ghost" size="sm" disabled={pending} onClick={() => run(() => cancelValidationRequest(memberId, r.id))}>
                        Cancelar pedido
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CollapsibleContent>
      </Collapsible>
      <FormMessage tone="error">{error}</FormMessage>
    </div>
  )
}
