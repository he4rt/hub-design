import { useState } from 'react'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import { Input } from '@/components/ui/input'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { Textarea } from '@/components/ui/textarea'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { AREAS, labelOf } from '@/lib/member-profile'
import { db, useDb, type DeclineMotive, type ValidationArea } from '@/mocks/db'
import { formatDate, isStaff, isSuperAdmin } from '@/mocks/squads'
import { approvalBlocker, DECLINE_MOTIVES, openCount, REAPPLY_DAYS, specialtyLabel, VALIDATOR_WINDOW } from '@/mocks/validation'
import { useAdmin } from '@/modules/panel-admin/hooks/use-admin'
import { approvesValidators, approveValidator, approveValidatorStepBack, setValidatorApprover, decideAreaChange, declineValidator, reinstateValidator, suspendValidator, type ValidatorDeclineInput } from '../../actions'
import './index.css'

/** Enablement requests with technical proof, and the enabled validators with their window. */
export default function Index() {
  const admin = useAdmin()
  const state = useDb((s) => s)
  const { run, pending, error, success } = useActionRunner()
  const [decline, setDecline] = useState<ValidatorDeclineInput>({ motive: null, reason: '', nextSteps: '' })
  const canDecline = decline.motive !== null && decline.reason.trim().length >= 30 && decline.nextSteps.trim().length >= 30
  const [suspensionReasons, setSuspensionReasons] = useState<Record<string, string>>({})
  const [changeNotes, setChangeNotes] = useState<Record<string, string>>({})
  const [changeReasons, setChangeReasons] = useState<Record<string, string>>({})
  const [changeNextSteps, setChangeNextSteps] = useState<Record<string, string>>({})
  const name = (id: string) => state.users.find((u) => u.id === id)?.name ?? '?'
  const pendingApps = state.validatorApplications.filter((a) => a.status === 'pending')
  const superAdmin = isSuperAdmin(admin)
  const approver = approvesValidators(admin ?? undefined)
  // Areas the reviewer marked as meeting the criteria, per application; all requested areas to start.
  const [areasMet, setAreasMet] = useState<Record<string, ValidationArea[]>>({})
  const staffMembers = state.users.filter((u) => isStaff(u) && u.role !== 'super-admin')

  useDebugActions('Validadores', [
    {
      label: 'Preencher retorno de recusa',
      run: () =>
        setDecline({
          motive: 'technical',
          reason: 'Os links enviados não mostram, de forma suficiente, sua atuação e domínio prático na área escolhida.',
          nextSteps: 'Inclua repositórios atualizados ou PRs revisados por você que mostrem sua experiência técnica na área.',
        }),
    },
    { label: 'Sem validadores habilitados', run: () => db.set((s) => ({ ...s, validators: [] })) },
    {
      label: 'Pedido de antes da especialização (sem área nem consentimento)',
      run: () =>
        db.set((s) => ({
          ...s,
          validatorApplications: s.validatorApplications.map((a) => (a.status === 'pending' ? { ...a, primaryArea: null, secondaryArea: null, employerConsentAt: null } : a)),
        })),
    },
  ])

  return (
    <div className="validators">
      <div className="validators__head">
        <PageHeader title="Validadores" description="Habilitados por área, a partir de prova técnica. A recusa não é permanente." />
        <FormMessage tone={error ? 'error' : 'success'}>{error ?? success}</FormMessage>
      </div>
      <Card>
        <CardHeader>
          <h2>Pedidos de habilitação ({pendingApps.length})</h2>
        </CardHeader>
        {!approver && pendingApps.length > 0 && (
          <p className="validators__muted">Só quem o super admin qualificou aprova ou recusa validadores. Você pode ler os pedidos.</p>
        )}
        {pendingApps.length === 0 ? (
          <p className="validators__muted">Nenhum pedido esperando.</p>
        ) : (
          <>
            <div className="validators__decline">
              <h3 id="decline-motive">Retorno da recusa</h3>
              <RadioCards
                aria-labelledby="decline-motive"
                className="validators__motives"
                value={decline.motive ?? ''}
                onValueChange={(motive) => motive && setDecline((d) => ({ ...d, motive: motive as DeclineMotive }))}
              >
                {Object.entries(DECLINE_MOTIVES).map(([value, label]) => (
                  <RadioCard key={value} value={value} label={label} />
                ))}
              </RadioCards>
              <Field id="decline-reason" label="Justificativa" required hint="Ao menos 30 caracteres: o que a candidatura não mostrou.">
                <Textarea id="decline-reason" rows={2} value={decline.reason} onChange={(e) => setDecline((d) => ({ ...d, reason: e.target.value }))} />
              </Field>
              <Field id="decline-next-steps" label="Como pode melhorar" required hint={`Ao menos 30 caracteres. O membro pode pedir de novo em ${REAPPLY_DAYS} dias.`}>
                <Textarea id="decline-next-steps" rows={2} value={decline.nextSteps} onChange={(e) => setDecline((d) => ({ ...d, nextSteps: e.target.value }))} />
              </Field>
            </div>
            <ul className="validators__list">
              {pendingApps.map((a) => (
                <li key={a.id}>
                  <div className="validators__who">
                    <span className="validators__name">{name(a.userId)}</span>
                    <span className="validators__caption">
                      {a.company ? `${a.jobTitle} na ${a.company}` : `${a.jobTitle}, sem vínculo atual`}. {specialtyLabel(a)}.
                    </span>
                  </div>
                  <div className="validators__answer">
                    <strong>Como orienta</strong>
                    <p className="validators__summary">{a.mentoring}</p>
                  </div>
                  <div className="validators__answer">
                    <strong>Contribuição com a comunidade</strong>
                    <p className="validators__summary">{a.communityContribution || 'Não informada.'}</p>
                  </div>
                  <ul className="validators__links">
                    {a.links.map((l) => (
                      <li key={l}>
                        <a href={l} target="_blank" rel="noreferrer" title={l}>
                          {l}
                        </a>
                      </li>
                    ))}
                  </ul>
                  {approvalBlocker(a) && <p className="validators__caption">{approvalBlocker(a)}</p>}
                  <fieldset className="validators__areas" disabled={!approver || pending}>
                    <legend>Atende aos critérios em</legend>
                    {[a.primaryArea, a.secondaryArea].filter((area): area is ValidationArea => area !== null).map((area) => {
                      const met = areasMet[a.id] ?? [a.primaryArea, a.secondaryArea].filter((x): x is ValidationArea => x !== null)
                      return (
                        <label key={area} className="validators__area">
                          <Checkbox
                            checked={met.includes(area)}
                            onCheckedChange={(c) => setAreasMet((all) => ({ ...all, [a.id]: c === true ? [...met, area] : met.filter((x) => x !== area) }))}
                          />
                          {labelOf(AREAS, area)}
                          <span className="validators__caption">{area === a.primaryArea ? 'principal' : 'secundária'}</span>
                        </label>
                      )
                    })}
                  </fieldset>
                  <div className="validators__actions">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={!approver || pending || !!approvalBlocker(a) || (areasMet[a.id]?.length === 0)}
                      onClick={() => run(() => approveValidator(admin?.id ?? '', a.id, areasMet[a.id]), 'Validador habilitado nas áreas marcadas.')}
                    >
                      Habilitar nas áreas marcadas
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={!approver || pending || !canDecline}
                      onClick={() =>
                        run(async () => {
                          await declineValidator(admin?.id ?? '', a.id, decline)
                          setDecline({ motive: null, reason: '', nextSteps: '' })
                        }, 'Retorno enviado.')
                      }
                    >
                      Recusar com retorno
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
      {superAdmin && (
        <Card>
          <CardHeader>
            <h2>Quem aprova validadores</h2>
          </CardHeader>
          <p className="validators__muted">Ser staff não basta: só quem você qualificar decide pedidos de habilitação e de especialização. Qualificar não torna a pessoa validadora.</p>
          {staffMembers.length === 0 ? (
            <p className="validators__muted">Nenhuma pessoa da staff além do super admin.</p>
          ) : (
            <ul className="validators__list">
              {staffMembers.map((u) => (
                <li key={u.id} className="validators__approver-row">
                  <label className="validators__approver" htmlFor={`approver-${u.id}`}>
                    <span className="validators__name">{u.name}</span>
                    <span className="validators__caption">{u.approvesValidators ? 'Aprova validadores' : 'Só acompanha'}</span>
                  </label>
                  <Switch
                    id={`approver-${u.id}`}
                    checked={u.approvesValidators}
                    disabled={pending}
                    onCheckedChange={(on) => run(() => setValidatorApprover(admin?.id ?? '', u.id, on), on ? 'Qualificada para aprovar.' : 'Qualificação removida.')}
                  />
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
      <Card>
        <CardHeader>
          <h2>Habilitados ({state.validators.length})</h2>
        </CardHeader>
        {state.validators.length === 0 ? (
          <p className="validators__muted">Nenhum validador habilitado. Os pedidos dos membros esperam na fila.</p>
        ) : (
          <ul className="validators__list">
            {state.validators.map((v) => (
              <li key={v.userId}>
                <div className="validators__row">
                  <div className="validators__who">
                    <span className="validators__name">{name(v.userId)}</span>
                    <span className="validators__caption">
                      {v.jobTitle} na {v.company}, validador desde {formatDate(v.approvedAt)}. {v.primaryArea ? specialtyLabel(v) : 'Área não definida: não recebe pedidos.'}
                    </span>
                  </div>
                  <span className="validators__window">
                    {v.suspension && <Badge variant="neutral">Suspenso</Badge>}
                    {openCount(state, v.userId)} de {VALIDATOR_WINDOW} abertas
                  </span>
                </div>
                {v.suspension && <p className="validators__caption">Motivo da suspensão: {v.suspension.reason}</p>}
                {v.areaChange?.status === 'pending' && (
                  <div className="validators__area-change">
                    <p className="validators__caption">
                      Especialização solicitada em {formatDate(v.areaChange.requestedAt)}: {[v.areaChange.primaryArea, v.areaChange.secondaryArea].filter((area) => area !== null).map((area) => labelOf(AREAS, area)).join(' e ')}. {v.areaChange.reason}
                    </p>
                    <Field id={`change-reason-${v.userId}`} label="Motivo da recusa" hint="Preencha os três campos para recusar; ao menos 10 caracteres em cada.">
                      <Input id={`change-reason-${v.userId}`} value={changeReasons[v.userId] ?? ''} disabled={pending} onChange={(e) => setChangeReasons((notes) => ({ ...notes, [v.userId]: e.target.value }))} />
                    </Field>
                    <Field id={`change-note-${v.userId}`} label="Justificativa">
                      <Textarea id={`change-note-${v.userId}`} value={changeNotes[v.userId] ?? ''} disabled={pending} onChange={(e) => setChangeNotes((notes) => ({ ...notes, [v.userId]: e.target.value }))} />
                    </Field>
                    <Field id={`change-next-${v.userId}`} label="Como pode melhorar">
                      <Textarea id={`change-next-${v.userId}`} value={changeNextSteps[v.userId] ?? ''} disabled={pending} onChange={(e) => setChangeNextSteps((notes) => ({ ...notes, [v.userId]: e.target.value }))} />
                    </Field>
                    <div className="validators__actions">
                      <Button size="sm" variant="secondary" disabled={!approver || pending} onClick={() => run(() => decideAreaChange(admin?.id ?? '', v.userId, 'approved', ''), 'Áreas aprovadas.')}>
                        Aprovar especialização
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={!approver || pending || [changeNotes[v.userId], changeReasons[v.userId], changeNextSteps[v.userId]].some((text) => (text ?? '').trim().length < 10)}
                        onClick={() => run(() => decideAreaChange(admin?.id ?? '', v.userId, 'declined', changeNotes[v.userId] ?? '', { reason: changeReasons[v.userId] ?? '', nextSteps: changeNextSteps[v.userId] ?? '' }), 'Solicitação recusada.')}
                      >
                        Recusar solicitação
                      </Button>
                    </div>
                  </div>
                )}
                {(['pause', 'exit'] as const).map((kind) => {
                  const request = v[kind]
                  if (!request) return null
                  const what = kind === 'pause' ? 'Pausa' : 'Saída'
                  return (
                    <div key={kind} className="validators__row">
                      <p className="validators__caption">
                        {what} {request.decidedAt ? `aprovada em ${formatDate(request.decidedAt)}` : `pedida em ${formatDate(request.requestedAt)}`}: {request.reason}
                      </p>
                      {!request.decidedAt && (
                        <Button size="sm" variant="secondary" disabled={pending} onClick={() => run(() => approveValidatorStepBack(admin?.id ?? '', v.userId, kind), `${what} aprovada.`)}>
                          Aprovar {what.toLowerCase()}
                        </Button>
                      )}
                    </div>
                  )
                })}
                {superAdmin && !v.suspension && (
                  <Field id={`suspension-${v.userId}`} label="Motivo da suspensão" required hint="Ao menos 10 caracteres. Os pedidos voltam à frente da fila.">
                    <Input id={`suspension-${v.userId}`} value={suspensionReasons[v.userId] ?? ''} disabled={pending} onChange={(e) => setSuspensionReasons((reasons) => ({ ...reasons, [v.userId]: e.target.value }))} />
                  </Field>
                )}
                {superAdmin && (
                  <div className="validators__actions">
                    {v.suspension ? (
                      <Button size="sm" variant="secondary" disabled={pending} onClick={() => run(() => reinstateValidator(admin?.id ?? '', v.userId), 'Reativado.')}>
                        Reativar
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={pending || (suspensionReasons[v.userId] ?? '').trim().length < 10}
                        onClick={() => run(async () => {
                          await suspendValidator(admin?.id ?? '', v.userId, suspensionReasons[v.userId] ?? '')
                          setSuspensionReasons((reasons) => ({ ...reasons, [v.userId]: '' }))
                        }, 'Suspenso; pedidos voltaram à fila.')}
                      >
                        Suspender
                      </Button>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
