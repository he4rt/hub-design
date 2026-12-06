---
area: metricas
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [PRODUCT_METRICS.md, docs/metricas.md]
commit_conferido: 3f904e3
---

# Consolidar decisões e trabalho parcial do MVP

## O que mudou

- `PRODUCT_METRICS.md` alterado (+38 −8 linhas).
- `docs/metricas.md` alterado (+34 −17 linhas).

Seções novas ou renomeadas:

- Revisão de 05/12: pendências do MVP

## Por quê

Atualiza PRODUCT, métricas e documentação por domínio, separando pendências
do MVP das próximas etapas. Preserva os lotes parciais de implementação,
modelagem, telas e testes para continuidade na branch de trabalho.

Verificação: build bloqueado por nominationId e improvement duplicados
em src/mocks/db.ts. Lint termina com dois avisos. Não representa MVP pronto.

## Specs atualizadas

- PRODUCT_METRICS.md
- docs/metricas.md

## Diff original

Reconstruído de `git show 3f904e3`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/PRODUCT_METRICS.md b/PRODUCT_METRICS.md
index bf3ab45..8e2278c 100644
--- a/PRODUCT_METRICS.md
+++ b/PRODUCT_METRICS.md
@@ -4,6 +4,8 @@
 
 Como o He4rt Hub mede se está cumprindo o propósito do PRODUCT.md: membros evoluindo de forma demonstrável, com trajetória documentada e trabalho validado. Este arquivo define o que medir, como medir e as metas de partida. Toda meta aqui é hipótese v0 e é revisada com dado real 60 dias após o lançamento de cada etapa. A medição vale para o MVP, as etapas 1 e 2 do Release Strategy do PRODUCT.md; as seções Opportunities e XP and Achievements valem quando as etapas 3 e 4 chegarem (`docs/proximos-passos.md`). O catálogo do que o código dispara de fato está em `docs/metricas.md`.
 
+Revisão de 05/12/2026: este é o contrato de medição, não uma confirmação de coleta em produção. PostHog e Clarity estão aprovados, mas a integração continua **pendente do MVP**. Eventos encontrados em lotes parciais também precisam de verificação; ver `docs/pendencias-mvp.md`. A concessão manual de conquistas já pertence ao MVP e não depende de XP.
+
 ## North Star
 
 **Membros com validação no período:** número de membros distintos que receberam pelo menos uma validação nos últimos 30 dias.
@@ -41,6 +43,7 @@ Métricas que protegem a sustentabilidade dos validadores.
 - **Fila:** validações aguardando validador com espaço. Hipótese v0: fila nunca acima de 2× a capacidade total.
 - **Tempo até validação:** dias entre o pedido e o registro. Hipótese v0: mediana de até 14 dias. É acompanhado, nunca prometido ao membro.
 - **Evidência insuficiente:** percentual de validações registradas como evidência insuficiente. Alto indica problema no teste de entrada ou no squad, não no membro.
+- **Jornada:** uma validação com evidência insuficiente é um registro de retorno, mas não leva ao estágio "Validado". Não confundir a existência do registro com competência validada.
 
 ## Opportunities
 
@@ -74,7 +77,9 @@ XP é reconhecimento no perfil. Não libera acesso, não aparece em ranking e n
 
 ## Core Events
 
-Os eventos de squads que o código já dispara estão todos aqui. Os de identidade, comunidade e validação que disparam e ainda não estão aqui ficam em `docs/metricas.md`, até o time decidir cada um.
+Contrato dos eventos centrais. Uma linha nesta tabela não prova implementação ou entrega ao PostHog.
+`docs/metricas.md` registra as origens e as diferenças do código, incluindo os lotes parciais. Eventos
+`job_*` são futuros; eventos `discussion_*` são remanescentes do Fórum, não escopo do MVP.
 
 | Evento                          | Quando dispara                                        |
 | ------------------------------- | ----------------------------------------------------- |
@@ -93,19 +98,30 @@ Os eventos de squads que o código já dispara estão todos aqui. Os de identida
 | squad_project_end_requested     | Capitão pede o encerramento do projeto                |
 | squad_project_end_approved      | Staff aprova o pedido de encerramento                 |
 | squad_project_end_refused       | Staff recusa o pedido, com motivo                     |
-| squad_project_closed            | Projeto encerrado, pela staff direto ou por pedido aprovado |
+| squad_project_closed            | Projeto concluído e encerrado após conferência dos critérios pela staff |
 | squad_application_submitted     | Candidatura enviada a um projeto                      |
 | squad_application_decided       | Capitão aceita ou recusa uma candidatura              |
 | squad_application_withdrawn     | Membro desiste da candidatura, ou diz "Não vou entrar" |
 | squad_joined                    | Membro entra em um squad                              |
