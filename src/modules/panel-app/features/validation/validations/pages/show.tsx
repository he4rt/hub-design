import { useEffect } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card, CardHeader } from '@/components/ui/card'
import { TrailLog, TrailLogItem } from '@/components/ui/trail-log'
import { ValidationRecord } from '@/components/validation/validation-record'
import { RequestBrief } from '@/modules/panel-app/components/request-brief'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { db, useDb, type Contestation, type MockDb } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import { nextContestationRound, validationHistory } from '@/mocks/validation'
import { canPublish, markValidationRead, setValidationPublished } from '../actions'
import { ContestDialog } from '../components/contest-dialog'
import '@/components/validation/validation-page.css'
import './show.css'

/** Where a contestation stands, in the member's words. */
function contestationStatus(state: MockDb, c: Contestation): { tone: 'warning' | 'success' | 'past'; title: string } {
  if (c.status === 'answered') return { tone: 'success', title: 'Respondida com um novo registro' }
  if (c.status === 'upheld') return { tone: 'past', title: 'A staff manteve o registro' }
  if (c.status === 'corrected') return { tone: 'success', title: 'A staff enviou para outro validador' }
  if (c.round === 2) return { tone: 'warning', title: 'Com a staff para a decisão final' }
  const request = state.validationRequests.find((r) => r.supersedesId === c.validationId && r.status !== 'cancelled')
  if (request && (request.status === 'offered' || request.status === 'assigned')) return { tone: 'warning', title: 'Em nova avaliação por um validador' }
  return { tone: 'warning', title: 'Na fila para nova avaliação' }
}

/** One validation whole, the records it corrected, and its contestations. */
export default function Show() {
  const { validation: id } = useParams()
  const state = useDb((s) => s)
  const memberId = state.session?.userId
  const validation = state.validations.find((v) => v.id === id && v.memberId === memberId && v.status === 'recorded')
  const publication = useActionRunner()
  const unread = validation !== undefined && validation.readAt === null

  // Opening the validation is reading it, as the controller's show would record.
  useEffect(() => {
    if (unread && memberId && id) markValidationRead(memberId, id).catch(() => {})
  }, [unread, memberId, id])

  useDebugActions('Validação', [
    {
      label: 'Desligar perfil público',
      run: () => db.set((s) => ({ ...s, users: s.users.map((u) => (u.id === memberId ? { ...u, published: false } : u)) })),
    },
  ])

  if (!validation) return <NotFound />

  const history = validationHistory(state.validations, validation, true)
  // The whole chain: what was contested before this record, and what is contested now.
  const chain = new Set([validation.id, ...history.map((v) => v.id)])
  const contestations = state.contestations.filter((c) => chain.has(c.validationId)).sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  const open = state.contestations.some((c) => c.validationId === validation.id && c.status === 'open')
  const replaced = state.validations.some((v) => v.supersedesId === validation.id && v.status === 'recorded')
  const round = replaced || state.contestations.some((c) => c.validationId === validation.id) ? null : nextContestationRound(state, validation.id)
  const project = state.projects.find((p) => p.id === validation.projectId)
  const member = state.users.find((u) => u.id === memberId)
  const publishable = canPublish(member?.published ?? false)
  const brief = state.validationRequests.find((r) => r.id === validation.requestId)?.brief

  return (
    <div className="validation-page received-validation">
      <PageHeader
        title="Avaliação recebida"
        description={project?.name}
        actions={
          <Button asChild variant="secondary">
            <Link to="/app/validation">Minhas validações</Link>
          </Button>
        }
      />
      <div className="received-validation__reading" data-has-brief={!!brief}>
        <Card className="received-validation__feedback">
          <CardHeader><h2>Retorno do validador</h2></CardHeader>
          <ValidationRecord validation={validation} showHistory={false} />
        </Card>
        {brief && <aside className="received-validation__request"><RequestBrief brief={brief} title="Seu pedido" /></aside>}
      </div>
      <Card>
        <CardHeader>
          <h2>No seu perfil público</h2>
          <StateChip entity="validation-publication" state={validation.published ? 'published' : 'private'} />
        </CardHeader>
        <p className="validation-page__text">
          {validation.published ? 'O retorno completo está no seu perfil.' : 'Este retorno fica privado até você decidir publicar.'}
          {' '}A publicação inclui a resposta, as observações e as orientações do validador. Seu pedido continua privado.
        </p>
        {!publishable && !validation.published && (
          <Callout icon={<ShieldCheck size={16} aria-hidden />}>
            Publicar só com o perfil ligado. <Link to="/app/settings/profile">Ligue o perfil público</Link> para mostrar validações.
          </Callout>
        )}
        <FormMessage tone={publication.error ? 'error' : 'success'}>{publication.error ?? publication.success}</FormMessage>
        <div className="validation-page__actions">
          {validation.published ? (
            <>
              <Button
                variant="secondary"
                loading={publication.pending}
                onClick={() => publication.run(() => setValidationPublished(memberId ?? '', validation.id, false), 'Agora ela é privada.')}
              >
                Tirar do perfil
              </Button>
              {member && (
                <Button asChild variant="ghost">
                  <Link to={`/members/${member.username}?aba=validacoes`}>Ver no perfil</Link>
                </Button>
              )}
            </>
          ) : (
            <Button
              loading={publication.pending}
              disabled={!publishable || validation.readAt === null}
              onClick={() => publication.run(() => setValidationPublished(memberId ?? '', validation.id, true), 'Publicada no seu perfil.')}
            >
              Publicar no perfil
            </Button>
          )}
        </div>
      </Card>
      {history.map((previous) => (
        <Card key={previous.id}>
          <CardHeader>
            <h2>Registro anterior</h2>
          </CardHeader>
          <p className="validation-page__muted">Esta validação corrige a anterior, que continua visível.</p>
          <ValidationRecord validation={previous} projectName={project?.name} showHistory={false} />
        </Card>
      ))}
      <Card>
        <CardHeader>
          <h2>Contestação</h2>
          {round && !open && <ContestDialog validation={validation} round={round} memberId={memberId ?? ''} />}
        </CardHeader>
        {contestations.length > 0 && (
          <TrailLog>
            {contestations.map((c) => {
              const status = contestationStatus(state, c)
              return (
                <TrailLogItem key={c.id} tone={status.tone} title={status.title} meta={`${c.round === 2 ? 'Segunda contestação' : 'Primeira contestação'}, aberta em ${formatDate(c.createdAt)}.`}>
                  {c.points.length > 0 && (
                    <ul className="validation-page__list">
                      {c.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  )}
                  <p className="validation-page__text">{c.reason}</p>
                  {c.decision?.note && <p className="validation-page__muted">Decisão: {c.decision.note}</p>}
                </TrailLogItem>
              )
            })}
          </TrailLog>
        )}
        <p className="validation-page__muted">
          {open
            ? 'Enquanto a contestação está aberta, a validação publicada mostra "revisão em andamento".'
            : round === 1
              ? 'Discorda de algum ponto? Conteste uma vez com um validador; se ainda discordar do novo registro, a staff decide.'
              : round === 2
                ? 'Se ainda discordar, a staff decide se mantém este registro ou envia para outro validador. A decisão é final.'
                : replaced
                  ? 'Esta validação foi substituída por um novo registro.'
                  : 'Esta validação já passou pelas duas rodadas de contestação.'}
        </p>
      </Card>
    </div>
  )
}
