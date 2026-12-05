import { ExternalLink } from 'lucide-react'
import { useActionState, useState } from 'react'
import { Link } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { StateChip } from '@/components/state-chip'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar } from '@/components/ui/avatar'
import { Card } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { AREAS } from '@/lib/member-profile'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useNow } from '@/hooks/use-now'
import { CriterionKind } from '@/components/squads/criterion-kind'
import { PROJECT_ENDED_REASON_TEXT, LEVEL_LABELS, SQUAD_ROLE_LABELS, aptRuleText, canResendInvite, essentialCriteria, formatDate, inviteEndsAt, inviteExpired, offerEndsAt, ruleValue, waitingList } from '@/mocks/squads'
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
  const missingEssential = !!role && essentialCriteria(role).some((c) => check(role.id, c.id) !== true)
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
  const areas = (user?.areas ?? []).map((a) => AREAS.find((x) => x.value === a)?.label ?? a)
  const github = user?.linkedAccounts?.find((l) => l.provider === 'github')?.handle
  const squadName = (id: string) => state.squads.find((s) => s.id === id)?.name ?? 'Squad'
  const currentSquads = [...new Set(pastSquads.filter((m) => !m.leftAt).map((m) => squadName(m.squadId)))]
  const previousSquads = [...new Set(pastSquads.filter((m) => m.leftAt).map((m) => squadName(m.squadId)))].filter((n) => !currentSquads.includes(n))
  const validations = state.validations.filter((v) => v.memberId === application.userId && v.status === 'recorded' && v.published).length
  const answered = (project?.applicationQuestions ?? []).flatMap((q) => {
    const answer = application.answers.find((x) => x.questionId === q.id)?.answer
    return application.roleId && !answer ? [] : [{ id: q.id, question: q.text, answer: answer || 'Sem resposta.' }]
  })

  return (
    <div className="application-review">
      <header className="application-review__person">
        <Avatar src={user?.photoUrl ?? null} name={user?.name ?? '?'} size="xl" />
        <div className="application-review__who">
          <div className="application-review__title">
            <h2 className="application-review__name" title={user?.name}>
              {user?.name}
            </h2>
            {expired ? <Badge variant="warning">Convite venceu</Badge> : <StateChip entity="application" state={application.status} />}
          </div>
          <p className="squad-page__muted">@{user?.username}</p>
          <p className="application-review__applied squad-page__num">
            {role ? `Candidatura para ${SQUAD_ROLE_LABELS[role.id]}` : 'Candidatura'} em {formatDate(application.createdAt)}.
          </p>
        </div>
        {user?.published && (
          <Button asChild variant="secondary" size="sm" className="application-review__profile">
            <Link to={`/members/${user.username}`} target="_blank">
              Ver perfil
            </Link>
          </Button>
        )}
      </header>

      <dl className="application-review__facts">
        {level && (
          <div>
            <dt>Ponto de partida</dt>
            <dd>{level}</dd>
          </div>
        )}
        {areas.length > 0 && (
          <div>
            <dt>Áreas</dt>
            <dd>
              {areas.map((a) => (
                <Badge key={a} variant="comp">
                  {a}
                </Badge>
              ))}
            </dd>
          </div>
        )}
        {(user?.languages?.length ?? 0) > 0 && (
          <div>
            <dt>Linguagens</dt>
            <dd>{user?.languages.join(', ')}</dd>
          </div>
        )}
        {github && (
          <div>
            <dt>GitHub</dt>
            <dd>
              <EvidenceLink url={`https://github.com/${github}`} label={github} />
            </dd>
          </div>
        )}
        <div>
          <dt>Na He4rt desde</dt>
          <dd className="squad-page__num">{formatDate(user?.createdAt)}</dd>
        </div>
        <div>
          <dt>Teste de entrada</dt>
          <dd>
            {test ? (
              <>
                <EvidenceLink url={test.pullRequest.url} label={`${test.pullRequest.repository}#${test.pullRequest.number}`} />
                <span className="squad-page__muted squad-page__num">
                  {test.status === 'approved' && test.approvedAt ? `Aprovado em ${formatDate(test.approvedAt)}.` : test.status === 'open' ? 'Aguardando revisão.' : 'Fechado sem merge.'}
                </span>
              </>
            ) : (
              <span className="squad-page__muted">Não encontrado.</span>
            )}
          </dd>
        </div>
        <div>
          <dt>Squads</dt>
          <dd>
            {currentSquads.length === 0 && previousSquads.length === 0
              ? 'Primeiro squad.'
              : [currentSquads.length > 0 && `Agora em ${currentSquads.join(', ')}.`, previousSquads.length > 0 && `Antes em ${previousSquads.join(', ')}.`].filter(Boolean).join(' ')}
          </dd>
        </div>
        {validations > 0 && (
          <div>
            <dt>Validações</dt>
            <dd className="squad-page__num">{validations === 1 ? '1 publicada no perfil.' : `${validations} publicadas no perfil.`}</dd>
          </div>
        )}
        {user?.bio && (
          <div>
            <dt>Bio</dt>
            <dd className="squad-page__text">{user.bio}</dd>
          </div>
        )}
      </dl>
      {!user?.published && <p className="squad-page__muted">Perfil privado: áreas, linguagens e bio ficam com a pessoa.</p>}

      {role && (
        <section className="application-review__section" aria-labelledby={`criteria-${application.id}`}>
          <div className="application-review__section-head">
            <h3 id={`criteria-${application.id}`}>O que a pessoa mostrou</h3>
            <p className="application-review__caption application-review__num">
              Critérios de {SQUAD_ROLE_LABELS[role.id]}: {confirmedCount} de {role.criteria.length} conferidos; apta com {aptRuleText(role)}.
            </p>
          </div>
          <ul className="application-review__criteria">
            {role.criteria.map((c) => {
              const e = application.evidence.find((x) => x.roleId === role.id && x.criterionId === c.id)
              const verdict = check(role.id, c.id)
              return (
                <li key={c.id} className="application-review__criterion">
                  <div className="application-review__criterion-body">
                    <div className="application-review__criterion-head">
                      <p className="application-review__criterion-title">{c.text}</p>
                      <CriterionKind essential={c.essential} />
                      {c.topic && <Badge variant="comp">{c.topic}</Badge>}
                    </div>
                    {e?.met ? (
                      <div className="application-review__evidence">
                        {e.url ? <EvidenceLink url={e.url} /> : <span className="application-review__caption">Sem link.</span>}
                        <p>{e.text}</p>
                      </div>
                    ) : (
                      <p className="application-review__caption">Ainda sem evidência.</p>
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

      {answered.length > 0 && (
        <section className="application-review__section" aria-labelledby={`answers-${application.id}`}>
          <div className="application-review__section-head">
            <h3 id={`answers-${application.id}`}>{application.roleId ? 'Respostas às suas perguntas' : 'Respostas'}</h3>
            {application.roleId && <p className="application-review__caption">Opcionais; não contam para ser apta.</p>}
          </div>
          <dl className="application-review__questions">
            {answered.map((a) => (
              <div key={a.id}>
                <dt>{a.question}</dt>
                <dd>{a.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {earlier.length > 0 && (
        <section className="application-review__section" aria-labelledby={`earlier-${application.id}`}>
          <div className="application-review__section-head">
            <h3 id={`earlier-${application.id}`}>Candidaturas anteriores a este squad ({earlier.length})</h3>
          </div>
          <ul className="application-review__earlier">
            {earlier.map((a) => (
              <li key={a.id}>
                <div className="application-review__earlier-head">
                  <span className="squad-page__num">
                    {state.projects.find((p) => p.id === a.projectId)?.name ?? 'Projeto'}, em {formatDate(a.createdAt)}.
                  </span>
                  <StateChip entity="application" state={a.status} />
                </div>
                <p className={a.decision ? 'squad-page__text' : 'application-review__caption'}>
                  {a.decision ? `Retorno: ${a.decision.feedback}` : 'Sem retorno escrito.'}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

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
            <p className="squad-page__muted squad-page__num">
                {application.status === 'offered' && application.offeredAt &&
                  `Lugar reservado até ${formatDate(offerEndsAt(application.offeredAt))}, esperando a pessoa confirmar.`}
                {application.status === 'accepted' &&
                  (application.githubInvite !== 'pending'
                    ? 'Já está no squad.'
                    : application.invitedAt
                      ? `Convite do GitHub pendente. Lugar reservado até ${formatDate(inviteEndsAt(application.invitedAt))}.`
                      : 'Convite do GitHub pendente.')}
                {application.status === 'invite-expired' && 'O convite do GitHub não foi aceito, e o lugar ficou livre.'}
                {application.status === 'declined' && 'Recusada com o retorno abaixo.'}
                {application.status === 'withdrawn' && 'A pessoa desistiu da candidatura.'}
                {application.status === 'ended' && PROJECT_ENDED_REASON_TEXT}
            </p>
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
                {resendable
                  ? `Reenviar reserva o lugar por mais ${ruleValue(state, 'invite_days')} dias. Liberar passa o lugar para a lista de espera.`
                  : `Já reenviado ${application.inviteResends === 1 ? 'uma vez' : `${application.inviteResends ?? 0} vezes`}. Liberar passa o lugar para a lista de espera.`}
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
                ? `${position}ª na lista de espera. A pessoa tem ${ruleValue(state, 'offer_days')} dias para confirmar.`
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
              placeholder="O que já atende, o que faltou e o que fortalecer."
              onChange={(e) => setFeedback(e.target.value)}
            />
          </Field>
          <p className="application-review__note squad-page__num">
            {checking && apt === null
              ? 'Confira cada critério com evidência para decidir.'
              : !feedbackReady
                ? 'Escreva o retorno para decidir.'
                : checking && !apt
                  ? missingEssential
                    ? 'Falta um critério essencial: só é possível recusar, com o retorno.'
                    : 'Não atende aos critérios: recuse com o retorno.'
                  : acceptable
                    ? checking ? 'Apta: aceite com o retorno.' : 'Aceite ou recuse com o retorno.'
                    : 'Sem lugar livre: quem é apta vai para a lista de espera.'}
          </p>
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
          <FormMessage tone="error">{decisionResult?.text}</FormMessage>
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