-| squad_leave_announced           | Membro ou capitão avisa a saída, ou responde "Quero sair" à mensagem de inatividade |
-| squad_left                      | Chega o dia da saída avisada, ou o capitão libera o lugar por inatividade |
+| squad_leave_announced           | Membro confirma a saída e tem 24 horas para desfazer; capitão tem fluxo próprio |
+| squad_left                      | Saída do membro se efetiva, ou capitão libera o lugar por inatividade com retorno |
 | squad_member_removed            | Staff tira um membro do squad, com motivo             |
 | squad_member_reassigned         | Staff transfere um membro para outro squad            |
 | squad_captain_invited           | Staff convida alguém para capitão                     |
 | squad_captain_invitation_answered | Convidado aceita ou recusa o convite de capitão     |
 | squad_captain_changed           | Novo capitão assume                                   |
-| squad_subcaptain_vote_opened    | Capitão abre a votação de subcapitão                  |
+| squad_subcaptain_vote_opened    | Votação de subcapitão aberta, inclusive pelo ciclo automático 7/3/3 |
+| squad_project_review_requested | Projeto do capitão enviado como rascunho à revisão da staff |
+| squad_project_review_approved  | Staff aprova o projeto após conferir o checklist |
+| squad_project_area_updated     | Staff altera uma área do catálogo de funções |
+| entry_test_issue_suggested     | Membro sugere uma issue para o teste de entrada |
+| entry_test_issue_suggestion_decided | Staff decide a sugestão de issue |
+| squad_captain_exited           | Capitão sai imediatamente e inicia a sucessão |
+| squad_captain_exit_replied     | Staff responde ao capitão que saiu |
+| squad_captain_leave_started    | Afastamento temporário do capitão registrado |
+| squad_captain_leave_ended      | Afastamento encerrado |
+| squad_project_paused           | Projeto pausado com motivo, sem ser concluído ou descartado |
+| squad_project_resumed          | Projeto retomado |
 | delivery_accepted               | Entrega aceita no squad                               |
 | delivery_returned               | Entrega devolvida pelo capitão                        |
 | validator_application_submitted | Pedido de habilitação de validador enviado            |
@@ -123,6 +139,9 @@ Os eventos de squads que o código já dispara estão todos aqui. Os de identida
 | validation_published            | Membro publica uma validação no perfil                |
 | validation_unpublished          | Membro despublica uma validação                       |
 | validation_contested            | Contestação aberta sobre uma validação                |
+| validation_nomination_created  | Capitão convida o membro; ainda não é pedido ao validador |
+| validation_nomination_answered | Membro aceita ou recusa a indicação; só o aceite cria o pedido |
+| validation_request_improvement_sent | Novo pedido referencia melhoria de entrega já avaliada |
 | feed_post_created               | Publicação no diário de aprendizado                   |
 | objective_check_in_answered     | Membro responde à enquete mensal do objetivo; a resposta fica fora das propriedades |
 | feed_project_published          | Projeto pessoal divulgado no Feed                    |
@@ -135,8 +154,6 @@ Os eventos de squads que o código já dispara estão todos aqui. Os de identida
 | mural_post_pinned               | Staff fixa ou desafixa um comunicado                  |
 | mural_reaction_toggled          | Membro marca ou desmarca uma reação, sem ranking      |
 | mural_event_added_to_calendar   | Membro escolhe um app de agenda; não comprova que salvou nele |
-| discussion_created             | Discussão aberta no Fórum, com categoria e tipo de contexto |
-| discussion_replied             | Resposta publicada em uma discussão do Fórum          |
 | showcase_draft_started         | Membro escolhe a área e começa a apresentar um projeto no Showcase |
 | showcase_project_published     | Projeto publicado no Showcase, com área e número de perguntas de ajuda |
 | showcase_feedback_published    | Retorno publicado num projeto do Showcase, com o número de perguntas que ele cita |
@@ -145,6 +162,18 @@ Os eventos de squads que o código já dispara estão todos aqui. Os de identida
 | skill_matrix_updated           | Membro salva uma etapa da Matriz (áreas, hoje ou meta) |
 | skill_matrix_completed         | Membro conclui a Matriz com o nível de hoje e a meta de 6 meses |
 | skill_matrix_plan_updated      | Membro escolhe o prazo da próxima reavaliação ou do próximo nível na Matriz |
