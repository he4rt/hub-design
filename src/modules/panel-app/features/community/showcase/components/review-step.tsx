import type { ReactNode } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { Checkbox } from '@/components/ui/checkbox'
import type { ShowcaseProject, User } from '@/mocks/db'
import {
  AREA_LABELS,
  askedQuestions,
  isAboutWritten,
  missingRequirements,
  needsArticle,
  ORIGIN_TITLES,
  platformOf,
  SHOWCASE_KINDS,
  type Requirement,
} from '../lib/showcase'
import type { Step } from './showcase-stepper'
import './review-step.css'

/** Step 4: the top of the project page, then one row per part with what is missing and the way back to it. */
export function ReviewStep({
  project,
  account,
  onEdit,
  authorship,
  onAuthorship,
  sharedOnFeed,
  onSharedOnFeed,
}: {
  project: ShowcaseProject
  account: User
  onEdit: (step: Step) => void
  authorship: boolean
  onAuthorship: (confirmed: boolean) => void
  sharedOnFeed: boolean
  onSharedOnFeed: (shared: boolean) => void
}) {
  const missing = missingRequirements(project)
  const missingOf = (key: Requirement) => missing.find((m) => m.key === key)?.message
  const article = needsArticle(project)
  const kind = project.kind ? SHOWCASE_KINDS[project.area]?.[project.kind] : null
  const platform = platformOf(project.link)
  const questions = askedQuestions(project)
  const toolsLabel = project.area === 'content' ? 'Assuntos' : 'Ferramentas'

  const origin = [project.areaName, kind, platform && `${platform}: ${project.link}`, project.dataSource && `Dados de ${project.dataSource}`]
    .filter(Boolean)
    .join('. ')

  const rows: { label: string; step: Step; value: ReactNode; empty: string; missing?: string }[] = [
    { label: ORIGIN_TITLES[project.area], step: 2, value: origin || null, empty: 'Não preenchido', missing: missingOf('origin') },
    {
      label: 'Projeto comercial',
      step: 2,
      value: project.commercial ? 'Sim: o card e a página mostram a marcação' : 'Não',
      empty: '',
    },
    { label: toolsLabel, step: 2, value: project.tools.filter((t) => t.trim()).join(', ') || null, empty: 'Não informado' },
    article
      ? {
          label: 'Artigo',
          step: 2,
          value: project.article?.fileName ?? (project.article?.markdown.trim() ? 'Texto colado' : null),
          empty: 'Nenhum artigo',
          missing: missingOf('demos'),
        }
      : {
          label: 'Demonstrações',
          step: 2,
          value: project.images.length ? (project.images.length === 1 ? '1 imagem' : `${project.images.length} imagens`) : null,
          empty: 'Nenhuma imagem',
          missing: missingOf('demos'),
        },
    { label: 'Sobre o projeto', step: 3, value: isAboutWritten(project) ? 'Escrito' : null, empty: 'Roteiro ainda não preenchido' },
    {
      label: 'Pedido de retorno',
      step: 3,
      value: questions.length === 0 ? 'Aberto a feedback geral' : questions.map((q) => q.question).join(' / '),
      empty: '',
    },
  ]

  return (
    <div className="review-step">
      <header className="review-step__hero">
        <Avatar src={account.photoUrl} name={account.name} size="xl" />
        <div>
          <p className="review-step__byline">
            <strong>Você</strong>
            <span className="flow-field__rule" aria-hidden />
            {AREA_LABELS[project.area]}
          </p>
          <h2 data-empty={!project.title || undefined}>{project.title || 'Nome do projeto'}</h2>
          <p data-empty={!project.summary || undefined}>{project.summary || 'Em uma frase, o que é o projeto.'}</p>
        </div>
      </header>
      <section aria-labelledby="review-step-rows">
        <h2 id="review-step-rows" className="review-step__title">
          Confira antes de publicar
        </h2>
        <dl className="review-step__rows">
          {rows.map((row) => (
            <div key={row.label} className="review-step__row" data-missing={row.missing ? '' : undefined}>
              <dt>{row.label}</dt>
              <dd data-empty={!row.missing && !row.value ? '' : undefined}>{row.missing ?? row.value ?? row.empty}</dd>
              <button type="button" onClick={() => onEdit(row.step)} aria-label={`Editar ${row.label.toLowerCase()}`}>
                Editar
              </button>
            </div>
          ))}
        </dl>
      </section>
      <label className="review-step__authorship" data-checked={authorship || undefined}>
        <Checkbox checked={authorship} onCheckedChange={(checked) => onAuthorship(checked === true)} />
        <span>
          Confirmo que sou autor(a) ou colaborador(a) deste projeto e tenho autorização para apresentá-lo no Showcase.
        </span>
      </label>
      {/* Optional: the Feed shows a card linking here; the feedback stays in the Showcase. */}
      <label className="review-step__share" data-checked={sharedOnFeed || undefined}>
        <Checkbox checked={sharedOnFeed} onCheckedChange={(checked) => onSharedOnFeed(checked === true)} />
        <span>
          Divulgar também no Feed
          <small>Quem está no Hub vê o projeto no Feed, com o link para cá. Os retornos continuam no Showcase.</small>
        </span>
      </label>
    </div>
  )
}
