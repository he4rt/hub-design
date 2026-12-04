import { useActionState, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Ban, LogOut, ShieldCheck } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { StateChip } from '@/components/state-chip'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card, CardHeader } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useNow } from '@/hooks/use-now'
import { db, useDb, type ValidationArea } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { formatDate, GITHUB_REQUIRED } from '@/mocks/squads'
import { DECLINE_MOTIVES, REAPPLY_DAYS, reopensAt, specialtyLabel, VALIDATION_AREAS, validatorFrom } from '@/mocks/validation'
import { ValidationHeader } from '@/modules/panel-app/components/validation-header'
import { ValidatorSuspension } from '@/modules/panel-app/components/validator-suspension'
import { githubOAuthUrl } from '@/modules/panel-app/lib/github-oauth'
import { applyAsValidator, COMMUNITY_MAX, COMMUNITY_MIN, profileSource } from '../actions'
import { ApplicationSentDialog, SENT_DELAY_MS } from '../components/application-sent-dialog'
import { ApplicationStatus } from '../components/application-status'
import { ApprovalGuide } from '../components/approval-guide'
import { ProgramIntro, ProgramSteps } from '../components/program-intro'
import { ValidatorWelcome } from '../components/validator-welcome'
import { CertificationsField, type CertificationRow } from '../components/certifications-field'
import { AnswerMeter } from '../components/answer-meter'
import { ProfileFact } from '../components/profile-fact'
import { ReferenceLinksField, type ReferenceRow } from '../components/reference-links-field'
import { AreaLabel } from '@/modules/panel-app/components/validation-area'
import { AREA_OPTIONS } from '@/modules/panel-app/lib/validation-areas'
import '@/components/validation/validation-page.css'
import './show.css'

const NO_SECONDARY = 'none'

const EMPTY_FORM = {
  primaryArea: null as ValidationArea | null,
  secondaryArea: null as ValidationArea | null,
  mentoring: '',
  communityContribution: '',
  linkedinUrl: '',
  jobTitle: '',
  company: '',
  noEmployer: false,
  links: [] as ReferenceRow[],
  certifications: [] as CertificationRow[],
  consent: false,
}

/** "Quero validar": the request with technical proof, read from the profile where it already exists. */
export default function Show() {
  // Signing in as someone else starts a fresh form.
  const userId = useDb((s) => s.session?.userId)
  // Becoming a validator starts the page over too: the profile form reads the new validator.
  const isValidator = useDb((s) => s.validators.some((v) => v.userId === s.session?.userId && !v.exit?.decidedAt))
  return <Application key={`${userId}-${isValidator}`} />
}

