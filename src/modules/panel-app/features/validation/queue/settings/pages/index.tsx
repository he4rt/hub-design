import { Ban, CalendarClock, CalendarDays, Layers, LogOut, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { NotFound } from '@/components/not-found'
import { FormMessage } from '@/components/form-message'
import { Field } from '@/components/field'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card } from '@/components/ui/card'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { db, useDb, type ValidationArea, type Validator } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import { isActiveValidator, STEP_BACK_MIN, VALIDATION_AREAS } from '@/mocks/validation'
import { AreaLabel } from '@/modules/panel-app/components/validation-area'
import { AREA_OPTIONS } from '@/modules/panel-app/lib/validation-areas'
import { cancelExit, requestExit, requestPause, resumeOffers, updateSpecialty } from '../actions'
import '@/components/validation/validation-page.css'
import './index.css'

const REASON_MAX = 500
const NO_SECONDARY = 'none'

/** The validator's own settings: specialty among the approved areas, new offers on or paused, and leaving. */
export default function Index() {
  const state = useDb((s) => s)
  const userId = state.session?.userId ?? ''
  const validator = state.validators.find((v) => v.userId === userId)

  useDebugActions('Configurações do validador', [
    { label: 'Entrar como Diego (validador)', run: () => db.set((s) => ({ ...s, session: { userId: 'u9' } })) },
    { label: 'Staff aprova a pausa pedida', run: () => decide('pause') },
    { label: 'Staff aprova a saída pedida', run: () => decide('exit') },
    { label: 'Voltar a receber, sem pedidos', run: () => patch(userId, { pause: null, exit: null }) },
    { label: 'Aprovado só em Back-end', run: () => patch(userId, { approvedAreas: ['back-end'], primaryArea: 'back-end', secondaryArea: null }) },
  ])

  if (!validator || !isActiveValidator(state, userId)) return <NotFound />

  return (
    <div className="validation-page validator-settings">
      <PageHeader
        title="Configurações"
        parent={{ to: '/app/validation/queue', label: 'Fila do validador' }}
        description="Suas áreas, o recebimento de pedidos e sua participação no time de validadores."
      />
      {/* Reset the forms when what was saved changes. */}
      <SpecialtySection key={`${validator.primaryArea}-${validator.secondaryArea}-${validator.approvedAreas.join()}`} validator={validator} />
      <OffersSection key={`pause-${validator.pause?.requestedAt}`} validator={validator} />
      <ExitSection key={`exit-${validator.exit?.requestedAt}`} validator={validator} />
    </div>
  )
}

function Section({ icon: Icon, title, description, tone, children }: { icon: LucideIcon; title: string; description: ReactNode; tone?: 'danger'; children: ReactNode }) {
  return (
    <Card className="validator-settings__section">
      <header className="validator-settings__heading" data-tone={tone}>
        <Icon size={20} aria-hidden />
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </header>
      {children}
    </Card>
  )
}

function SpecialtySection({ validator }: { validator: Validator }) {
  const { run, pending, error, success } = useActionRunner()
  const [primary, setPrimary] = useState<ValidationArea>(validator.primaryArea)
  const [secondary, setSecondary] = useState<ValidationArea | null>(validator.secondaryArea)
  const approved = validator.approvedAreas
  const changed = primary !== validator.primaryArea || secondary !== validator.secondaryArea
  const names = approved.map((a) => AREA_OPTIONS[a].name).join(' e ')
  const notApproved = 'Fora das áreas da sua aprovação'

  return (
    <Section
      icon={Layers}
      title="Áreas de especialidade"
      description={`Você foi aprovado em ${names}. Os pedidos chegam primeiro pela principal; a secundária recebe os que sobram.`}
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
      <p className="validation-page__muted">Para validar em outra área, ela precisa passar pela aprovação da staff.</p>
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

  return (
    <Section icon={CalendarClock} title="Recebimento de novos pedidos" description="Pause quando não puder validar por um tempo. Os pedidos que você já aceitou continuam com você.">
      <div className="validator-settings__toggle">
        <div>
          <strong id="offers-label">Receber novos pedidos</strong>
          <span>{exiting ? 'Sua saída está em análise: você não recebe novos pedidos.' : 'Uma pausa precisa de um motivo e da aprovação da staff.'}</span>
        </div>
        <StateChip entity="validator" state={exiting ? 'exit-requested' : status} />
        <Switch
          aria-labelledby="offers-label"
          checked={!pause && !asking && !exiting}
          disabled={pending || exiting}
          onCheckedChange={(on) => {
            if (!on) return setAsking(true)
            if (asking) return setAsking(false)
            run(() => resumeOffers(validator.userId), pause?.decidedAt ? 'Você voltou a receber pedidos.' : 'Pedido de pausa retirado.')
          }}
        />
      </div>

      {asking && !pause && (
        <div className="validator-settings__ask">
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
            ? 'Suas ofertas voltaram para a fila. Ligue de novo quando quiser voltar a receber.'
            : 'Enquanto a staff analisa, você não recebe novos pedidos.'}
        </RequestStatus>
      )}
      <FormMessage tone={error ? 'error' : 'success'}>{error ?? success}</FormMessage>
    </Section>
  )
}

function ExitSection({ validator }: { validator: Validator }) {
  const { run, pending, error, success } = useActionRunner()
  const [reason, setReason] = useState('')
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
            <Button variant="danger" loading={pending} disabled={pending || reason.trim().length < STEP_BACK_MIN} onClick={() => run(() => requestExit(validator.userId, reason))}>
              Pedir saída
            </Button>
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
  const back = (status: string) => (kind === 'pause' ? status === 'offered' : status === 'offered' || status === 'assigned')
  db.set((st) => ({
    ...st,
    validators: st.validators.map((x) => (x.userId === userId ? { ...x, [kind]: { ...request, decidedBy: 'u1', decidedAt: now } } : x)),
    validationRequests: st.validationRequests.map((r) =>
      r.validatorId === userId && back(r.status) ? { ...r, status: 'queued' as const, validatorId: null, offeredAt: null, assignedAt: null, requeuedAt: now } : r,
    ),
  }))
}
