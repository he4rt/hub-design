import type { ValidationArea, ValidationRequestBrief } from '@/mocks/db'

export const CONTRIBUTION_KINDS = [
  { value: 'interface', label: 'Interface', description: 'Telas, componentes e interações' },
  { value: 'logic', label: 'Lógica e integrações', description: 'Regras, APIs e serviços' },
  { value: 'data', label: 'Dados', description: 'Modelagem, consultas e persistência' },
  { value: 'tests', label: 'Testes', description: 'Cenários e verificação de qualidade' },
  { value: 'planning', label: 'Planejamento', description: 'Requisitos e decisões da solução' },
  { value: 'other', label: 'Outra contribuição', description: 'Conte sua participação abaixo' },
]

/** Feedback topics stay within the approved development areas. */
export const FEEDBACK_TOPICS: Record<ValidationArea, string[]> = {
  'front-end': ['Layout e hierarquia', 'Organização de componentes', 'Acessibilidade', 'Estado e dados', 'Microanimações', 'Testes', 'Outro foco'],
  'back-end': ['Estrutura e arquitetura', 'APIs e integrações', 'Modelagem de dados', 'Regras de negócio', 'Segurança', 'Testes', 'Outro foco'],
  mobile: ['Layout e navegação', 'Organização de componentes', 'Acessibilidade', 'Estado e dados', 'Desempenho', 'Testes', 'Outro foco'],
}

/** Shared by the form and the action; no write is accepted on UI checks alone. */
export function requestBriefError(brief: ValidationRequestBrief | undefined | null): string | null {
  if (!brief) return 'Conte sua contribuição e o feedback que procura.'
  if (!Array.isArray(brief.contributionKinds) || !brief.contributionKinds.length ||
    brief.contributionKinds.some((kind) => !CONTRIBUTION_KINDS.some((option) => option.value === kind)))
    return 'Selecione o que você fez na entrega.'
  if (typeof brief.contribution !== 'string' || brief.contribution.trim().length < 20 || brief.contribution.trim().length > 600)
    return 'Descreva sua participação em 20 a 600 caracteres.'
  const topics = Object.hasOwn(FEEDBACK_TOPICS, brief.area) ? FEEDBACK_TOPICS[brief.area] : undefined
  if (!topics) return 'Escolha uma área de feedback disponível.'
  if (!Array.isArray(brief.topics) || brief.topics.length < 1 || brief.topics.length > 3 || brief.topics.some((topic) => !topics.includes(topic)))
    return 'Escolha de um a três focos da área selecionada.'
  if (typeof brief.question !== 'string' || brief.question.trim().length < 30 || brief.question.trim().length > 1000)
    return 'Explique sua dúvida em 30 a 1000 caracteres.'
  if (typeof brief.reference !== 'string' || brief.reference.trim().length > 300)
    return 'Use até 300 caracteres para indicar onde olhar.'
  return null
}
