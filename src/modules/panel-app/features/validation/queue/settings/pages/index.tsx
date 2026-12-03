import { Ban, CalendarClock, CalendarDays, CheckCircle2, CircleX, Layers, LogOut, Plus, TriangleAlert, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { NotFound } from '@/components/not-found'
import { FormMessage } from '@/components/form-message'
import { Field } from '@/components/field'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card } from '@/components/ui/card'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { db, useDb, type ValidationArea, type Validator } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import { isActiveValidator, openCount, STEP_BACK_MIN, validatorRequirementGaps, VALIDATION_AREAS } from '@/mocks/validation'
import { AreaLabel } from '@/modules/panel-app/components/validation-area'
import { ValidatorExitSummary } from '@/modules/panel-app/components/validator-exit-summary'
import { ValidatorSuspension } from '@/modules/panel-app/components/validator-suspension'
import { AREA_OPTIONS } from '@/modules/panel-app/lib/validation-areas'
import { cancelAreaChange, cancelExit, requestExit, requestPause, resumeOffers, updateSpecialty } from '../actions'
import { AreaChangePanel, SpecializationCriteria } from '../components/area-change-panel'
import '@/components/validation/validation-page.css'
import './index.css'

const REASON_MAX = 500
const NO_SECONDARY = 'none'

/** The validator's own settings: specialty among the approved areas, new offers on or paused, and leaving. */
export default function Index() {
  const state = useDb((s) => s)
  const userId = state.session?.userId ?? ''
  const validator = state.validators.find((v) => v.userId === userId)
  const [changing, setChanging] = useState(false)

  useDebugActions('Configurações do validador', [
    { label: 'Entrar como Diego (validador)', run: () => db.set((s) => ({ ...s, session: { userId: 'u9' } })) },
    { label: 'Staff aprova a pausa pedida', run: () => decide('pause') },
    { label: 'Staff aprova a saída pedida', run: () => decide('exit') },
    { label: 'Voltar a receber, sem pedidos', run: () => patch(userId, { pause: null, exit: null }) },
    {
      label: 'Pausado sem perfil público (retomada bloqueada)',
      run: () => {
        const at = new Date().toISOString()
        patch(userId, { pause: { reason: 'Mudança de emprego; volto em algumas semanas.', requestedAt: at, decidedBy: 'u1', decidedAt: at } })
        db.set((s) => ({ ...s, users: s.users.map((u) => (u.id === userId ? { ...u, published: false } : u)) }))
      },
    },
    { label: 'Habilitado antes da especialização (sem área)', run: () => patch(userId, { approvedAreas: [], primaryArea: null, secondaryArea: null }) },
    { label: 'Adicionar especialização', run: () => setChanging(true) },
    { label: 'Staff aprova a especialização', run: () => decideChange('approved') },
    { label: 'Staff recusa a especialização', run: () => decideChange('declined') },
    { label: 'Aprovado só em Back-end', run: () => patch(userId, { approvedAreas: ['back-end'], primaryArea: 'back-end', secondaryArea: null }) },
  ])

  if (validator?.exit?.decidedAt) return (
    <div className="validation-page">
      <PageHeader title="Saída do time de validadores" parent={{ to: '/app/validation/validator-application', label: 'Programa de validadores' }} />
      <ValidatorExitSummary decidedAt={validator.exit.decidedAt} />
    </div>
  )
  if (validator?.suspension) return (
    <div className="validation-page">
      <PageHeader title="Configurações do validador" parent={{ to: '/app/validation/queue', label: 'Fila do validador' }} />
      <ValidatorSuspension suspension={validator.suspension} />
    </div>
  )
  if (!validator || !isActiveValidator(state, userId)) return <NotFound />

  return (
    <Dialog open={changing} onOpenChange={setChanging}>
      <div className="validation-page validator-settings">
        <PageHeader
          title="Configurações"
          parent={{ to: '/app/validation/queue', label: 'Fila do validador' }}
          description="Suas áreas, o recebimento de pedidos e sua participação no time de validadores."
        />
        {/* Reset the forms when what was saved changes. */}
        {validator.primaryArea ? (
          <SpecialtySection
            key={`${validator.primaryArea}-${validator.secondaryArea}-${validator.approvedAreas.join()}`}
            validator={validator}
            primaryArea={validator.primaryArea}
            onRequestChange={() => setChanging(true)}
          />
        ) : (
          // Enabled before the specialty existed: the area comes from a request the staff approves.
          <Section
            icon={Layers}
            title="Áreas de especialidade"
            description="Sua área ainda não foi definida. Até a staff aprovar uma, você não recebe novos pedidos."
            action={<ChangeButton validator={validator} label="Solicitar área" onClick={() => setChanging(true)} />}
          />
        )}
        <AreaChangeStatus validator={validator} />
        <OffersSection key={`pause-${validator.pause?.requestedAt}`} validator={validator} />
        <ExitSection key={`exit-${validator.exit?.requestedAt}`} validator={validator} />
        <AreaChangePanel validator={validator} open={changing} onClose={() => setChanging(false)} />
      </div>
    </Dialog>
  )
}

