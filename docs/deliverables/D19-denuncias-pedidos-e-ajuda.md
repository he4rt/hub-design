# D19 · Denúncias, pedidos e ajuda

| Campo | Valor |
| --- | --- |
| Onda | 4 · Complementos |
| Etapa do `PRODUCT.md` | 1 (ajuda) e transversal (denúncia) |
| Corte proposto | Complemento. O canal de denúncia precisa existir antes de abrir o Showcase (D18) |
| Depende de | D05 (staff), D17 (primeiros alvos), D01. O Showcase (D18) entra como alvo quando abrir |
| Perguntas | Q-COM-07 (motivos e provas), Q-COM-08 (recurso), Q-COM-09 (denunciado sem medida), Q-COM-10 (medida), Q-COM-11 (uma fila ou várias), Q-COM-13 (conteúdo da ajuda) |
| Estado no protótipo | Parcial: ações sem teste; recurso sem decisão; ajuda com 5 tópicos |

## Objetivo

Dar à comunidade um canal de denúncia que protege quem denuncia e trata quem é denunciado com
justiça (`PRODUCT.md:85`), e uma central de ajuda que leva o membro à resposta certa e, se não bastar,
à staff (`PRODUCT.md:67`).

## Escopo

**Denúncias**
- Denunciar publicação e comentário do Feed, projeto e retorno do Showcase, com motivo e prova (link
  https ou descrição ≥ 30); uma aberta por pessoa e alvo; ninguém denuncia o próprio conteúdo.
- Só o grupo designado (2 ou 3 da staff, escolhido pelo super admin) vê; o capitão nunca vê.
- Primeira resposta ("recebemos e estamos olhando") em até 3 dias; decisão sem prazo fixo.
- Denunciado recebe a decisão, os fatos e a chance de recorrer, sem prova que identifique quem
  denunciou; denunciante recebe o status e se houve medida, sem o detalhe.
- Recurso uma vez; decisão do recurso (Q-COM-08).

**Pedidos à staff e ajuda**
- Central de ajuda por tópicos, com imagens e cópia em Markdown; links de ajuda levam à pergunta
  certa; tópicos de Feed, Showcase e Mural (Q-COM-13).
- "Ainda com dúvida?" envia mensagem à staff; tela "Falar com a staff".

**Fora**
- Moderação automática (D01) e remoção manual (D17).

## Regras

| Regra | Fonte |
| --- | --- |
| Grupo de 2 ou 3; capitão nunca vê; resposta em 3 dias; provas; anônima para o denunciado; staff sabe quem denunciou | `PRODUCT.md:85` |
| Denunciado recebe decisão, fatos e recurso; denunciante recebe status e se houve medida | `PRODUCT.md:85` |
| Ajuda por tópicos, imagens, Markdown, link à pergunta certa, "Ainda com dúvida?" | `PRODUCT.md:67` |
| Texto de denúncia, provas e texto de ajuda fora de eventos e gravações | `PRODUCT_METRICS.md` § Data Rules |

## Medição

`report_created`, `report_acknowledged`, `report_decided`, `report_appealed`, `staff_request_created`
(nenhum com texto ou prova).

## Referência no protótipo

- Membro: `/app/staff`, `/app/help`, `ReportDialog` (`feed/components/post-card.tsx:156`).
- Staff: `/admin/community/reports`.
- Lógica: `src/mocks/reports.ts`; `panel-app/features/community/reports/actions.ts`;
  `panel-admin/features/community/reports/actions.ts`; conteúdo em `panel-app/lib/help-content.ts`.
- Doc: `docs/denuncias-e-pedidos.md`, `docs/notificacoes-e-ajuda.md`.

## Não portar

- R-09: denunciado sem aviso quando a decisão é "sem medida", até Q-COM-09.
- Mesmo rótulo "Pedidos" para a fila de denúncias e para os Pedidos de squad (K-14).

## Critérios de aceite

```gherkin
Feature: Denúncias

  Scenario: Denúncia exige prova
    When a membro Ana denuncia uma publicação sem link e com descrição de 10 caracteres
    Then a ação é recusada

  Scenario: Só o grupo designado vê
    Given Daniel e Fábio formam o grupo designado
    And a staff Gabi não está no grupo
    When Ana envia uma denúncia
    Then Daniel e Fábio veem a denúncia
    And Gabi não vê
    And nenhum capitão vê

  Scenario: Denunciado não sabe quem denunciou
    Given a denúncia de Ana contra uma publicação de Bruno foi decidida com medida
    When Bruno abre a decisão
    Then Bruno vê a decisão, os fatos e o botão de recurso
    And não vê o nome de Ana nem a prova que a identifica

  Scenario: Primeira resposta em 3 dias
    Given uma denúncia recebida há 3 dias sem confirmação
    Then a denúncia aparece em destaque para o grupo designado

Feature: Ajuda

  Scenario: Link de ajuda leva à pergunta
    When o membro clica em "Como funciona a inatividade?" na tela do squad
    Then a central abre na pergunta sobre inatividade

  Scenario: Dúvida chega à staff
    When o membro envia "Ainda com dúvida?" com uma mensagem
    Then a staff recebe o pedido
    And o evento staff_request_created não leva o texto
```
