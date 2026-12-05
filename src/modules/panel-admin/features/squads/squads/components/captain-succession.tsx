import { useState } from 'react'
import { Field } from '@/components/field'
import { StateChip } from '@/components/state-chip'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { Combobox } from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { MockDb, Project, Squad } from '@/mocks/db'
import { formatDate, formatDateTime, interimBlocker, openCaptainInvitation, openLeave, userName } from '@/mocks/squads'
import { extendCaptainLeave, inviteInterim, inviteInterimAsCaptain, pauseProject, replyCaptainExit, resumeProject } from '../actions'
import './captain-succession.css'

/** The words the staff starts from when it answers a captain who left: it confirms the exit and thanks them. Editable. */
const SUGGESTED_REPLY = 'Recebemos a sua saída e agradecemos por conduzir o squad. Obrigado pelo tempo e pelo cuidado com o time.'

type Run = (action: () => Promise<unknown>, onSuccess?: string | (() => void)) => void

/**
 * What the staff does when nobody leads a squad (04/12), in one place: answers the captain who left (confirms and thanks; the staff
 * never approves or refuses an exit and is the only one who reads the reason), follows a captain's leave (invites an interim, extends
 * once, invites the interim to be captain at the end) and, as the last resort, pauses the project or resumes it.
 */