function Section({
  icon: Icon,
  title,
  description,
  tone,
  action,
  children,
}: {
  icon: LucideIcon
  title: string
  description: ReactNode
  tone?: 'danger'
  action?: ReactNode
  children?: ReactNode
}) {
  return (
    <Card className="validator-settings__section">
      <header className="validator-settings__heading" data-tone={tone}>
        <Icon size={20} aria-hidden />
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        {action}
      </header>
      {children}
    </Card>
  )
}

/** Opens the change request; while one is in analysis there is nothing more to ask. */
function ChangeButton({ validator, label, onClick }: { validator: Validator; label: string; onClick: () => void }) {
  const pendingChange = validator.areaChange?.status === 'pending'
  const allApproved = VALIDATION_AREAS.every((area) => validator.approvedAreas.includes(area))
  return (
    <DialogTrigger asChild>
      <Button variant="secondary" size="sm" className="validator-settings__change" disabled={pendingChange || allApproved} title={pendingChange ? 'Sua especialização está em análise' : allApproved ? 'Todas as especializações disponíveis já foram aprovadas' : undefined} onClick={onClick}>
        <Plus size={16} aria-hidden />
        {label}
      </Button>
    </DialogTrigger>
  )
}

/** The change in analysis, with a way to withdraw it, or the staff's note on a declined one. */
function AreaChangeStatus({ validator }: { validator: Validator }) {
  const { run, pending, error } = useActionRunner()
  const change = validator.areaChange
  if (!change) return null
  const names = [change.primaryArea, change.secondaryArea].filter((a) => a !== null).map((a) => AREA_OPTIONS[a].name)
  const asked = names.join(' e ')
  const Icon = change.status === 'approved' ? CheckCircle2 : change.status === 'declined' ? CircleX : CalendarClock
  const title = change.status === 'approved' ? 'Especialização aprovada' : change.status === 'declined' ? 'Solicitação recusada' : 'Especialização em análise'
  const description = change.status === 'approved'
    ? `${asked} já está disponível para seleção. Suas outras especializações continuam aprovadas.`
    : change.status === 'declined'
      ? `A solicitação para ${asked} não foi aprovada. Suas áreas atuais não mudaram.`
      : `Você solicitou ${asked} em ${formatDate(change.requestedAt)}. A staff está analisando seu pedido.`
  return (
    <Card className="validator-settings__area-status" data-status={change.status}>
      <div className="validator-settings__area-status-row">
        <Icon size={24} aria-hidden />
        <div><h2>{title}</h2><p>{description}</p></div>
        {change.status === 'pending' && <Button variant="secondary" size="sm" loading={pending} disabled={pending} onClick={() => run(() => cancelAreaChange(validator.userId))}>Retirar pedido</Button>}
        {change.status === 'declined' && (
          <Dialog>
            <DialogTrigger asChild><Button variant="secondary" size="sm">Ver motivo da recusa</Button></DialogTrigger>
            <DialogContent title="Solicitação recusada" description={`${asked}, análise concluída em ${formatDate(change.decidedAt ?? change.requestedAt)}.`}
              footer={<DialogClose asChild><Button variant="secondary">Entendi</Button></DialogClose>}>
              <dl className="validator-settings__decision">
                {change.declineReason && <div><dt>Motivo da recusa</dt><dd>{change.declineReason}</dd></div>}
                <div><dt>Justificativa</dt><dd>{change.note}</dd></div>
                {change.nextSteps && <div><dt>Como você pode melhorar</dt><dd>{change.nextSteps}</dd></div>}
              </dl>
              <SpecializationCriteria />
            </DialogContent>
          </Dialog>
        )}
      </div>
      {change.status === 'pending' && <FormMessage tone="error">{error}</FormMessage>}
    </Card>
  )
}

