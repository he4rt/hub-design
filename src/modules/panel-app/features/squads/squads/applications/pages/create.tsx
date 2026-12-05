import { useActionState, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { CriterionKind } from '@/components/squads/criterion-kind'
import { ProjectSummary } from '@/components/squads/project-summary'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { HelpPopover } from '@/components/ui/help-popover'
import { HelpLink } from '@/modules/panel-app/components/help-link'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useNow } from '@/hooks/use-now'
import { db, useDb, type MockDb, type Project, type ProjectRole, type RoleId } from '@/mocks/db'
import { errorMessage, MockError } from '@/mocks/mock-action'
import {
  SQUAD_ROLE_LABELS,
  applicationWindow,
  applyBlocker,
  aptRuleText,
  findSquadBySlug,
  floorChecks,
  GITHUB_REQUIRED,
  formatDate,
  roleFreeSeats,
  ruleValue,
} from '@/mocks/squads'
import { useAccount } from '@/modules/panel-app/hooks/use-account'
import { EVIDENCE_MIN, applyToProject } from '../actions'
import '../../components/squad-page.css'
import './create.css'

type Result = { ok: false; error: string; field?: string } | null
/** What the applicant marked per criterion, keyed by `${role}-${criterion}`. */
type Answers = Record<string, { met: boolean | null; text: string; url: string }>

const key = (roleId: RoleId, criterionId: string) => `${roleId}-${criterionId}`

/**
 * Application form. On a project with roles: the staff's floor, one role and an optional second one,
 * and per criterion either evidence or "Ainda não tenho". Projects from before roles keep the
 * captain's questions.
 */
export default function Create() {
  const { squad: squadSlug, project: projectSlug } = useParams()
  const account = useAccount()
  const state = useDb((s) => s)
  const squad = findSquadBySlug(state, squadSlug)
  const project = state.projects.find((p) => p.squadId === squad?.id && p.slug === projectSlug)

  if (!squad || !project || !account) return <NotFound />
  const blocker = applyBlocker(state, account.id, project)

  return (
    <div className="squad-page">
      <PageHeader
        path={[
          { to: '/app/squads', label: 'Explorar squads' },
          { to: `/squads/${squad.slug}`, label: squad.name },
        ]}
        kind="Candidatura ao projeto"
        title={project.name}
        status={
          project.roles.length > 0 && (
            <HelpPopover
              label="Dúvidas sobre a candidatura"
              items={[
                {
                  question: 'O que vale como evidência?',
                  answer: `Em cada critério que você atende, um link para um PR, um commit ou um repositório, e o que você fez, em ao menos ${EVIDENCE_MIN} caracteres. O capitão abre o link para conferir; sem link, a candidatura não é enviada.`,
                },
                {
                  question: 'Quantos critérios preciso?',
                  answer: `Metade dos critérios da função, arredondada para cima. Cada função tem até ${ruleValue(state, 'role_criteria_max')}, e nenhum é obrigatório: no que faltar, marque "Ainda não tenho".`,
                },
                {
                  question: 'Posso me candidatar a outra função?',
                  answer: 'Cada candidatura é a uma função só, com uma aberta por projeto. Para trocar, desista desta em Minhas candidaturas e envie outra. Se o capitão recusar, o retorno pode sugerir outra função, e você se candidata de novo.',
                },
              ]}
            >
              <HelpLink question="cand-criterios" />
            </HelpPopover>
          )
        }
        description={
          project.roles.length > 0
            ? `Escolha a função e mostre a evidência de cada critério.${project.applicationWindow ? ` Até ${formatDate(project.applicationWindow.closesAt)}.` : ''}`
            : 'Responda às perguntas do projeto.'
        }
      />
      {blocker ? (
        <Card>
          <div className="squad-page__row">
            <p>{blocker}</p>
            <Button asChild variant="secondary">
              {blocker === GITHUB_REQUIRED.squad ? (
                <Link to="/app/settings/profile#linked-accounts">Vincular o GitHub</Link>
              ) : (
                <Link to={blocker.includes('teste') ? '/app/squads/entry-test' : '/app/squads/applications'}>
                  {blocker.includes('teste') ? 'Ir para o teste de entrada' : 'Ver minhas candidaturas'}
                </Link>
              )}
            </Button>
          </div>
        </Card>
      ) : project.roles.length > 0 ? (
        <RoleForm key={project.id} state={state} project={project} squadSlug={squad.slug} userId={account.id} />
      ) : (
        <QuestionsForm project={project} squadSlug={squad.slug} userId={account.id} />
      )}
    </div>
  )
}

