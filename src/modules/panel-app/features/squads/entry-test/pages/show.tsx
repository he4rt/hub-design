import { useState, useTransition } from 'react'
import { Link } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { HelpPopover } from '@/components/ui/help-popover'
import { HelpLink } from '@/modules/panel-app/components/help-link'
import { useDebugActions } from '@/debug/use-debug-actions'
import { ENTRY_TEST_REPOSITORY, GITHUB_ORG } from '@/lib/github'
import { db, useDb } from '@/mocks/db'
import { entryTestClosed, entryTestIssueLabeled, entryTestOpened } from '@/mocks/github'
import { errorMessage } from '@/mocks/mock-action'
import { ENTRY_TEST_LABEL, ENTRY_TEST_PROPOSE_URL, formatDate, githubHandle, isStaff } from '@/mocks/squads'
import { useAccount } from '@/modules/panel-app/hooks/use-account'
import { IssueSuggestionForm } from '../components/issue-suggestion-form'
import './show.css'

type StepState = 'done' | 'current' | 'upcoming'
type Next = { text: string; label: string; to: string; external?: boolean }

const REPOSITORY_URL = `https://github.com/${ENTRY_TEST_REPOSITORY}`

/**
 * Entry test: a pull request merged into a He4rt repository by someone from
 * the staff. The Hub finds the PR by webhook; the member never pastes a link.
 */