function SpecialtySection({ validator, primaryArea, onRequestChange }: { validator: Validator; primaryArea: ValidationArea; onRequestChange: () => void }) {
  const { run, pending, error, success } = useActionRunner()
  const [primary, setPrimary] = useState<ValidationArea>(primaryArea)
  const [secondary, setSecondary] = useState<ValidationArea | null>(validator.secondaryArea)
  const approved = validator.approvedAreas
  const changed = primary !== validator.primaryArea || secondary !== validator.secondaryArea
  const names = approved.map((a) => AREA_OPTIONS[a].name).join(' e ')
  const notApproved = 'Fora das áreas da sua aprovação'

  return (
    <Section
      icon={Layers}
      title="Áreas de especialidade"
      description={`Especializações aprovadas: ${names}. Alterne sua preferência sem perder a habilitação nas outras áreas.`}
      action={<ChangeButton validator={validator} label="Adicionar especialização" onClick={onRequestChange} />}
    >
      <div className="validator-settings__role">
        <h3 id="settings-primary">Área principal</h3>
        <RadioCards
          aria-labelledby="settings-primary"
          className="validator-settings__areas"
          value={primary}
          onValueChange={(value) => {
            const area = value as ValidationArea
            setPrimary(area)
            if (secondary === area) setSecondary(null)
          }}
        >
          {VALIDATION_AREAS.map((area) => (
            <RadioCard
              key={area}
              value={area}
              disabled={!approved.includes(area) || pending}
              title={approved.includes(area) ? undefined : notApproved}
              label={<AreaLabel icon={AREA_OPTIONS[area].icon} name={AREA_OPTIONS[area].name} />}
              description={approved.includes(area) ? AREA_OPTIONS[area].covers : 'Não aprovada'}
            />
          ))}
        </RadioCards>
      </div>
      <div className="validator-settings__role">
        <h3 id="settings-secondary">
          Área secundária <span className="validation-page__muted">opcional</span>
        </h3>
        <RadioCards
          aria-labelledby="settings-secondary"
          className="validator-settings__areas"
          data-columns="4"
          value={secondary ?? NO_SECONDARY}
          onValueChange={(value) => setSecondary(value === NO_SECONDARY ? null : (value as ValidationArea))}
        >
          {VALIDATION_AREAS.map((area) => {
            const off = !approved.includes(area) || area === primary
            return (
              <RadioCard
                key={area}
                value={area}
                disabled={off || pending}
                title={area === primary ? 'Já é a sua área principal' : off ? notApproved : undefined}
                label={<AreaLabel icon={AREA_OPTIONS[area].icon} name={AREA_OPTIONS[area].name} />}
              />
            )
          })}
          <RadioCard value={NO_SECONDARY} disabled={pending} label={<AreaLabel icon={Ban} name="Nenhuma" />} />
        </RadioCards>
      </div>
      <footer className="validator-settings__footer">
        <FormMessage tone={error ? 'error' : 'success'}>{error ?? success}</FormMessage>
        <Button
          variant="secondary"
          loading={pending}
          disabled={!changed || pending}
          onClick={() => run(() => updateSpecialty(validator.userId, { primaryArea: primary, secondaryArea: secondary }), 'Áreas salvas.')}
        >
          Salvar áreas
        </Button>
      </footer>
    </Section>
  )
}

