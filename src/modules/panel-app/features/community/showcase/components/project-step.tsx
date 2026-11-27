import { useRef, useState } from 'react'
import { FileText, ImagePlus, X } from 'lucide-react'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { ShowcaseArea, ShowcaseProject } from '@/mocks/db'
import { LIMITS, needsArticle, platformOf, SHOWCASE_KINDS, type ShowcaseDraftChanges } from '../lib/showcase'
import { readImage } from '../lib/read-image'
import './project-step.css'

type Change = (changes: ShowcaseDraftChanges) => void

const LINK_COPY: Record<ShowcaseArea, { label: string; hint: string; placeholder: string }> = {
  development: {
    label: 'Link do código',
    hint: 'Sem GitHub, a página do projeto não mostra o bloco de atividade.',
    placeholder: 'https://github.com/voce/projeto',
  },
  design: { label: 'Link do projeto', hint: 'Figma, Behance, Dribbble ou site, com acesso aberto.', placeholder: 'https://www.figma.com/…' },
  content: { label: 'Link do conteúdo', hint: 'Onde o conteúdo está publicado.', placeholder: 'https://…' },
  data: { label: 'Link do notebook ou dashboard', hint: 'Com acesso aberto para quem for ler.', placeholder: 'https://…' },
  other: { label: 'Link principal', hint: 'Site, página do evento ou documento.', placeholder: 'https://…' },
}

/** Typed characters over the limit, in tabular numbers. */
function Count({ value, max }: { value: string; max: number }) {
  return (
    <span className="project-step__count" data-near={value.length >= max - 10 || undefined}>
      {value.length}/{max}
    </span>
  )
}

