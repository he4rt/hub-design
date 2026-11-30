import { useActionState, useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card, CardHeader } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { TrailLog, TrailLogItem } from '@/components/ui/trail-log'
import { ValidationRecord } from '@/components/validation/validation-record'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { db, useDb } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { formatDate } from '@/mocks/squads'
import { validationHistory } from '@/mocks/validation'
import { canPublish, contestValidation, hasOpenContestation, markValidationRead, setValidationPublished } from '../actions'
import '@/components/validation/validation-page.css'

const OUTCOME = { open: 'Revisão em andamento', upheld: 'Mantida', corrected: 'Corrigida por um novo registro' } as const

/** One validation whole, the records it corrected, and its contestations. */
export default function Show() {
  const { validation: id } = useParams()
  const state = useDb((s) => s)
  const memberId = state.session?.userId
  const validation = state.validations.find((v) => v.id === id && v.memberId === memberId && v.status === 'recorded')
  const [reason, setReason] = useState('')
  const publication = useActionRunner()
  const unread = validation !== undefined && validation.readAt === null

  // Opening the validation is reading it, as the controller's show would record.
  useEffect(() => {
    if (unread && memberId && id) markValidationRead(memberId, id).catch(() => {})
  }, [unread, memberId, id])

  const [result, submit, pending] = useActionState(async () => {
    try {
      await contestValidation(memberId ?? '', id ?? '', reason)
      setReason('')
      return { tone: 'success' as const, text: 'Contestação aberta. Alguém de fora do caso decide.' }
    } catch (e) {
      return { tone: 'error' as const, text: errorMessage(e) }
    }
  }, null)

  useDebugActions('Validação', [
    { label: 'Preencher motivo de contestação', run: () => setReason('A entrega citada no ponto de melhoria não é minha, é da Júlia.') },
    {
      label: 'Desligar perfil público',
      run: () => db.set((s) => ({ ...s, users: s.users.map((u) => (u.id === memberId ? { ...u, published: false } : u)) })),
    },
  ])

  if (!validation) return <NotFound />

  const history = validationHistory(state.validations, validation, true)
  const contestations = state.contestations.filter((c) => c.validationId === validation.id)
  const project = state.projects.find((p) => p.id === validation.projectId)
  const member = state.users.find((u) => u.id === memberId)
  const publishable = canPublish(member?.published ?? false)
  const employer = validation.validator.jobTitle && validation.validator.company

  return (
    <div className="validation-page">
      <PageHeader
        title={validation.competency}
        actions={
          <Button asChild variant="secondary">
            <Link to="/app/validation">Minhas validações</Link>
          </Button>
        }
      />
      <Card>
        <ValidationRecord validation={validation} projectName={project?.name} showHistory={false} />
      </Card>
      <Card>
        <CardHeader>
          <h2>No seu perfil público</h2>
          <StateChip entity="validation-publication" state={validation.published ? 'published' : 'private'} />
        </CardHeader>
        <p className="validation-page__text">
          {validation.published ? 'Aparece' : 'Publicada, ela aparece'} inteira na aba Validações do seu perfil: competência, projeto,
          contexto, contribuição, pontos fortes e pontos de melhoria, com o nome de {validation.validator.name}
          {employer ? ', o cargo e a empresa.' : '. Sem cargo e empresa, porque o validador não liberou.'} Quem visita vê o que uma pessoa
          de fora do squad observou no seu trabalho. Você pode tirar do perfil quando quiser.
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
        </CardHeader>
        {contestations.length > 0 && (
          <TrailLog>
            {contestations.map((c) => (
              <TrailLogItem
                key={c.id}
                tone={c.status === 'open' ? 'warning' : c.status === 'corrected' ? 'success' : 'past'}
                title={OUTCOME[c.status]}
                meta={`Aberta em ${formatDate(c.createdAt)}.`}
              >
                <p className="validation-page__text">{c.reason}</p>
                {c.decision && <p className="validation-page__muted">Decisão: {c.decision.note}</p>}
              </TrailLogItem>
            ))}
          </TrailLog>
        )}
        {hasOpenContestation(state.contestations, validation.id) ? (
          <p className="validation-page__muted">Enquanto a contestação está aberta, a validação publicada mostra "revisão em andamento".</p>
        ) : (
          <form action={submit} className="validation-page__form">
            <Field id="reason" label="Motivo" hint="Quem decide é alguém de fora do caso, nunca o validador.">
              <Textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)} />
            </Field>
            <FormMessage tone={result?.tone ?? 'success'}>{result?.text}</FormMessage>
            <div className="validation-page__actions">
              <Button type="submit" variant="secondary" loading={pending}>
                Contestar
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  )
}
