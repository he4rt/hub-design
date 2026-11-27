import type { ShowcaseArea, ShowcaseProject } from '@/mocks/db'

export const AREA_LABELS: Record<ShowcaseArea, string> = {
  development: 'Desenvolvimento',
  design: 'Design',
  content: 'Conteúdo',
  data: 'Dados',
  other: 'Outras áreas',
}
export const AREAS = Object.keys(AREA_LABELS) as ShowcaseArea[]

export const AREA_DESCRIPTIONS: Record<ShowcaseArea, string> = {
  development: 'Apps, sites, APIs, bibliotecas e bots',
  design: 'Interfaces, identidade visual, ilustração e motion',
  content: 'Artigos, vídeos, podcasts e cursos',
  data: 'Análises, dashboards e notebooks',
  other: 'Eventos, produto, educação e comunidade',
}

/** Design: the kind of work. Conteúdo: the format. Other areas have none. */
export const SHOWCASE_KINDS: Partial<Record<ShowcaseArea, Record<string, string>>> = {
  design: { ui: 'Interface (UI)', ux: 'Pesquisa (UX)', branding: 'Identidade visual', illustration: 'Ilustração', motion: 'Motion' },
  content: { article: 'Artigo', video: 'Vídeo', podcast: 'Podcast', course: 'Curso ou trilha', newsletter: 'Newsletter' },
}

/** The topics a help request can name, up to 5 per area. */
export const HELP_TOPICS: Record<ShowcaseArea, string[]> = {
  development: ['Algo que não funciona', 'Organização do código', 'Arquitetura', 'Performance', 'Segurança'],
  design: ['Hierarquia da informação', 'Consistência', 'Tipografia', 'Acessibilidade', 'Fluxo de navegação'],
  content: ['Clareza do texto', 'Exemplos', 'Estrutura', 'Título e abertura', 'Profundidade'],
  data: ['Leitura dos gráficos', 'Método da análise', 'Conclusões', 'Qualidade dos dados', 'Código do notebook'],
  other: ['Clareza da proposta', 'Formato', 'Público', 'Organização', 'Próximos passos'],
}

export const LIMITS = { title: 50, summary: 140, question: 120, context: 280, images: 4, helpRequests: 2, tools: 10 }

/** What the publication form edits; the rest of the project is set by the actions. */
export type ShowcaseDraftChanges = Partial<
  Pick<ShowcaseProject, 'link' | 'kind' | 'dataSource' | 'areaName' | 'title' | 'summary' | 'tools' | 'images' | 'article' | 'about' | 'helpRequests'>
>

/** Conteúdo as an article or newsletter: the text goes in Markdown instead of images. */
export const needsArticle = (p: Pick<ShowcaseProject, 'area' | 'kind'>) =>
  p.area === 'content' && (p.kind === 'article' || p.kind === 'newsletter')

/** An http(s) address, or null. */
function parseLink(link: string): URL | null {
  try {
    const url = new URL(link.trim())
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null
  } catch {
    return null
  }
}

const PLATFORMS: [RegExp, string][] = [
  [/(^|\.)github\.com$/, 'GitHub'],
  [/(^|\.)gitlab\.com$/, 'GitLab'],
  [/(^|\.)figma\.com$/, 'Figma'],
  [/(^|\.)behance\.net$/, 'Behance'],
  [/(^|\.)dribbble\.com$/, 'Dribbble'],
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'],
  [/(^|\.)vimeo\.com$/, 'Vimeo'],
  [/(^|\.)spotify\.com$/, 'Spotify'],
  [/(^|\.)medium\.com$/, 'Medium'],
  [/(^|\.)dev\.to$/, 'DEV'],
  [/(^|\.)substack\.com$/, 'Substack'],
  [/(^|\.)kaggle\.com$/, 'Kaggle'],
  [/^colab\.research\.google\.com$/, 'Google Colab'],
  [/^lookerstudio\.google\.com$/, 'Looker Studio'],
  [/(^|\.)powerbi\.com$/, 'Power BI'],
  [/(^|\.)tableau\.com$/, 'Tableau'],
  [/(^|\.)(notion\.so|notion\.site)$/, 'Notion'],
]

/** The platform a pasted link points to, by its domain: "Figma", or "Site" for any other; null for no valid link. */
export function platformOf(link: string): string | null {
  const url = parseLink(link)
  if (!url) return null
  return PLATFORMS.find(([domain]) => domain.test(url.hostname.toLowerCase()))?.[1] ?? 'Site'
}

const fold = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** A question that does not say where or what: a warning on the form, never a block. */
export function isGenericQuestion(question: string): boolean {
  const text = fold(question).trim()
  if (!text) return false
  if (text.split(/\s+/).length < 4) return true
  return /\bo que (voces )?(acham|acharam)\b|\bfeedbacks?\b|\bcriticas?\b|\bopiniao\b|\bopinioes\b/.test(text)
}

export type Requirement = 'origin' | 'identity' | 'demos'

/** What the area asks for where the project lives; the first missing field, or null when complete. */
export function missingOrigin(p: Pick<ShowcaseProject, 'area' | 'link' | 'kind' | 'areaName'>): string | null {
  const link = p.link.trim()
  if (link && !parseLink(link)) return 'O link precisa começar com https://'
  if (p.area === 'design' && !p.kind) return 'Falta o tipo de trabalho'
  if (p.area === 'content' && !p.kind) return 'Falta o formato'
  if (p.area === 'other' && !p.areaName?.trim()) return 'Falta dizer qual é a área'
  // The link is the origin itself, except where the work lives in the page (article) or the area says what it is.
  const linkOptional = p.area === 'other' || needsArticle(p)
  if (!link && !linkOptional) {
    return p.area === 'development' ? 'Falta o link do código' : p.area === 'data' ? 'Falta o link do notebook ou dashboard' : 'Falta o link'
  }
  return null
}

/** Every required item still missing, with what to tell the author; empty when it can be published. */
export function missingRequirements(p: ShowcaseProject): { key: Requirement; message: string }[] {
  const missing: { key: Requirement; message: string }[] = []
  const origin = missingOrigin(p)
  if (origin) missing.push({ key: 'origin', message: origin })
  if (!p.title.trim()) missing.push({ key: 'identity', message: 'Falta o nome do projeto' })
  else if (!p.summary.trim()) missing.push({ key: 'identity', message: 'Falta a frase que diz o que é' })
  if (needsArticle(p) && !p.article?.markdown.trim()) missing.push({ key: 'demos', message: 'Falta o artigo em Markdown' })
  else if (p.area === 'design' && p.images.length === 0) missing.push({ key: 'demos', message: 'Falta pelo menos uma imagem' })
  return missing
}

/** Lowercase words joined by hyphens, without accents: "Fila Zero" is fila-zero. */
export function slugify(title: string): string {
  return fold(title).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'projeto'
}
