import { PenLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ImageCarousel } from '@/components/ui/image-carousel'
import { useNow } from '@/hooks/use-now'
import { formatRelative } from '@/lib/dates'
import type { ShowcaseFeedback, ShowcaseProject } from '@/mocks/db'
import { MarkdownText } from '@/modules/panel-app/components/markdown-text'
import { ProviderIcon } from '@/modules/panel-app/components/provider-icon'
import { useStickyWhenFits } from '../hooks/use-sticky-when-fits'
import { pageBlocks } from '../lib/showcase'
import { ArticleReader } from './article-reader'
import { ProjectAside } from './project-aside'
import './know-step.css'

/**
 * "Conhecer o projeto": the demonstrations (or the article), "Sobre o projeto" and the way to the
 * contributions in the main column; what the author asked for and where the work lives beside it.
 */
export function KnowStep({
  project,
  authorFirstName,
  feedbacks,
  onContributions,
  onContribute,
}: {
  project: ShowcaseProject
  authorFirstName: string
  feedbacks: ShowcaseFeedback[]
  onContributions: () => void
  onContribute: () => void
}) {
  const now = useNow()
  const [asideRef, sticky] = useStickyWhenFits()
  const { demos } = pageBlocks(project)

  return (
    <div className="know-step">
      <div className="know-step__main">
        {demos === 'article' && project.article && <ArticleReader article={project.article} authorFirstName={authorFirstName} />}
        {demos === 'images' && (
          <ImageCarousel
            label="Demonstrações do projeto"
            images={project.images.map((src, index) => ({ src, alt: `Demonstração ${index + 1} de ${project.title}` }))}
          />
        )}

        {!demos && !project.about.trim() && (
          <p className="know-step__empty">{authorFirstName} ainda não escreveu sobre o projeto. O link e os detalhes estão ao lado.</p>
        )}

        {project.about.trim() && (
          <section className="know-step__about" aria-labelledby="know-step-about">
            <header>
              <h2 id="know-step-about">Sobre o projeto</h2>
              {project.aboutSource === 'readme' && project.github ? (
                <p>
                  <ProviderIcon provider="github" />
                  <code>README.md</code>
                  <span className="know-step__rule" aria-hidden />
                  importado do GitHub
                  <span className="know-step__rule" aria-hidden />
                  atualizado {formatRelative(project.github.pushedAt, now)}
                </p>
              ) : (
                <p>
                  <PenLine size={14} aria-hidden />
                  Escrito por {authorFirstName}
                  <span className="know-step__rule" aria-hidden />
                  Markdown
                </p>
              )}
            </header>
            <MarkdownText>{project.about}</MarkdownText>
          </section>
        )}

        <footer className="know-step__next">
          <p>Já conhece o projeto? Veja o que a comunidade disse antes de comentar.</p>
          <Button variant="secondary" onClick={onContributions}>
            Ver as contribuições
          </Button>
        </footer>
      </div>

      <aside ref={asideRef} className="know-step__aside" data-sticky={sticky || undefined} aria-label="Sobre o pedido e o projeto">
        <ProjectAside project={project} authorFirstName={authorFirstName} feedbacks={feedbacks} onAnswer={onContribute} />
      </aside>
    </div>
  )
}