export default function Show() {
  const account = useAccount()
  const test = useDb((s) => s.entryTests.find((t) => t.userId === s.session?.userId) ?? null)
  const issues = useDb((s) => s.entryTestIssues)
  const suggestions = useDb((s) => s.entryTestIssueSuggestions)
  const staffHandle = useDb((s) => githubHandle(s.users.find((u) => isStaff(u))) ?? '')
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const github = githubHandle(account)

  function run(action: () => Promise<unknown>) {
    setError(null)
    startTransition(async () => {
      try {
        await action()
      } catch (e) {
        setError(errorMessage(e))
      }
    })
  }

  const userId = account?.id ?? ''
  const mine = suggestions.filter((g) => g.userId === userId)
  useDebugActions('Teste de entrada', [
    { label: 'Sem PR', description: 'Apaga o teste da conta atual.', run: () => db.set((s) => ({ ...s, entryTests: s.entryTests.filter((t) => t.userId !== userId) })) },
    { label: 'Abrir PR do teste (webhook)', run: () => run(() => entryTestOpened(userId)) },
    { label: 'Staff faz o merge', run: () => run(() => entryTestClosed(userId, true)) },
    { label: 'Staff fecha sem merge', run: () => run(() => entryTestClosed(userId, false)) },
    {
      label: 'Sem GitHub vinculado',
      description: 'Tira o GitHub da conta atual.',
      run: () =>
        db.set((s) => ({
          ...s,
          users: s.users.map((u) => (u.id === userId ? { ...u, linkedAccounts: u.linkedAccounts.filter((a) => a.provider !== 'github') } : u)),
        })),
    },
    {
      label: 'Staff marca uma issue com o rótulo (webhook)',
      run: () => run(() => entryTestIssueLabeled({ repository: 'hub', number: 100 + issues.length, title: `Ajustar o espaçamento da tela ${issues.length + 1}`, labeledBy: staffHandle, labeled: true })),
    },
    { label: 'Sem issues no momento', run: () => db.set((s) => ({ ...s, entryTestIssues: [] })) },
    { label: 'Sem sugestões minhas', run: () => db.set((s) => ({ ...s, entryTestIssueSuggestions: s.entryTestIssueSuggestions.filter((g) => g.userId !== userId) })) },
    { label: 'Entrar como Gustavo (PR aberto)', run: () => db.set((s) => ({ ...s, session: { userId: 'u11' } })) },
  ])

  // The test in three steps: the PR, the staff's review, the merge.
  const steps: { name: string; state: StepState; text: string }[] = [
    test
      ? { name: 'Pull request', state: 'done', text: `Aberto em ${formatDate(test.openedAt)}.` }
      : { name: 'Pull request', state: 'current', text: github ? 'Nenhum PR encontrado ainda.' : 'Vincule o GitHub primeiro.' },
    !test
      ? { name: 'Revisão da staff', state: 'upcoming', text: 'Nos comentários do PR.' }
      : test.status === 'open'
        ? { name: 'Revisão da staff', state: 'current', text: 'Aguardando revisão.' }
        : test.status === 'closed'
          ? { name: 'Revisão da staff', state: 'current', text: 'Fechado sem merge.' }
          : { name: 'Revisão da staff', state: 'done', text: test.reviewer ? `Por @${test.reviewer}.` : 'Concluída.' },
    test?.status === 'approved'
      ? { name: 'Merge', state: 'done', text: `Em ${formatDate(test.approvedAt)}.` }
      : { name: 'Merge', state: 'upcoming', text: 'Libera a candidatura.' },
  ]

  const next: Next = !github
    ? { text: 'O Hub encontra o seu PR pela conta do GitHub vinculada.', label: 'Vincular o GitHub', to: '/app/settings/profile#linked-accounts' }
    : !test
      ? { text: `Faça um fork, um commit e abra um PR com a conta @${github}.`, label: 'Abrir o repositório', to: REPOSITORY_URL, external: true }
      : test.status === 'open'
        ? { text: 'Agora é com a staff. A conversa acontece nos comentários do PR.', label: 'Ver o PR no GitHub', to: test.pullRequest.url, external: true }
        : test.status === 'closed'
          ? { text: 'Leia os comentários no PR e abra outro quando quiser.', label: 'Ler os comentários', to: test.pullRequest.url, external: true }
          : { text: 'Vale para qualquer squad, para sempre.', label: 'Ver candidaturas abertas', to: '/app/squads?filtro=abertas' }

  return (
    <div className="entry-test">
      <PageHeader
        path={[{ to: '/app/squads', label: 'Explorar squads' }]}
        title="Teste de entrada"
        status={
          <HelpPopover
            label="Dúvidas sobre o teste de entrada"
            items={[
              {
                question: 'Qual repositório vale?',
                answer: `O ${ENTRY_TEST_REPOSITORY} ou qualquer outro repositório da organização ${GITHUB_ORG}, com o PR aberto pela conta do GitHub vinculada ao Hub.`,
              },
              { question: 'Quem revisa?', answer: 'Qualquer pessoa da staff, nos comentários do PR. O merge feito por ela aprova o teste; não há merge automático.' },
              { question: 'E se o PR for fechado?', answer: 'Sem merge, o teste não é aprovado. Leia os comentários no PR e abra outro quando quiser.' },
            ]}
          >
            <HelpLink question="cand-teste" />
          </HelpPopover>
        }
        description="Você faz uma vez e vale para qualquer squad."
      />

      <div className="entry-test__grid">
        <Card>
          <CardHeader>
            <h2>Seu teste</h2>
            {test ? <StateChip entity="entry-test" state={test.status} /> : <span className="entry-test__muted">Sem PR</span>}
          </CardHeader>
          <ol className="entry-test__steps" aria-label="Etapas do teste">
            {steps.map((step) => (
              <li key={step.name} data-state={step.state} aria-current={step.state === 'current' ? 'step' : undefined}>
                <p className="entry-test__step-name">{step.name}</p>
                <p className="entry-test__step-text">{step.text}</p>
              </li>
            ))}
          </ol>
          {test && (
            <div className="entry-test__pr">
              <a href={test.pullRequest.url} target="_blank" rel="noreferrer" className="entry-test__mono" title={`${test.pullRequest.repository}#${test.pullRequest.number}`}>
                {test.pullRequest.repository}#{test.pullRequest.number}
              </a>
              <p className="entry-test__title" title={test.pullRequest.title}>
                {test.pullRequest.title}
              </p>
            </div>
          )}
          <div className="entry-test__next">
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
          <FormMessage tone="error">{pending ? null : error}</FormMessage>
        </Card>

        <Card>
          <CardHeader>
            <h2>Como funciona</h2>
          </CardHeader>
          <ol className="entry-test__how">
            <li>
              <p className="entry-test__step-name">1. Abra um PR</p>
              <p>Num repositório da He4rt, com o GitHub vinculado ao Hub. Por exemplo:</p>
              <a href={REPOSITORY_URL} target="_blank" rel="noreferrer" className="entry-test__mono entry-test__repo" title={ENTRY_TEST_REPOSITORY}>
                {ENTRY_TEST_REPOSITORY}
              </a>
            </li>
            <li>
              <p className="entry-test__step-name">2. A staff revisa</p>
              <p>A conversa acontece nos comentários do PR.</p>
            </li>
            <li>
              <p className="entry-test__step-name">3. Com o merge, candidate-se</p>
              <p>Os squads ficam abertos para você.</p>
            </li>
          </ol>
          <p className="entry-test__muted">Não precisa colar link aqui: o Hub encontra o seu PR sozinho.</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h2>Issues para o teste</h2>
          <span className="entry-test__muted">Rótulo &quot;{ENTRY_TEST_LABEL}&quot; no GitHub</span>
        </CardHeader>
        {issues.length === 0 ? (
          <div className="entry-test__empty">
            <p>Sem issues no momento.</p>
            <p className="entry-test__muted">Que tal propor uma melhoria num repositório da He4rt? A staff avalia e a issue entra na lista.</p>
            <Button asChild variant="secondary">
              <a href={ENTRY_TEST_PROPOSE_URL} target="_blank" rel="noreferrer">
                Propor uma melhoria
              </a>
            </Button>
          </div>
        ) : (
          <ul className="entry-test__issues" aria-label="Issues do teste de entrada">
            {issues.map((issue) => (
              <li key={issue.id}>
                <a href={issue.url} target="_blank" rel="noreferrer" className="entry-test__mono" title={`${issue.repository}${issue.number ? `#${issue.number}` : ''}`}>
                  {issue.repository}
                  {issue.number ? `#${issue.number}` : ''}
                </a>
                <span className="entry-test__title" title={issue.title}>
                  {issue.title}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="entry-test__grid">
        <Card>
          <CardHeader>
            <h2>Sugerir uma melhoria</h2>
          </CardHeader>
          <IssueSuggestionForm userId={userId} />
        </Card>
        <Card>
          <CardHeader>
            <h2>Suas sugestões</h2>
          </CardHeader>
          {mine.length === 0 ? (
            <p className="entry-test__muted">Você ainda não sugeriu nenhuma issue.</p>
          ) : (
            <ul className="entry-test__issues" aria-label="Suas sugestões">
              {mine.map((g) => (
                <li key={g.id}>
                  <span className="entry-test__title" title={g.title}>
                    {g.title}
                  </span>
                  <StateChip entity="staff-request" state={g.status} />
                  {g.refusalReason && <span className="entry-test__muted">{g.refusalReason}</span>}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
