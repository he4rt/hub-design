import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { ProjectSummary } from '@/components/squads/project-summary'
import { SquadCrest } from '@/components/squads/squad-crest'
import { StateChip } from '@/components/state-chip'
import { Button } from '@/components/ui/button'
import { Avatar } from '@/components/ui/avatar'
import { Card, CardHeader } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Combobox } from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import { TrailLog, TrailLogItem } from '@/components/ui/trail-log'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { useNow } from '@/hooks/use-now'
import { db, useDb, type RoleId, type SquadLogEntry } from '@/mocks/db'
import { projectProvisioned } from '@/mocks/github'
import { activeMemberships, activeProject, captainExitState, captainLeaveState, findSquadBySlug, followUpItems, openExit, formatDate, inactivityCases, type InactivityCase, isSuperAdmin, LOG_LABELS, openCaptainInvitation, pendingEndRequest, projectReviewOf, SQUAD_ROLE_LABELS, subcaptainOf } from '@/mocks/squads'
import { useAdmin } from '@/modules/panel-admin/hooks/use-admin'
import { approveProjectDraft, cancelCaptainInvitation, canCreateProject, changeCaptain, closeProject, decideProjectEnd, reassignBlocker, reassignMember, reassignRoles, removeMember } from '../actions'
import { CaptainField } from '../components/captain-field'
import { CaptainSuccession } from '../components/captain-succession'
import { EndRequestDecision } from '../components/end-request-decision'
import { ProjectReviewDecision } from '../components/project-review-decision'
import './show.css'

/** Dot color of each log entry: accepted in success, joined or started in movement, the rest as past. */
const LOG_TONES: Record<SquadLogEntry['kind'], 'success' | 'move' | 'past'> = {
  'project-started': 'move',
  'project-ended': 'past',
  'member-joined': 'move',
  'member-left': 'past',
  'member-removed': 'past',
  'member-reassigned': 'past',
  'captain-changed': 'move',
  'captain-leaving': 'past',
  'member-leaving': 'past',
  'member-carried': 'move',
  'project-end-requested': 'move',
  'project-end-refused': 'past',
  'project-approved': 'success',
  'captain-exited': 'past',
  'captain-leave-started': 'past',
  'captain-leave-ended': 'move',
  'interim-started': 'move',
  'project-paused': 'past',
  'project-resumed': 'move',
  'captain-invited': 'move',
  'captain-declined': 'past',
  'subcaptain-vote-opened': 'move',
  'subcaptain-changed': 'move',
  'project-extended': 'past',
  'crest-changed': 'past',
  'delivery-accepted': 'success',
}

/** Where the person stands with the captain's message, in one line. */
function messageState(c: InactivityCase): string {
  const m = c.membership
  if (c.state === 'no-message') return 'Sem mensagem.'
  if (c.state === 'continue') return `Respondeu "Vou continuar" em ${formatDate(m.inactivityAnsweredAt)}.`
  if (c.state === 'leave') return `Respondeu "Quero sair" em ${formatDate(m.inactivityAnsweredAt)}.`
  return `Mensagem enviada em ${formatDate(m.inactivityMessageAt)}, sem resposta. Pode liberar o lugar a partir de ${formatDate(c.freeAt)}.`
}

