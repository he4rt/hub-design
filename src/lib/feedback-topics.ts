import type { ValidationArea } from '@/mocks/db'

/**
 * The focuses of each development area. The member picks them when asking for a validation, and the
 * captain ties each role criterion of a squad project to one, so both speak of the same competencies.
 */
export const FEEDBACK_TOPICS: Record<ValidationArea, string[]> = {
  'front-end': ['Layout e hierarquia', 'Organização de componentes', 'Acessibilidade', 'Estado e dados', 'Microanimações', 'Testes', 'Outro foco'],
  'back-end': ['Estrutura e arquitetura', 'APIs e integrações', 'Modelagem de dados', 'Regras de negócio', 'Segurança', 'Testes', 'Outro foco'],
  mobile: ['Layout e navegação', 'Organização de componentes', 'Acessibilidade', 'Estado e dados', 'Desempenho', 'Testes', 'Outro foco'],
}

