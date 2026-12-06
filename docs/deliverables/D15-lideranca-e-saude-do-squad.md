# D15 · Liderança e saúde do squad

| Campo | Valor |
| --- | --- |
| Onda | 4 · Complementos |
| Etapa do `PRODUCT.md` | 2 |
| Corte proposto | Complemento. São regras do `PRODUCT.md`, mas protegem um squad que já funciona |
| Depende de | D07, D09, D01 (scheduler) |
| Perguntas | Q-SQ-02, Q-SQ-03, Q-SQ-04, Q-SQ-05, Q-SQ-06, Q-SQ-07, Q-SQ-10, Q-SQ-11, Q-SQ-17 |
| Estado no protótipo | Feito, com três números que o time não decidiu |

## Objetivo

Squads são conduzidos por voluntários: o capitão sai, se afasta, some; membros param de contribuir.
`PRODUCT.md:101-104` define como o squad continua sem punir ninguém. Até este entregável, a staff
resolve esses casos à mão com as ações de D07 (convidar capitão).

Por que complemento: o primeiro ciclo de squads funciona sem automação de sucessão, desde que a staff
acompanhe. Se o time discordar, este entregável sobe para a onda 2.

## Escopo

**Partes, na ordem sugerida**
1. **Inatividade:** aviso ao capitão aos 7 dias sem atividade; mensagem do capitão (≥ 20) com 3 dias
   para resposta; liberar o lugar a partir de 14 dias, com retorno escrito (≥ 30). Contam commits,
   abertura de PR, reviews e comentários em PR ou issue; card do board não conta.
2. **Saída do capitão:** sai na hora; motivo só para a staff; o squad é avisado de quem assume. Ordem:
   subcapitão, alguém do squad convidado pelo capitão que sai, staff.
3. **Subcapitão:** eleição automática 7 dias depois que o capitão assume, com 3 dias de inscrição e 3
   de votação; reabre quando o subcapitão sai ou vira capitão; no projeto novo segue com o mesmo "Não
   vou continuar".
4. **Afastamento e pausa:** subcapitão interino; sem ele a staff convida; só sem ninguém o projeto
   pausa, com motivo e lembretes à staff; o interino não pede conclusão; quem pausou fica 14 dias sem
   conduzir outro projeto.
5. **Intervenções do super admin:** trocar capitão, remover ou realocar membro (escolhendo a função no
   destino), sempre com motivo no log; convidar capitão de outro squad só com subcapitão pronto na
   origem.
6. **Regras dos squads:** tela com os números configuráveis, histórico de mudanças e aplicação só a
   processos novos.

**Fora**
- Punição automática por saída (`PRODUCT.md:103`).

## Regras

| Regra | Fonte |
| --- | --- |
| Inatividade não é punição: 7, 14, 3; o que conta como atividade; liberar exige retorno escrito | `PRODUCT.md:101` |
| O capitão sai na hora; sucessão subcapitão → convidado → staff | `PRODUCT.md:102` |
| Afastamento: subcapitão interino; staff convida; pausa só em último caso | `PRODUCT.md:102` |
| Pausa não é descarte; lembretes à staff | `PRODUCT.md:97` |
| Subcapitão eleito: 7/3/3 | `PRODUCT.md:104` |
| Histórico do capitão visível à staff ao alocar; bloqueio de 14 dias para quem pausou | `PRODUCT.md:103` |
| Super admin troca capitão e tira ou realoca membro com motivo no log | `PRODUCT.md:33` |
| Lugar pertence à função; realocar exige escolha explícita | `PRODUCT.md:98` |

**Números não decididos** (o protótipo usa, o time não aprovou): passo da sucessão 2 dias (Q-SQ-02),
afastamento 30 + 30 (Q-SQ-03), lembrete de pausa 7 dias (Q-SQ-04).

## Medição

`squad_rule_updated`, `squad_member_removed`, `squad_member_reassigned`, `squad_captain_exited`,
`squad_captain_exit_replied`, `squad_captain_leave_started`, `squad_captain_leave_ended`,
`squad_project_paused`, `squad_project_resumed`, `squad_subcaptain_vote_opened`, `squad_left`.

## Referência no protótipo

- `/app/squads/:squad` (cartões de capitania, subcapitão, inatividade), `/admin/squads/:squad`
  (`captain-succession.tsx`), `/admin/squads/rules`.
- Lógica: `src/mocks/squads.ts:1128-1357` (capitão, afastamento, pausa), `:1574-1646` (eleição),
  `:1665-1801` (inatividade); regras em `:52-81`.
- Webhooks de atividade: `server/github-sync.ts:357-390`.
- Testes: `tests/squad-round3.test.ts`.
- Doc: `docs/squads.md` § Capitão, Subcapitão, Inatividade, Pausa. Atenção: o documento está atrás do
  código nestes pontos (`../context/contradictions.md` § 4).

## Não portar

- Os três números não decididos como se fossem regra.
- Aviso de lint de `captain-succession.tsx:37` (`Date.now()` no render).

## Critérios de aceite

```gherkin
Feature: Liderança e saúde do squad

  Scenario: Aviso de inatividade aos 7 dias
    Given Bruno não tem commit, PR, review nem comentário há 7 dias
    When o scheduler roda
    Then a capitã Carla recebe o aviso de inatividade de Bruno

  Scenario: Mover card não conta como atividade
    Given Bruno só moveu cards no board nos últimos 7 dias
    Then Bruno continua contando como inativo

  Scenario: Liberar o lugar exige retorno
    Given Bruno está inativo há 14 dias e não respondeu em 3 dias à mensagem de Carla
    When Carla libera o lugar sem retorno escrito
    Then a ação é recusada

  Scenario: Capitã sai e o subcapitão assume
    Given o squad "Atlas" com a capitã Carla e o subcapitão Davi
    When Carla sai com o motivo "Mudança de emprego"
    Then Davi vira capitão na hora
    And o squad é avisado de que Davi assumiu, sem o motivo
    And a staff recebe o motivo

  Scenario: Eleição abre sozinha
    Given Davi assumiu como capitão há 7 dias e o squad não tem subcapitão
    When o scheduler roda
    Then a votação de subcapitão abre com 3 dias de inscrição

  Scenario: Mudança de regra vale só para o que é novo
    Given uma mensagem de inatividade enviada com prazo de 3 dias
    When o super admin muda o prazo de resposta para 5 dias
    Then a mensagem enviada continua com 3 dias
```
