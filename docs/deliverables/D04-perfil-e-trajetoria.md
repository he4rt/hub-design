# D04 · Perfil, trajetória e perfil público

| Campo | Valor |
| --- | --- |
| Onda | 1 · Conta e perfil |
| Etapa do `PRODUCT.md` | 1 (perfil público, trajetória) |
| Corte proposto | Núcleo |
| Depende de | D03 |
| Perguntas | Q-MVP-04 (jornada e conquistas automáticas), Q-ID-03 (LinkedIn), Q-ID-04 ("Um membro"), Q-ID-06 (exclusão e validações), Q-ID-10 (texto da completude) |
| Estado no protótipo | Feito, com defeitos de privacidade e o LinkedIn simulado |

## Objetivo

Segunda etapa do funil: "Perfil ativado" (perfil completo e pelo menos um registro de trajetória). É
também o "currículo vivo" do posicionamento (`PRODUCT.md:21`): o link `/members/:username` que o
membro compartilha.

## Escopo

**Núcleo**
- Aba Perfil: dados pessoais, foto, bio, cidade, situação, portfólio, idiomas; completude calculada
  com pesos fixos.
- Redes vinculadas: GitHub (OAuth, D03), LinkedIn (com verificação, Q-ID-03), Discord, Google.
- Trajetória: conhecimento declarado, aprendizagem, experiência, com visibilidade privada, comunidade
  ou pública por registro (padrão privada), datas sem futuro e revisão privada a cada edição ou
  exclusão.
- Publicar e despublicar o perfil; bloqueio para validador ativo.
- Perfil público `/members/:username` com recorte por leitor (dono, membro, visitante) feito no
  servidor; "Ver como" para o dono.
- Seções que outros entregáveis preenchem: participação em squad (D09), entregas (D10), validações
  publicadas (D14), publicações (D17), Showcase (D18).
- Exportar os próprios dados; excluir a própria conta com aviso de permanência e anonimização.

**Complemento**
- Aprendizagens vindas da Basement (depende de Q-MVP-05).
- Jornada e conquistas automáticas, se Q-MVP-04 as mantiver.

**Fora**
- Selo público "Aberta a oportunidades" (Etapa 3). O campo existe e só a staff o vê.

## Regras

| Regra | Fonte |
| --- | --- |
| Perfil e registros nascem privados; nada privado é publicado automaticamente | `PRODUCT.md:115`; `privacidade.md` |
| Participação em squad sempre aparece no perfil publicado | `PRODUCT.md:105` |
| Ponto de partida, objetivo, situação, nascimento, e-mail e Matriz nunca são públicos | `privacidade.md` § Dados sensíveis |
| Validação aparece só publicada, uma a uma, inteira | `PRODUCT.md:76` |
| O que a plataforma apura o membro não edita (completude, entregas, validações) | `PRODUCT.md:90` |
| Correções preservam o histórico | `PRODUCT.md:112` |
| Validador ativo não despublica nem desvincula GitHub e LinkedIn | `identidade-e-perfil.md` § Publicação |
| Exclusão recusada para capitão, validador ativo e staff | `identidade-e-perfil.md` § Aba Perfil |
| A API recorta por leitor | `privacidade.md` § Resumo |

## Medição

`profile_completed`, `trajectory_record_added`, `data_exported`, `account_deleted`.

## Referência no protótipo

- `/app/settings/profile?aba=perfil|trajetoria|publicacao`; `/members/:username`.
- Ações: `src/modules/panel-app/features/account/settings/actions.ts`,
  `account/settings/trajectory/actions.ts`, `landing/features/community/profiles/actions.ts`.
- Lógica: `src/lib/trajectory/`, `src/mocks/profile-completeness.ts`, `data-export.ts`,
  `account-deletion.ts`. Recorte: `server/actions.ts:246-257, 359-372`.
- Doc: `docs/identidade-e-perfil.md`, `docs/privacidade.md`.

## Não portar

- X-02: handle do Google (o e-mail) exposto no perfil público.
- X-07: LinkedIn gravado com o username do Hub.
- R-01: estágio "Validado" contando evidência insuficiente.
- X-06: conquista pública que revela registro privado.
- Coleção `evidences` sem fluxo de escrita (`src/mocks/db.ts:946-955`): as evidências técnicas vêm das
  entregas (D10).

## Critérios de aceite

```gherkin
Feature: Perfil e trajetória

  Scenario: Registro novo nasce privado
    Given a membro Ana com perfil publicado
    When Ana registra a experiência "Estágio em back-end" sem escolher visibilidade
    Then o registro fica privado
    And um visitante não vê o registro em /members/ana

  Scenario: Visitante não recebe dado privado pela API
    Given Ana publicou o perfil e tem um registro só para a comunidade
    When um visitante lê o estado público
    Then a resposta não traz o registro, o e-mail nem o ponto de partida de Ana

  Scenario: Edição guarda revisão privada
    Given Ana tem uma aprendizagem "Curso de SQL"
    When Ana muda o título para "SQL intermediário"
    Then o perfil mostra o título novo
    And a versão anterior fica numa revisão visível só para Ana

  Scenario: Validador ativo não despublica o perfil
    Given Bruno é validador ativo
    When Bruno tenta despublicar o perfil
    Then a ação é recusada com o motivo

  Scenario: Capitão não exclui a conta
    Given Carla é capitã de um squad
    When Carla pede a exclusão da conta
    Then a ação é recusada e diz o que ela precisa fazer antes

  Scenario: Exclusão é permanente e avisada
    Given Ana não tem papel que impeça a exclusão
    When Ana confirma a exclusão com a senha depois do aviso de permanência
    Then a conta é anonimizada
    And o evento account_deleted não leva dado pessoal

  Scenario: Participação em squad sempre aparece
    Given Ana participou do squad "Atlas" e publicou o perfil
    When um visitante abre /members/ana
    Then a participação no squad "Atlas" aparece
    And Ana não tem opção de ocultá-la
```
