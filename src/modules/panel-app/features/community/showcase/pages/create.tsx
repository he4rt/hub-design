import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { useDebugActions } from '@/debug/use-debug-actions'
import { db, useDb } from '@/mocks/db'
import { useAccount } from '@/modules/panel-app/hooks/use-account'
import { startShowcaseDraft } from '../actions'
import { AreaStep } from '../components/area-step'
import { DraftEditor, type SaveStatus } from '../components/draft-editor'
import { GuidelinesStep } from '../components/guidelines-step'
import { ShowcaseStepper, type Step } from '../components/showcase-stepper'
import './create.css'

/**
 * Apresentar um projeto: area, project, about and help, review. The draft lives on the server from the
 * moment an area is chosen, so the member can leave and come back to it; the step is in the URL.
 */
export default function ShowcaseCreate() {
  const account = useAccount()
  const userId = account?.id ?? ''
  const [params, setParams] = useSearchParams()
  const draft = useDb((state) => state.showcaseProjects.find((p) => p.authorId === state.session?.userId && p.publishedAt === null))
  const requested = Number(params.get('step'))
  // Nothing past the area before there is a draft; a draft reopens on the project.
  const step: Step = !draft ? 1 : requested >= 1 && requested <= 4 ? (requested as Step) : 2
  const [visited, setVisited] = useState<Step>(1)
  const [save, setSave] = useState<SaveStatus>({ state: 'saved' })
  const furthest = (draft ? Math.max(visited, step) : 1) as Step

  function goTo(next: Step) {
    setVisited((current) => Math.max(current, next) as Step)
    setParams(next === 1 ? { step: '1' } : { step: String(next) }, { preventScrollReset: false })
  }

  // P8: before the first publication, the guidelines take the place of the area step, once.
  const guidelines = !!account && !account.showcaseGuidelinesAcceptedAt && !draft

  useDebugActions('Apresentar um projeto', [
    {
      label: 'Ver o aceite das diretrizes de novo',
      description: 'Como na primeira publicação.',
      run: () =>
        db.set((state) => ({
          ...state,
          users: state.users.map((u) => (u.id === userId ? { ...u, showcaseGuidelinesAcceptedAt: null } : u)),
          showcaseProjects: state.showcaseProjects.filter((p) => p.id !== draft?.id),
        })),
    },
    { label: 'Começar em Design', run: () => startShowcaseDraft(userId, 'design').then(() => goTo(2)) },
    {
      label: 'Descartar o rascunho',
      description: 'Volta para a escolha da área.',
      run: () => db.set((state) => ({ ...state, showcaseProjects: state.showcaseProjects.filter((p) => p.id !== draft?.id) })),
    },
  ])

  return (
    <div className="showcase-create">
      <header className="showcase-create__bar">
        <nav className="showcase-create__path" aria-label="Caminho">
          <Link viewTransition to="/app/showcase">
            Showcase
          </Link>
          <span aria-hidden>/</span>
          <span aria-current="page">Apresentar um projeto</span>
          <span className="showcase-create__divider" aria-hidden />
          <span className="showcase-create__saved" role="status" data-state={save.state}>
            {save.state === 'saving'
              ? 'salvando o rascunho…'
              : save.state === 'error'
                ? `rascunho não salvo: ${save.message}`
                : 'rascunho salvo automaticamente'}
          </span>
        </nav>
        <Button variant="secondary" size="sm" asChild>
          <Link to="/app/showcase">Cancelar</Link>
        </Button>
      </header>

      <div className="showcase-create__body">
        <ShowcaseStepper step={step} furthest={guidelines ? 0 : furthest} onSelect={goTo} />
        {guidelines ? (
          <GuidelinesStep userId={userId} />
        ) : step === 1 || !draft || !account ? (
          <AreaStep key={draft?.area ?? 'none'} userId={userId} area={draft?.area ?? null} onDone={() => goTo(2)} />
        ) : (
          <DraftEditor key={draft.id} draft={draft} account={account} step={step} onStep={goTo} onSaveStatus={setSave} />
        )}
      </div>
    </div>
  )
}
