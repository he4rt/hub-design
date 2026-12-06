# D20 · Matriz e regras configuráveis da validação

| Campo | Valor |
| --- | --- |
| Onda | 4 · Complementos |
| Etapa do `PRODUCT.md` | 2 (competências) |
| Corte proposto | Complemento; a Matriz depende de Q-MVP-04 |
| Depende de | D06 (áreas), D13 (validação) |
| Perguntas | Q-MVP-04 (Matriz no MVP?), Q-VAL-09 (números configuráveis), Q-VAL-11 (o que é competência), Q-VAL-12 (senioridade, XP, limite da meta) |
| Estado no protótipo | Matriz feita e rotulada "teste", com XP e senioridade; tela de regras da validação ausente |

## Objetivo

Duas pendências do MVP que `pendencias-mvp.md` lista em "Sem entrega completa":

1. **Regras da validação:** tirar do código os números da validação (janela, prazos, espera para novo
   pedido) e dar à staff uma tela igual à de Regras dos squads.
2. **Competências e Matriz:** a Matriz (autoavaliação privada) ligada às mesmas competências e áreas
   da validação e do perfil (`PRODUCT.md:46, 114`).

## Escopo

**Regras da validação**
- Tela com os números de Q-VAL-09 (janela de 3, oferta de 3 dias, registro em 7 dias, espera de 30
  dias, lembrete de 24 h), com histórico e aplicação só a processos novos.

**Matriz**
- Autoavaliação privada por área do catálogo (D06): nível de hoje e meta por competência, prioridades,
  prazo da próxima reavaliação.
- Competência como entidade única, usada na validação, na Matriz e no perfil (Q-VAL-11).
- Nunca pública; não gera XP nem conquista (`competencias.md:31`).

**Fora**
- Reduzir meta, reavaliar nível, senioridade (com Amanda, `proximos-passos.md`).

## Regras

| Regra | Fonte |
| --- | --- |
| Competência por área e nível, sem senioridade geral; Matriz ligada às competências | `PRODUCT.md:46` |
| Mesmas informações nas telas do mesmo assunto; áreas vêm da validação | `PRODUCT.md:114` |
| XP não é competência; fica para a Etapa 4 | `PRODUCT.md:65, 87` |
| A Matriz nunca é pública | `privacidade.md` § Dados sensíveis |

## Medição

`skill_matrix_updated`, `skill_matrix_completed`, `skill_matrix_plan_updated`.

## Referência no protótipo

- `/app/matriz` (`panel-app/features/matriz/matriz/`, 1.177 linhas de página); `/admin/squads/rules`
  como modelo da tela de regras.
- Números fixos da validação: `src/mocks/validation.ts:25, 48, 50, 121-122`.
- Doc: `docs/competencias.md`, `docs/validation.md`.

## Não portar

- R-04: XP, conquistas na página e senioridade na Matriz.
- X-08: Matrizes de todos enviadas à sessão da staff.
- Lista de áreas própria da Matriz (sem mobile, com QA e Cybersec).

## Critérios de aceite

```gherkin
Feature: Regras da validação

  Scenario: Mudar a janela vale para o que é novo
    Given a janela de validações abertas é 3
    When o super admin muda a janela para 4 com motivo
    Then a distribuição seguinte usa 4
    And a mudança aparece no histórico de regras

Feature: Matriz

  Scenario: Matriz usa as áreas do catálogo
    Given o catálogo com Front-end, Back-end e Mobile
    When a membro Ana abre a Matriz
    Then ela escolhe entre Front-end, Back-end e Mobile

  Scenario: Matriz é só da pessoa
    Given Ana preencheu a Matriz
    When a staff lê o estado
    Then a Matriz de Ana não vem na resposta

  Scenario: Matriz não gera XP
    When Ana conclui a Matriz
    Then nenhum XP nem conquista aparece
```
