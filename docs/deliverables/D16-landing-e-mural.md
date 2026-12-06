# D16 · Landing e Mural da He4rt

| Campo | Valor |
| --- | --- |
| Onda | 4 · Complementos (sobe para depois da onda 1 se Q-MVP-02 pedir a Etapa 1 completa primeiro) |
| Etapa do `PRODUCT.md` | 1 |
| Corte proposto | Complemento |
| Depende de | D03, D04, D01 (notificações) |
| Perguntas | Q-MVP-02, Q-COM-15 (Mural é Etapa 1? tela no admin?), Q-ID-11 (agenda e convite da landing) |
| Estado no protótipo | Feito; a landing mostra eventos inventados; o Mural não tem tela no admin |

## Objetivo

A landing é a porta de entrada de quem chega pelos canais da comunidade (`PRODUCT.md:30`). O Mural é
a página oficial da He4rt, aberta a visitantes, onde a staff publica novidades, comunicados,
candidaturas de projeto e eventos (`PRODUCT.md:62`).

## Escopo

**Landing**
- Apresentação do Hub, squads ativos com projeto em andamento, prévia do Mural, chamada para
  cadastro.
- Nenhum número que muda fixo no texto; nenhum squad inativo; nome do capitão só se o perfil dele é
  publicado.
- Agenda de eventos só de fonte real (Q-ID-11).

**Mural**
- Staff publica como He4rt Developers: novidade, comunicado, candidatura de projeto, evento; título ≤ 120,
  corpo ≤ 2.000; rascunho, agendamento, retirada; edição preserva a versão anterior.
- Fixar um comunicado publicado (vale o último fixado).
- Evento: duração de 15 min a 12 h; local e endereço de encontro presencial só com login; mudar data,
  hora, duração ou local pede "Avisar" ou "Não avisar"; adicionar à agenda.
- Membros reagem (sem comentário e sem ordenar por popularidade); ponto de "não visto".
- Preferências de aviso de eventos e candidaturas; envio simulado nesta POC, por decisão.

**Fora**
- Rascunho automático e lista "Para publicar" (`proximos-passos.md` § Anotações).
- Prévia do Instagram na landing (sugestão, não regra).
- Destacar o fixado na landing (`pendencias-mvp.md` § Comunicado fixado).

## Regras

| Regra | Fonte |
| --- | --- |
| Mural aberto a visitantes; staff publica como He4rt Developers; membros reagem; sem comentários nem ranking | `PRODUCT.md:62` |
| Local de encontro presencial exige login | `PRODUCT.md:62` |
| Não é o mural de vagas | `PRODUCT.md:62, 106` |
| Números que mudam nunca fixos na interface | `PRODUCT.md:132` |
| Nunca inventar evento, vaga ou depoimento | `PRODUCT.md:133` |

## Medição

`mural_viewed`, `mural_post_published`, `mural_post_updated`, `mural_post_unpublished`,
`mural_post_pinned`, `mural_reaction_toggled`, `mural_event_added_to_calendar`.

## Referência no protótipo

- `/` (`landing/features/home/pages/welcome.tsx`); `/app/mural`, `/app/mural/:postId`.
- Ações: `panel-app/features/community/mural/actions.ts`, `src/modules/panel-app/actions.ts:17-83`.
- Doc: `docs/landing.md`, `docs/mural.md`.

## Não portar

- R-03: eventos gerados por `labEvents` na landing.
- `ForumLayout` servindo o Mural (`panel-app/layouts/forum-layout.tsx`).

## Critérios de aceite

```gherkin
Feature: Landing e Mural

  Scenario: Visitante lê o Mural sem o endereço do encontro
    Given um evento presencial publicado com endereço
    When um visitante abre o Mural
    Then ele vê o evento sem o endereço
    And vê o convite para entrar e ver o local

  Scenario: Edição de data pede decisão sobre aviso
    Given um evento publicado para 10/01
    When a staff muda a data para 12/01
    Then o formulário exige "Avisar" ou "Não avisar"
    And a versão anterior fica no histórico editorial

  Scenario: Membro reage sem ranking
    When a membro Ana reage a um comunicado
    Then a reação é registrada
    And o Mural continua em ordem de publicação

  Scenario: Landing sem squad inativo nem número fixo
    Given o squad "Boreal" inativo
    When um visitante abre a landing
    Then "Boreal" não aparece
    And nenhum total de membros aparece escrito no texto

  Scenario: Landing não inventa eventos
    Given nenhum evento publicado
    When um visitante abre a landing
    Then a seção de eventos não mostra eventos
```