+| report_created                 | Denúncia enviada, sem texto nem provas nas propriedades |
+| staff_request_created          | Mensagem ou dúvida enviada à staff |
+| report_acknowledged            | Grupo designado confirma recebimento |
+| report_decided                 | Grupo designado registra decisão, sem conteúdo sensível no evento |
+| report_appealed                 | Pessoa denunciada apresenta recurso |
+| staff_achievement_created      | Staff cria conquista manual, sem gerar XP |
+| achievement_granted            | Staff concede conquista manual |
+| achievement_revoked            | Staff revoga concessão, preservando histórico |
+| notification_preferences_updated | Membro salva preferências de aviso |
+| login_locked                   | Limite de login atingido, com o guard e sem e-mail nas propriedades |
+| data_exported                  | Exportação solicitada; não comprova download |
+| account_deleted                | Exclusão/anonimização registrada sem dados pessoais no evento |
 | job_viewed                      | Vaga aberta por membro elegível                       |
 | job_applied                     | Candidatura enviada com consentimento                 |
 
@@ -154,5 +183,6 @@ Os eventos de squads que o código já dispara estão todos aqui. Os de identida
 - Cadastros da plataforma e membros do Discord nunca são somados.
 - Métrica apurada pela plataforma não é editada à mão.
 - A resposta da enquete do objetivo é só da pessoa: não entra em propriedade de evento, e a staff vê só números agregados.
-- Dados de menores de idade seguem a LGPD e não entram em gravação de sessão sem mascaramento.
+- O Hub exige 18+. Tentativa de cadastro abaixo da idade não conserva data de nascimento nem outros dados pessoais no evento ou em gravação de sessão.
+- Motivo de saída do capitão, texto de denúncia, provas, retorno privado de validação e texto de ajuda não entram nas propriedades de evento nem na gravação de sessão.
 - Revisão das hipóteses v0: 60 dias após o lançamento de cada etapa do roadmap.
diff --git a/docs/metricas.md b/docs/metricas.md
index f77d42d..5a59826 100644
--- a/docs/metricas.md
+++ b/docs/metricas.md
@@ -1,7 +1,25 @@
 # Eventos de medição
 
-Catálogo dos eventos que o protótipo grava hoje, conferido no código em 04/12/2026. Lê com o
-`PRODUCT_METRICS.md`, que define o que medir e as metas. Este arquivo mostra o que de fato dispara.
+Catálogo de referência dos eventos do protótipo, com conferência original de 04/12/2026 e atualização
+documental em 05/12. Lê com o `PRODUCT_METRICS.md`, que define o contrato de medição e as metas.
+
+## Revisão de 05/12: pendências do MVP
+
+- PostHog e Clarity estão aprovados e ainda não integrados. Não é mais uma escolha entre integrar ou
+  retirar as ferramentas: a integração, o mascaramento e a conferência do aviso continuam pendentes do MVP.
+- Lotes parciais acrescentaram eventos de revisão de projeto, catálogo, issues de entrada, sucessão,
+  afastamento, pausa/retomada, indicação de validação, enquete e denúncias. Esses fluxos ainda precisam de
+  verificação conjunta; referências no código não comprovam execução nem envio externo.
+- Administração, conquistas manuais e preferências já têm eventos no código. O contrato central está em
+  `PRODUCT_METRICS.md`; as marcações "No PRODUCT_METRICS" das tabelas abaixo são da conferência anterior,
+  não uma comparação atualizada automaticamente.
+- `discussion_*` pertence aos restos do Fórum; não é escopo aprovado. `job_*` pertence ao pós-MVP.
+- **Bloqueio de privacidade encontrado:** `answerObjectiveCheckIn`, em
+  `src/modules/panel-app/features/matriz/matriz/check-ins/actions.ts`, envia `objective` e `progress` nas
+  propriedades de `objective_check_in_answered`. Isso contraria a decisão de resposta só da pessoa e o
+  contrato do evento, que exige a resposta fora das propriedades. Corrigir antes de habilitar coleta externa;
+  nesta rodada o código não foi alterado.
+- Inventário de entrega e verificações restantes: [`pendencias-mvp.md`](./pendencias-mvp.md).
 
 ## Estado atual
 
@@ -24,19 +42,9 @@ O que o código mostra:
 - Não existe mapa de calor nem fluxo de navegação. Os eventos cobrem só ações com handler.
 - As propriedades levam ids e escolhas, nunca texto livre do membro.
 
-Resumo da conferência:
-
-| Contagem | Eventos |
-| --- | --- |
-| Declarados em `AnalyticsEventName` | 115 |
-| Disparam hoje | 112 |
-| Declarados e nunca disparam | 3 |
-| Em "Core Events" do `PRODUCT_METRICS.md` | 49 |
-| Em "Core Events" e disparam | 46 |
-| Disparam e não estão em "Core Events" | 66 |
-
-Dois eventos não passam por `track()`: `squad_left` (saída do capitão ou do membro no dia marcado) e
-`squad_captain_changed` entram direto em `state.events` em `src/mocks/squads.ts`.
+As contagens anteriores foram retiradas: novos eventos e implementações parciais as tornaram
+desatualizadas. Conferir `AnalyticsEventName`, chamadas de `track()` e gravações diretas em
+`state.events` ao integrar os lotes; número de nomes declarados não mede eventos efetivamente executados.
 
 ## Como ler as tabelas
 
