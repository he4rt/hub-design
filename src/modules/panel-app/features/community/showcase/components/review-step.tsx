import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { ShowcaseProject } from '@/mocks/db'
import {
  AREA_LABELS,
  askedQuestions,
  isAboutWritten,
  missingRequirements,
  needsArticle,
  platformOf,
  SHOWCASE_KINDS,
  type Requirement,
} from '../lib/showcase'
import type { Step } from './showcase-stepper'
import './review-step.css'

/** Step 4: the top of the project page, then one row per part with what is missing and the way back to it. */
export function ReviewStep({ project, onEdit }: { project: ShowcaseProject; onEdit: (step: Step) => void }) {
  const missing = missingRequirements(project)
  const missingOf = (key: Requirement) => missing.find((m) => m.key === key)?.message
  const article = needsArticle(project)
  const kind = project.kind ? SHOWCASE_KINDS[project.area]?.[project.kind] : null
  const platform = platformOf(project.link)
  const questions = askedQuestions(project)

  const origin = [project.areaName, kind, platform && `${platform}: ${project.link}`, project.dataSource && `Dados de ${project.dataSource}`]
    .filter(Boolean)
    .join('. ')

  const rows: { label: string; step: Step; value: ReactNode; missing?: string }[] = [
    { label: 'Origem', step: 2, value: origin || null, missing: missingOf('origin') },
    { label: project.area === 'content' ? 'Assuntos' : 'Ferramentas', step: 2, value: project.tools.join(', ') || null },
    article
      ? { label: 'Artigo', step: 2, value: project.article?.fileName ?? (project.article?.markdown.trim() ? 'Texto colado' : null), missing: missingOf('demos') }
      : {
          label: 'Demonstrações',
          step: 2,
          value: project.images.length ? (project.images.length === 1 ? '1 imagem' : `${project.images.length} imagens`) : null,
          missing: missingOf('demos'),
        },
    { label: 'Sobre o projeto', step: 3, value: isAboutWritten(project) ? 'Escrito' : null },
    {
      label: 'Pedido de retorno',
      step: 3,
      value: questions.length === 0 ? 'Aberto a feedback geral' : questions.map((q) => q.question).join(' / '),
    },
  ]

  return (
    <div className="review-step">
      <header className="review-step__hero">
        {project.images[0] ? <img src={project.images[0]} alt="" /> : <div className="review-step__no-image" aria-hidden />}
        <div>
          <Badge>{AREA_LABELS[project.area]}</Badge>
          <h2 data-empty={!project.title || undefined}>{project.title || 'Sem nome'}</h2>
          <p>{project.summary || 'Sem frase'}</p>
        </div>
      </header>
      <dl className="review-step__rows">
        {rows.map((row) => (
          <div key={row.label} className="review-step__row" data-missing={row.missing ? '' : undefined}>
            <dt>{row.label}</dt>
            <dd>{row.missing ?? row.value ?? <span className="review-step__empty">Não preenchido</span>}</dd>
            <Button variant="ghost" size="sm" onClick={() => onEdit(row.step)} aria-label={`Editar ${row.label.toLowerCase()}`}>
              Editar
            </Button>
          </div>
        ))}
      </dl>
    </div>
  )
}
