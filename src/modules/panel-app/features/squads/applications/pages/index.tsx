import { ShieldCheck } from 'lucide-react'
import { useState, useTransition } from 'react'
import { Link, useSearchParams } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card } from '@/components/ui/card'
import { HelpPopover } from '@/components/ui/help-popover'
import { HelpLink } from '@/modules/panel-app/components/help-link'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { useDebugActions } from '@/debug/use-debug-actions'
import { GITHUB_ORG } from '@/lib/github'
import { db, useDb } from '@/mocks/db'
import { inviteAccepted } from '@/mocks/github'
import { errorMessage } from '@/mocks/mock-action'
import { GITHUB_REQUIRED, SQUAD_ROLE_LABELS, formatDate, githubHandle, inviteEndsAt, offerEndsAt, ruleValue, waitingList } from '@/mocks/squads'
import { ExploreTabs } from '@/modules/panel-app/components/explore-tabs'
import { useAccount } from '@/modules/panel-app/hooks/use-account'
import { useNow } from '@/hooks/use-now'
import { canDeclineInvite, canWithdraw, confirmOffer, withdrawApplication } from '../actions'
import './index.css'

/** The member's applications, the captain's notes and the feedback of a decline. */
export default function Index() {
  const account = useAccount()
  // Right after sending: the form lands here with ?enviada=1.
  const [params] = useSearchParams()
  const sent = params.get('enviada') === '1'
  const state = useDb((s) => s)
  const [error, setError] = useState<string | null>(null)
  const now = useNow()
  const [pending, startTransition] = useTransition()
  // The application the member is about to withdraw, confirmed in a dialog: withdrawing is final.
  const [withdrawing, setWithdrawing] = useState<string | null>(null)
  const mine = state.applications
    .filter((a) => a.userId === account?.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  function run(action: () => Promise<unknown>) {
    setError(null)
    startTransition(async () => {
      try {
        await action()
      } catch (e) {
        setError(errorMessage(e))
      } finally {
        setWithdrawing(null)
      }
    })
  }
  const withdrawingApp = mine.find((a) => a.id === withdrawing)
  const withdrawingProject = state.projects.find((p) => p.id === withdrawingApp?.projectId)
  // "Não vou entrar" gives up a seat already reserved; "Desistir" gives up an application still in review.
  const decliningInvite = !!withdrawingApp && canDeclineInvite(withdrawingApp)

  useDebugActions('Minhas candidaturas', [
    { label: 'Entrar como Gustavo (sem candidatura)', run: () => db.set((s) => ({ ...s, session: { userId: 'u11' } })) },
    { label: 'Entrar como Letícia (recusada)', run: () => db.set((s) => ({ ...s, session: { userId: 'u10' } })) },
    {
      label: 'Pôr minha candidatura pendente na lista de espera',
      run: () => db.set((s) => ({ ...s, applications: s.applications.map((a) => (a.userId === account?.id && a.status === 'pending' ? { ...a, status: 'waitlisted', waitlistedAt: new Date().toISOString() } : a)) })),
    },
    {
      label: `Lugar oferecido a mim (${ruleValue(state, 'offer_days')} dias)`,
      run: () => db.set((s) => ({ ...s, applications: s.applications.map((a) => (a.userId === account?.id && (a.status === 'pending' || a.status === 'waitlisted') ? { ...a, status: 'offered', offeredAt: new Date().toISOString() } : a)) })),
    },
    {
      label: 'Convite do GitHub aceito',
      run: () => {
        const app = mine.find((a) => a.githubInvite === 'pending')
        run(() => inviteAccepted(app?.id ?? 'nenhuma'))
      },
    },
    {
      label: `Vencer o convite do GitHub (${ruleValue(state, 'invite_days') + 1} dias atrás)`,
      run: () =>
        db.set((s) => ({
          ...s,
          applications: s.applications.map((a) =>
            a.userId === account?.id && canDeclineInvite(a) ? { ...a, invitedAt: new Date(Date.now() - (ruleValue(s, 'invite_days') + 1) * 86_400_000).toISOString() } : a,
          ),
        })),
    },
  ])

  return (
    <div className="my-applications">
      {/* No path above the title: the tabs are the way back, and they stay put when switching pages. */}
      <ExploreTabs>
        <PageHeader
          title="Minhas candidaturas"
          status={
            <HelpPopover
              label="Dúvidas sobre as candidaturas"
              items={[
                { question: 'Quantas posso enviar?', answer: 'Uma por projeto. Você pode desistir até confirmar o lugar.' },
                { question: 'Quando recebo retorno?', answer: 'O capitão confere os critérios, e todo mundo recebe retorno antes de o projeto começar.' },
                { question: 'O que é a lista de espera?', answer: `Você atende aos critérios, mas faltou lugar. Quando um abrir, ele é oferecido a você, e você tem ${ruleValue(state, 'offer_days')} dias para confirmar.` },
                { question: 'E o convite do GitHub?', answer: `Depois do aceite, a organização ${GITHUB_ORG} manda um convite. Sua participação é confirmada quando você aceita. Se o prazo vencer, o lugar pode ir para a lista de espera.` },
              ]}
            >
              <HelpLink question="cand-retorno" />
            </HelpPopover>
          }
          description="Acompanhe suas candidaturas e leia o retorno do capitão."
        />
      </ExploreTabs>
      <Callout icon={<ShieldCheck size={16} aria-hidden />}>
        {sent ? 'Candidatura enviada. Você recebe retorno antes de o projeto começar.' : 'Uma candidatura por projeto. Você pode desistir até confirmar o lugar.'}
      </Callout>
      <Card>
        {mine.length === 0 ? (
          <div className="my-applications__row">
            <p className="my-applications__muted">Você ainda não se candidatou a nenhum projeto.</p>
            <Button asChild variant="secondary">
              <Link to="/app/squads">Explorar squads</Link>
            </Button>
          </div>
        ) : (
          <ul className="my-applications__list">
            {mine.map((app) => {
              const project = state.projects.find((p) => p.id === app.projectId)
              const squad = state.squads.find((s) => s.id === project?.squadId)
              return (
                <li key={app.id}>
                  <div className="my-applications__row">
                    <Link to={`/squads/${squad?.slug}`} className="my-applications__name" title={`${project?.name}, squad ${squad?.name}`}>
                      {project?.name}
                    </Link>
                    <StateChip entity="application" state={app.status} />
                  </div>
                  <p className="my-applications__muted">
                    Squad {squad?.name}{app.roleId && `, como ${SQUAD_ROLE_LABELS[app.roleId]}`}. Enviada em {formatDate(app.createdAt)}.
                  </p>
                  {app.status === 'waitlisted' && (
                    <p className="my-applications__text my-applications__num">
                      Você é a {waitingList(state, app.projectId).findIndex((a) => a.id === app.id) + 1}ª na lista de espera. Faltou lugar, não algo em você.
                    </p>
                  )}
                  {app.status === 'offered' && app.offeredAt && (
                    <div className="my-applications__feedback">
                      <p className="my-applications__text">
                        Um lugar abriu para você. Confirme até {formatDate(offerEndsAt(app.offeredAt))}.
                      </p>
                      <div className="my-applications__actions">
                        {githubHandle(account) ? (
                          <Button size="sm" loading={pending} onClick={() => run(() => confirmOffer(account?.id ?? '', app.id))}>
                            Confirmar o lugar
                          </Button>
                        ) : (
                          <>
                            <p className="my-applications__muted">{GITHUB_REQUIRED.squad}</p>
                            <Button asChild size="sm">
                              <Link to="/app/settings/profile#linked-accounts">Vincular o GitHub</Link>
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                  {app.status === 'accepted' && app.githubInvite === 'pending' && (
                    <div className="my-applications__invite">
                      <div className="my-applications__invite-text">
                        <p className="my-applications__invite-title">Falta aceitar o convite do GitHub</p>
                        <p className="my-applications__muted my-applications__num">
                          {app.invitedAt
                            ? inviteEndsAt(app.invitedAt) <= new Date(now).toISOString()
                              ? `O prazo venceu em ${formatDate(inviteEndsAt(app.invitedAt))}. O capitão decide se reenvia.`
                              : `Aceite até ${formatDate(inviteEndsAt(app.invitedAt))} para garantir o lugar.`
                            : `Convite da organização ${GITHUB_ORG}.`}
                        </p>
                      </div>
                      <div className="my-applications__actions">
                        <Button asChild size="sm">
                          <a href={`https://github.com/orgs/${GITHUB_ORG}/invitation`} target="_blank" rel="noreferrer">Ver convite no GitHub</a>
                        </Button>
                        <Button variant="secondary" size="sm" disabled={pending} onClick={() => setWithdrawing(app.id)}>
                          Não vou entrar
                        </Button>
                      </div>
                    </div>
                  )}
                  {app.status === 'accepted' && app.githubInvite === 'accepted' && squad && (
                    <div className="my-applications__actions">
                      <Button asChild variant="secondary" size="sm">
                        <Link to={`/app/squads/${squad.slug}`}>Abrir meu squad</Link>
                      </Button>
                    </div>
                  )}
                  {app.status === 'ended' && (
                    <p className="my-applications__text">O projeto acabou antes da decisão. Seu teste de entrada continua valendo.</p>
                  )}
                  {app.decision && (
                    <div className="my-applications__answer">
                      <h3>Retorno do capitão</h3>
                      <p className="my-applications__text">{app.decision.feedback}</p>
                    </div>
                  )}
                  {canWithdraw(app.status) && (
                    <div className="my-applications__actions">
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={pending}
                        onClick={() => setWithdrawing(app.id)}
                      >
                        Desistir
                      </Button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </Card>
      <FormMessage tone="error">{error}</FormMessage>
      <Dialog open={!!withdrawing} onOpenChange={(open) => !pending && !open && setWithdrawing(null)}>
        <DialogContent
          title={decliningInvite ? `Não entrar em ${withdrawingProject?.name ?? 'este projeto'}?` : `Desistir da candidatura a ${withdrawingProject?.name ?? 'este projeto'}?`}
          description={
            decliningInvite
              ? 'O lugar reservado para você fica livre agora e vai para a lista de espera. Para voltar, você se candidata de novo enquanto houver lugar.'
              : 'A candidatura sai da conferência do capitão. Para voltar, você se candidata de novo enquanto houver lugar.'
          }
          footer={
            <>
              <DialogClose asChild>
                <Button variant="secondary" disabled={pending}>
                  Cancelar
                </Button>
              </DialogClose>
              <Button variant="danger" loading={pending} onClick={() => withdrawing && run(() => withdrawApplication(account?.id ?? '', withdrawing))}>
                {decliningInvite ? 'Não vou entrar' : 'Desistir'}
              </Button>
            </>
          }
        />
      </Dialog>
    </div>
  )
}
