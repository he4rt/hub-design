import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useActionRunner } from '@/hooks/use-action-runner'
import { errorMessage } from '@/mocks/mock-action'
import type { ShowcaseProject, User } from '@/mocks/db'
import { publishShowcaseProject, updateShowcaseDraft } from '../actions'
import { AREA_LABELS, missingRequirements, type ShowcaseDraftChanges } from '../lib/showcase'
import { AboutStep } from './about-step'
import { DraftAside } from './draft-aside'
import { ProjectStep } from './project-step'
import { ReviewStep } from './review-step'
import type { Step } from './showcase-stepper'
import './draft-editor.css'

export type ShowcaseForm = Required<ShowcaseDraftChanges>
export type SaveStatus = { state: 'saved' | 'saving' | 'error'; message?: string }

/** How long typing pauses before the draft is saved. */
const SAVE_DELAY_MS = 700

const STEP_COPY: Record<2 | 3 | 4, { title: string; hint: string }> = {
  2: { title: 'Apresente o projeto', hint: 'Onde ele está e como aparece no Showcase.' },
  3: { title: 'Conte sobre ele e peça retorno', hint: 'O texto aparece na página do projeto; as perguntas, também no card.' },
  4: { title: 'Revise e publique', hint: 'Confira cada parte. Editar leva de volta à etapa dela.' },
}

function formOf(draft: ShowcaseProject): ShowcaseForm {
  const { link, kind, dataSource, areaName, title, summary, tools, images, article, about, helpRequests } = draft
  return { link, kind, dataSource, areaName, title, summary, tools, images, article, about, helpRequests }
}

/**
 * Steps 2 to 4 of the publication: the form on the left, the card's preview and the checklist on the
 * right. The form is the member's own copy of the draft; every change is saved shortly after typing
 * stops, and whatever is still waiting is saved when the member leaves the step or the page.
 */
export function DraftEditor({
  draft,
  account,
  step,
  onStep,
  onSaveStatus,
}: {
  draft: ShowcaseProject
  account: User
  step: 2 | 3 | 4
  onStep: (step: Step) => void
  onSaveStatus: (status: SaveStatus) => void
}) {
  const [form, setForm] = useState(() => formOf(draft))
  const navigate = useNavigate()
  const publication = useActionRunner()
  const queued = useRef<ShowcaseDraftChanges>({})
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  async function flush() {
    clearTimeout(timer.current)
    const changes = queued.current
    if (Object.keys(changes).length === 0) return
    queued.current = {}
    try {
      await updateShowcaseDraft(account.id, draft.id, changes)
      if (Object.keys(queued.current).length === 0) onSaveStatus({ state: 'saved' })
    } catch (error) {
      // Kept for the next save, under anything typed since.
      queued.current = { ...changes, ...queued.current }
      onSaveStatus({ state: 'error', message: errorMessage(error) })
    }
  }

  function change(changes: ShowcaseDraftChanges) {
    setForm((current) => ({ ...current, ...changes }))
    queued.current = { ...queued.current, ...changes }
    onSaveStatus({ state: 'saving' })
    clearTimeout(timer.current)
    timer.current = setTimeout(flush, SAVE_DELAY_MS)
  }

  // Leaving the page (Cancelar, the sidebar) saves what is still waiting.
  const userId = account.id
  const draftId = draft.id
  useEffect(() => {
    const pending = queued
    const delay = timer
    return () => {
      clearTimeout(delay.current)
      const changes = pending.current
      pending.current = {}
      if (Object.keys(changes).length > 0) updateShowcaseDraft(userId, draftId, changes).catch(() => undefined)
    }
  }, [userId, draftId])

  function go(next: Step) {
    void flush()
    onStep(next)
  }

  const project: ShowcaseProject = { ...draft, ...form }
  const copy = STEP_COPY[step]
  const steps: Record<2 | 3 | 4, ReactNode> = {
    2: <ProjectStep project={project} change={change} />,
    3: <AboutStep project={project} change={change} />,
    4: <ReviewStep project={project} onEdit={go} />,
  }

  return (
    <div className="draft-editor">
      <section className="draft-editor__main" aria-labelledby="draft-editor-title">
        <header className="draft-editor__header">
          <h1 id="draft-editor-title">{copy.title}</h1>
          <p>{copy.hint}</p>
          <div className="draft-editor__area">
            <Badge>{AREA_LABELS[draft.area]}</Badge>
            <Button variant="ghost" size="sm" onClick={() => go(1)}>
              Trocar
            </Button>
          </div>
        </header>
        {steps[step]}
        <footer className="draft-editor__nav">
          <Button variant="secondary" onClick={() => go((step - 1) as Step)}>
            Voltar
          </Button>
          {step < 4 ? (
            <Button onClick={() => go((step + 1) as Step)}>Continuar</Button>
          ) : (
            <Button
              disabled={missingRequirements(project).length > 0}
              loading={publication.pending}
              onClick={() =>
                publication.run(async () => {
                  await flush()
                  const { slug } = await publishShowcaseProject(account.id, draft.id)
                  navigate(`/app/showcase/${slug}`, { replace: true })
                })
              }
            >
              Publicar no Showcase
            </Button>
          )}
        </footer>
        {step === 4 && <FormMessage tone="error">{publication.error}</FormMessage>}
      </section>
      <DraftAside project={project} account={account} />
    </div>
  )
}
