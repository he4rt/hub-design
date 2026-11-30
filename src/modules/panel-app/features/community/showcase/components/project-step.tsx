import { useRef, useState } from 'react'
import { ClipboardPaste, FileText, Plus, Upload, X } from 'lucide-react'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { ShowcaseArea, ShowcaseProject, User } from '@/mocks/db'
import {
  importedRepository,
  LIMITS,
  linkConcern,
  needsArticle,
  ORIGIN_TITLES,
  platformOf,
  SHOWCASE_KINDS,
  soundsLikeAd,
  type ShowcaseDraftChanges,
} from '../lib/showcase'
import { readImage } from '../lib/read-image'
import { Count, FlowField, FlowSection } from '@/modules/panel-app/components/flow-field'
import { GithubSource } from './github-source'
import './project-step.css'

type Change = (changes: ShowcaseDraftChanges) => void

/** What each area calls the place the project lives, and the examples in its fields. */
const AREA_COPY: Record<
  ShowcaseArea,
  { link: string; linkHint: string; linkPlaceholder: string; title: string; tools: string; toolsPlaceholder: string; demos: string }
> = {
  development: {
    link: 'Link do código',
    linkHint: 'GitLab, Bitbucket ou outro lugar público. Sem GitHub, a página do projeto não mostra o bloco de atividade.',
    linkPlaceholder: 'https://gitlab.com/voce/projeto',
    title: 'Ex.: Fila Zero',
    tools: 'Feito com',
    toolsPlaceholder: 'Laravel, PHP, Livewire',
    demos: 'Capturas do projeto rodando.',
  },
  design: {
    link: 'Link do projeto',
    linkHint: 'Figma, Behance, Dribbble ou site, com acesso aberto para visualização.',
    linkPlaceholder: 'https://www.figma.com/…',
    title: 'Ex.: Biblioteca de Bolso',
    tools: 'Ferramentas',
    toolsPlaceholder: 'Figma, Illustrator',
    demos: 'Telas, peças ou protótipos.',
  },
  content: {
    link: 'Link do conteúdo',
    linkHint: 'Blog, YouTube, Spotify ou outra plataforma. Em séries, use o link da página principal.',
    linkPlaceholder: 'https://…',
    title: 'Ex.: Filas no Laravel sem mistério',
    tools: 'Assuntos',
    toolsPlaceholder: 'Laravel, filas, carreira',
    demos: 'Capas, trechos ou miniaturas.',
  },
  data: {
    link: 'Link do notebook ou dashboard',
    linkHint: 'Colab, Kaggle, Looker Studio ou Power BI público.',
    linkPlaceholder: 'https://colab.research.google.com/…',
    title: 'Ex.: Chuvas em SP com dados abertos',
    tools: 'Ferramentas',
    toolsPlaceholder: 'Python, Pandas, SQL',
    demos: 'Gráficos, painéis ou trechos da análise.',
  },
  other: {
    link: 'Link principal',
    linkHint: 'Site, documento público ou página do evento.',
    linkPlaceholder: 'https://…',
    title: 'Ex.: Roteiro de mentoria para iniciantes',
    tools: 'Ferramentas ou temas',
    toolsPlaceholder: 'Notion, mentoria, eventos',
    demos: 'Fotos, peças ou registros do projeto.',
  },
}

