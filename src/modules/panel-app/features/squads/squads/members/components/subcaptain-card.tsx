import { useState } from 'react'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useActionRunner } from '@/hooks/use-action-runner'
import { useNow } from '@/hooks/use-now'
import type { MockDb, Squad } from '@/mocks/db'
import { activeProject, captainInvitesSubcaptain, formatDate, openVote, squadVoters, subcaptainOf, voteBlocker, voteOpensBy, votePhase } from '@/mocks/squads'
import { answerSubcaptainInvitation, inviteSubcaptain, leaveSubcaptainRole, openSubcaptainVote, signUpForSubcaptain, voteForSubcaptain } from '../actions'
import './subcaptain-card.css'

/**
 * The squad's subcaptain: who holds the role, or the vote that picks one (sign-up, then yes or no on each
 * candidate, no count shown), or the captain's invitation when nobody was elected.
 */
export function SubcaptainCard({ state, squad, userId }: { state: MockDb; squad: Squad; userId: string }) {
  const now = useNow()
  const { run, pending, error } = useActionRunner()
  const [invitee, setInvitee] = useState('')
  const name = (id: string) => state.users.find((u) => u.id === id)?.name ?? 'Alguém'
  const captain = squad.captainId === userId
  const subcaptain = subcaptainOf(state, squad)
  const vote = openVote(state, squad.id)
  const voters = squadVoters(state, squad.id)
  const opensBy = voteOpensBy(state, squad)
  if (!activeProject(state, squad.id) && !subcaptain) return null

  let body: React.ReactNode = null
  if (subcaptain) {
    body = (
      <>
        <p className="subcaptain-card__text">{subcaptain === userId ? 'Você é o subcapitão.' : `${name(subcaptain)} é o subcapitão.`}</p>
        {subcaptain === userId && (
          <Button variant="secondary" size="sm" loading={pending} onClick={() => run(() => leaveSubcaptainRole(userId, squad.id))}>
            Deixar o papel
          </Button>
        )}
      </>
    )
  } else if (squad.subcaptainInviteeId) {
    body =
      squad.subcaptainInviteeId === userId ? (
        <>
          <p className="subcaptain-card__text">O capitão convidou você para subcapitão.</p>
          <div className="subcaptain-card__buttons">
            <Button size="sm" variant="secondary" disabled={pending} onClick={() => run(() => answerSubcaptainInvitation(userId, squad.id, false))}>
              Recusar
            </Button>
            <Button size="sm" loading={pending} onClick={() => run(() => answerSubcaptainInvitation(userId, squad.id, true))}>
              Aceitar
            </Button>
          </div>
        </>
      ) : (
        <p className="subcaptain-card__text">Convite enviado a {name(squad.subcaptainInviteeId)}.</p>
      )
  } else if (vote && votePhase(vote, now) === 'signup') {
    const signed = vote.candidates.some((c) => c.userId === userId)
    body = (
      <>
        <p className="subcaptain-card__text">Inscrições abertas até {formatDate(vote.signupEndsAt)}.</p>
        {vote.candidates.length > 0 && <p className="subcaptain-card__text">Inscritos: {vote.candidates.map((c) => name(c.userId)).join(', ')}.</p>}
        {!captain && voters.includes(userId) &&
          (signed ? (
            <p className="subcaptain-card__text">Você se inscreveu.</p>
          ) : (
            <Button variant="secondary" size="sm" loading={pending} onClick={() => run(() => signUpForSubcaptain(userId, squad.id))}>
              Me inscrever
            </Button>
          ))}
      </>
    )
  } else if (vote) {
    const ballots = vote.ballots.filter((b) => b.voterId === userId)
    body = (
      <>
        <p className="subcaptain-card__text">Votação aberta até {formatDate(vote.votingEndsAt)}.</p>
        <ul className="subcaptain-card__candidates">
          {vote.candidates.map((c) => {
            const mine = ballots.find((b) => b.candidateId === c.userId)
            return (
              <li key={c.userId}>
                <span title={name(c.userId)}>{name(c.userId)}</span>
                {c.userId === userId || !voters.includes(userId) ? null : mine ? (
                  <span className="subcaptain-card__text">Você votou {mine.yes ? 'sim' : 'não'}.</span>
                ) : (
                  <span className="subcaptain-card__buttons">
                    <Button size="sm" variant="secondary" disabled={pending} onClick={() => run(() => voteForSubcaptain(userId, squad.id, c.userId, false))}>
                      Não
                    </Button>
                    <Button size="sm" variant="secondary" disabled={pending} onClick={() => run(() => voteForSubcaptain(userId, squad.id, c.userId, true))}>
                      Sim
                    </Button>
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      </>
    )
  } else if (captainInvitesSubcaptain(state, squad)) {
    const options = voters.filter((id) => id !== userId)
    body = captain ? (
      <>
        <p className="subcaptain-card__text">Ninguém foi eleito. Convide alguém do squad.</p>
        {options.length > 0 && (
          <ToggleGroup type="single" variant="chips" aria-label="Quem convidar" value={invitee} onValueChange={setInvitee} disabled={pending}>
            {options.map((id) => (
              <ToggleGroupItem key={id} value={id}>
                {name(id)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
        <Button variant="secondary" size="sm" loading={pending} disabled={!invitee} onClick={() => run(() => inviteSubcaptain(userId, squad.id, invitee))}>
          Convidar
        </Button>
      </>
    ) : (
      <p className="subcaptain-card__text">Ninguém foi eleito; o capitão convida alguém do squad.</p>
    )
  } else if (opensBy) {
    body = (
      <>
        <p className="subcaptain-card__text">
          {captain ? `Abra a votação até ${formatDate(opensBy)}; depois, ela abre sozinha.` : `A votação abre até ${formatDate(opensBy)}.`}
        </p>
        {captain && !voteBlocker(state, squad) && (
          <Button variant="secondary" size="sm" loading={pending} onClick={() => run(() => openSubcaptainVote(userId, squad.id))}>
            Abrir votação
          </Button>
        )}
      </>
    )
  }
  if (!body) return null

  return (
    <Card className="subcaptain-card" aria-label="Subcapitão">
      <h2>Subcapitão</h2>
      {body}
      <FormMessage tone="error">{error}</FormMessage>
    </Card>
  )
}
