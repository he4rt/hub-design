import type { MatrixArea, MatrixTimeframe, Seniority, SkillMatrix } from '@/mocks/db'

export const LEVEL_MIN = 1
export const LEVEL_MAX = 10
export const LEVELS = Array.from({ length: LEVEL_MAX }, (_, index) => index + LEVEL_MIN)

export const MATRIX_AREAS: { value: MatrixArea; label: string }[] = [
  { value: 'front-end', label: 'Front-end' },
  { value: 'back-end', label: 'Back-end' },
  { value: 'cybersec', label: 'Cybersegurança' },
  { value: 'qa', label: 'QA' },
]

export const SENIORITIES: { value: Seniority; label: string }[] = [
  { value: 'junior-1', label: 'Júnior 1' },
  { value: 'junior-2', label: 'Júnior 2' },
  { value: 'mid-1', label: 'Pleno 1' },
  { value: 'mid-2', label: 'Pleno 2' },
  { value: 'senior', label: 'Sênior' },
]

export type Skill = {
  key: string
  /** Null for a soft skill, which every area rates. */
  area: MatrixArea | null
  label: string
  /** Name on the matrix's axis, short enough for ten axes on a phone. */
  short: string
  description: string
}

/** Five hard skills per area, in the order they show and go around the matrix. */
export const SKILLS: Skill[] = [
  { key: 'fe-html-css', area: 'front-end', label: 'HTML e CSS', short: 'HTML e CSS', description: 'Estrutura semântica, layout com flex e grid, telas responsivas.' },
  { key: 'fe-javascript', area: 'front-end', label: 'JavaScript e TypeScript', short: 'JS e TS', description: 'A linguagem, os tipos, código assíncrono e o DOM.' },
  { key: 'fe-frameworks', area: 'front-end', label: 'Frameworks de interface', short: 'Frameworks', description: 'React, Vue ou Angular: componentes, estado e rotas.' },
  { key: 'fe-accessibility', area: 'front-end', label: 'Acessibilidade', short: 'Acessibilidade', description: 'Teclado, leitor de tela, contraste e semântica.' },
  { key: 'fe-testing', area: 'front-end', label: 'Testes no front-end', short: 'Testes', description: 'Testes de componente e de ponta a ponta.' },
  { key: 'be-language', area: 'back-end', label: 'Linguagem de back-end', short: 'Linguagem', description: 'PHP, Node, Go, Java ou outra: orientação a objetos e boas práticas.' },
  { key: 'be-apis', area: 'back-end', label: 'APIs e HTTP', short: 'APIs', description: 'REST, autenticação, códigos de status e versionamento.' },
  { key: 'be-databases', area: 'back-end', label: 'Bancos de dados e SQL', short: 'Banco de dados', description: 'Modelagem, consultas, índices e migrations.' },
  { key: 'be-architecture', area: 'back-end', label: 'Arquitetura e padrões', short: 'Arquitetura', description: 'Camadas, padrões de projeto, filas e cache.' },
  { key: 'be-testing', area: 'back-end', label: 'Testes no back-end', short: 'Testes', description: 'Testes unitários e de integração.' },
  { key: 'cs-networks', area: 'cybersec', label: 'Redes e protocolos', short: 'Redes', description: 'TCP/IP, DNS, HTTP e como o tráfego circula.' },
  { key: 'cs-appsec', area: 'cybersec', label: 'Segurança de aplicações', short: 'AppSec', description: 'OWASP Top 10, autenticação e revisão de código seguro.' },
  { key: 'cs-infra', area: 'cybersec', label: 'Sistemas e infraestrutura', short: 'Infraestrutura', description: 'Linux, permissões, hardening e nuvem.' },
  { key: 'cs-pentest', area: 'cybersec', label: 'Testes de intrusão', short: 'Pentest', description: 'Reconhecimento, exploração e relatório de vulnerabilidades.' },
  { key: 'cs-response', area: 'cybersec', label: 'Monitoramento e resposta', short: 'Resposta', description: 'Logs, detecção e resposta a incidentes.' },
  { key: 'qa-planning', area: 'qa', label: 'Planejamento de testes', short: 'Planejamento', description: 'Casos de teste, critérios de aceite e riscos.' },
  { key: 'qa-exploratory', area: 'qa', label: 'Testes exploratórios', short: 'Exploratórios', description: 'Encontrar falhas usando o produto como quem usa.' },
  { key: 'qa-automation', area: 'qa', label: 'Automação de testes', short: 'Automação', description: 'Cypress, Playwright ou Selenium na interface.' },
  { key: 'qa-api', area: 'qa', label: 'Testes de API', short: 'APIs', description: 'Contratos, Postman e testes de integração.' },
  { key: 'qa-performance', area: 'qa', label: 'Performance e CI', short: 'Performance', description: 'Testes de carga e testes rodando na pipeline.' },
  { key: 'soft-communication', area: null, label: 'Comunicação', short: 'Comunicação', description: 'Explicar ideias, dar e receber feedback, escrever com clareza.' },
  { key: 'soft-teamwork', area: null, label: 'Trabalho em equipe', short: 'Equipe', description: 'Colaborar, dividir o trabalho e ajudar quem está do lado.' },
  { key: 'soft-leadership', area: null, label: 'Liderança', short: 'Liderança', description: 'Puxar decisões, orientar pessoas e assumir responsabilidade.' },
  { key: 'soft-pressure', area: null, label: 'Trabalho sob pressão', short: 'Pressão', description: 'Manter a calma e a qualidade com prazo curto ou imprevisto.' },
  { key: 'soft-organization', area: null, label: 'Gestão de tarefas e tempo', short: 'Gestão de tarefas', description: 'Priorizar, estimar e entregar o que combinou.' },
]

