import { Link } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { SquadCrest } from '@/components/squads/squad-crest'
import { Card } from '@/components/ui/card'
import { useActionRunner } from '@/hooks/use-action-runner'
import type { CaptainInvitation, MockDb } from '@/mocks/db'
import { formatDate, myCaptainInvitations } from '@/mocks/squads'
import { acceptCaptainInvitation, declineCaptainInvitation } from '../actions'
import './captain-invitation-card.css'

/**
 * The staff invited this person to captain a squad: they accept (and leave the squad they are in) or decline,
 * which sends the allocation back to the staff. Shown in Meu squad, of any squad, until answered.
 */
export function CaptainInvitationCard({ state, userId }: { state: MockDb; userId: string }) {
  const { run, pending, error } = useActionRunner()
  const invitations = myCaptainInvitations(state, userId)
  if (invitations.length === 0) return null
  const inSquad = state.memberships.some((m) => m.userId === userId && m.leftAt === null)
  return (
    <>
      {invitations.map((i) => {
        const squad = state.squads.find((s) => s.id === i.squadId)
        return (
          <Card key={i.id} className="captain-invitation-card" aria-label="Convite para capitão">
            <h2>
              Convite para capitão de <Link to={`/squads/${squad?.slug}`}>{squad?.name}</Link>
            </h2>
            <p className="captain-invitation-card__text">
              {i.startsOn ? `Você assume em ${formatDate(i.startsOn)}.` : 'Você assume ao aceitar.'}
              {inSquad ? ' Sua participação no squad atual termina.' : ''}
            </p>
            <div className="captain-invitation-card__buttons">
              <Button size="sm" variant="secondary" disabled={pending} onClick={() => run(() => declineCaptainInvitation(userId, i.id))}>
                Recusar
              </Button>
              <Button size="sm" loading={pending} onClick={() => run(() => acceptCaptainInvitation(userId, i.id))}>
                Aceitar
              </Button>
            </div>
            <FormMessage tone="error">{error}</FormMessage>
          </Card>
        )
      })}
    </>
  )
}

/**
 * The page of a squad the person is only invited to captain: the invitation is the whole content, with the
 * squad, who invited and when, the reason and the answer. Accepting opens Meu squad as captain.
 */
export function CaptainInvitationMain({ state, userId, invitation }: { state: MockDb; userId: string; invitation: CaptainInvitation }) {
  const { run, pending, error } = useActionRunner()
  const squad = state.squads.find((s) => s.id === invitation.squadId)
  const inviter = state.users.find((u) => u.id === invitation.invitedBy)
  const inSquad = state.memberships.some((m) => m.userId === userId && m.leftAt === null)
  return (
    <Card className="captain-invitation-main" aria-label="Convite para capitão">
      <div className="captain-invitation-main__squad">
        {squad?.crest && <SquadCrest crest={squad.crest} size="lg" />}
        <div className="captain-invitation-main__about">
          <h2>
            <Link to={`/squads/${squad?.slug}`} title={squad?.name}>
              {squad?.name}
            </Link>
          </h2>
          {squad?.description && <p>{squad.description}</p>}
        </div>
      </div>
      <dl className="captain-invitation-main__facts">
        <div>
          <dt>Convite</dt>
          <dd>
            De {inviter?.name ?? 'a staff'}, em {formatDate(invitation.createdAt)}.
          </dd>
        </div>
        {invitation.reason && (
          <div>
            <dt>Motivo</dt>
            <dd>{invitation.reason}</dd>
          </div>
        )}
        <div>
          <dt>Quando você assume</dt>
          <dd>
            {invitation.startsOn ? `Em ${formatDate(invitation.startsOn)}.` : 'Ao aceitar.'}
            {inSquad ? ' Sua participação no squad atual termina.' : ''}
          </dd>
        </div>
      </dl>
      <div className="captain-invitation-main__buttons">
        <Button loading={pending} onClick={() => run(() => acceptCaptainInvitation(userId, invitation.id))}>
          Aceitar
        </Button>
        <Button variant="secondary" disabled={pending} onClick={() => run(() => declineCaptainInvitation(userId, invitation.id))}>
          Recusar
        </Button>
      </div>
      <FormMessage tone="error">{error}</FormMessage>
    </Card>
  )
}