function OffersSection({ validator }: { validator: Validator }) {
  const { run, pending, error, success } = useActionRunner()
  const [asking, setAsking] = useState(false)
  const [reason, setReason] = useState('')
  const pause = validator.pause
  const status = pause ? (pause.decidedAt ? 'paused' : 'pause-requested') : 'active'
  const exiting = !!validator.exit
  const state = useDb((s) => s)
  const held = openCount(state, validator.userId)
  // Coming back from an approved pause needs the requirements back (6A).
  const gaps = pause?.decidedAt ? validatorRequirementGaps(state, validator.userId) : []

  return (
    <Section icon={CalendarClock} title="Recebimento de novos pedidos" description="Pause quando não puder validar por um tempo. Aprovada a pausa, os pedidos com você voltam para a fila, inclusive os aceitos.">
      <div className="validator-settings__toggle">
        <div>
          <strong id="offers-label">Receber novos pedidos</strong>
          <span>{exiting ? 'Sua saída está em análise: você não recebe novos pedidos.' : 'Uma pausa precisa de um motivo e da aprovação da staff.'}</span>
        </div>
        <StateChip entity="validator" state={exiting ? 'exit-requested' : status} />
        <Switch
          aria-labelledby="offers-label"
          checked={!pause && !asking && !exiting}
          disabled={pending || exiting || gaps.length > 0}
          onCheckedChange={(on) => {
            if (!on) return setAsking(true)
            if (asking) return setAsking(false)
            run(() => resumeOffers(validator.userId), pause?.decidedAt ? 'Você voltou a receber pedidos.' : 'Pedido de pausa retirado.')
          }}
        />
      </div>

      {asking && !pause && (
        <div className="validator-settings__ask">
          {held > 0 && (
            <Callout variant="warning" icon={<TriangleAlert size={16} aria-hidden />}>
              {held === 1 ? 'O pedido que está' : `Os ${held} pedidos que estão`} com você {held === 1 ? 'volta' : 'voltam'} para a fila quando a staff aprovar a pausa, mesmo com rascunho. O rascunho é descartado e outro validador assume.
            </Callout>
          )}
          <Field id="pause-reason" label="Por que você precisa pausar?" hint={`${reason.trim().length} / ${REASON_MAX}. Ao menos ${STEP_BACK_MIN} caracteres; só a staff lê.`}>
            <Textarea id="pause-reason" rows={3} maxLength={REASON_MAX} value={reason} disabled={pending} onChange={(e) => setReason(e.target.value)} />
          </Field>
          <div className="validator-settings__actions">
            <Button variant="ghost" disabled={pending} onClick={() => setAsking(false)}>
              Cancelar
            </Button>
            <Button
              variant="secondary"
              loading={pending}
              disabled={pending || reason.trim().length < STEP_BACK_MIN}
              onClick={() => run(() => requestPause(validator.userId, reason), 'Pausa pedida. Você não recebe novos pedidos.')}
            >
              Pedir pausa
            </Button>
          </div>
        </div>
      )}

      {pause && (
        <RequestStatus
          date={`${pause.decidedAt ? 'Aprovada' : 'Pedida'} em ${formatDate(pause.decidedAt ?? pause.requestedAt)}`}
          reason={pause.reason}
        >
          {pause.decidedAt
            ? 'Os pedidos que estavam com você voltaram para a fila. Ligue de novo quando quiser voltar a receber.'
            : 'Enquanto a staff analisa, você não recebe novos pedidos. Os que já estão com você seguem até a aprovação.'}
        </RequestStatus>
      )}
      {gaps.length > 0 && (
        <Callout variant="warning" icon={<TriangleAlert size={16} aria-hidden />}>
          Para voltar a receber pedidos, corrija antes: {gaps.join(' ')} <Link to={state.users.find((u) => u.id === validator.userId)?.published ? '/app/settings/profile' : '/app/settings/profile?aba=publicacao'}>Abrir configurações do perfil</Link>
        </Callout>
      )}
      <FormMessage tone={error ? 'error' : 'success'}>{error ?? success}</FormMessage>
    </Section>
  )
}

function ExitSection({ validator }: { validator: Validator }) {
  const { run, pending, error, success } = useActionRunner()
  const [reason, setReason] = useState('')
  const [confirming, setConfirming] = useState(false)
  const exit = validator.exit

  return (
    <Section icon={LogOut} tone="danger" title="Saída do time de validadores" description="Você pode pedir para sair a qualquer momento. Para voltar, faça um novo pedido de habilitação.">
      {exit ? (
        <>
          <RequestStatus title="Saída em análise" date={`Pedida em ${formatDate(exit.requestedAt)}`} reason={exit.reason}>
            Enquanto a staff analisa, você não recebe novos pedidos. Ao aprovar, os pedidos que ainda estão com você voltam para a fila.
          </RequestStatus>
          <footer className="validator-settings__footer">
            <FormMessage tone={error ? 'error' : 'success'}>{error ?? success}</FormMessage>
            <Button variant="secondary" loading={pending} disabled={pending} onClick={() => run(() => cancelExit(validator.userId), 'Pedido de saída retirado.')}>
              Retirar pedido
            </Button>
          </footer>
        </>
      ) : (
        <>
          <Field id="exit-reason" label="Por que você deseja sair?" hint={`${reason.trim().length} / ${REASON_MAX}. Ao menos ${STEP_BACK_MIN} caracteres; só a staff lê.`}>
            <Textarea id="exit-reason" rows={3} maxLength={REASON_MAX} value={reason} disabled={pending} onChange={(e) => setReason(e.target.value)} />
          </Field>
          <footer className="validator-settings__footer">
            <FormMessage tone={error ? 'error' : 'success'}>{error ?? success}</FormMessage>
            <Dialog open={confirming} onOpenChange={(open) => !pending && setConfirming(open)}>
              <DialogTrigger asChild><Button variant="danger" disabled={reason.trim().length < STEP_BACK_MIN}>Pedir saída</Button></DialogTrigger>
              <DialogContent title="Solicitar saída do time?" description="Confira o que muda antes de enviar. Sua conta e sua participação na comunidade continuam."
                onEscapeKeyDown={(event) => pending && event.preventDefault()}
                onPointerDownOutside={(event) => pending && event.preventDefault()}
                footer={<><DialogClose asChild><Button variant="secondary" disabled={pending}>Voltar</Button></DialogClose><Button variant="danger" loading={pending} disabled={pending} onClick={() => run(() => requestExit(validator.userId, reason), () => setConfirming(false))}>Confirmar pedido de saída</Button></>}>
                <dl className="validator-settings__decision">
                  <div><dt>Ao enviar o pedido</dt><dd>Você deixa de receber novas ofertas. Os pedidos já aceitos continuam sob sua responsabilidade até a decisão da staff.</dd></div>
                  <div><dt>Quando a saída for aprovada</dt><dd>Os pedidos em aberto voltam à fila. Seu acesso à fila e sua identificação de validador são encerrados; as validações registradas permanecem.</dd></div>
                  <div><dt>Se quiser voltar</dt><dd>Você pode se candidatar novamente. O retorno depende de uma nova aprovação da staff.</dd></div>
                </dl>
                <FormMessage tone="error">{error}</FormMessage>
              </DialogContent>
            </Dialog>
          </footer>
        </>
      )}
    </Section>
  )
}

