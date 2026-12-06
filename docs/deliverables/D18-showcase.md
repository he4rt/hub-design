# D18 · Showcase

| Campo | Valor |
| --- | --- |
| Onda | 4 · Complementos (sobe se Q-MVP-02 pedir a Etapa 1 completa primeiro) |
| Etapa do `PRODUCT.md` | 1 |
| Corte proposto | Complemento |
| Depende de | D04, D01 (moderação), D19 (denúncia) para o canal de denúncia |
| Perguntas | Q-MVP-02, Q-COM-05 (moderação do Showcase), Q-COM-06 (excluir com retornos), Q-COM-04 (histórico de retorno) |
| Estado no protótipo | Feito, sem checagens no servidor, sem moderação automática no projeto e sem denúncia |

## Objetivo

O membro apresenta um projeto para receber retorno da comunidade, com a contribuição dele
identificada (`PRODUCT.md:64`). Substitui o Fórum. Aparece na aba Showcase do perfil.

## Escopo

**Núcleo deste entregável**
- Rascunho (um por membro) e publicação: área, título ≤ 50, resumo ≤ 140, até 2 pedidos de ajuda,
  contexto, imagens (até 4), ferramentas (até 10), marca de comercial.
- Diretrizes de convivência aceitas uma vez; autoria confirmada a cada publicação; os dois checados
  no servidor.
- Moderação automática em todo texto (projeto, retorno, resposta).
- Retorno (≤ 5.000) e resposta do autor (≤ 1.000, um nível); voto "Útil" público que não ordena nada;
  salvar.
- Autor edita (sem mover na galeria) e exclui (retornos arquivados).
- Botão de denúncia no projeto e no retorno (D19).
- Sem visualizações, ranking nem seguidores.

**Complemento**
- Importar repositório do GitHub vinculado.
- Aviso de duplicado; avisos de link e de texto comercial que orientam sem bloquear.
- Estados de moderação, pedido de ajuste, restrição de publicação, contestação (Q-COM-05).

**Fora**
- Fórum e qualquer rota de discussão.

## Regras

| Regra | Fonte |
| --- | --- |
| Contribuição do autor identificada, regras de convivência, edição e exclusão pelo autor, canal de denúncia | `PRODUCT.md:64` |
| Sem limite de publicação e sem pré-aprovação | `showcase.md` P1, P7 |
| Nada contorna a moderação | `PRODUCT.md:91` |
| Correções preservam o histórico | `PRODUCT.md:112` |
| Reconhecimento sem competição: sem ranking | `PRODUCT.md` princípio 5 |

## Medição

`showcase_draft_started`, `showcase_project_published`, `showcase_feedback_published`,
`showcase_feedback_replied`, `showcase_feedback_deleted`. Fora do contrato no protótipo:
`showcase_guidelines_accepted`, `showcase_project_updated`, `showcase_project_deleted` (Q-MET-02).

## Referência no protótipo

- `/app/showcase`, `/app/showcase/new`, `/app/showcase/:slug`, `/app/showcase/:slug/edit`.
- Ações: `panel-app/features/community/showcase/actions.ts`; limites em `showcase/lib/showcase.ts:86`.
- Testes: `tests/showcase*.test.ts`.
- Doc: `docs/showcase.md`.

## Não portar

- X-10: publicação sem checar diretrizes e autoria no servidor, e sem moderação no texto do projeto.
- R-10: exclusão física de retorno, até Q-COM-04.

## Critérios de aceite

```gherkin
Feature: Showcase

  Scenario: Publicar exige diretrizes e autoria, no servidor
    Given a membro Ana não aceitou as diretrizes
    When uma requisição publica o rascunho de Ana sem passar pela tela
    Then a ação é recusada

  Scenario: Texto do projeto passa pela moderação
    When Ana tenta publicar um projeto com termo bloqueado no resumo
    Then a ação é recusada com a mensagem de moderação

  Scenario: Retorno e resposta
    Given o projeto "Agenda CLI" de Ana publicado
    When Bruno publica um retorno citando o pedido de ajuda 1
    And Ana responde ao retorno
    Then os dois aparecem no projeto
    And Bruno não pode responder ao próprio retorno como autor do projeto

  Scenario: "Útil" não ordena
    Given o retorno de Bruno tem 5 votos "Útil" e o de Carla, mais recente, tem 0
    Then os retornos seguem a ordem de publicação

  Scenario: Denunciar um retorno
    When Davi denuncia o retorno de Bruno com uma prova
    Then a denúncia entra no canal restrito da staff
```
