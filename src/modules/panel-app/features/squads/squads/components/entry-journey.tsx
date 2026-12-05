import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { MockDb } from '@/mocks/db'
import { currentApplication, formatDate, githubHandle } from '@/mocks/squads'
import './entry-journey.css'

type StepState = 'done' | 'current' | 'upcoming'
type Step = { name: string; state: StepState; text: string }
type Next = { text: string; label: string; to: string; external?: boolean }

/**
 * Where the member is in entering a squad, in three steps (GitHub, teste, candidatura) like the
 * Matriz's stepper, and the one thing to do now. It only reads the states the actions already keep.
 */
export function EntryJourney({ state, userId }: { state: MockDb; userId: string }) {
  const handle = githubHandle(state.users.find((u) => u.id === userId))
  const test = state.entryTests.find((t) => t.userId === userId)
  const app = currentApplication(state, userId)
  const project = state.projects.find((p) => p.id === app?.projectId)
  const approved = test?.status === 'approved'
  const inviting = app?.status === 'accepted' && app.githubInvite === 'pending'

  const steps: Step[] = [
    handle
      ? { name: 'GitHub', state: 'done', text: `Vinculado como @${handle}.` }
      : { name: 'GitHub', state: 'current', text: 'Vincule a sua conta.' },
    !handle
      ? { name: 'Teste de entrada', state: 'upcoming', text: 'Um PR num repositório da He4rt.' }
      : !test
        ? { name: 'Teste de entrada', state: 'current', text: 'Sem PR ainda.' }
        : test.status === 'open'
          ? { name: 'Teste de entrada', state: 'current', text: 'PR aberto, aguardando revisão.' }
          : test.status === 'closed'
            ? { name: 'Teste de entrada', state: 'current', text: 'PR fechado sem merge.' }
            : { name: 'Teste de entrada', state: 'done', text: `Aprovado em ${formatDate(test.approvedAt)}.` },
    !approved
      ? { name: 'Candidatura', state: 'upcoming', text: 'Depois do teste aprovado.' }
      : !app
        ? { name: 'Candidatura', state: 'current', text: 'Escolha um projeto e uma função.' }
        : inviting
          ? { name: 'Candidatura', state: 'current', text: `Aceita no ${project?.name ?? 'projeto'}. Falta o convite do GitHub.` }
          : app.status === 'pending'
            ? { name: 'Candidatura', state: 'current', text: `Enviada ao ${project?.name ?? 'projeto'}. O capitão responde.` }
            : app.status === 'declined'
              ? { name: 'Candidatura', state: 'current', text: 'Recusada com retorno. Pode tentar de novo.' }
              : app.status === 'ended'
                ? { name: 'Candidatura', state: 'current', text: 'Projeto encerrado antes da decisão. O teste continua valendo para o próximo.' }
                : { name: 'Candidatura', state: 'done', text: `Aceita no ${project?.name ?? 'projeto'}.` },
  ]

  const next: Next = !handle
    ? { text: 'O teste e o board do squad usam a sua conta do GitHub.', label: 'Vincular o GitHub', to: '/app/settings/profile#linked-accounts' }
    : !test || test.status === 'closed'
      ? { text: 'Abra um PR num repositório da He4rt. O Hub encontra o PR sozinho.', label: 'Fazer o teste de entrada', to: '/app/squads/entry-test' }
      : test.status === 'open'
        ? { text: 'Agora é com a staff, nos comentários do PR. O merge libera a candidatura.', label: 'Ver meu teste', to: '/app/squads/entry-test' }
        : inviting
          ? { text: 'Aceite o convite da He4rt no GitHub para entrar no squad.', label: 'Aceitar o convite no GitHub', to: 'https://github.com/orgs/he4rt/invitation', external: true }
          : app?.status === 'pending'
            ? { text: 'A resposta do capitão aparece em Minhas candidaturas.', label: 'Ver minhas candidaturas', to: '/app/squads/applications' }
            : app?.status === 'declined'
              ? { text: 'Leia o que fortalecer antes de tentar de novo.', label: 'Ler o retorno', to: '/app/squads/applications' }
              : { text: 'Escolha um projeto com lugar livre na sua função.', label: 'Ver candidaturas abertas', to: '/app/squads?filtro=abertas' }

  const done = steps.filter((s) => s.state === 'done').length

  return (
    <Card className="entry-journey" aria-labelledby="entry-journey-title">
      <h2 id="entry-journey-title">Entrar num squad</h2>
      <ol className="entry-journey__steps" aria-label={`${done} de ${steps.length} etapas concluídas`}>
        {steps.map((step) => (
          <li key={step.name} data-state={step.state} aria-current={step.state === 'current' ? 'step' : undefined}>
            <p className="entry-journey__name">{step.name}</p>
            <p className="entry-journey__text">{step.text}</p>
          </li>
        ))}
      </ol>
      <div className="entry-journey__next">
        <p>{next.text}</p>
        <Button asChild>
          {next.external ? (
            <a href={next.to} target="_blank" rel="noreferrer">
              {next.label}
            </a>
          ) : (
            <Link to={next.to}>{next.label}</Link>
          )}
        </Button>
      </div>
    </Card>
  )
}
