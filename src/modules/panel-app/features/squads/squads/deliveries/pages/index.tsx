import { ChevronRight } from 'lucide-react'
import { Link, Navigate } from 'react-router'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { Card } from '@/components/ui/card'
import { HelpPopover } from '@/components/ui/help-popover'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { db, newId } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import { pullRequestMerged } from '@/mocks/github'
import { FormMessage } from '@/components/form-message'
import { useSquadPage } from '../../hooks/use-squad-page'
import '../../components/squad-page.css'
import './index.css'

/**
 * Captain's tab: every delivery of the project, newest first. The captain's merge on main accepts most of
 * them; the pending ones wait for the captain to complete, each on its own page.
 */
export default function Index() {
  const { state, squad, project, manager } = useSquadPage()
  const { run, error } = useActionRunner()
  const deliveries = state.deliveries
    .filter((d) => d.projectId === project?.id)
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))

  // Who did what, as the PR template asks.
  const prBody = (parts: string[]) =>
    ['## Tarefa', 'Fecha #16', '## Quem fez o quê', ...parts].join('\n')
  const pr = { number: 41, url: 'https://github.com/he4rt/loja-checkout/pull/41' }

  useDebugActions('Entregas', [
    {
      label: 'Capitão faz o merge de "Testes do cupom" (aceita sozinho)',
      description: 'Júlia abre, Ana é co-autora, Rafael aprova e faz o merge; o template diz a parte de cada uma.',
      run: () => run(() => pullRequestMerged('b3', 'u7', ['u2'], { ...pr, reviewerIds: ['u6'], body: prBody(['- @julia-martins: testes do cupom expirado e do cupom inválido', '- @ana-souza: pareou nos testes do cálculo com cupom']) })),
    },
    {
      label: 'Merge sem a parte da Ana (fica para completar aqui)',
      run: () => run(() => pullRequestMerged('b3', 'u7', ['u2'], { ...pr, reviewerIds: ['u6'], body: prBody(['- @julia-martins: testes do cupom expirado e do cupom inválido']) })),
    },
    {
      label: 'PR do capitão aprovado pela Ana (aceita sozinho)',
      run: () => run(() => pullRequestMerged('b3', 'u6', [], { ...pr, reviewerIds: ['u2'], body: prBody(['- @rafael-costa: testes do cupom']) })),
    },
    {
      label: 'PR do capitão sem aprovação do time (fica para completar)',
      run: () => run(() => pullRequestMerged('b3', 'u6', [], { ...pr, body: prBody(['- @rafael-costa: testes do cupom']) })),
    },
    {
      label: 'Gerar 20 entregas aceitas',
      run: () =>
        db.set((s) => {
          const base = s.deliveries.find((d) => d.projectId === project?.id)
          if (!base) return s
          return {
            ...s,
            deliveries: [
              ...s.deliveries,
              ...Array.from({ length: 20 }, (_, i) => {
                const at = new Date(Date.now() - (i + 2) * 86_400_000).toISOString()
                return { ...base, id: newId(), title: `Tarefa de exemplo ${i + 1} com um título longo para testar o corte`, status: 'accepted' as const, createdAt: at, decidedAt: at, decidedBy: 'u6', decisions: [] }
              }),
            ],
          }
        }),
    },
    { label: 'Esvaziar as entregas', run: () => db.set((s) => ({ ...s, deliveries: s.deliveries.filter((d) => d.projectId !== project?.id) })) },
    { label: 'Entrar como Rafael (capitão)', run: () => db.set((s) => ({ ...s, session: { userId: 'u6' } })) },
  ])

  if (!squad) return <NotFound />
  // A captain's section: whoever cannot manage the squad goes back to Meu squad instead of a not-found page.
  if (!manager) return <Navigate to={`/app/squads/${squad.slug}`} replace />

  return (
    <div className="squad-page">
      <div className="squad-page__head">
        {/* Reached from the menu's "Gestão do squad" and from Decidir agora: the path leads back to Meu squad. */}
        <PageHeader
          path={[{ to: `/app/squads/${squad.slug}`, label: squad.name }]}
          title="Entregas para revisar"
          status={
            <HelpPopover
              label="Dúvidas sobre as entregas"
              items={[
                { question: 'Quando uma entrega é aceita sozinha?', answer: 'Quando você faz o merge do PR na main e o "Quem fez o quê" do PR já diz a parte de cada pessoa.' },
                { question: 'Por que uma fica pendente?', answer: 'Faltou completar algo, como a parte de alguém no "Quem fez o quê", ou o merge foi de outra pessoa.' },
                { question: 'E a entrega só minha?', answer: 'É aceita no GitHub, pela aprovação de outra pessoa do time no PR.' },
              ]}
            />
          }
          description={project ? `Projeto atual: ${project.name}. As mais recentes primeiro.` : 'Sem projeto ativo.'}
        />
      </div>
      {deliveries.length === 0 ? (
        <Card>
          <p className="squad-page__muted">Nenhuma entrega ainda. Ela nasce quando o PR de uma tarefa recebe merge na main.</p>
        </Card>
      ) : (
        <Card className="deliveries-list">
          <ul aria-label="Entregas, das mais recentes às mais antigas">
            {deliveries.map((d) => {
              const issue = state.boardItems.find((i) => i.id === d.boardItemId)?.issue
              return (
                <li key={d.id}>
                  <Link viewTransition to={`/app/squads/${squad.slug}/deliveries/${d.id}`} className="deliveries-list__item">
                    <span className="deliveries-list__main">
                      <span className="deliveries-list__title" title={d.title}>{d.title}</span>
                      <span className="deliveries-list__meta">
                        {issue ? `Tarefa #${issue.number}. ` : ''}Chegou em {formatDate(d.createdAt)}.
                        {d.decidedAt && d.status !== 'pending' && ` ${d.status === 'accepted' ? 'Aceita' : 'Devolvida'} em ${formatDate(d.decidedAt)}.`}
                      </span>
                    </span>
                    <span className="deliveries-list__end">
                      <StateChip entity="delivery" state={d.status} />
                      <ChevronRight size={16} className="deliveries-list__go" aria-hidden />
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </Card>
      )}
      <FormMessage tone="error">{error}</FormMessage>
    </div>
  )
}
