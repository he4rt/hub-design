# D13 · Pedido, fila e registro da validação

| Campo | Valor |
| --- | --- |
| Onda | 3 · Trabalho validado |
| Etapa do `PRODUCT.md` | 2 |
| Corte proposto | Núcleo. É o caminho crítico da North Star |
| Depende de | D10 (entrega aceita), D12 (validador habilitado), D01 (scheduler) |
| Perguntas | Q-VAL-01 (insuficiente conta?), Q-VAL-03 (veredito), Q-VAL-07 (certificações congeladas), Q-VAL-08 (terceira área), Q-VAL-14 (conflito no tempo), Q-VAL-17 (estado visível) |
| Estado no protótipo | Feito; com o defeito de evidência insuficiente contando como "Validado" |

## Objetivo

Última etapa do funil e a North Star: um membro com entrega aceita pede validação, a fila entrega o
pedido a um validador habilitado e sem conflito, e o validador registra um retorno técnico com
evidência. Tudo cabendo na disponibilidade de voluntários (princípio 6).

## Escopo

**Núcleo**
- Pedido: entrega aceita que credita o membro, área entre as funções do projeto, brief (tipo de
  contribuição, contribuição 20-600, 1 a 3 focos, pergunta 30-1.000, referência opcional). Um pedido
  aberto por projeto. Uma validação por entrega e área. Aviso de escopo no pedido.
- Membro cancela enquanto está na fila.
- Distribuição automática: validador aprovado na área, disponível, com menos de 3 abertas, que não é o
  membro, que não recusou esse pedido e sem conflito; área principal primeiro, depois quem espera há
  mais tempo.
- Conflito: o validador é ou foi de qualquer squad do membro, ou já declarou conflito com ele.
- Oferta: 3 dias para aceitar ou recusar (com motivo, visto só pela staff); recusa ou silêncio volta o
  pedido à frente da fila, sem voltar para o mesmo validador.
- Aceito: 7 dias para registrar; lembrete 24 h antes de cada prazo; vencido volta à fila.
- Validador declara conflito e devolve o pedido.
- Registro com rascunho: contexto, contribuição, resposta à pergunta, ≥ 1 ponto forte e ≥ 1 de
  melhoria com referência de evidência e sugestão; conflito declarado; caixa "evidência
  insuficiente"; moderação; snapshot de nome, cargo e empresa do validador; aviso de escopo.
- Validação registrada é imutável e chega privada; aviso no sino ao membro.
- Membro vê o estado do pedido sem o nome do validador antes do registro.
- Staff reatribui um pedido aceito.

**Fora**
- Leitura, publicação e contestação (D14).
- Indicação do capitão e pedido de melhoria (D14).
- Tela de regras configuráveis (D20).

## Regras

| Regra | Fonte |
| --- | --- |
| Validador habilitado na área e sem ligação com o membro | `PRODUCT.md:52, 74` |
| Não é certificado; avaliador identificado, conflito declarado, pontos fortes e de melhoria; prevê insuficiente; imutável | `PRODUCT.md:72` |
| Evidência insuficiente não leva a "Validado" | `PRODUCT.md:73` |
| A validação é da pessoa, não do squad | `PRODUCT.md:75` |
| Escopo de projeto, dito no pedido e em toda validação | `PRODUCT.md:77` |
| Janela de 3, fila única, distribuição automática; oferta ocupa vaga até resposta; vencido volta | `PRODUCT.md:80` |
| "Aguardando outro validador" para membro e capitão; motivo só para a staff | `PRODUCT.md:80` |
| Uma validação por entrega e área; o membro pode pedir a própria | `PRODUCT.md:81` |
| Sem prometer prazo de atendimento | `PRODUCT.md:80` |

## Medição

`validation_requested`, `validation_assigned`, `validation_offer_accepted`,
`validation_offer_declined`, `validation_request_expired`, `validation_conflict_declared`,
`validation_recorded` (com `insufficientEvidence`). O protótipo emite `validation_request_released`
no lugar de `validation_request_expired` (`metricas.md:237-241`).

## Referência no protótipo

- Membro: `/app/validation/requests/create`, `/app/validation`.
- Validador: `/app/validation/queue`, `/app/validation/queue/:request`.
- Staff: `/admin/validation/queue`, `/admin/validation/records`.
- Lógica: `src/mocks/validation.ts:193-346` (elegibilidade, conflito, distribuição, prazos);
  `panel-app/features/validation/queue/actions.ts:44-217`; `requests/actions.ts:19-97`.
- Testes: `tests/validation.test.ts:20, 39`.
- Doc: `docs/validation.md` § Pedido, Fila, Registro.

## Não portar

- R-01: evidência insuficiente contando como "Validado" na jornada e na trajetória.
- R-06: veredito "Confirma / Retorno para crescer", até Q-VAL-03.
- Regra de "parado aos 21 dias" que nunca dispara, porque o prazo de 7 dias vence antes.
- Caminho legado `criterionId`.

## Critérios de aceite

```gherkin
Feature: Pedido, fila e registro

  Scenario: Pedido exige entrega aceita
    Given a membro Ana sem entrega aceita
    When Ana tenta pedir validação
    Then a ação é recusada

  Scenario: Distribuição evita conflito
    Given Ana pede validação em Back-end para a entrega do PR #42
    And o validador Gil já foi do squad "Atlas" com Ana
    And a validadora Eva nunca foi de um squad de Ana e tem 1 validação aberta
    When a fila distribui
    Then o pedido é oferecido a Eva
    And nunca a Gil

  Scenario: Janela cheia não recebe oferta
    Given Eva tem 3 validações abertas
    When um pedido de Back-end entra na fila
    Then o pedido não é oferecido a Eva

  Scenario: Oferta sem resposta volta à frente da fila
    Given o pedido de Ana foi oferecido a Eva há 3 dias sem resposta
    When o scheduler roda
    Then o pedido volta à frente da fila
    And não é oferecido de novo a Eva

  Scenario: Registro exige ponto forte e ponto de melhoria
    Given Eva aceitou o pedido de Ana
    When Eva tenta registrar sem ponto de melhoria
    Then a ação é recusada

  Scenario: Registro com evidência insuficiente não marca Validado
    When Eva registra a validação de Ana com "evidência insuficiente"
    Then a validação fica registrada e privada
    And Ana recebe o retorno
    And a jornada de Ana não passa ao estágio "Validado"

  Scenario: Validação é imutável
    Given a validação de Ana registrada
    When qualquer pessoa tenta editar o registro
    Then a ação é recusada

  Scenario: Uma validação por entrega e área
    Given Ana já tem validação em Back-end para a entrega do PR #42
    When Ana pede outra validação em Back-end para a mesma entrega sem PR de melhoria
    Then a ação é recusada
```