/** Where a pause or exit request stands: what, since when, and the reason as sent. */
function RequestStatus({ title, date, reason, children }: { title?: string; date: string; reason: string; children: ReactNode }) {
  return (
    <Callout variant="warning" icon={<CalendarDays size={16} aria-hidden />} className="validator-settings__status">
      {title ? (
        <>
          <strong>{title}</strong>
          <span>{date}</span>
        </>
      ) : (
        <strong>{date}</strong>
      )}
      <p>{children}</p>
      <blockquote title={reason}>“{reason}”</blockquote>
    </Callout>
  )
}

function patch(userId: string, changes: Partial<Validator>) {
  db.set((s) => ({ ...s, validators: s.validators.map((v) => (v.userId === userId ? { ...v, ...changes } : v)) }))
}

/** Debug: the staff approves the signed-in validator's pause or exit, with the same effect on the queue. */
function decide(kind: 'pause' | 'exit') {
  const s = db.get()
  const userId = s.session?.userId
  const v = s.validators.find((x) => x.userId === userId)
  const request = v?.[kind]
  if (!v || !request || request.decidedAt) return
  const now = new Date().toISOString()
  const back = (status: string) => status === 'offered' || status === 'assigned'
  db.set((st) => ({
    ...st,
    validators: st.validators.map((x) => (x.userId === userId ? { ...x, [kind]: { ...request, decidedBy: 'u1', decidedAt: now } } : x)),
    validationRequests: st.validationRequests.map((r) =>
      r.validatorId === userId && back(r.status) ? { ...r, status: 'queued' as const, validatorId: null, offeredAt: null, assignedAt: null, requeuedAt: now } : r,
    ),
    validations: st.validations.filter((v) => !(v.validatorId === userId && v.status !== 'recorded')),
  }))
}

/** Debug: the staff decides the signed-in validator's change of areas, as decideAreaChange does. */
function decideChange(decision: 'approved' | 'declined') {
  const s = db.get()
  const userId = s.session?.userId
  const change = s.validators.find((v) => v.userId === userId)?.areaChange
  if (change?.status !== 'pending') return
  const now = new Date().toISOString()
  if (decision === 'declined') {
    const note = 'Ainda não vemos evidências da sua atuação nessa área. Traga PRs ou projetos recentes nela.'
    return patch(userId!, { areaChange: { ...change, status: 'declined', decidedBy: 'u1', decidedAt: now, note, declineReason: 'Evidências técnicas insuficientes', nextSteps: 'Inclua projetos recentes e revisões de código que demonstrem sua atuação nessa especialização.' } })
  }
  const areas = change.secondaryArea ? [change.primaryArea, change.secondaryArea] : [change.primaryArea]
  const validator = s.validators.find((v) => v.userId === userId)!
  patch(userId!, { approvedAreas: [...new Set([...validator.approvedAreas, ...areas])], primaryArea: validator.primaryArea ?? change.primaryArea, areaChange: { ...change, status: 'approved', decidedBy: 'u1', decidedAt: now } })
}