export function CaptainSuccession({ state, squad, project, adminId, run, pending }: { state: MockDb; squad: Squad; project: Project | undefined; adminId: string; run: Run; pending: boolean }) {
  const [reply, setReply] = useState(SUGGESTED_REPLY)
  const [interimId, setInterimId] = useState<string | null>(null)
  const [pauseReason, setPauseReason] = useState('')
  const exit = (state.captainExits ?? []).filter((e) => e.squadId === squad.id && !e.staffReply).at(-1)
  const lastExit = (state.captainExits ?? []).filter((e) => e.squadId === squad.id).at(-1)
  const leave = openLeave(state, squad.id)
  const invitation = openCaptainInvitation(state, squad.id)
  const canPause = project?.status === 'active' && !squad.captainId
  const paused = project?.status === 'paused'
  if (!exit && !leave && !canPause && !paused) return null

  const name = (id: string | null) => userName(state, id)
  const leaveEnded = !!leave && new Date(leave.endsAt).getTime() <= Date.now()
  const interimOptions = state.users
    .filter((u) => u.onboardedAt && !interimBlocker(state, u.id, squad.id))
    .map((u) => ({ value: u.id, label: u.name }))

  return (
    <Card aria-labelledby="succession-title">
      <CardHeader>
        <h2 id="succession-title">Quem conduz o squad</h2>
        {paused ? <StateChip entity="project" state="paused" /> : !squad.captainId && project && <StateChip entity="squad" state="awaiting-captain" />}
      </CardHeader>
      <div className="captain-succession">
        {exit && (
          <section className="captain-succession__block" aria-label="Saída do capitão">
            <p>
              <strong>{name(exit.captainId)}</strong> deixou a capitania em {formatDate(exit.createdAt)}. Não há o que aprovar: a saída vale na hora. Responda ao capitão.
            </p>
            <p className="admin-squad__muted">
              {exit.successorId
                ? `${name(exit.successorId)} assumiu${exit.successorKind === 'subcaptain' ? ' como subcapitão' : exit.successorKind === 'invitee' ? ' a convite do capitão' : ''}.`
                : exit.inviteeId
                  ? invitation
                    ? `${name(exit.inviteeId)} foi convidado e responde até ${formatDateTime(invitation.expiresAt)}.`
                    : `${name(exit.inviteeId)} não assumiu. Aloque um capitão temporário abaixo.`
                  : 'Sem subcapitão nem convidado. Aloque um capitão temporário abaixo.'}
            </p>
            <p className="captain-succession__reason">
              <span className="admin-squad__caption">Motivo, só a staff lê</span>
              {exit.reason}
            </p>
            <Field id="exit-reply" label="Resposta ao capitão" hint="Confirma a saída e agradece. O capitão lê no sino.">
              <Textarea id="exit-reply" rows={3} value={reply} onChange={(e) => setReply(e.target.value)} />
            </Field>
            <div className="admin-squad__actions">
              <Button size="sm" loading={pending} disabled={reply.trim().length < 10} onClick={() => run(() => replyCaptainExit(adminId, exit.id, reply), 'Resposta enviada.')}>
                Responder ao capitão
              </Button>
            </div>
          </section>
        )}
        {!exit && lastExit && !squad.captainId && project && (
          <p className="admin-squad__muted">Resposta já enviada a {name(lastExit.captainId)}. O squad aguarda um capitão: aloque um capitão temporário abaixo.</p>
        )}

        {leave && (
          <section className="captain-succession__block" aria-label="Afastamento do capitão">
            <p>
              <strong>{name(leave.captainId)}</strong> está afastado até {formatDate(leave.endsAt)}
              {leave.extendedAt ? ' (prorrogado)' : ''}. {leave.interimId ? `${name(leave.interimId)} cobre como interino.` : 'Ninguém cobre ainda.'}
            </p>
            <p className="captain-succession__reason">
              <span className="admin-squad__caption">Motivo, só a staff lê</span>
              {leave.reason}
            </p>
            {!leave.interimId && (
              <div className="admin-squad__form">
                <Field id="interim" label="Convidar um interino" hint="Do squad ou sem squad. Capitão e membro de outro squad não podem. A pessoa aceita ou recusa.">
                  <Combobox id="interim" options={interimOptions} value={interimId} onValueChange={setInterimId} placeholder="Busque pelo nome" emptyText="Ninguém pode ser interino agora." />
                </Field>
                <div className="admin-squad__actions">
                  <Button size="sm" variant="secondary" loading={pending} disabled={!interimId || !!invitation} onClick={() => interimId && run(() => inviteInterim(adminId, squad.id, interimId), 'Convite enviado.')}>
                    Convidar interino
                  </Button>
                </div>
                {invitation?.kind === 'interim' && <p className="admin-squad__muted">Convite a {name(invitation.userId)}, responde até {formatDateTime(invitation.expiresAt)}.</p>}
              </div>
            )}
            <div className="admin-squad__actions">
              {!leave.extendedAt && (
                <Button size="sm" variant="secondary" disabled={pending} onClick={() => run(() => extendCaptainLeave(adminId, leave.id), 'Afastamento prorrogado.')}>
                  Prorrogar o afastamento
                </Button>
              )}
              {leaveEnded && leave.interimId && (
                <Button size="sm" loading={pending} disabled={!!invitation} onClick={() => run(() => inviteInterimAsCaptain(adminId, leave.id), 'Convite enviado.')}>
                  Convidar {name(leave.interimId)} para ser capitão
                </Button>
              )}
            </div>
          </section>
        )}

        {canPause && (
          <section className="captain-succession__block" aria-label="Pausar o projeto">
            <p className="admin-squad__muted">Se ninguém assumir, o projeto pode ficar Pausado, com motivo. Ele segue sendo o projeto do squad, e quem espera numa candidatura continua esperando.</p>
            <Field id="pause-reason" label="Motivo da pausa" hint="O squad lê o motivo.">
              <Input id="pause-reason" value={pauseReason} onChange={(e) => setPauseReason(e.target.value)} />
            </Field>
            <div className="admin-squad__actions">
              <Button size="sm" variant="secondary" loading={pending} disabled={pauseReason.trim().length < 10} onClick={() => run(() => pauseProject(adminId, project!.id, pauseReason), 'Projeto pausado.')}>
                Pausar o projeto
              </Button>
            </div>
          </section>
        )}
        {paused && project && (
          <section className="captain-succession__block" aria-label="Projeto pausado">
            <p>
              Pausado desde {formatDate(project.pausedAt)}
              {project.pauseReason ? `: ${project.pauseReason}` : ''}.
            </p>
            <p className="admin-squad__muted">{squad.captainId ? 'O squad tem capitão. Ao retomar, quem estava no squad é avisado.' : 'Aloque um capitão para poder retomar o projeto.'}</p>
            <div className="admin-squad__actions">
              <Button size="sm" loading={pending} disabled={!squad.captainId} onClick={() => run(() => resumeProject(adminId, project.id), 'Projeto retomado.')}>
                Retomar o projeto
              </Button>
            </div>
          </section>
        )}
      </div>
    </Card>
  )
}
