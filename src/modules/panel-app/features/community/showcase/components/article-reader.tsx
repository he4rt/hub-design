import { useState, type CSSProperties } from 'react'
import { FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MarkdownText } from '@/modules/panel-app/components/markdown-text'
import { readingMinutes } from '../lib/showcase'
import './article-reader.css'

/** Where the collapsed article stops, unless a code block crosses it. */
const COLLAPSED = 560
/** A text this little over the limit opens whole: a button to show 80px would cost more than it saves. */
const SLACK = 80

/**
 * Where the collapsed article stops: at 560px, or before the code block that crosses that line (after
 * it when it starts too near the top), so a block of code is never cut in half. Null when it fits.
 */
function cutOf(content: HTMLElement): number | null {
  if (content.scrollHeight <= COLLAPSED + SLACK) return null
  for (const block of content.querySelectorAll<HTMLElement>('pre')) {
    const top = block.offsetTop
    const bottom = top + block.offsetHeight
    if (top < COLLAPSED && bottom > COLLAPSED) return top > COLLAPSED / 3 ? top - 8 : bottom + 8
  }
  return COLLAPSED
}

/**
 * Conteúdo as an article or newsletter: the text itself, read in the page instead of the carousel. It
 * opens collapsed and fades into "Ler o artigo inteiro".
 */
export function ArticleReader({ article, authorFirstName }: { article: { fileName: string | null; markdown: string }; authorFirstName: string }) {
  const [cut, setCut] = useState<number | null>(null)
  const [expanded, setExpanded] = useState(false)
  const collapsed = cut !== null && !expanded

  // Measured from the rendered text, and again whenever its width changes the lines.
  function measure(content: HTMLDivElement | null) {
    if (!content) return
    const observer = new ResizeObserver(() => setCut(cutOf(content)))
    observer.observe(content)
    return () => observer.disconnect()
  }

  return (
    <section id="artigo" className="article-reader" aria-labelledby="article-reader-title">
      <header className="article-reader__head">
        <h2 id="article-reader-title">
          <FileText size={16} aria-hidden />
          <span title={article.fileName ?? undefined}>{article.fileName ?? 'O artigo'}</span>
        </h2>
        <p>
          O artigo completo
          <span className="article-reader__rule" aria-hidden />
          {readingMinutes(article.markdown)} min de leitura
        </p>
      </header>
      <div
        id="article-reader-text"
        className="article-reader__text"
        data-collapsed={collapsed || undefined}
        style={collapsed ? ({ '--cut': `${cut}px` } as CSSProperties) : undefined}
      >
        <div ref={measure} className="article-reader__content">
          <MarkdownText>{article.markdown}</MarkdownText>
        </div>
      </div>
      {cut !== null && (
        <footer className="article-reader__foot">
          <p>Enviado por {authorFirstName} em Markdown. Leia aqui mesmo antes de comentar.</p>
          <Button variant="secondary" size="sm" aria-expanded={expanded} aria-controls="article-reader-text" onClick={() => setExpanded((open) => !open)}>
            {expanded ? 'Recolher o artigo' : 'Ler o artigo inteiro'}
          </Button>
        </footer>
      )}
    </section>
  )
}
