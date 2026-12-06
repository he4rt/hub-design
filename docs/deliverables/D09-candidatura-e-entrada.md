# D09 · Candidatura e entrada no squad

| Campo | Valor |
| --- | --- |
| Onda | 2 · Prática em squad |
| Etapa do `PRODUCT.md` | 2 |
| Corte proposto | Núcleo (candidatar, decidir, entrar) + complemento (espera, oferta, janela, convite com prazo) |
| Depende de | D07, D08 |
| Perguntas | Q-MVP-03 (regras das POCs), Q-SQ-15 (indicação automática do próximo), Q-ID-05 (ponto de partida) |
| Estado no protótipo | Feito, inclusive o complemento |

## Objetivo

Fecha a etapa "Prática em squad": a pessoa com teste aprovado se candidata a uma função, o capitão
decide com retorno construtivo, e o aceite vira convite no GitHub e participação no squad.

## Escopo

**Núcleo**
- Candidatura a uma função do projeto, com evidência (link + texto) por critério que a pessoa diz
  cumprir. Exige teste aprovado, GitHub e aceite do código de conduta.
- Capitão vê a candidatura, confere cada critério, decide aceitar ou recusar, sempre com retorno de
  pelo menos 30 caracteres, moderado.
- Aceite só com lugar livre na função escolhida.
- Aceite gera convite para o time no GitHub; o webhook de entrada cria a participação.
- Membro acompanha as próprias candidaturas e pode desistir.
- Candidatura aberta quando o projeto encerra vira "Projeto encerrado", não recusa.
- Um squad por vez.

**Complemento** (Q-MVP-03)
- Lista de espera e oferta de lugar (3 dias para confirmar).
- Janela de candidatura: fecha sozinha em 3 por lugar livre, máximo 15, máximo 30 dias; reabrir só com
  lugar livre e lista vazia.
- Convite GitHub com prazo de 7 dias e 1 reenvio; liberação do lugar depois.
- "Não vou entrar" depois do aceite.
- Indicação automática do próximo da fila (Q-SQ-15).

**Fora**
- Pesos, segunda opção de função, Full-stack, contestação de "Ainda não atende" (`proximos-passos.md`).

## Regras

| Regra | Fonte |
| --- | --- |
| GitHub exigido para se candidatar | `PRODUCT.md:11` |
| Candidatura a uma função; capitão aceita ou recusa, sempre com retorno construtivo | `PRODUCT.md:51` |
| Apta: todos os essenciais e metade dos desejáveis, arredondando para cima | `PRODUCT.md:51` |
| Lugar pertence à função; outra função só com escolha explícita e aviso | `PRODUCT.md:98` |
| Candidatura aberta no encerramento mostra "Projeto encerrado" | `PRODUCT.md:51` |
| Piso da staff: teste, GitHub, código de conduta | `squads.md:418` |

## Medição

`squad_application_submitted`, `squad_application_decided`, `squad_application_withdrawn`,
`squad_joined`.

## Referência no protótipo

- Membro: `/app/squads/:squad/projects/:project/applications/create`, `/app/squads/applications`.
- Capitão: `/app/squads/:squad/applications`, `/app/squads/:squad/applications/:application`.
- Ações: `panel-app/features/squads/squads/applications/actions.ts`,
  `panel-app/features/squads/applications/actions.ts`; aptidão em `src/mocks/squads.ts:203-220`;
  bloqueios em `squads.ts:443-486`.
- Testes: `tests/squad-transfer.test.ts`.
- Doc: `docs/squads.md` § Candidatura.

## Não portar

- Nada específico; o fluxo está coerente com o `PRODUCT.md`. Conferir a concorrência no último lugar
  (o teste "two concurrent acceptances" falha fora do orb; ver `../context/prototype.md`).

## Critérios de aceite

```gherkin
Feature: Candidatura e entrada

  Scenario: Candidatura exige teste aprovado
    Given a membro Bruno sem teste de entrada aprovado
    When Bruno tenta se candidatar à função Back-end do projeto "Agenda aberta"
    Then a ação é recusada e indica o teste de entrada

  Scenario: Capitã aceita com retorno
    Given Ana com teste aprovado se candidatou a Back-end com evidência nos 2 essenciais e em 1 de 2 desejáveis
    And a função Back-end tem 1 lugar livre
    When a capitã Carla aceita com um retorno de 40 caracteres
    Then Ana recebe o convite para o time no GitHub
    And Ana recebe o retorno no sino

  Scenario: Convite aceito vira participação
    Given Ana tem o convite do GitHub pendente
    When o GitHub avisa que Ana entrou no time
    Then Ana passa a participar do squad na função Back-end
    And o evento squad_joined é registrado

  Scenario: Função lotada não aceita
    Given a função Back-end sem lugar livre
    When Carla tenta aceitar Bruno em Back-end
    Then a ação é recusada

  Scenario: Recusa sem retorno não é aceita
    When Carla tenta recusar a candidatura de Bruno com retorno de 10 caracteres
    Then a ação é recusada pedindo pelo menos 30 caracteres

  Scenario: Projeto encerra com candidatura aberta
    Given a candidatura de Bruno está pendente
    When o projeto encerra
    Then Bruno vê a candidatura como "Projeto encerrado"
    And pode se candidatar ao próximo projeto
```