function RoleForm({ state, project, squadSlug, userId }: { state: MockDb; project: Project; squadSlug: string; userId: string }) {
  const navigate = useNavigate()
  const now = useNow()
  const floor = floorChecks(state, userId)
  const window = applicationWindow(state, project, now)
  const open = window?.status === 'open' || window?.status === 'closing-today'
  const available = project.roles.filter((r) => roleFreeSeats(state, project, r.id) > 0)
  const [roleId, setRoleId] = useState<RoleId | null>(available.length === 1 ? available[0].id : null)
  const [conduct, setConduct] = useState(false)
  const [answers, setAnswers] = useState<Answers>({})
  const [replies, setReplies] = useState<Record<string, string>>({})

  const role = project.roles.find((r) => r.id === roleId)
  const asked = role ? [role] : []

  const [result, submit, pending] = useActionState(async (): Promise<Result> => {
    try {
      await applyToProject(userId, project.id, {
        roleId,
        acceptConduct: conduct,
        answers: Object.entries(replies).map(([questionId, answer]) => ({ questionId, answer })),
        evidence: asked.flatMap((r) =>
          r.criteria.flatMap((c) => {
            const a = answers[key(r.id, c.id)]
            return a && a.met !== null ? [{ roleId: r.id, criterionId: c.id, met: a.met, text: a.met ? a.text : '', url: a.met ? a.url : null }] : []
          }),
        ),
      })
      navigate('/app/squads/applications?enviada=1')
      return null
    } catch (e) {
      return { ok: false, error: errorMessage(e), field: e instanceof MockError ? e.field : undefined }
    }
  }, null)

  const fill = (met: boolean, text: string, url = '') => {
    const next: Answers = {}
    for (const r of asked) for (const c of r.criteria) next[key(r.id, c.id)] = { met, text, url }
    setAnswers(next)
  }
  useDebugActions('Candidatura', [
    {
      label: 'Preencher com evidências válidas',
      run: () => {
        setConduct(true)
        if (!roleId && available[0]) setRoleId(available[0].id)
        fill(true, 'Escrevi os testes do frete por CEP, com os casos de CEP inválido.', 'https://github.com/he4rt/loja-checkout/pull/34')
      },
    },
    { label: 'Marcar tudo como "Ainda não tenho"', run: () => fill(false, '') },
    { label: 'Evidência curta (erro esperado)', run: () => fill(true, 'Fiz', 'https://github.com/he4rt/loja-checkout/pull/34') },
    { label: 'Evidência sem link (erro esperado)', run: () => fill(true, 'Escrevi os testes do frete por CEP.') },
    { label: 'Sem aceitar o código de conduta', run: () => db.set((s) => ({ ...s, users: s.users.map((u) => (u.id === userId ? { ...u, codeOfConductAcceptedAt: null } : u)) })) },
    { label: 'Entrar como Pedro (pode se candidatar)', run: () => db.set((s) => ({ ...s, session: { userId: 'u5' } })) },
    { label: 'Entrar como Gustavo (sem teste)', run: () => db.set((s) => ({ ...s, session: { userId: 'u11' } })) },
  ])

  if (!open) {
    return (
      <Card>
        <div className="squad-page__row">
          <p>As candidaturas deste projeto não estão abertas agora.</p>
          <Button asChild variant="secondary">
            <Link to={`/squads/${squadSlug}`}>Ver o squad</Link>
          </Button>
        </div>
      </Card>
    )
  }

  const metCount = (r: ProjectRole) => r.criteria.filter((c) => answers[key(r.id, c.id)]?.met).length

  return (
    <form action={submit} className="application-form">
      <Card>
        <section className="application-form__section">
          <CardHeader>
            <h2>1. Piso da staff</h2>
          </CardHeader>
          <ul className="application-form__floor">
            <li>
              <span>Teste de entrada aprovado</span>
              <span>{floor.entryTest ? 'Ok' : 'Falta'}</span>
            </li>
            <li>
              <span>GitHub vinculado</span>
              <span>{floor.github ? 'Ok' : 'Falta'}</span>
            </li>
            <li>
              <span>Código de conduta aceito</span>
              <span>{floor.conduct ? 'Ok' : 'Falta'}</span>
            </li>
          </ul>
          {!floor.conduct && (
            <div className="application-form__check">
              <Checkbox
                id="conduct"
                checked={conduct}
                aria-invalid={result?.field === 'conduct' || undefined}
                onCheckedChange={(v) => setConduct(v === true)}
              />
              <Label htmlFor="conduct">
                Li e aceito o{' '}
                <a href="https://github.com/he4rt/.github/blob/main/CODE_OF_CONDUCT.md" target="_blank" rel="noreferrer">
                  código de conduta da He4rt
                </a>
              </Label>
            </div>
          )}
        </section>

        <section className="application-form__section">
          <CardHeader>
            <h2>2. Função</h2>
          </CardHeader>
          <RadioCards
            value={roleId ?? ''}
            aria-label="Função"
            aria-invalid={result?.field === 'role' || undefined}
            onValueChange={(v) => setRoleId(v as RoleId)}
          >
            {project.roles.map((r) => {
              const free = roleFreeSeats(state, project, r.id)
              return (
                <RadioCard
                  key={r.id}
                  value={r.id}
                  disabled={free === 0}
                  label={SQUAD_ROLE_LABELS[r.id]}
                  description={
                    free === 0
                      ? 'Sem lugar livre agora'
                      : `${free === 1 ? '1 lugar livre' : `${free} lugares livres`}. Apta ou apto com ${aptRuleText(r)}.`
                  }
                />
              )
            })}
          </RadioCards>
        </section>

        {asked.map((r) => (
          <section key={r.id} className="application-form__section">
            <CardHeader>
              <h2>
                3. Critérios de {SQUAD_ROLE_LABELS[r.id]}
              </h2>
              <span className="application-form__muted application-form__num">
                {metCount(r)} de {r.criteria.length} marcados
              </span>
            </CardHeader>
            <p className="application-form__muted">
              Em cada critério que você atende, coloque o link que mostra isso (um PR, um commit ou um repositório) e conte o
              que você fez. O capitão abre o link para conferir. Nos outros, marque &quot;Ainda não tenho&quot;. Com{' '}
              Você é apta ou apto com {aptRuleText(r)}. O que é essencial vem marcado: sem ele o capitão não aceita a candidatura.
            </p>
            <ul className="application-form__criteria">
              {r.criteria.map((c) => {
                const id = key(r.id, c.id)
                const a = answers[id] ?? { met: null, text: '', url: '' }
                const set = (patch: Partial<typeof a>) =>
                  setAnswers((prev) => ({ ...prev, [id]: { ...(prev[id] ?? { met: null, text: '', url: '' }), ...patch } }))
                return (
                  <li key={c.id}>
                    <div className="application-form__criterion">
                      <div className="application-form__criterion-text">
                        <span className="application-form__criterion-title">{c.text}</span>
                        <CriterionKind essential={c.essential} />
                        {c.topic && <Badge variant="comp">{c.topic}</Badge>}
                      </div>
                      <ToggleGroup
                        type="single"
                        value={a.met === null ? '' : a.met ? 'met' : 'not-yet'}
                        aria-label={c.text}
                        onValueChange={(v) => v && set({ met: v === 'met' })}
                      >
                        <ToggleGroupItem value="met">Atendo</ToggleGroupItem>
                        <ToggleGroupItem value="not-yet">Ainda não tenho</ToggleGroupItem>
                      </ToggleGroup>
                    </div>
                    {a.met && (
                      <div className="application-form__evidence">
                        <Field id={`${id}-url`} label="Link" required hint="Um PR, um commit ou um repositório que o capitão possa abrir.">
                          <Input
                            id={`${id}-url`}
                            type="url"
                            inputMode="url"
                            value={a.url}
                            placeholder="https://github.com/he4rt/loja/pull/41"
                            aria-invalid={result?.field === `${id}-url` || undefined}
                            onChange={(e) => set({ url: e.target.value })}
                          />
                        </Field>
                        <Field id={id} label="O que você fez" required hint={`Ao menos ${EVIDENCE_MIN} caracteres.`}>
                          <Textarea
                            id={id}
                            rows={2}
                            value={a.text}
                            placeholder="Ex.: escrevi os testes da tela de cupom, com os casos de cupom vencido."
                            aria-invalid={result?.field === id || undefined}
                            onChange={(e) => set({ text: e.target.value })}
                          />
                        </Field>
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        ))}

        {role && project.applicationQuestions.length > 0 && (
          <section className="application-form__section">
            <CardHeader>
              <h2>4. Perguntas do capitão</h2>
            </CardHeader>
            <p className="application-form__muted">O que os critérios não cobrem. Não contam para ser apta ou apto.</p>
            {project.applicationQuestions.map((q) => (
              <Field key={q.id} id={q.id} label={q.text} hint={q.required ? undefined : 'Opcional'}>
                <Textarea
                  id={q.id}
                  rows={2}
                  required={q.required}
                  value={replies[q.id] ?? ''}
                  aria-invalid={result?.field === q.id || undefined}
                  onChange={(e) => setReplies((prev) => ({ ...prev, [q.id]: e.target.value }))}
                />
              </Field>
            ))}
          </section>
        )}
      </Card>

      <FormMessage tone="error">{result?.error}</FormMessage>
      <div className="squad-page__actions">
        <Button type="submit" loading={pending} disabled={!role}>
          Enviar candidatura
        </Button>
        <Button asChild variant="ghost">
          <Link to={`/squads/${squadSlug}`}>Cancelar</Link>
        </Button>
      </div>
    </form>
  )
}

/** Projects from before roles: the captain's questions. */
function QuestionsForm({ project, squadSlug, userId }: { project: Project; squadSlug: string; userId: string }) {
  const navigate = useNavigate()
  const [answers, setAnswers] = useState<Record<string, string>>({})

  const [result, submit, pending] = useActionState(async (): Promise<Result> => {
    try {
      await applyToProject(userId, project.id, {
        answers: Object.entries(answers).map(([questionId, answer]) => ({ questionId, answer })),
      })
      navigate('/app/squads/applications?enviada=1')
      return null
    } catch (e) {
      return { ok: false, error: errorMessage(e), field: e instanceof MockError ? e.field : undefined }
    }
  }, null)

  useDebugActions('Candidatura', [
    {
      label: 'Preencher respostas válidas',
      run: () =>
        setAnswers({
          q1: 'Quero praticar testes automatizados e revisão de código num time de verdade.',
          q2: 'Escrevi testes com PHPUnit num projeto pessoal de controle de gastos.',
          q3: '10 horas',
        }),
    },
    { label: 'Responder curto (erro esperado)', run: () => setAnswers({ q1: 'Testes', q2: 'Não' }) },
  ])

  return (
    <>
      <Card>
        <CardHeader>
          <h2>Objetivo e critérios</h2>
        </CardHeader>
        <ProjectSummary project={project} />
      </Card>
      <Card>
        <form action={submit} className="application-form">
          <CardHeader>
            <h2>Perguntas do capitão</h2>
          </CardHeader>
          {project.applicationQuestions.map((q) => (
            <Field key={q.id} id={q.id} label={q.text} hint={q.required ? undefined : 'Opcional'}>
              <Textarea
                id={q.id}
                required={q.required}
                value={answers[q.id] ?? ''}
                aria-invalid={result?.field === q.id || undefined}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
              />
            </Field>
          ))}
          <FormMessage tone="error">{result?.error}</FormMessage>
          <div className="squad-page__actions">
            <Button type="submit" loading={pending}>
              Enviar candidatura
            </Button>
            <Button asChild variant="ghost">
              <Link to={`/squads/${squadSlug}`}>Cancelar</Link>
            </Button>
          </div>
        </form>
      </Card>
    </>
  )
}