/** Squad in the admin: projects, members and log. Removing, reassigning and replacing the captain are the super admin's. */
export default function Show() {
  const { squad: slug } = useParams()
  const admin = useAdmin()
  const state = useDb((s) => s)
  const squad = findSquadBySlug(state, slug)
  const { run, pending, error, success } = useActionRunner()
  const [captainId, setCaptainId] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const [target, setTarget] = useState('')
  const [targetRole, setTargetRole] = useState<RoleId | null>(null)
  const [refusal, setRefusal] = useState('')
  const [archive, setArchive] = useState(false)
  const now = useNow()

  useDebugActions('Squad (admin)', [
    {
      label: 'GitHub confirma o projeto em criação',
      run: () => {
        const p = state.projects.find((x) => x.squadId === squad?.id && x.status === 'provisioning')
        run(() => projectProvisioned(p?.id ?? 'nenhum'))
      },
    },
    { label: 'Preencher motivo', run: () => setReason('Inativo há dois meses, sem resposta no Discord.') },
    {
      label: 'Entrar como Marina (staff, não super admin)',
      run: () => db.set((s) => ({ ...s, adminSession: { userId: 'u8' } })),
    },
    { label: 'Entrar como Daniel (super admin)', run: () => db.set((s) => ({ ...s, adminSession: { userId: 'u1' } })) },
    {
      label: 'Capitão pede o encerramento',
      description: 'O que requestProjectEnd grava, como se o capitão pedisse em Meu squad.',
      run: () => {
        const p = activeProject(state, squad?.id ?? '')
        if (!p || !squad?.captainId) return
        db.set((s) => ({
          ...s,
          projectEndRequests: [
            ...s.projectEndRequests,
            { id: crypto.randomUUID().slice(-12), projectId: p.id, requestedBy: squad.captainId!, reason: 'O checkout está pronto e entregue.', criteriaMet: p.acceptanceCriteria.map((c) => c.id), archiveRepository: false, status: 'pending', decidedBy: null, decidedAt: null, refusalReason: null, createdAt: new Date().toISOString() },
          ],
        }))
      },
    },
    { label: 'Preencher motivo da recusa', run: () => setRefusal('Ainda falta o critério de testes do cupom.') },
    {
      label: 'Capitão sai da capitania (sem subcapitão: aguardando capitão)',
      description: 'O que leaveCaptaincy grava. Com subcapitão, ele assume na hora.',
      run: () => squad?.captainId && db.set((s) => captainExitState(s, squad.id, squad.captainId!, 'Mudei de emprego e não tenho mais tempo para conduzir o squad.', null, Date.now())),
    },
    {
      label: 'Capitão se afasta por um tempo',
      run: () => squad?.captainId && db.set((s) => captainLeaveState(s, squad.id, squad.captainId!, 'Vou viajar a trabalho e fico sem tempo por algumas semanas.', Date.now())),
    },
    {
      label: 'Chegar o fim do afastamento',
      run: () => db.set((s) => ({ ...s, captainLeaves: s.captainLeaves.map((l) => (l.squadId === squad?.id && l.status === 'open' ? { ...l, endsAt: new Date(Date.now() - 60_000).toISOString() } : l)) })),
    },
    {
      label: 'Passar 15 dias sem capitão',
      run: () => db.set((s) => ({ ...s, squads: s.squads.map((q) => (q.id === squad?.id && !q.captainId ? { ...q, captainlessSince: new Date(Date.now() - 15 * 86_400_000).toISOString() } : q)) })),
    },
    {
      label: 'Passar 8 dias com o projeto pausado (lembrete à staff)',
      run: () => db.set((s) => ({ ...s, projects: s.projects.map((p) => (p.squadId === squad?.id && p.status === 'paused' ? { ...p, pausedAt: new Date(Date.now() - 8 * 86_400_000).toISOString(), pausedRemindedAt: null } : p)) })),
    },
    {
      label: 'Tirar o subcapitão (squad sem subcapitão)',
      run: () => db.set((s) => ({ ...s, squads: s.squads.map((q) => (q.id === squad?.id ? { ...q, subcaptainId: null, captainSince: new Date(Date.now() - 8 * 86_400_000).toISOString() } : q)), subcaptainVotes: s.subcaptainVotes.filter((v) => v.squadId !== squad?.id) })),
    },
    {
      label: 'Convidado recusa o convite (vai para Pedidos)',
      description: 'O que declineCaptainInvitation grava, como se a pessoa recusasse no Hub.',
      run: () =>
        db.set((s) => ({
          ...s,
          captainInvitations: s.captainInvitations.map((i) => (i.squadId === squad?.id && i.status === 'pending' ? { ...i, status: 'declined' as const, decidedAt: new Date().toISOString() } : i)),
        })),
    },
    { label: 'Recusa curta (erro esperado)', run: () => setRefusal('Não.') },
  ])

  if (!squad || !admin) return <NotFound />

  const superAdmin = isSuperAdmin(admin)
  const project = activeProject(state, squad.id)
  const members = project ? activeMemberships(state, project.id) : []
  const otherSquads = state.squads.filter((s) => s.id !== squad.id && activeProject(state, s.id)?.status === 'active')
  const invitation = openCaptainInvitation(state, squad.id)
  // Anyone on the staff allocates a captain when nobody leads (the captain left); replacing a sitting captain is the super admin's.
  const canChangeCaptain = !invitation && (!squad.captainId || superAdmin)
  const replacing = !!squad.captainId
  const waitingExit = !!openExit(state, squad.id)
  const squadFollowUp = followUpItems(state, now).filter((i) => i.squadId === squad.id)
  const subcaptainId = subcaptainOf(state, squad)
  const endRequest = pendingEndRequest(state, project?.id)
  const draftReview = project?.status === 'draft' ? projectReviewOf(state, project.id) : undefined
  // The staff follows the inactivity cases; the captain (or the super admin, in Meu squad) acts on them.
  const followUp = inactivityCases(state, project?.id, now)

  const captain = state.users.find((u) => u.id === squad.captainId)
  const userName = (id: string | null) => state.users.find((u) => u.id === id)?.name ?? 'Membro removido'
  const log = state.squadLog.filter((e) => e.squadId === squad.id).sort((a, b) => b.at.localeCompare(a.at))

  return (
    <div className="admin-squad">
      <div className="admin-squad__head">
        <PageHeader
          path={[{ to: '/admin/squads', label: 'Squads' }]}
          kind="Gestão do squad"
          title={squad.name}
          description={squad.description}
          status={squad.crest ? <SquadCrest crest={squad.crest} size="sm" /> : undefined}
          actions={
            <Button asChild variant="secondary">
              <Link to={`/squads/${squad.slug}`}>Página pública</Link>
            </Button>
          }
        />
        <FormMessage tone={error ? 'error' : 'success'}>{error ?? success}</FormMessage>
      </div>

      <Card>
        <CardHeader>
          <h2 className="admin-squad__truncate">{project ? project.name : 'Sem projeto ativo'}</h2>
          {project ? <StateChip entity="project" state={project.status} /> : <StateChip entity="squad" state={squad.status} />}
        </CardHeader>
        {/* An inactive squad: one line with the reason and the action that changes it. */}
        {!squad.captainId && !invitation ? (
          <div className="admin-squad__inactive">
            <p>{project ? 'Aguardando capitão.' : 'Inativo, sem capitão.'}</p>
            <Button asChild>
              <a href="#captain">Alocar capitão</a>
            </Button>
          </div>
        ) : !project ? (
          <div className="admin-squad__inactive">
            <p>Inativo, sem projeto.</p>
            {canCreateProject(squad.id) && (
              <Button asChild>
                <Link to={`/admin/squads/${squad.slug}/projects/create`}>Novo projeto</Link>
              </Button>
            )}
          </div>
        ) : null}
        {project && <ProjectSummary project={project} />}
      </Card>

      {project && draftReview?.status === 'pending' && (
        <Card>
          <CardHeader>
            <h2>Projeto novo do capitão</h2>
          </CardHeader>
          <ProjectReviewDecision
            key={project.id}
            project={project}
            review={draftReview}
            requesterName={userName(draftReview.requestedBy)}
            pending={pending}
            onApprove={(checklist) => run(() => approveProjectDraft(admin.id, project.id, { checklist }), 'Projeto aprovado. As candidaturas abrem em seguida.')}
          />
        </Card>
      )}

      {project?.status === 'active' && (
        <Card className={endRequest ? 'admin-squad__end-request' : undefined}>
          <CardHeader>
            <h2>{endRequest ? 'Pedido de encerramento' : 'Encerrar projeto'}</h2>
          </CardHeader>
          {endRequest ? (
            <EndRequestDecision
              request={endRequest}
              criteria={project.acceptanceCriteria}
              requesterName={userName(endRequest.requestedBy)}
              refusal={refusal}
              onRefusalChange={setRefusal}
              pending={pending}
              onDecide={(decision) =>
                run(() => decideProjectEnd(admin.id, endRequest.id, { decision, reason: decision === 'refused' ? refusal : '' }), decision === 'refused' ? 'Pedido devolvido ao capitão.' : 'Projeto encerrado.')
              }
            />
          ) : (
            <>
              <label className="admin-squad__check">
                <Checkbox checked={archive} onCheckedChange={(v) => setArchive(v === true)} disabled={pending} />
                Arquivar também o repositório no GitHub
              </label>
              <div className="admin-squad__actions">
                <Button variant="danger" loading={pending} onClick={() => run(() => closeProject(admin.id, project.id, { archiveRepository: archive }), 'Projeto encerrado.')}>
                  Encerrar projeto
                </Button>
              </div>
            </>
          )}
        </Card>
      )}

      <Card>
        <CardHeader>
          <h2 id="captain">Capitão</h2>
          {!captain && <StateChip entity="squad" state="vacancy" />}
        </CardHeader>
        {captain ? (
          <div className="admin-squad__person">
            <Avatar src={captain.photoUrl} name={captain.name} size="sm" />
            <span className="admin-squad__name">{captain.name}</span>
            {squad.captainSince && <span className="admin-squad__muted">Desde {formatDate(squad.captainSince)}.</span>}
          </div>
        ) : (
          <p className="admin-squad__muted">Sem capitão.</p>
        )}
        {subcaptainId && <p className="admin-squad__muted">Subcapitão: {userName(subcaptainId)}.</p>}
        {invitation && (
          <div className="admin-squad__inactive">
            <p>
              {`Convite${invitation.kind === 'interim' ? ' de interino' : ''} enviado a ${userName(invitation.userId)} em ${formatDate(invitation.createdAt)}, esperando resposta${invitation.expiresAt ? ` até ${formatDate(invitation.expiresAt)}` : ''}.`}
            </p>
            <Button variant="secondary" size="sm" disabled={pending} onClick={() => run(() => cancelCaptainInvitation(admin.id, invitation.id), 'Convite cancelado.')}>
              Cancelar convite
            </Button>
          </div>
        )}
        {canChangeCaptain ? (
          <div className="admin-squad__form">
            <CaptainField value={captainId} onChange={setCaptainId} />
            {replacing && (
              <Field id="captain-reason" label="Motivo da troca (obrigatório)" hint="Fica no histórico do squad para a staff.">
                <Input id="captain-reason" value={reason} onChange={(e) => setReason(e.target.value)} />
              </Field>
            )}
            <div className="admin-squad__actions">
              <Button
                variant="secondary"
                loading={pending}
                disabled={!captainId || (replacing && reason.trim().length < 10)}
                onClick={() => run(() => changeCaptain(admin.id, squad.id, captainId ?? '', reason), 'Convite enviado.')}
              >
                {squad.captainId ? 'Trocar capitão' : waitingExit ? 'Alocar capitão temporário' : 'Alocar capitão'}
              </Button>
            </div>
          </div>
        ) : invitation ? null : (
          <p className="admin-squad__muted">Trocar o capitão é com o super admin.</p>
        )}
      </Card>

      <CaptainSuccession state={state} squad={squad} project={project} adminId={admin.id} run={run} pending={pending} />

      <Card>
        <CardHeader>
          <h2>Pessoas ({members.length})</h2>
        </CardHeader>
        {members.length === 0 ? (
          <p className="admin-squad__muted">Ninguém no projeto agora.</p>
        ) : (
          <>
            {superAdmin && (
              <div className="admin-squad__form">
                <Field id="member-reason" label="Motivo" hint="Obrigatório para tirar ou realocar; fica no log com o seu nome.">
                  <Input id="member-reason" value={reason} onChange={(e) => setReason(e.target.value)} />
                </Field>
                <Field id="target" label="Realocar para">
                  <Combobox
                    id="target"
                    options={otherSquads.map((sq) => ({ value: sq.id, label: sq.name }))}
                    value={target || null}
                    onValueChange={(v) => {
                      setTarget(v ?? '')
                      setTargetRole(null)
                    }}
                    placeholder="Squad com projeto ativo"
                    emptyText="Nenhum outro squad com projeto ativo."
                  />
                </Field>
                <Field id="target-role" label="Função no destino" hint="Só as funções com lugar livre no projeto de destino.">
                  <Combobox
                    id="target-role"
                    options={reassignRoles(state, target).map((id) => ({ value: id, label: SQUAD_ROLE_LABELS[id] }))}
                    value={targetRole}
                    onValueChange={(v) => setTargetRole((v as RoleId | null) ?? null)}
                    placeholder={target ? 'Escolha a função' : 'Escolha o squad antes'}
                    emptyText={target ? 'Nenhuma função com lugar livre no destino.' : 'Escolha o squad antes.'}
                  />
                </Field>
              </div>
            )}
            <ul className="admin-squad__list">
              {members.map((m) => {
                const user = state.users.find((u) => u.id === m.userId)
                const blocked = target ? reassignBlocker(state, m, target, targetRole) : null
                // Moving into another function is allowed, and the staff reads it before confirming.
                const changesRole = !blocked && !!m.roleId && !!targetRole && targetRole !== m.roleId
                return (
                  <li key={m.id}>
                    <div className="admin-squad__person">
                      <Avatar src={user?.photoUrl ?? null} name={user?.name ?? '?'} size="sm" />
                      <div className="admin-squad__who">
                        <span className="admin-squad__name" title={user?.name}>
                          {user?.name}
                        </span>
                        <span className="admin-squad__caption">
                          {m.userId === squad.captainId ? 'Capitão' : m.userId === subcaptainId ? 'Subcapitão' : m.roleId ? SQUAD_ROLE_LABELS[m.roleId] : 'Sem função'}
                        </span>
                        {changesRole && (
                          <span className="admin-squad__warning">
                            Muda de função: de {SQUAD_ROLE_LABELS[m.roleId!]} para {SQUAD_ROLE_LABELS[targetRole!]}. A pessoa é avisada.
                          </span>
                        )}
                      </div>
                    </div>
                    {superAdmin && (
                      <div className="admin-squad__actions">
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={pending || !target || !!blocked}
                          title={blocked ?? undefined}
                          onClick={() => run(() => reassignMember(admin.id, m.id, target, targetRole, reason), 'Membro realocado.')}
                        >
                          Realocar
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={pending}
                          onClick={() => run(() => removeMember(admin.id, m.id, reason), 'Membro retirado.')}
                        >
                          Tirar do squad
                        </Button>
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </Card>

      {(followUp.length > 0 || squadFollowUp.length > 0) && (
        <Card aria-labelledby="follow-up-title">
          <CardHeader>
            <h2 id="follow-up-title">Acompanhamento</h2>
          </CardHeader>
          <ul className="admin-squad__list">
            {squadFollowUp.map((i) => (
              <li key={i.key} className={i.strong ? 'admin-squad__strong' : undefined}>
                <span>{i.text}</span>
              </li>
            ))}
            {followUp.map((c) => {
              const user = state.users.find((u) => u.id === c.membership.userId)
              return (
                <li key={c.membership.id}>
                  <div className="admin-squad__person">
                    <Avatar src={user?.photoUrl ?? null} name={user?.name ?? '?'} size="sm" />
                    <div className="admin-squad__who">
                      <span className="admin-squad__name" title={user?.name}>
                        {user?.name}
                      </span>
                      <span className="admin-squad__caption">
                        {c.days} {c.days === 1 ? 'dia' : 'dias'} sem atividade. {messageState(c)}
                      </span>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </Card>
      )}

      <Card>
        <CardHeader>
          <h2>Log do squad</h2>
        </CardHeader>
        {log.length === 0 ? (
          <p className="admin-squad__muted">Nada registrado ainda.</p>
        ) : (
          <TrailLog>
            {log.map((entry) => (
              <TrailLogItem
                key={entry.id}
                tone={LOG_TONES[entry.kind]}
                title={entry.subjectId ? `${LOG_LABELS[entry.kind]}: ${userName(entry.subjectId)}` : LOG_LABELS[entry.kind]}
                meta={`${state.projects.find((p) => p.id === entry.projectId)?.name ?? 'Squad'}, por ${userName(entry.actorId)} em ${formatDate(entry.at)}.`}
              >
                {entry.detail && <p className="admin-squad__log-text">{entry.detail}</p>}
                {entry.reason && <p className="admin-squad__log-text">Motivo: {entry.reason}</p>}
              </TrailLogItem>
            ))}
          </TrailLog>
        )}
      </Card>
    </div>
  )
}