/** What each level means in practice, in the member's words. */
export const LEVEL_GUIDE: Record<number, string> = {
  1: 'Nunca pratiquei, só ouvi falar.',
  2: 'Já li ou assisti algo, mas ainda não pratiquei.',
  3: 'Faço o básico seguindo um tutorial ou um exemplo.',
  4: 'Entrego tarefas simples com apoio de alguém.',
  5: 'Entrego tarefas do dia a dia, às vezes pedindo ajuda.',
  6: 'Entrego soluções completas e entendo os trade-offs.',
  7: 'Resolvo problemas difíceis e reviso o trabalho de outras pessoas.',
  8: 'Defino padrões e oriento quem está começando.',
  9: 'Sou referência no time para esse tema.',
  10: 'Sou referência fora do time: ensino e defino rumos.',
}

/** The scale in five bands of two levels each. */
export const LEVEL_BANDS: { name: string; levels: [number, number] }[] = [
  { name: 'Ainda não pratiquei', levels: [1, 2] },
  { name: 'Faço com apoio', levels: [3, 4] },
  { name: 'Faço com autonomia', levels: [5, 6] },
  { name: 'Resolvo e oriento', levels: [7, 8] },
  { name: 'Sou referência', levels: [9, 10] },
]

export const bandOf = (level: number) => LEVEL_BANDS.find((band) => band.levels.includes(level))?.name ?? ''

/**
 * Recognition for rating oneself: it counts answers, never their value, so a low answer is worth the
 * same as a high one. Computed from the matrix, never stored.
 */
export const XP_PER_ANSWER = 10
export const XP_PER_ACHIEVEMENT = 25
/** Saving the 6-month goal, and finishing the matrix with it. */
export const XP_GOAL = 50
export const XP_COMPLETE = 100

/** The skills ordered by level, the highest first; a tie keeps the catalog's order. */
export function byLevel(skills: Skill[], levels: Record<string, number | null>, order: 'high' | 'low'): Skill[] {
  const rated = skills.filter((s) => levels[s.key] != null)
  const sign = order === 'high' ? -1 : 1
  return [...rated].sort((a, b) => sign * ((levels[a.key] as number) - (levels[b.key] as number)))
}

/**
 * How strong a group of skills is, read from the average of its levels. Every grade names a stage of
 * growth, so no grade says the member is bad at something: the lowest one is where everyone starts.
 */
export const STRENGTHS = ['Em formação', 'Em evolução', 'Bom', 'Forte', 'Muito forte'] as const

/** The grade of a group: an average of 1 to 2 is the first one, 3 to 4 the second, up to 9 to 10. */
export function strengthOf(levels: number[]): number | null {
  if (!levels.length) return null
  const average = Math.round(levels.reduce((sum, level) => sum + level, 0) / levels.length)
  return Math.min(STRENGTHS.length - 1, Math.floor((average - 1) / 2))
}

const TIMEFRAMES: Record<MatrixTimeframe, { label: string; days?: number; months?: number }> = {
  '2w': { label: '14 dias', days: 14 },
  '1m': { label: '1 mês', months: 1 },
  '3m': { label: '3 meses', months: 3 },
  '6m': { label: '6 meses', months: 6 },
  '1y': { label: '1 ano', months: 12 },
  '2y': { label: '2 anos', months: 24 },
}

/** When to rate again; without a choice, 6 months, the span of the goal. */
export const REASSESS_OPTIONS: MatrixTimeframe[] = ['2w', '1m', '3m', '6m', '1y']
export const DEFAULT_REASSESS: MatrixTimeframe = '6m'
/** How soon to reach the next seniority. */
export const PROMOTION_OPTIONS: MatrixTimeframe[] = ['3m', '6m', '1y', '2y']

export const timeframeLabel = (timeframe: MatrixTimeframe) => TIMEFRAMES[timeframe].label

/** The date a span of time after `iso`. */
export function dateAfter(iso: string, timeframe: MatrixTimeframe): string {
  const date = new Date(iso)
  const { days = 0, months = 0 } = TIMEFRAMES[timeframe]
  date.setUTCDate(date.getUTCDate() + days)
  date.setUTCMonth(date.getUTCMonth() + months)
  return date.toISOString()
}

/** The seniority after this one; none after Sênior. */
export function nextSeniority(seniority: Seniority): Seniority | null {
  const index = SENIORITIES.findIndex((s) => s.value === seniority)
  return SENIORITIES[index + 1]?.value ?? null
}