/** Step 2: where the project lives (by area), how it shows in the Showcase, and its demonstrations. */
export function ProjectStep({
  project,
  account,
  change,
  onImport,
}: {
  project: ShowcaseProject
  account: User
  change: Change
  onImport: (fullName: string) => Promise<void>
}) {
  const [tools, setTools] = useState(project.tools.join(', '))
  // Desenvolvimento starts on the GitHub card; a link from elsewhere opens the plain field.
  const [manual, setManual] = useState(!!project.link.trim() && !importedRepository(project.link, account))
  const github = project.area === 'development' && !manual
  const kinds = SHOWCASE_KINDS[project.area]
  const copy = AREA_COPY[project.area]
  const platform = platformOf(project.link)
  const article = needsArticle(project)
  const linkRequired = project.area !== 'other' && !article
  const concern = linkConcern(project.link)

  const kindField = kinds && (
    <FlowField id="showcase-kind" label={project.area === 'design' ? 'Tipo de trabalho' : 'Formato'} note="obrigatório" group>
      <ToggleGroup
        type="single"
        variant="chips"
        aria-labelledby="showcase-kind-label"
        className="project-step__chips"
        value={project.kind ?? ''}
        onValueChange={(value) => change({ kind: value || null })}
      >
        {Object.entries(kinds).map(([value, label]) => (
          <ToggleGroupItem key={value} value={value}>
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </FlowField>
  )

  return (
    <div className="project-step">
      <FlowSection id="showcase-origin" title={ORIGIN_TITLES[project.area]}>
        {project.area === 'content' && kindField}
        {project.area === 'other' && (
          <FlowField
            id="showcase-area-name"
            label="Qual é a área?"
            note="obrigatório"
            hint="Ajuda a comunidade a entender o que anda sendo feito."
          >
            <Input
              id="showcase-area-name"
              value={project.areaName ?? ''}
              placeholder="Ex.: educação, eventos, produto"
              onChange={(e) => change({ areaName: e.target.value })}
            />
          </FlowField>
        )}
        {github ? (
          <GithubSource link={project.link} account={account} onImport={onImport} onManual={() => setManual(true)} />
        ) : (
        <FlowField
          id="showcase-link"
          label={copy.link}
          note={linkRequired ? 'obrigatório' : 'opcional'}
          count={
            // Beside the label, so recognizing a link moves nothing.
            <span className="project-step__platform" aria-live="polite">
              {platform && `${platform} identificado`}
            </span>
          }
          hint={
            article ? (
              'O artigo é lido dentro da página do projeto; o link leva a quem quiser ler na origem.'
            ) : project.area === 'development' ? (
              <>
                {copy.linkHint}{' '}
                <button type="button" className="project-step__back" onClick={() => setManual(false)}>
                  Puxar do GitHub
                </button>
              </>
            ) : (
              copy.linkHint
            )
          }
        >
          <Input
            id="showcase-link"
            type="url"
            inputMode="url"
            value={project.link}
            placeholder={copy.linkPlaceholder}
            onChange={(e) => change({ link: e.target.value })}
          />
          {/* P4 and P5: only a nudge; what slips through goes to a report. */}
          {concern && (
            <p className="project-step__warning" role="status">
              {concern === 'profile'
                ? 'Isso parece um perfil. Use o link do projeto que você está apresentando.'
                : 'Links de afiliado, cupom, checkout ou encurtador não combinam com o Showcase. Use o link do projeto.'}
            </p>
          )}
        </FlowField>
        )}
        {project.area === 'design' && kindField}
        {project.area === 'data' && (
          <FlowField id="showcase-data-source" label="Fonte dos dados" note="opcional">
            <Input
              id="showcase-data-source"
              value={project.dataSource ?? ''}
              placeholder="Ex.: dados abertos da prefeitura"
              onChange={(e) => change({ dataSource: e.target.value })}
            />
          </FlowField>
        )}
      </FlowSection>

      <FlowSection id="showcase-identity" title="Como o projeto aparece">
        <FlowField id="showcase-title" label="Nome" note="obrigatório" count={<Count value={project.title} max={LIMITS.title} />}>
          <Input
            id="showcase-title"
            value={project.title}
            maxLength={LIMITS.title}
            placeholder={copy.title}
            onChange={(e) => change({ title: e.target.value })}
          />
        </FlowField>
        <FlowField
          id="showcase-summary"
          label="Em uma frase, o que é"
          note="obrigatório"
          count={<Count value={project.summary} max={LIMITS.summary} />}
        >
          <Textarea
            id="showcase-summary"
            rows={2}
            value={project.summary}
            maxLength={LIMITS.summary}
            placeholder="Ex.: Agenda para clínicas pequenas, feita para acabar com a fila na porta."
            onChange={(e) => change({ summary: e.target.value })}
          />
          {soundsLikeAd(project.summary) && (
            <p className="project-step__warning" role="status">
              Isso soa como anúncio. Conte o que o projeto faz e o que você aprendeu.
            </p>
          )}
        </FlowField>
        <FlowField id="showcase-tools" label={copy.tools} note="separe por vírgula">
          <Input
            id="showcase-tools"
            value={tools}
            placeholder={copy.toolsPlaceholder}
            onChange={(e) => {
              setTools(e.target.value)
              change({ tools: e.target.value.split(',') })
            }}
          />
        </FlowField>
        {/* P9: transparency, never a limit. */}
        <label className="project-step__commercial" htmlFor="showcase-commercial">
          <span>
            <strong>É um projeto comercial</strong>
            <small>Produto pago, SaaS ou trabalho para empresa. O card e a página mostram a marcação; não limita nada.</small>
          </span>
          <Switch id="showcase-commercial" checked={project.commercial} onCheckedChange={(commercial) => change({ commercial })} />
        </label>
      </FlowSection>

      {article ? <ArticleField project={project} change={change} /> : <Demonstrations project={project} change={change} />}
    </div>
  )
}

/** Up to 4 images in four slots; the first opens the page's carousel and is the card's cover. */
function Demonstrations({ project, change }: { project: ShowcaseProject; change: Change }) {
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const required = project.area === 'design'
  const free = LIMITS.images - project.images.length

  return (
    <FlowSection
      id="showcase-demos"
      title="Demonstrações"
      note={required ? 'obrigatório' : 'recomendado'}
      aside={`${project.images.length} de ${LIMITS.images}`}
      hint={`${AREA_COPY[project.area].demos} A primeira é a capa do card e abre o carrossel.`}
    >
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
        {Array.from({ length: free }, (_, slot) => (
          // Empty slots have no identity of their own; they only fill the row up to four.
          <li key={`slot-${slot}`}>
            <button
              type="button"
              className="project-step__add"
              aria-label={slot === 0 ? 'Adicionar imagem' : undefined}
              tabIndex={slot === 0 ? undefined : -1}
              onClick={() => input.current?.click()}
            >
              <Plus size={18} aria-hidden />
              Adicionar
            </button>
          </li>
        ))}
      </ul>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        aria-label="Imagens do projeto"
        onChange={async (e) => {
          const files = [...(e.target.files ?? [])].slice(0, free)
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
    </FlowSection>
  )
}

/** Conteúdo as an article or newsletter: the text in Markdown, from a .md file or pasted. */
function ArticleField({ project, change }: { project: ShowcaseProject; change: Change }) {
  const input = useRef<HTMLInputElement>(null)
  const article = project.article
  const [mode, setMode] = useState<'file' | 'paste' | null>(article ? (article.fileName === null ? 'paste' : 'file') : null)

  async function load(file: File | undefined) {
    if (!file) return
    setMode('file')
    change({ article: { fileName: file.name, markdown: await file.text() } })
  }

  return (
    <FlowSection
      id="showcase-article"
      title="O artigo em Markdown"
      note="obrigatório"
      hint="Em vez de imagens, quem chegar lê o texto inteiro na página do projeto. Envie o arquivo .md ou cole o texto."
    >
      <div className="project-step__choices" role="group" aria-label="Como enviar o artigo">
        <button
          type="button"
          className="project-step__choice"
          aria-pressed={mode === 'file'}
          onClick={() => input.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            void load(e.dataTransfer.files[0])
          }}
        >
          <Upload size={18} aria-hidden />
          <strong>Enviar arquivo .md</strong>
          <span>Arraste o arquivo ou clique para escolher</span>
        </button>
        <button type="button" className="project-step__choice" aria-pressed={mode === 'paste'} onClick={() => setMode('paste')}>
          <ClipboardPaste size={18} aria-hidden />
          <strong>Colar o texto</strong>
          <span>Direto em Markdown</span>
        </button>
      </div>
      {mode === 'file' && article?.fileName && (
        <div className="project-step__file">
          <FileText size={18} aria-hidden />
          <span title={article.fileName}>{article.fileName}</span>
          <Button variant="secondary" size="sm" onClick={() => input.current?.click()}>
            Trocar
          </Button>
        </div>
      )}
      {mode === 'paste' && (
        <Textarea
          aria-label="Texto do artigo em Markdown"
          className="project-step__markdown"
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
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          void load(file)
        }}
      />
    </FlowSection>
  )
}
