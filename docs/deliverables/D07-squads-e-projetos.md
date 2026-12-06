# D07 · Squads e projetos

| Campo | Valor |
| --- | --- |
| Onda | 2 · Prática em squad |
| Etapa do `PRODUCT.md` | 2 |
| Corte proposto | Núcleo |
| Depende de | D05 (staff), D06 (áreas) |
| Perguntas | Q-PLAT-01 (GitHub App e organização), Q-SQ-12 (brasão), Q-ID-04 ("Um membro") |
| Estado no protótipo | Feito; provisionamento real quando há credenciais; proteção de branch ausente |

## Objetivo

Sem squad e projeto com funções não há onde praticar. Este entregável dá à staff o poder de criar
squads, convidar capitães e criar projetos que nascem com repositório, time e board no GitHub, e dá
ao visitante o catálogo público e o log de cada squad.

## Escopo

**Núcleo**
- Staff cria squad; o Hub sorteia o brasão; o squad nasce inativo.
- Staff convida o capitão; o convidado aceita ou recusa (convite aparece no sino).
- Staff cria projeto com objetivo, público, escopo, ≥ 1 critério de aceite, definição de pronto,
  duração (4, 6, 8 ou 12 semanas) e funções do catálogo (D06), cada uma com lugares e até 5 critérios
  marcados Essencial (1 a 2) ou Desejável.
- Provisionamento no GitHub: repositório a partir do modelo, time com o capitão, board; o webhook
  ativa o projeto e o squad.
- Um projeto ativo por squad (pausado conta); nome único no squad.
- Catálogo público `/squads` com filtro "Inativos"; página do squad e do projeto; log permanente;
  perfil não publicado aparece como "Um membro".
- Capitão personaliza o brasão.

**Complemento**
- Proteção de branch, merge só pelo time de capitães, rodízio de revisores (`squads.md:196-198`).
- Página da staff com o histórico do capitão ao alocar.

**Fora**
- Rascunho de projeto pelo capitão (D11).
- Troca de capitão, sucessão, subcapitão (D15).

## Regras

| Regra | Fonte |
| --- | --- |
| Projeto nasce no Hub com objetivo, critérios de aceite e funções do catálogo | `PRODUCT.md:51` |
| Brasão sorteado; capitão personaliza; staff não escolhe | `PRODUCT.md:51` |
| Repositórios sob a organização He4rt; todos que contribuíram são creditados | `PRODUCT.md:83` |
| Squad nunca é encerrado nem apagado; sem projeto ativo sai do Explorar padrão | `PRODUCT.md:94` |
| Um projeto ativo por vez | `PRODUCT.md:95` |
| Até 8 pessoas com o capitão (configurável) | `squads.md` § POCs |
| Apta: todos os essenciais e metade dos desejáveis, arredondando para cima | `PRODUCT.md:51` |

## Medição

`squad_created`, `squad_project_created`, `squad_captain_invited`,
`squad_captain_invitation_answered`, `squad_captain_changed`.

## Referência no protótipo

- Staff: `/admin/squads`, `/admin/squads/create`, `/admin/squads/:squad`,
  `/admin/squads/:squad/projects/create`, `/admin/system/github`.
- Público: `/squads`, `/squads/:squad`, `/squads/:squad/projects/:project`.
- Ações: `panel-admin/features/squads/squads/actions.ts`; provisionamento em
  `server/github-sync.ts:72-137` e `server/github-effects.ts`.
- Doc: `docs/squads.md` § Decisões, Projetos, Funções; `README.md` § GitHub.

## Não portar

- R-11: funções presas a 3 áreas no schema.
- Comentário do schema "crest chosen by the staff" (`schema.sql:634`).

## Critérios de aceite

```gherkin
Feature: Squads e projetos

  Scenario: Staff cria squad
    When a staff cria o squad "Atlas"
    Then o squad nasce inativo com um brasão sorteado
    And o evento squad_created é registrado

  Scenario: Projeto da staff é provisionado no GitHub
    Given o squad "Atlas" com a capitã Carla
    When a staff cria o projeto "Agenda aberta" com a função Back-end de 3 lugares
    Then o projeto fica em provisionamento
    When o GitHub confirma repositório, time e board
    Then o projeto fica ativo
    And o squad "Atlas" fica ativo
    And Carla ocupa um lugar no projeto

  Scenario: Segundo projeto ativo é recusado
    Given o squad "Atlas" tem um projeto pausado
    When a staff tenta criar outro projeto em "Atlas"
    Then a ação é recusada

  Scenario: Projeto sem função é recusado
    When a staff tenta criar um projeto sem nenhuma função
    Then a ação é recusada

  Scenario: Squad inativo fora do catálogo padrão
    Given o squad "Boreal" sem projeto ativo
    When um visitante abre /squads
    Then "Boreal" não aparece
    And aparece no filtro "Inativos"

  Scenario: Membro sem perfil publicado no log público
    Given Bruno participa de "Atlas" e não publicou o perfil
    When um visitante abre o log de "Atlas"
    Then Bruno aparece como "Um membro"
```