export type MatrixPlan = Pick<SkillMatrix, 'reassessIn' | 'promotionIn'>

/** Same rules on the page and in the action. */
export function validatePlan(matrix: SkillMatrix | undefined, { reassessIn, promotionIn }: MatrixPlan): string | null {
  if (!matrix?.completedAt) return 'Salve a sua matriz antes de planejar os próximos passos.'
  if (reassessIn !== null && !REASSESS_OPTIONS.includes(reassessIn)) return 'Escolha um prazo da lista para a reavaliação.'
  if (promotionIn !== null && !nextSeniority(matrix.seniority)) return 'Você já está no nível mais alto da escala.'
  if (promotionIn !== null && !PROMOTION_OPTIONS.includes(promotionIn)) return 'Escolha um prazo da lista para o próximo nível.'
  return null
}

export const areaLabel = (area: MatrixArea) => MATRIX_AREAS.find((a) => a.value === area)?.label ?? area
export const seniorityLabel = (seniority: Seniority) => SENIORITIES.find((s) => s.value === seniority)?.label ?? seniority

/** The hard skills of an area, in the catalog's order. */
export function hardSkillsOf(area: MatrixArea): Skill[] {
  return SKILLS.filter((skill) => skill.area === area)
}

/** The soft skills, the same for every area. */
export const SOFT_SKILLS = SKILLS.filter((skill) => skill.area === null)

/** Every skill the member rates in an area: its hard skills, then the soft skills. */
export function skillsOf(area: MatrixArea): Skill[] {
  return [...hardSkillsOf(area), ...SOFT_SKILLS]
}

export type MatrixInput = Pick<SkillMatrix, 'area' | 'seniority' | 'skills'>

const isLevel = (value: unknown) => Number.isInteger(value) && (value as number) >= LEVEL_MIN && (value as number) <= LEVEL_MAX

/** Same rules in each step and in the action. */
export function validateArea(area: MatrixArea | null, seniority: Seniority | null): string | null {
  if (!MATRIX_AREAS.some((m) => m.value === area)) return 'Escolha a sua área.'
  if (!SENIORITIES.some((s) => s.value === seniority)) return 'Escolha o seu nível na área.'
  return null
}

/** How many skills of each group, technical and interpersonal, the member prioritizes for the next 6 months. */
export const PRIORITIES = 3

/** In 6 months, 1 to 3 points in a skill is a good pace, so a goal goes up to 3 above today. */
export const GOAL_MAX_GAIN = 3
export const GOAL_PACES = [
  { gain: 1, name: 'Ritmo leve' },
  { gain: 2, name: 'Ritmo sugerido' },
  { gain: 3, name: 'Ritmo puxado' },
] as const
/** A skill marked as a priority starts at the suggested pace. */
export const defaultGoal = (today: number) => Math.min(today + 2, LEVEL_MAX)

/**
 * The goal of one group, once every skill in it has one: the priorities are the skills that grow, and
 * there are 3 of them, or every skill still below 10 when fewer are left. The others keep today's level.
 */
export function priorityError(group: Skill[], skills: MatrixInput['skills']): string | null {
  const rows = skills.filter((s) => group.some((g) => g.key === s.skill))
  const growing = rows.filter((s) => s.target !== null && s.target > s.current).length
  if (growing > PRIORITIES) return `Escolha até ${PRIORITIES} prioridades em cada grupo.`
  const goalSet = rows.length === group.length && rows.every((s) => s.target !== null)
  const open = rows.filter((s) => s.current < LEVEL_MAX).length
  if (goalSet && growing < Math.min(PRIORITIES, open))
    return `Escolha ${PRIORITIES} prioridades nas habilidades técnicas e ${PRIORITIES} nas interpessoais.`
  return null
}

export function validateSkills({ area, skills }: MatrixInput): string | null {
  const keys = skillsOf(area).map((s) => s.key)
  if (skills.some((s) => !keys.includes(s.skill))) return 'Há uma habilidade fora da sua área.'
  if (new Set(skills.map((s) => s.skill)).size !== skills.length) return 'Cada habilidade entra uma vez.'
  if (skills.some((s) => !isLevel(s.current))) return `Use níveis de ${LEVEL_MIN} a ${LEVEL_MAX}.`
  if (skills.some((s) => s.target !== null && (!isLevel(s.target) || s.target < s.current)))
    return 'A meta fica entre o seu nível de hoje e 10.'
  if (skills.some((s) => s.target !== null && s.target > s.current + GOAL_MAX_GAIN))
    return `Em 6 meses, a meta vai até ${GOAL_MAX_GAIN} pontos acima de hoje.`
  return priorityError(hardSkillsOf(area), skills) ?? priorityError(SOFT_SKILLS, skills)
}

/** Rated today in every skill of the area. */
export function hasAllCurrent({ area, skills }: MatrixInput): boolean {
  return skillsOf(area).every((skill) => skills.some((s) => s.skill === skill.key))
}

/** Rated today and with a goal in every skill of the area. */
export function isComplete(matrix: MatrixInput): boolean {
  return hasAllCurrent(matrix) && matrix.skills.every((s) => s.target !== null)
}
