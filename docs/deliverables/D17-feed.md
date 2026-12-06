# D17 · Feed (diário de aprendizado)

| Campo | Valor |
| --- | --- |
| Onda | 4 · Complementos (sobe se Q-MVP-02 pedir a Etapa 1 completa primeiro) |
| Etapa do `PRODUCT.md` | 1 |
| Corte proposto | Complemento |
| Depende de | D04, D01 (moderação, notificações), D05 (staff) |
| Perguntas | Q-MVP-02, Q-COM-01 (Fórum), Q-COM-02 (enquete), Q-COM-03 (post privado conta?), Q-COM-04 (revisão de comentário) |
| Estado no protótipo | Feito; projeto pessoal simulado; enquete parcial com vazamento no evento; Fórum ainda vivo |

## Objetivo

O Feed é a home do `/app` e o diário de aprendizado: o membro registra o que aprendeu e como aplicou.
Serve ao aprendizado, não à disputa de atenção (`PRODUCT.md:93`). Alimenta a métrica de engajamento
"membros que publicaram no diário" (`PRODUCT_METRICS.md` § Engagement).

## Escopo

**Núcleo deste entregável**
- Publicação com "Aprendi" e "Apliquei" (≤ 500 cada); editar com revisão; apagar; visibilidade no
  Feed, no perfil, nos dois ou privada.
- Feed cronológico, 10 por página.
- 4 reações, sem reagir ao próprio post, contagem oculta por padrão.
- Comentários (≤ 300), edição e exclusão só pelo autor do comentário.
- Salvos.
- Moderação automática em tudo; remoção pela staff com motivo (≥ 20), com aviso ao autor, que vê o
  motivo no lugar do texto; restauração.
- Enquete mensal do objetivo, com resposta só da pessoa e agregado sem nomes para a staff.
- Remover o Fórum: rotas, link "Tirar dúvida no Fórum", eventos `discussion_*` (Q-COM-01).

**Complemento**
- Projeto pessoal do GitHub vinculado (um post por repositório, prévia curta com saída para o
  repositório); não gera `feed_post_created`.
- Trilhas (coleções).
- Divulgar no Feed um projeto do Showcase (depende de D18).

**Fora**
- Qualquer recurso para disputar atenção ou tempo de permanência (`PRODUCT.md:93`).
- XP de diário (Etapa 4).

## Regras

| Regra | Fonte |
| --- | --- |
| Enquete mensal substitui a pergunta obrigatória; resposta só da pessoa | `PRODUCT.md:63` |
| Projeto pessoal só aparece no perfil por escolha; não equivale a entrega nem gera XP | `PRODUCT.md:63` |
| Remoção pela staff tem motivo; autor vê; quem removeu fica para a administração | `PRODUCT.md:92` |
| Nada contorna a moderação | `PRODUCT.md:91` |
| Showcase substitui o Fórum | `PRODUCT.md:64` |

## Medição

`feed_post_created`, `feed_project_published`, `feed_project_updated`, `feed_project_read_failed`,
`objective_check_in_answered` (sem a resposta). Treze eventos `feed_*` do protótipo estão fora do
contrato (`feed.md:328`): Q-MET-02.

## Referência no protótipo

- `/app`, `/app/feed/:postId`, `/app/feed/:postId/edit`, `/app/saved`; staff:
  `/admin/community/moderation`.
- Ações: `panel-app/features/community/feed/actions.ts`;
  `panel-admin/features/community/moderation/actions.ts`;
  enquete em `panel-app/features/matriz/matriz/check-ins/actions.ts`.
- Doc: `docs/feed.md`.

## Não portar

- X-04: resposta da enquete no evento.
- R-07: Fórum publicável.
- R-08: remoção sem aviso ao autor.
- R-10: edição de comentário sem revisão (até Q-COM-04).
- Moderação que filtra só posts compartilhados no Feed (posts só do perfil ficam sem moderação manual).
- Ação da enquete sob `skill-matrix`; ela é do Feed.

## Critérios de aceite

```gherkin
Feature: Feed

  Scenario: Publicação de diário
    When a membro Ana publica "Aprendi: índices compostos" e "Apliquei: na consulta de eventos"
    Then a publicação aparece no topo do Feed
    And o evento feed_post_created é registrado

  Scenario: Feed não ordena por reações
    Given a publicação de Bruno tem 30 reações e a de Ana, mais recente, tem 0
    Then a publicação de Ana aparece antes da de Bruno

  Scenario: Autora não reage à própria publicação
    When Ana tenta reagir à própria publicação
    Then a ação é recusada

  Scenario: Remoção pela staff avisa a autora
    When a staff remove a publicação de Ana com o motivo "Contém dado pessoal de terceiros"
    Then Ana recebe um aviso
    And Ana vê o motivo no lugar do texto
    And os outros membros deixam de ver a publicação
    And quem removeu fica registrado só para a administração

  Scenario: Resposta da enquete não sai da pessoa
    When Ana responde à enquete do mês
    Then a staff vê só o total por resposta, sem nomes
    And o evento não leva a resposta

  Scenario: Fórum não existe
    When um membro abre /app/discussions
    Then a página não existe
```