function Application() {
  const state = useDb((s) => s)
  const userId = state.session?.userId ?? ''
  const source = profileSource(state, userId)
  const record = state.validators.find((v) => v.userId === userId)
  const exit = record?.exit
  const validator = exit?.decidedAt ? undefined : record
  const history = state.validatorApplications.filter((a) => a.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const pendingRequest = history.find((a) => a.status === 'pending')
  // The intro comes first; "Quero me candidatar" (or "Pedir de novo") opens the form at ?etapa=pedido.
  const [searchParams, setSearchParams] = useSearchParams()
  const filling = searchParams.get('etapa') === 'pedido'
  const now = useNow()
  // The latest decline stays on screen until the member asks again; the button waits for its countdown.
  const latest = history[0]
  const waitingDecline =
    latest?.status === 'declined' && latest.decision && !(filling && now >= reopensAt(latest.decision.decidedAt)) ? latest : undefined
  // An approval stays on top of the validator's page, with the welcome beside it.
  const approvedRequest = validator && history[0]?.status === 'approved' ? history[0] : undefined
  const openRequest = pendingRequest ?? waitingDecline ?? approvedRequest
  const decided = history.filter((a) => a.status !== 'pending' && a !== waitingDecline && a !== approvedRequest)
  // While the confirmation shows, the form stays under it; then the page turns into the status.
  const [sentOpen, setSentOpen] = useState(false)
  const statusTimer = useRef<number | undefined>(undefined)

  function showStatus() {
    window.clearTimeout(statusTimer.current)
    const swap = () =>
      flushSync(() => {
        setSentOpen(false)
        setForm(EMPTY_FORM)
        setSearchParams({}, { replace: true })
        window.scrollTo({ top: 0 })
      })
    if (document.startViewTransition) document.startViewTransition(swap)
    else swap()
  }

  function openForm() {
    setSearchParams({ etapa: 'pedido' }, { viewTransition: true })
    window.scrollTo({ top: 0 })
  }

  function openSent() {
    setSentOpen(true)
    window.clearTimeout(statusTimer.current)
    statusTimer.current = window.setTimeout(showStatus, SENT_DELAY_MS)
  }
  const [form, setForm] = useState(EMPTY_FORM)
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))

  const [result, submit, pending] = useActionState(async () => {
    try {
      await applyAsValidator(userId, {
        ...form,
        links: form.links.map((l) => l.url),
        certifications: form.certifications.map(({ name, issuer, year, url }) => ({ name, issuer, year: Number(year), url })),
      })
      // New certifications are on the profile now; under the confirmation they show once, as saved.
      setForm((f) => ({ ...f, certifications: [] }))
      openSent()
      return null
    } catch (e) {
      return { tone: 'error' as const, text: errorMessage(e) }
    }
  }, null)

  useDebugActions('Quero validar', [
    { label: 'Ver a apresentação do programa', run: () => setSearchParams({}) },
    {
      label: 'Preencher prova técnica',
      run: () => {
        openForm()
        set({
          primaryArea: 'back-end',
          secondaryArea: 'front-end',
          mentoring:
            'Começo pelo que está bom e por quê, para a pessoa saber o que manter. Depois aponto no máximo três pontos, em ordem de impacto, cada um com o trecho do código e o motivo. Num PR do meu time, a consulta fazia N+1 no loop de pedidos: mostrei a query no log, sugeri o eager loading e pedi um teste que contasse as queries. A pessoa corrigiu e passou a usar o teste em outros PRs.',
          communityContribution:
            'Respondo dúvidas de Laravel no canal de back-end, apresentei uma talk sobre filas no último encontro e ajudo a organizar o grupo de estudos de testes, revisando os exercícios da turma.',
          linkedinUrl: 'https://linkedin.com/in/exemplo-validador',
          jobTitle: 'Desenvolvedor back-end',
          company: 'Empresa Exemplo',
          links: [{ rowId: crypto.randomUUID(), kind: 'article', url: 'https://dev.to/exemplo/code-review-que-ensina' }],
          certifications: [{ rowId: crypto.randomUUID(), name: 'AWS Certified Developer', issuer: 'Amazon Web Services', year: '2024', url: '' }],
          consent: true,
        })
      },
    },
    { label: 'Preencher com resposta curta (erro esperado)', run: () => { openForm(); set({ primaryArea: 'front-end', mentoring: 'Aponto o erro e mostro como corrigir.', consent: true }) } },
    {
      label: 'Preencher resposta razoável',
      run: () => {
        openForm()
        set({
          mentoring:
            'Leio o PR inteiro antes de comentar. Aponto primeiro o que está bom e depois os pontos que mudaria, sempre com o motivo e um exemplo de código, para a pessoa entender o porquê e não só copiar.',
        })
      },
    },
    {
      label: 'Completar o perfil (LinkedIn, experiência, certificação)',
      run: () =>
        db.set((s) => ({
          ...s,
          users: s.users.map((u) =>
            u.id === userId
              ? {
                  ...u,
                  linkedAccounts: u.linkedAccounts.some((a) => a.provider === 'linkedin')
                    ? u.linkedAccounts
                    : [...u.linkedAccounts, { provider: 'linkedin' as const, handle: u.username, linkedAt: new Date().toISOString() }],
                }
              : u,
          ),
          profiles: s.profiles.map((p) =>
            p.userId === userId
              ? {
                  ...p,
                  learnings: p.learnings.some((l) => l.origin === 'member')
                    ? p.learnings
                    : [...p.learnings, { id: 'debug-cert', title: 'Laravel Certified Developer', description: 'Emitida por Laravel', origin: 'member' as const, completedAt: '2023-01-01T00:00:00.000Z', url: null, visibility: 'public' as const }],
                  experiences: p.experiences.some((e) => e.endedAt === null) ? p.experiences : [
                    ...p.experiences,
                    { id: 'debug-exp', role: 'Desenvolvedora back-end', organization: 'Empresa Exemplo', description: null, startedAt: '2023-01-01', endedAt: null, visibility: 'public' as const },
                  ],
                }
              : p,
          ),
        })),
    },
    {
      label: 'Desligar perfil público',
      run: () => db.set((s) => ({ ...s, users: s.users.map((u) => (u.id === userId ? { ...u, published: false } : u)) })),
    },
    { label: 'Entrar como Gustavo (sem pedido)', run: () => db.set((s) => ({ ...s, session: { userId: 'u11' } })) },
    { label: 'Entrar como Ana (perfil quase completo)', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' } })) },
    { label: 'Entrar como Letícia (pedido pendente)', run: () => db.set((s) => ({ ...s, session: { userId: 'u10' } })) },
    { label: 'Entrar como Júlia (pedido recusado)', run: () => db.set((s) => ({ ...s, session: { userId: 'u7' } })) },
    { label: 'Abrir o modal de pedido enviado', run: openSent },
    { label: 'Aprovar o pedido aberto (staff)', run: () => approveOpen(userId) },
    { label: 'Recusar o pedido aberto (staff)', run: () => declineOpen(userId, 0) },
    { label: 'Recusar com o prazo terminando em 2 minutos', run: () => declineOpen(userId, REAPPLY_DAYS * 24 * 60 - 2) },
    { label: 'Encerrar o prazo da recusa (libera o botão)', run: () => declineOpen(userId, REAPPLY_DAYS * 24 * 60 + 1) },
    { label: 'Entrar como Diego (validador)', run: () => db.set((s) => ({ ...s, session: { userId: 'u9' } })) },
  ])

  const published = source.user?.published ?? false
  // The request lands in the store before the action returns: keep the form until the confirmation takes over.
  const holdForm = sentOpen || pending
  const intro = !validator && !openRequest && !filling && !holdForm

  if (validator?.suspension) return (
    <div className="validation-page validator-application">
      <ValidationHeader />
      <ValidatorSuspension suspension={validator.suspension} />
    </div>
  )

  return (
    <div className="validation-page validator-application">
      <ValidationHeader />
      {exit && (
        <Callout className="validator-application__exit" icon={<LogOut size={18} aria-hidden />}
          action={<Button asChild variant="secondary" size="sm"><Link to="/app/validation/queue/settings" viewTransition>Ver solicitação de saída</Link></Button>}>
          <strong>{exit.decidedAt ? 'Sua atuação como validador foi encerrada' : 'Sua saída está em análise'}</strong>
          <p>{exit.decidedAt
            ? pendingRequest
              ? 'Sua nova candidatura está em análise. O retorno ao time depende da aprovação da staff.'
              : 'Seu histórico permanece. Para voltar ao time, envie uma nova candidatura para análise da staff.'
            : 'Você não recebe novas ofertas. Continue cuidando dos pedidos aceitos até a decisão da staff.'}</p>
        </Callout>
      )}
      <ApplicationSentDialog
        open={sentOpen}
        // Closing early (button, Esc or outside) goes to the status right away.
        onOpenChange={(open) => !open && showStatus()}
      />

      <div className="validator-application__grid" data-single={validator && !approvedRequest ? true : undefined}>
        <div className="validator-application__main">
          {/* Keyed by status: a decline folds what was sent, even if the pending card was on screen. */}
          {openRequest && !holdForm && <ApplicationStatus key={`${openRequest.id}-${openRequest.status}`} application={openRequest} onReapply={openForm} />}

          {decided.length > 0 && (
            <Card>
              <CardHeader>
                <h2>Pedidos anteriores ({decided.length})</h2>
              </CardHeader>
              <ul className="validation-page__list">
                {decided.map((a) => (
                  <li key={a.id}>
                    <div className="validation-page__row">
                      <span className="validation-page__muted">
                        Enviado em {formatDate(a.createdAt)}. {specialtyLabel(a)}.
                      </span>
                      <StateChip entity="validator-application" state={a.status} />
                    </div>
                    {a.decision && a.status === 'declined' && (
                      <p className="validation-page__text">
                        {a.decision.motive && `${DECLINE_MOTIVES[a.decision.motive]}. `}
                        {a.decision.reason}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {/* Job title, company and specialty live on the profile and the approval: nothing to fill here. */}
          {validator && !approvedRequest && <ValidatorWelcome validator={validator} />}
          {intro && <ProgramIntro />}
          {!validator &&
            !intro &&
            (!openRequest || holdForm) && (
              <Card>
                <form action={submit} className="validator-application__form">
                  <section className="validator-application__section">
                    <header className="validator-application__heading" data-lead>
                      <span className="validator-application__step">1</span>
                      <div>
                        <h2>Sua especialização</h2>
                        <p>Os pedidos chegam primeiro pela área principal. A secundária recebe os que sobram.</p>
                      </div>
                    </header>
                    <div className="validator-application__role">
                      <div>
                        <h3 id="primary-area">Área principal</h3>
                        <p>Onde você tem mais domínio. É daqui que vem a maior parte dos pedidos.</p>
                      </div>
                      <RadioCards
                        aria-labelledby="primary-area"
                        className="validator-application__areas"
                        value={form.primaryArea ?? ''}
                        onValueChange={(value) => {
                          if (!value) return
                          const primaryArea = value as ValidationArea
                          set({ primaryArea, secondaryArea: form.secondaryArea === primaryArea ? null : form.secondaryArea })
                        }}
                      >
                        {VALIDATION_AREAS.map((area) => (
                          <RadioCard
                            key={area}
                            value={area}
                            className="validator-application__area"
                            label={<AreaLabel icon={AREA_OPTIONS[area].icon} name={AREA_OPTIONS[area].name} />}
                            description={AREA_OPTIONS[area].covers}
                          />
                        ))}
                      </RadioCards>
                    </div>
                    <div className="validator-application__role">
                      <div>
                        <h3 id="secondary-area">
                          Área secundária <span className="validator-application__optional">opcional</span>
                        </h3>
                        <p>Uma área em que você também consegue validar bem.</p>
                      </div>
                      <RadioCards
                        aria-labelledby="secondary-area"
                        className="validator-application__areas"
                        data-columns="4"
                        value={form.secondaryArea ?? NO_SECONDARY}
                        onValueChange={(value) => value && set({ secondaryArea: value === NO_SECONDARY ? null : (value as ValidationArea) })}
                      >
                        {VALIDATION_AREAS.map((area) => (
                          <RadioCard
                            key={area}
                            value={area}
                            className="validator-application__area"
                            label={<AreaLabel icon={AREA_OPTIONS[area].icon} name={AREA_OPTIONS[area].name} />}
                            disabled={area === form.primaryArea}
                            title={area === form.primaryArea ? 'Já é a sua área principal' : undefined}
                          />
                        ))}
                        <RadioCard value={NO_SECONDARY} className="validator-application__area" label={<AreaLabel icon={Ban} name="Nenhuma" />} />
                      </RadioCards>
                    </div>
                  </section>

                  <section className="validator-application__section">
                    <header className="validator-application__heading" data-lead>
                      <span className="validator-application__step">2</span>
                      <div>
                        <h2>Orientação e comunidade</h2>
                        <p>As respostas que a staff mais pesa: como você vai escrever para os membros e como já ajudou a comunidade.</p>
                      </div>
                    </header>
                    <Field
                      id="mentoring"
                      label="Como você costuma orientar outras pessoas quando identifica oportunidades de melhoria no trabalho delas?"
                      hint="Descreva sua abordagem, de preferência com um exemplo real."
                    >
                      <Textarea
                        id="mentoring"
                        rows={6}
                        placeholder="Conte como você aborda uma revisão ou dá um retorno técnico."
                        value={form.mentoring}
                        onChange={(e) => set({ mentoring: e.target.value })}
                      />
                    </Field>
                    <AnswerMeter length={form.mentoring.length} />
                    <Field
                      id="community-contribution"
                      label="Como você já contribuiu com a comunidade?"
                      hint={`Vale além de código: tirar dúvidas, organizar eventos, mentorar, revisar, escrever conteúdo. Ao menos ${COMMUNITY_MIN} caracteres (${form.communityContribution.trim().length}/${COMMUNITY_MIN}).`}
                    >
                      <Textarea
                        id="community-contribution"
                        rows={4}
                        maxLength={COMMUNITY_MAX}
                        placeholder="Conte o que você fez, onde e para quem."
                        value={form.communityContribution}
                        onChange={(e) => set({ communityContribution: e.target.value })}
                      />
                    </Field>
                  </section>

                  <section className="validator-application__section">
                    <header className="validator-application__heading" data-lead>
                      <span className="validator-application__step">3</span>
                      <div>
                        <h2>Seu perfil profissional</h2>
                        <p>O que já está no seu perfil vem preenchido. O que você completar aqui também vai para ele.</p>
                      </div>
                    </header>
                    <div className="validator-application__role">
                      <div>
                        <h3>Redes</h3>
                        <p>LinkedIn e GitHub são obrigatórios para validar.</p>
                      </div>
                    <div className="validator-application__pair">
                      {source.linkedin ? (
                        <ProfileFact label="LinkedIn" value={`in/${source.linkedin}`} mono />
                      ) : (
                        <div className="validator-application__link-account" data-field>
                          <label htmlFor="linkedin" className="validator-application__label">
                            LinkedIn
                          </label>
                          <Input
                            id="linkedin"
                            inputMode="url"
                            placeholder="https://linkedin.com/in/seu-perfil"
                            value={form.linkedinUrl}
                            onChange={(e) => set({ linkedinUrl: e.target.value })}
                          />
                        </div>
                      )}
                      {source.github ? (
                        <ProfileFact label="GitHub" value={`@${source.github}`} mono />
                      ) : (
                        <div className="validator-application__link-account">
                          <span className="validator-application__label">GitHub</span>
                          <Button asChild variant="secondary" size="sm">
                            <a href={githubOAuthUrl('link', '/app/validation/validator-application')}>Vincular GitHub</a>
                          </Button>
                        </div>
                      )}
                    </div>

                    </div>

                    <div className="validator-application__role">
                      <div>
                        <h3>
                          Outras referências <span className="validator-application__optional">opcional</span>
                        </h3>
                        <p>O que mostra seu trabalho: site, artigos, palestras, currículo.</p>
                      </div>
                      <ReferenceLinksField portfolio={source.portfolio} rows={form.links} onChange={(links) => set({ links })} />
                    </div>

                    <div className="validator-application__role">
                      <div>
                        <h3>
                          Certificações <span className="validator-application__optional">opcional</span>
                        </h3>
                        <p>Aparecem ao lado do seu cargo em toda validação.</p>
                      </div>
                      <CertificationsField saved={source.certifications} rows={form.certifications} onChange={(certifications) => set({ certifications })} />
                    </div>
                  </section>

                  <section className="validator-application__section">
                    <header className="validator-application__heading">
                      <span className="validator-application__step">4</span>
                      <h2>Contexto atual</h2>
                    </header>
                    {source.experience ? (
                      <ProfileFact label="Cargo e empresa" value={`${source.experience.role}, ${source.experience.organization}`} />
                    ) : (
                      <>
                        <div className="validator-application__pair">
                          <Field id="job-title" label="Cargo atual">
                            <Input id="job-title" placeholder="Ex.: Desenvolvedora back-end" value={form.jobTitle} onChange={(e) => set({ jobTitle: e.target.value })} />
                          </Field>
                          <Field id="company" label="Empresa atual">
                            <Input
                              id="company"
                              placeholder="Ex.: Empresa X"
                              disabled={form.noEmployer}
                              value={form.noEmployer ? '' : form.company}
                              onChange={(e) => set({ company: e.target.value })}
                            />
                          </Field>
                        </div>
                        <label className="validation-page__check">
                          <Checkbox checked={form.noEmployer} onCheckedChange={(checked) => set({ noEmployer: checked === true })} />
                          Sou autônomo ou estou sem vínculo atual
                        </label>
                      </>
                    )}
                  </section>

                  {!source.github && (
                    <Callout variant="warning" icon={<ShieldCheck size={16} aria-hidden />}>
                      {GITHUB_REQUIRED.validator} Use “Vincular GitHub” em Contas, acima.
                    </Callout>
                  )}
                  {!published && (
                    <Callout variant="warning" icon={<ShieldCheck size={16} aria-hidden />}>
                      Validadores têm perfil público. <Link to="/app/settings/profile">Ligue o seu</Link> para enviar o pedido.
                    </Callout>
                  )}

                  <label className="validation-page__check validator-application__consent">
                    <Checkbox checked={form.consent} onCheckedChange={(checked) => set({ consent: checked === true })} />
                    Entendo que meu nome, cargo, empresa e certificações aparecem em toda validação que eu registrar.
                  </label>

                  <footer className="validator-application__footer">
                    <FormMessage tone={result?.tone ?? 'success'}>{result?.text}</FormMessage>
                    <div className="validation-page__actions">
                      <Button asChild variant="secondary">
                        <Link to="/app/validation/validator-application" viewTransition>
                          Voltar
                        </Link>
                      </Button>
                      <Button type="submit" loading={pending} disabled={!published || !source.github}>
                        Enviar pedido
                      </Button>
                    </div>
                  </footer>
                </form>
              </Card>
            )}
        </div>
        {!validator && (
          <aside className="validator-application__aside">
            {intro ? <ProgramSteps onStart={openForm} /> : <ApprovalGuide />}
          </aside>
        )}
        {validator && approvedRequest && (
          <aside className="validator-application__aside" data-welcome>
            <ValidatorWelcome validator={validator} />
          </aside>
        )}
      </div>
    </div>
  )
}

/** Debug: the staff approves the member's open request, as approveValidator does. */
function approveOpen(userId: string) {
  const app = db.get().validatorApplications.find((a) => a.userId === userId && a.status === 'pending')
  if (!app) return
  const now = new Date().toISOString()
  db.set((s) => ({
    ...s,
    validatorApplications: s.validatorApplications.map((a) =>
      a.id === app.id ? { ...a, status: 'approved' as const, decision: { motive: null, reason: '', nextSteps: '', decidedBy: 'u1', decidedAt: now } } : a,
    ),
    validators: [
      ...s.validators.filter((v) => v.userId !== userId),
      validatorFrom(app, now),
    ],
  }))
}

/** Debug: the staff declines the member's latest request, as if it happened `minutesAgo` minutes ago. */
function declineOpen(userId: string, minutesAgo: number) {
  const latest = db
    .get()
    .validatorApplications.filter((a) => a.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
  if (!latest || latest.status === 'approved') return
  db.set((s) => ({
    ...s,
    validatorApplications: s.validatorApplications.map((a) =>
      a.id === latest.id
        ? {
            ...a,
            status: 'declined' as const,
            decision: {
              motive: 'technical' as const,
              reason: 'As informações e referências enviadas não demonstram, de forma suficiente, sua atuação e domínio prático na área escolhida.',
              nextSteps: 'Inclua projetos reais, repositórios atualizados ou PRs que você revisou, com evidências da sua experiência técnica na área.',
              decidedBy: 'u1',
              decidedAt: new Date(Date.now() - minutesAgo * 60_000).toISOString(),
            },
          }
        : a,
    ),
  }))
}