/** Step 2: where the project lives (by area), how it shows in the Showcase, and its demonstrations. */
export function ProjectStep({ project, change }: { project: ShowcaseProject; change: Change }) {
  const [tools, setTools] = useState(project.tools.join(', '))
  const kinds = SHOWCASE_KINDS[project.area]
  const kindLabel = project.area === 'design' ? 'Tipo de trabalho' : 'Formato'
  const link = LINK_COPY[project.area]
  const platform = platformOf(project.link)
  const article = needsArticle(project)
  const linkRequired = project.area !== 'other' && !article

  const kindField = kinds && (
    <div className="project-step__field" role="group" aria-labelledby="showcase-kind">
      <span id="showcase-kind" className="project-step__label">
        {kindLabel}
        <Badge variant="warning" className="field__required">
          obrigatório
        </Badge>
      </span>
      <ToggleGroup
        type="single"
        variant="chips"
        aria-labelledby="showcase-kind"
        value={project.kind ?? ''}
        onValueChange={(value) => change({ kind: value || null })}
      >
        {Object.entries(kinds).map(([value, label]) => (
          <ToggleGroupItem key={value} value={value}>
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )

  return (
    <div className="project-step">
      <section className="project-step__section" aria-labelledby="showcase-origin">
        <h2 id="showcase-origin">Origem do projeto</h2>
        {project.area === 'content' && kindField}
        {project.area === 'other' && (
          <Field id="showcase-area-name" label="Qual é a área?" required>
            <Input
              id="showcase-area-name"
              value={project.areaName ?? ''}
              placeholder="Eventos, produto, educação…"
              onChange={(e) => change({ areaName: e.target.value })}
            />
          </Field>
        )}
        <Field
          id="showcase-link"
          label={link.label}
          required={linkRequired}
          hint={article ? 'Opcional: o artigo é lido dentro da página do projeto.' : link.hint}
        >
          <div className="project-step__link">
            <Input
              id="showcase-link"
              type="url"
              inputMode="url"
              value={project.link}
              placeholder={link.placeholder}
              onChange={(e) => change({ link: e.target.value })}
            />
            {/* Always in the layout, so the field does not move when a link is recognized. */}
            <span className="project-step__platform" aria-live="polite">
              {platform && `${platform} identificado`}
            </span>
          </div>
        </Field>
        {project.area === 'design' && kindField}
        {project.area === 'data' && (
          <Field id="showcase-data-source" label="Fonte dos dados" hint="Opcional. De onde os dados vieram.">
            <Input
              id="showcase-data-source"
              value={project.dataSource ?? ''}
              placeholder="IBGE, INMET, API própria…"
              onChange={(e) => change({ dataSource: e.target.value })}
            />
          </Field>
        )}
      </section>

      <section className="project-step__section" aria-labelledby="showcase-identity">
        <h2 id="showcase-identity">Como o projeto aparece</h2>
        <Field id="showcase-title" label={<>Nome <Count value={project.title} max={LIMITS.title} /></>} required>
          <Input
            id="showcase-title"
            value={project.title}
            maxLength={LIMITS.title}
            onChange={(e) => change({ title: e.target.value })}
          />
        </Field>
        <Field
          id="showcase-summary"
          label={<>Em uma frase, o que é <Count value={project.summary} max={LIMITS.summary} /></>}
          hint="É a descrição do card."
          required
        >
          <Textarea
            id="showcase-summary"
            rows={2}
            value={project.summary}
            maxLength={LIMITS.summary}
            onChange={(e) => change({ summary: e.target.value })}
          />
        </Field>
        <Field
          id="showcase-tools"
          label={project.area === 'content' ? 'Assuntos' : 'Ferramentas'}
          hint="Separe por vírgula."
        >
          <Input
            id="showcase-tools"
            value={tools}
            placeholder={project.area === 'content' ? 'Laravel, filas, carreira' : 'Figma, React, Python'}
            onChange={(e) => {
              setTools(e.target.value)
              change({ tools: e.target.value.split(',') })
            }}
          />
        </Field>
      </section>

      {article ? <ArticleField project={project} change={change} /> : <Demonstrations project={project} change={change} />}
    </div>
  )
}

/** Up to 4 images; the first opens the page's carousel and is the card's cover. */
function Demonstrations({ project, change }: { project: ShowcaseProject; change: Change }) {
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const required = project.area === 'design'

  return (
    <section className="project-step__section" aria-labelledby="showcase-demos">
      <h2 id="showcase-demos">
        Demonstrações
        {required ? (
          <Badge variant="warning" className="field__required">
            obrigatório
          </Badge>
        ) : (
          <Badge variant="neutral" className="field__required">
            recomendado
          </Badge>
        )}
      </h2>
      <p className="project-step__hint">
        Até {LIMITS.images} imagens. A primeira é a capa do card e abre o carrossel da página.
      </p>
      <ul className="project-step__images">
        {project.images.map((url, index) => (
          // An image appears once in the list, so its address is its key.
          <li key={url}>
            <img src={url} alt={`Imagem ${index + 1}`} />
            {index === 0 && <span className="project-step__cover">Capa</span>}
            <button
              type="button"
              className="project-step__remove"
              aria-label={`Remover a imagem ${index + 1}`}
              title="Remover"
              onClick={() => change({ images: project.images.filter((u) => u !== url) })}
            >
              <X size={16} aria-hidden />
            </button>
          </li>
        ))}
        {project.images.length < LIMITS.images && (
          <li>
            <button type="button" className="project-step__add" onClick={() => input.current?.click()}>
              <ImagePlus size={20} aria-hidden />
              Adicionar imagem
            </button>
          </li>
        )}
      </ul>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        aria-label="Imagens do projeto"
        onChange={async (e) => {
          const files = [...(e.target.files ?? [])].slice(0, LIMITS.images - project.images.length)
          e.target.value = ''
          try {
            const read = await Promise.all(files.map(readImage))
            change({ images: [...project.images, ...read.filter((url) => !project.images.includes(url))] })
            setError(null)
          } catch {
            setError('Não foi possível ler esta imagem.')
          }
        }}
      />
      <FormMessage tone="error">{error}</FormMessage>
    </section>
  )
}

/** Conteúdo as an article or newsletter: the text in Markdown, from a .md file or pasted. */
function ArticleField({ project, change }: { project: ShowcaseProject; change: Change }) {
  const input = useRef<HTMLInputElement>(null)
  const [mode, setMode] = useState(project.article && project.article.fileName === null ? 'paste' : 'file')
  const article = project.article

  return (
    <section className="project-step__section" aria-labelledby="showcase-article">
      <h2 id="showcase-article">
        O artigo em Markdown
        <Badge variant="warning" className="field__required">
          obrigatório
        </Badge>
      </h2>
      <p className="project-step__hint">O artigo é lido dentro da página do projeto, não em um link externo.</p>
      <ToggleGroup type="single" aria-label="Como enviar o artigo" value={mode} onValueChange={(value) => value && setMode(value)}>
        <ToggleGroupItem value="file">Enviar arquivo .md</ToggleGroupItem>
        <ToggleGroupItem value="paste">Colar o texto</ToggleGroupItem>
      </ToggleGroup>
      {mode === 'file' ? (
        article?.fileName ? (
          <div className="project-step__file">
            <FileText size={18} aria-hidden />
            <span title={article.fileName}>{article.fileName}</span>
            <Button variant="secondary" size="sm" onClick={() => input.current?.click()}>
              Trocar
            </Button>
          </div>
        ) : (
          <Button variant="secondary" onClick={() => input.current?.click()}>
            <FileText size={16} aria-hidden />
            Escolher arquivo .md
          </Button>
        )
      ) : (
        <Textarea
          aria-label="Texto do artigo em Markdown"
          rows={10}
          value={article?.markdown ?? ''}
          placeholder={'# Título do artigo\n\nComece pelo que a pessoa vai aprender.'}
          onChange={(e) => change({ article: { fileName: null, markdown: e.target.value } })}
        />
      )}
      <input
        ref={input}
        type="file"
        accept=".md,text/markdown"
        hidden
        aria-label="Arquivo .md do artigo"
        onChange={async (e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) change({ article: { fileName: file.name, markdown: await file.text() } })
        }}
      />
    </section>
  )
}