@@ -146,6 +154,13 @@ Squads, projetos, candidatura, teste de entrada, entregas e saída.
 | `squad_project_end_approved` | Staff aprova o pedido de encerramento | `squadId`, `projectId`, `requestId` | `src/modules/panel-admin/features/squads/squads/actions.ts` | Não |
 | `squad_project_end_refused` | Staff recusa o pedido, com motivo | `squadId`, `projectId`, `requestId` | `src/modules/panel-admin/features/squads/squads/actions.ts` | Não |
 | `squad_project_closed` | Projeto encerrado, pela staff direto ou por pedido aprovado | `squadId`, `projectId`, `by` (`staff` ou `request`) | `src/modules/panel-admin/features/squads/squads/actions.ts`, `squads/squads/projects/actions.ts` | Não |
+| `squad_project_review_requested` | Capitão cria o projeto como rascunho e ele entra em Pedidos | `squadId`, `projectId` | `src/modules/panel-app/features/squads/squads/projects/actions.ts` | Não |
+| `squad_project_review_approved` | Staff aprova o rascunho com o checklist completo | `squadId`, `projectId`, `requestId`, `daysWaiting` | `src/modules/panel-admin/features/squads/squads/actions.ts` | Não |
+| `squad_project_area_updated` | Staff ativa ou desativa uma função no catálogo de áreas | `area`, `active` | `src/modules/panel-admin/features/squads/areas/actions.ts` | Não |
+| `entry_test_issue_labeled` | Staff ou capitão marca uma issue com o rótulo "teste-de-entrada" (webhook simulado) | `repository`, `number` | `src/mocks/github.ts` | Não |
+| `entry_test_issue_unlabeled` | O rótulo sai da issue, que deixa a lista do teste | `repository`, `number` | `src/mocks/github.ts` | Não |
+| `entry_test_issue_suggested` | Membro sugere uma issue ou repositório da He4rt para o teste | `suggestionId`, `repository` | `src/modules/panel-app/features/squads/entry-test/actions.ts` | Não |
+| `entry_test_issue_suggestion_decided` | Staff aprova (a issue entra na lista) ou recusa a sugestão, com motivo | `suggestionId`, `decision` | `src/modules/panel-admin/features/squads/entry-tests/actions.ts` | Não |
 | `squad_application_submitted` | Candidatura enviada a um projeto | `userId`, `projectId` | `squads/squads/applications/actions.ts` | Sim |
 | `squad_application_decided` | Capitão põe na lista de espera, oferece o lugar, aceita ou recusa | `applicationId`, `decision` (`waitlisted`, `offered`, `accepted`, `declined`) | `squads/squads/applications/actions.ts` | Sim |
 | `squad_application_withdrawn` | Membro desiste da candidatura, ou diz "Não vou entrar" | `applicationId`, `projectId`, `from` | `squads/applications/actions.ts` | Não |
@@ -207,12 +222,14 @@ Nenhum evento dispara. O Hub não tem a área de vagas: não há rota, tela nem
   `feed_collection_created`, `feed_post_collected`, `feed_post_saved`, `feed_comment_created`,
   `feed_comment_blocked`, `feed_comment_deleted`, `discussion_solution_changed`,
   `showcase_guidelines_accepted`.
-- **Squads (19):** `squad_created`, `squad_rule_updated`, `squad_project_members_carried`,
+- **Squads (26):** `squad_created`, `squad_rule_updated`, `squad_project_members_carried`,
   `squad_continuation_declined`, `squad_project_extended`, `squad_project_extension_decided`,
   `squad_project_end_requested`, `squad_project_end_approved`, `squad_project_end_refused`,
   `squad_project_closed`, `squad_application_withdrawn`, `squad_leave_announced`, `squad_left`,
   `squad_member_removed`, `squad_member_reassigned`, `squad_captain_invited`,
-  `squad_captain_invitation_answered`, `squad_captain_changed`, `squad_subcaptain_vote_opened`.
+  `squad_captain_invitation_answered`, `squad_captain_changed`, `squad_subcaptain_vote_opened`, `squad_project_review_requested`, `squad_project_review_approved`,
+  `squad_project_area_updated`, `entry_test_issue_labeled`, `entry_test_issue_unlabeled`,
+  `entry_test_issue_suggested`, `entry_test_issue_suggestion_decided`.
 - **Validação (3):** `validator_approver_updated`, `validation_request_released`,
   `validation_contestation_decided`.
 
````
