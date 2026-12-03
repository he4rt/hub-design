import { ExternalLink, History } from 'lucide-react'
import { useActionState, useState } from 'react'
import { Link } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { StateChip } from '@/components/state-chip'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useNow } from '@/hooks/use-now'
import { INVITE_DAYS, LEVEL_LABELS, OFFER_DAYS, SQUAD_ROLE_LABELS, canResendInvite, criteriaNeeded, formatDate, inviteEndsAt, inviteExpired, offerEndsAt, waitingList } from '@/mocks/squads'
import type { MockDb, SquadApplication } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { acceptApplication, aptness, evidenceLinkLabel, canAccept, canOffer, canWaitlist, declineApplication, FEEDBACK_MIN, offerSeat, releaseInviteSeat, resendInvite, waitlistApplication, type CriterionCheck } from '../actions'
import './application-review.css'

type Result = { tone: 'error' | 'success'; text: string } | null

/**
 * Everything the captain weighs about one applicant: evidence, profile,
 * entry test and past squads, then the decision with its one written
 * feedback. No decision is sent without it, not even an acceptance.
 */
export function ApplicationReview({ state, application, actorId }: { state: MockDb; application: SquadApplication; actorId: string }) {
  const user = state.users.find((u) => u.id === application.userId)
  const project = state.projects.find((p) => p.id === application.projectId)
  const test = state.entryTests.find((t) => t.userId === application.userId)
  const pastSquads = state.memberships.filter((m) => m.userId === application.userId)
  // Earlier applications of the same person to this squad, with the feedback given each time.
  const squadId = project?.squadId
  const earlier = state.applications
    .filter((a) => a.userId === application.userId && a.id !== application.id && a.createdAt < application.createdAt && state.projects.some((p) => p.id === a.projectId && p.squadId === squadId))
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
  const [feedback, setFeedback] = useState('')
  const decided = application.status !== 'pending' && application.status !== 'waitlisted'
  const checking = application.status === 'pending' && !!application.roleId
  // One click per criterion. Without evidence there is nothing to confirm; a decided application keeps its checks.
  const [checks, setChecks] = useState<CriterionCheck[]>(() =>
    application.evidence.flatMap((e) =>
      !e.met ? [{ roleId: e.roleId, criterionId: e.criterionId, confirmed: false }] : e.confirmed != null ? [{ roleId: e.roleId, criterionId: e.criterionId, confirmed: e.confirmed }] : [],
    ),
  )
  const check = (roleId: CriterionCheck['roleId'], criterionId: string) => checks.find((c) => c.roleId === roleId && c.criterionId === criterionId)?.confirmed
  const setCheck = (roleId: CriterionCheck['roleId'], criterionId: string, confirmed: boolean) =>
    setChecks((prev) => [...prev.filter((c) => c.roleId !== roleId || c.criterionId !== criterionId), { roleId, criterionId, confirmed }])
  const apt = checking ? aptness(state, application.id, checks) : true
  const role = project?.roles.find((r) => r.id === application.roleId)
  const confirmedCount = role ? role.criteria.filter((c) => check(role.id, c.id)).length : 0

  const [decisionResult, decide, deciding] = useActionState(async (_: Result, form: FormData): Promise<Result> => {
    try {
      const intent = form.get('intent')
      if (intent === 'accept') await acceptApplication(actorId, application.id, { feedback, checks })
      else if (intent === 'waitlist') await waitlistApplication(actorId, application.id, { feedback, checks })
      else if (intent === 'offer') await offerSeat(actorId, application.id)
      else if (intent === 'resend') await resendInvite(actorId, application.id)
      else if (intent === 'release') await releaseInviteSeat(actorId, application.id)
      else await declineApplication(actorId, application.id, { feedback, checks })
      return null
    } catch (e) {
      return { tone: 'error', text: errorMessage(e) }
    }
  }, null)

  const feedbackReady = feedback.trim().length >= FEEDBACK_MIN
  const now = useNow()
  const expired = inviteExpired(application, now)
  const resendable = canResendInvite(application, now)
  const acceptable = canAccept(state, application.id)
  const waitlistable = canWaitlist(state, application.id)
  const offerable = canOffer(state, application.id)
  const position = waitingList(state, application.projectId).findIndex((a) => a.id === application.id) + 1

  const level = user?.startingPoint ? LEVEL_LABELS[user.startingPoint] : null
  const languages = user?.languages.join(', ')

  return (
    <div className="application-review">
      <header className="squad-page__row">
        <div className="application-review__who">
          <h2 className="application-review__name" title={user?.name}>
            {user?.name}
          </h2>
          {(level || languages) && (
            <p className="squad-page__muted">
              {[level && `Ponto de partida: ${level}.`, languages && `Linguagens: ${languages}.`].filter(Boolean).join(' ')}
            </p>
          )}
        </div>
        {user?.published && (
          <Button asChild variant="secondary" size="sm">
            <Link to={`/members/${user.username}`} target="_blank">
              Ver perfil
            </Link>
          </Button>
        )}
      </header>

      {earlier.map((a) => (
        <Callout key={a.id} variant="warning" icon={<History size={16} aria-hidden />} className="application-review__earlier">
          <p>
            Já se candidatou a {state.projects.find((p) => p.id === a.projectId)?.name ?? 'outro projeto'} em {formatDate(a.createdAt)}: <StateChip entity="application" state={a.status} />
          </p>
          {a.decision ? (
            <p className="application-review__earlier-feedback">Retorno dado: {a.decision.feedback}</p>
          ) : (
            <p>Sem retorno escrito naquela vez.</p>
          )}
        </Callout>
      ))}

      {application.roleId ? (
        <>
          {role && (
            <section className="application-review__section" aria-labelledby={`criteria-${role.id}`}>
              <div className="application-review__section-head">
                <h3 id={`criteria-${role.id}`}>Critérios de {SQUAD_ROLE_LABELS[role.id]}</h3>
                <p className="application-review__caption application-review__num">
                  {confirmedCount} de {role.criteria.length} conferidos. Apta com {criteriaNeeded(role)}.
                </p>
              </div>
              <ul className="application-review__criteria">
                {role.criteria.map((c) => {
                  const e = application.evidence.find((x) => x.roleId === role.id && x.criterionId === c.id)
                  const verdict = check(role.id, c.id)
                  return (
                    <li key={c.id} className="application-review__criterion">
                      <div className="application-review__criterion-body">
                        <p className="application-review__criterion-title">{c.text}</p>
                        {c.topic && <Badge variant="comp">{c.topic}</Badge>}
                        {e?.met ? (
                          <div className="application-review__evidence">
                            {e.url && <EvidenceLink url={e.url} />}
                            <p>{e.text}</p>
                          </div>
                        ) : (
                          <p className="application-review__caption">A pessoa ainda não tem esta evidência.</p>
                        )}
                      </div>
                      <div className="application-review__verdict">
                        {checking && e?.met ? (
                          <ToggleGroup
                            type="single"
                            aria-label={`Conferir: ${c.text}`}
                            value={verdict === undefined ? '' : verdict ? 'yes' : 'no'}
                            onValueChange={(v) => v && setCheck(role.id, c.id, v === 'yes')}
                          >
                            <ToggleGroupItem value="yes">Confere</ToggleGroupItem>
                            <ToggleGroupItem value="no">Não confere</ToggleGroupItem>
                          </ToggleGroup>
                        ) : checking ? (
                          <Badge variant="neutral">Sem evidência</Badge>
                        ) : (
                          e?.confirmed != null && <Badge variant={e.confirmed ? 'success' : 'neutral'}>{e.confirmed ? 'Confere' : 'Não confere'}</Badge>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}
          {application.answers.length > 0 && (
            <section className="application-review__section" aria-labelledby="questions-title">
              <div className="application-review__section-head">
                <div>
                  <h3 id="questions-title">Perguntas do capitão</h3>
                  <p className="application-review__caption">Não contam para ser apta ou apto.</p>
                </div>
              </div>
              <dl className="application-review__questions">
                {project?.applicationQuestions.map((q) => {
                  const answer = application.answers.find((x) => x.questionId === q.id)?.answer
                  return answer ? (
                    <div key={q.id}>
                      <dt>{q.text}</dt>
                      <dd>{answer}</dd>
                    </div>
                  ) : null
                })}
              </dl>
            </section>
          )}
        </>
      ) : (
        <section className="application-review__section" aria-labelledby={`answers-${application.id}`}>
          <div className="application-review__section-head">
            <h3 id={`answers-${application.id}`}>Respostas</h3>
          </div>
          <dl className="application-review__questions">
            {project?.applicationQuestions.map((q) => (
              <div key={q.id}>
                <dt>{q.text}</dt>
                <dd>{application.answers.find((a) => a.questionId === q.id)?.answer || 'Sem resposta.'}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="application-review__section" aria-labelledby={`trajectory-${application.id}`}>
        <div className="application-review__section-head">
          <h3 id={`trajectory-${application.id}`}>Trajetória no Hub</h3>
        </div>
        <dl className="application-review__questions">
          <div>
            <dt>Teste de entrada</dt>
            <dd>
              {test ? (
                <span className="application-review__test">
                  <EvidenceLink url={test.pullRequest.url} label={`${test.pullRequest.repository}#${test.pullRequest.number}`} />
                  <span className="application-review__caption">{test.approvedAt ? `Merged em ${formatDate(test.approvedAt)}.` : 'Ainda sem merge.'}</span>
                </span>
              ) : (
                'Teste de entrada não encontrado.'
              )}
            </dd>
          </div>
          <div>
            <dt>Squads anteriores</dt>
            <dd>{pastSquads.length === 0 ? 'Primeiro squad.' : `${pastSquads.map((m) => state.squads.find((s) => s.id === m.squadId)?.name).join(', ')}.`}</dd>
          </div>
          {user?.bio && (
            <div>
              <dt>Bio</dt>
              <dd>{user.bio}</dd>
            </div>
          )}
        </dl>
      </section>

      {decided ? (
        <form action={decide} className="application-review__form">
          <h3>Decisão</h3>
          {expired ? (
            <div className="application-review__state">
              <p className="application-review__state-title">O convite do GitHub venceu</p>
              <p className="squad-page__muted squad-page__num">
                Aceita em {formatDate(application.decision?.decidedAt ?? application.createdAt)}. O convite venceu em {formatDate(inviteEndsAt(application.invitedAt ?? application.createdAt))} sem ser aceito.
              </p>
            </div>
          ) : (
            <div className="squad-page__chips">
              <StateChip entity="application" state={application.status} />
              <span className="squad-page__muted squad-page__num">
                {application.status === 'offered' && application.offeredAt &&
                  `Lugar reservado até ${formatDate(offerEndsAt(application.offeredAt))}, esperando a pessoa confirmar.`}
                {application.status === 'accepted' &&
                  (application.githubInvite !== 'pending'
                    ? 'Já está no squad.'
                    : application.invitedAt
                      ? `Convite do GitHub pendente. Lugar reservado até ${formatDate(inviteEndsAt(application.invitedAt))}.`
                      : 'Convite do GitHub pendente.')}
                {application.status === 'invite-expired' && 'O convite do GitHub não foi aceito, e o lugar ficou livre.'}
              </span>
            </div>
          )}
          {expired && (
            <>
              <div className="squad-page__actions">
                {resendable && (
                  <Button type="submit" name="intent" value="resend" loading={deciding}>
                    Reenviar o convite
                  </Button>
                )}
                <Button type="submit" name="intent" value="release" variant="secondary" disabled={deciding}>
                  Liberar o lugar
                </Button>
              </div>
              <p className="squad-page__muted">
                {resendable ? `Reenviar reserva o lugar por mais ${INVITE_DAYS} dias. Liberar passa o lugar para a lista de espera.` : 'Já reenviado uma vez. Liberar passa o lugar para a lista de espera.'}
              </p>
              <FormMessage tone="error">{decisionResult?.text}</FormMessage>
            </>
          )}
          {application.decision && <SentFeedback decision={application.decision} />}
        </form>
      ) : application.status === 'waitlisted' ? (
        <form action={decide} className="application-review__form">
          <h3>Decisão</h3>
          {application.decision && <SentFeedback decision={application.decision} />}
          <div className="squad-page__actions">
            <Button type="submit" name="intent" value="offer" loading={deciding} disabled={!offerable}>
              Oferecer o lugar
            </Button>
            <span className="squad-page__muted squad-page__num">
              {offerable
                ? `${position}ª na lista de espera. A pessoa tem ${OFFER_DAYS} dias para confirmar.`
                : `${position}ª na lista de espera. O lugar vai para ela quando abrir.`}
            </span>
          </div>
          <FormMessage tone="error">{decisionResult?.text}</FormMessage>
        </form>
      ) : (
        <form action={decide} className="application-review__form">
          <h3>Decisão</h3>
          <Field
            id="feedback"
            label="Retorno"
            required
            hint={
              <span className="squad-page__num">
                A pessoa lê, seja qual for a decisão. {feedback.trim().length}/{FEEDBACK_MIN}
              </span>
            }
          >
            <Textarea
              id="feedback"
              value={feedback}
              placeholder="O que ela já atende, o que faltou e o que fortalecer. Fale do que observou, não da pessoa."
              onChange={(e) => setFeedback(e.target.value)}
            />
          </Field>
          {checking && (
            <p className="squad-page__muted squad-page__num">
              {apt === null
                ? 'Confira cada critério para decidir.'
                : apt
                  ? acceptable
                    ? 'Atende aos critérios: aceite com o retorno.'
                    : 'Atende aos critérios, mas não há lugar livre: ela vai para a lista de espera. Faltou lugar, não algo nela.'
                  : 'Ainda não atende aos critérios: recuse com o retorno, dizendo o que faltou.'}
            </p>
          )}
          <FormMessage tone="error">{decisionResult?.text}</FormMessage>
          <div className="squad-page__actions">
            {acceptable ? (
              <Button type="submit" name="intent" value="accept" loading={deciding} disabled={!feedbackReady || apt !== true}>
                Aceitar e dar acesso ao repositório
              </Button>
            ) : (
              <Button type="submit" name="intent" value="waitlist" loading={deciding} disabled={!waitlistable || !feedbackReady || apt !== true}>
                Pôr na lista de espera
              </Button>
            )}
            <Button type="submit" name="intent" value="decline" variant="danger" disabled={!feedbackReady || deciding || (checking && apt !== false)}>
              Recusar
            </Button>
          </div>
          {!checking && !acceptable && <p className="squad-page__muted">Sem lugar livre. Apta, ela espera na fila; faltou lugar, não algo nela.</p>}
        </form>
      )}
    </div>
  )
}

function SentFeedback({ decision }: { decision: NonNullable<SquadApplication['decision']> }) {
  return (
    <Card variant="inset">
      <p className="squad-page__muted">Retorno enviado em {formatDate(decision.decidedAt)}</p>
      <p className="squad-page__text application-review__feedback">{decision.feedback}</p>
    </Card>
  )
}

/** The link the applicant gave; a GitHub one reads as `repo#41`, in mono. */
function EvidenceLink({ url, label: text }: { url: string; label?: string }) {
  const label = text ? { text, github: true } : evidenceLinkLabel(url)
  return (
    <a href={url} target="_blank" rel="noreferrer" title={url} className="application-review__link" data-github={label.github || undefined}>
      <span>{label.text}</span>
      <ExternalLink size={14} aria-hidden />
    </a>
  )
}
