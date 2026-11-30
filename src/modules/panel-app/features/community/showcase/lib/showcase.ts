import type { ShowcaseArea, ShowcaseFeedback, ShowcaseHelpRequest, ShowcaseProject, User } from '@/mocks/db'
import { parseRepository } from '@/mocks/repositories'
import { githubHandle } from '@/mocks/squads'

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

/** The part of step 2 where the project lives, named by area; the checklist and the review use the same name. */
export const ORIGIN_TITLES: Record<ShowcaseArea, string> = {
  development: 'Onde está o código',
  design: 'Onde está o projeto',
  content: 'Onde está o conteúdo',
  data: 'Onde está a análise',
  other: 'Sobre a área',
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

/**
 * The script "Sobre o projeto" starts with: one heading per part with its question right under it, so
 * the whole script fits the editor without scrolling.
 */
const script = (parts: [string, string][]) => parts.map(([title, question]) => `## ${title}\n_${question}_\n`).join('\n')
export const ABOUT_TEMPLATES: Record<ShowcaseArea, string> = {
  development: script([
    ['Por que existe', 'Que problema ele resolve, e para quem?'],
    ['Funcionalidades', 'O que já dá para fazer com ele?'],
    ['Como rodar', 'Quais comandos alguém precisa para rodar na própria máquina?'],
  ]),
  design: script([
    ['Contexto', 'Para quem é e em que situação a pessoa usa?'],
    ['O problema', 'O que não funcionava antes?'],
    ['O que mudei', 'Quais decisões você tomou, e por quê?'],
    ['Onde quero chegar', 'O que ainda falta?'],
  ]),
  content: script([
    ['Por que escrevi', 'O que te levou a criar este conteúdo?'],
    ['Para quem é', 'Quem aproveita mais, e o que precisa saber antes?'],
    ['O que cobre', 'Quais assuntos ficam de fora?'],
    ['Onde quero chegar', 'Vem uma continuação?'],
  ]),
  data: script([
    ['Contexto', 'Que pergunta a análise responde?'],
    ['Os dados', 'De onde vieram e como você os tratou?'],
    ['Como analisei', 'Quais métodos e ferramentas usou?'],
    ['Onde quero chegar', 'O que ainda quer descobrir?'],
  ]),
  other: script([
    ['Contexto', 'Como o projeto começou, e para quem é?'],
    ['Como funciona', 'O que acontece na prática?'],
    ['Onde quero chegar', 'Qual é o próximo passo?'],
  ]),
}

/** "Sobre o projeto" counts once the author wrote something beyond the area's script. */
export function isAboutWritten(p: Pick<ShowcaseProject, 'area' | 'about'>): boolean {
  // Blank lines do not count, so a draft started with an earlier spacing of the script is still unwritten.
  const squeeze = (text: string) => text.replace(/\n\s*\n/g, '\n').trim()
  const about = squeeze(p.about)
  return !!about && !Object.values(ABOUT_TEMPLATES).some((template) => squeeze(template) === about)
}

export const LIMITS = { title: 50, summary: 140, question: 120, context: 280, images: 4, helpRequests: 2, tools: 10, feedback: 5000, reply: 1000 }

/** What the publication form edits; the rest of the project is set by the actions. */
export type ShowcaseDraftChanges = Partial<
  Pick<ShowcaseProject, 'link' | 'kind' | 'dataSource' | 'areaName' | 'title' | 'summary' | 'tools' | 'images' | 'article' | 'about' | 'helpRequests' | 'commercial'>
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

/**
 * What the main link looks like next to the guidelines (P4, P5): a personal profile instead of the
 * project, or a destination the Showcase does not take (affiliate, coupon, checkout, shortener, sales
 * page). Only a warning on the form: what slips through goes to a report.
 */
export function linkConcern(link: string): 'profile' | 'promotion' | null {
  const url = parseLink(link)
  if (!url) return null
  const host = url.hostname.toLowerCase().replace(/^www\./, '')
  const path = url.pathname.replace(/\/+$/, '').toLowerCase()
  const segments = path.split('/').filter(Boolean)
  const query = [...url.searchParams.keys()].map((k) => k.toLowerCase())
  if (
    /^(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|is\.gd|rebrand\.ly|encurtador\.com\.br|shorturl\.at)$/.test(host) ||
    /(^|\.)(hotmart\.com|kiwify\.com\.br|eduzz\.com|monetizze\.com\.br|pay\.hotmart\.com|buy\.stripe\.com|mpago\.la|pag\.ae)$/.test(host) ||
    /(^|\/)(checkout|afiliado|affiliate)(\/|$)/.test(path) ||
    query.some((k) => ['ref', 'aff', 'affiliate', 'afiliado', 'coupon', 'cupom', 'src_aff'].includes(k))
  ) {
    return 'promotion'
  }
  if (
    /^(linktr\.ee|instagram\.com|x\.com|twitter\.com|tiktok\.com|facebook\.com|bento\.me|about\.me)$/.test(host) ||
    (host === 'linkedin.com' && segments[0] === 'in') ||
    ((host === 'github.com' || host === 'gitlab.com' || host === 'behance.net' || host === 'dribbble.com') && segments.length === 1)
  ) {
    return 'profile'
  }
  return null
}

const fold = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** A question that does not say where or what: a warning on the form, never a block. */
export function isGenericQuestion(question: string): boolean {
  const text = fold(question).trim()
  if (!text) return false
  if (text.split(/\s+/).length < 4) return true
  return /\bo que (voces )?(acham|acharam)\b|\bfeedbacks?\b|\bcriticas?\b|\bopiniao\b|\bopinioes\b/.test(text)
}

/** A sales pitch in the presentation (P6): a warning on the form, never a block. */
export function soundsLikeAd(text: string): boolean {
  return /\b(compre|comprem|assine|assinem|use o cupom|cupom de desconto|contrate|contratem|solicite (um )?orcamento|orcamento sem compromisso|inscreva-se|inscrevam-se|garanta (ja )?(a sua|o seu|sua|seu) vaga|link na bio|chame no (whats|direct|dm))\b/.test(
    fold(text),
  )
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

/** The questions the card shows: the ones with text. */
export const askedQuestions = (p: Pick<ShowcaseProject, 'helpRequests'>) => p.helpRequests.filter((r) => r.question.trim())

/** Lowercase words joined by hyphens, without accents: "Fila Zero" is fila-zero. */
export function slugify(title: string): string {
  return fold(title).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'projeto'
}

/** The repository on the draft when it is one of the member's own on GitHub: `owner/name`, or null. */
export function importedRepository(link: string, account: User): string | null {
  const handle = githubHandle(account)?.toLowerCase()
  const fullName = /github\.com\//i.test(link) ? parseRepository(link)?.toLowerCase() : null
  return fullName && handle && fullName.split('/')[0] === handle ? fullName : null
}

/** The name a help request goes by on the page (labels, filters): its topic, or its place. */
export const helpLabel = (request: Pick<ShowcaseHelpRequest, 'topic'>, index: number) => request.topic ?? `Pergunta ${index + 1}`

/** Minutes to read a Markdown text, at 200 words a minute; at least one. */
export function readingMinutes(markdown: string): number {
  const words = markdown.replace(/[#>*`_\-[\]()]/g, ' ').split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}

/** The kind of work in Design and Conteúdo, the area in Outras áreas, notebook or dashboard in Dados. */
export function areaDetail(p: Pick<ShowcaseProject, 'area' | 'kind' | 'areaName' | 'link'>): string | null {
  if (p.area === 'other') return p.areaName
  if (p.area === 'data') {
    const platform = platformOf(p.link)
    if (platform === 'Google Colab' || platform === 'Kaggle') return 'Notebook'
    if (platform === 'Looker Studio' || platform === 'Power BI' || platform === 'Tableau') return 'Dashboard'
    return null
  }
  return p.kind ? (SHOWCASE_KINDS[p.area]?.[p.kind] ?? null) : null
}

/**
 * The main link of a published project, as the top of its page offers it: what the button says and
 * how "Onde ver" names it. Null when the project has no link (an article read in the page, or an area
 * without one).
 */
export function projectLink(p: Pick<ShowcaseProject, 'area' | 'kind' | 'areaName' | 'link' | 'github'>) {
  const url = parseLink(p.link)
  if (!url) return null
  const platform = platformOf(p.link) ?? 'Site'
  const host = url.hostname.replace(/^www\./, '')
  const where = platform === 'Site' ? `Ver em ${host}` : `Ver no ${platform}`
  const action: Record<ShowcaseArea, string> = {
    development: p.github ? 'Abrir repositório' : 'Abrir código',
    design: platform === 'Site' ? 'Abrir projeto' : `Abrir no ${platform}`,
    content: needsArticle(p) ? 'Ler o artigo' : 'Abrir conteúdo',
    data: areaDetail(p) === 'Dashboard' ? 'Abrir dashboard' : 'Abrir notebook',
    other: 'Abrir link',
  }
  return { url: url.href, host, label: action[p.area], where, platform }
}

export type SideBlock = 'help' | 'general' | 'github' | 'built-with' | 'where' | 'details'

/**
 * What a project page shows, by what the author presented: the article or the images in the main
 * column, then the side blocks in order. A repository pulled from GitHub shows what GitHub says about
 * it; anything else shows where to see it and its details.
 */
export function pageBlocks(p: Pick<ShowcaseProject, 'area' | 'kind' | 'article' | 'images' | 'github' | 'helpRequests'>) {
  const demos: 'article' | 'images' | null = needsArticle(p) && p.article ? 'article' : p.images.length ? 'images' : null
  const side: SideBlock[] = [p.helpRequests.length ? 'help' : 'general', ...(p.github ? (['github', 'built-with'] as const) : (['where', 'details'] as const))]
  return { demos, side }
}

/** "Contribuições" filtered by one question (its id), by the feedbacks that cite none, or not at all. */
export type FeedbackFilter = 'all' | 'other' | (string & {})

/**
 * The filters of "Contribuições", with how many feedbacks each one holds: all of them, one per question
 * asked and "Outros assuntos". A project without questions has no filters.
 */
export function feedbackFilters(p: Pick<ShowcaseProject, 'helpRequests'>, feedbacks: ShowcaseFeedback[]) {
  if (!p.helpRequests.length) return []
  return [
    { value: 'all', label: 'Todos', count: feedbacks.length, question: false },
    ...p.helpRequests.map((request, index) => ({
      value: request.id,
      label: helpLabel(request, index),
      count: filterFeedbacks(p, feedbacks, request.id).length,
      question: true,
    })),
    { value: 'other', label: 'Outros assuntos', count: filterFeedbacks(p, feedbacks, 'other').length, question: false },
  ]
}

/** The feedbacks a filter shows: those that cite the question, those that cite none of them, or all. */
export function filterFeedbacks(p: Pick<ShowcaseProject, 'helpRequests'>, feedbacks: ShowcaseFeedback[], filter: FeedbackFilter) {
  if (filter === 'other') return feedbacks.filter((f) => !p.helpRequests.some((r) => f.questionIds.includes(r.id)))
  if (filter === 'all' || !p.helpRequests.some((r) => r.id === filter)) return feedbacks
  return feedbacks.filter((f) => f.questionIds.includes(filter))
}

const squeezeLine = (line: string) => line.replace(/\s+/g, ' ').trim().toLowerCase()

/** The quote line "Responder" adds for a question: `> pergunta`. */
export const quoteLine = (question: string) => `> ${question.trim()}`

/**
 * The questions a feedback answers: those quoted as their own line (`> pergunta`), as "Responder"
 * writes them. A feedback that quotes none goes as a free topic.
 */
export function citedQuestions(p: Pick<ShowcaseProject, 'helpRequests'>, body: string): string[] {
  const quotes = body
    .split('\n')
    .filter((line) => line.trimStart().startsWith('>'))
    .map((line) => squeezeLine(line.trimStart().replace(/^>+/, '')))
  return p.helpRequests.filter((r) => r.question.trim() && quotes.includes(squeezeLine(r.question))).map((r) => r.id)
}

/**
 * Adds a block at the end of the text, after a blank line, and leaves a blank line under it to write
 * in; it never replaces what was written.
 */
export function appendBlock(body: string, block: string): string {
  const text = body.replace(/\s+$/, '')
  return `${text ? `${text}\n\n` : ''}${block.trim()}\n\n`
}

/** The sections "+ Adicionar seção" offers; a bug in code, an error anywhere else. */
export function feedbackSections(area: ShowcaseArea): string[] {
  return ['Pontos positivos', 'Oportunidades de melhoria', area === 'development' ? 'Achei um bug' : 'Achei um erro', 'Outras sugestões']
}

/** Whether the text already has a section, by its heading line. */
export const hasSection = (body: string, section: string) =>
  body.split('\n').some((line) => /^#{1,6}\s/.test(line.trim()) && squeezeLine(line.replace(/^\s*#+/, '')) === squeezeLine(section))

/** The three topics of a good feedback, which "Começar com esses 3 tópicos" writes as sections. */
export const GUIDE_TOPICS = [
  { title: 'Algo concreto que funcionou', text: 'Diz para a pessoa o que manter.', section: 'O que funcionou' },
  { title: 'Um próximo passo possível', text: 'Pequeno o bastante para fazer nesta semana.', section: 'Próximo passo' },
  { title: 'O porquê', text: 'Quem publicou está aprendendo com o seu raciocínio.', section: 'Por quê' },
]
