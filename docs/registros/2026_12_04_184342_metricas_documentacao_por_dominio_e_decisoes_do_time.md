---
area: metricas
tipo: Criação
orb: Reconstruído do git log (autor do commit: Amp)
specs: [PRODUCT_METRICS.md, docs/metricas.md]
commit_conferido: 11fab06
---

# Documentação por domínio e decisões do time de 04/12

## O que mudou

- `PRODUCT_METRICS.md` alterado (+30 −5 linhas).
- `docs/metricas.md` criado (+446 −0 linhas).

Seções novas ou renomeadas:

- Eventos de medição
- Estado atual
- Como ler as tabelas
- Identidade
- Comunidade
- Squads
- Validação
- Oportunidades
- Eventos que disparam e não estão no PRODUCT_METRICS
- Eventos do PRODUCT_METRICS que nunca disparam
- Eventos declarados que nunca disparam
- Integração do PostHog e do Clarity: mapa para a engenharia
- 1. Onde o evento nasce
- 2. Eventos e propriedades
- 3. Dados que precisam de cuidado
- 4. O que o aviso de coleta e os termos prometem
- 5. Identidade: ligar o evento à pessoa sem expor dado
- 6. Eventos fora do PRODUCT_METRICS e eventos que nunca disparam
- 7. A tabela local de eventos
- 8. O que muda ao trocar a tabela pelo PostHog
- 9. Clarity: o que fica por conta da engenharia
- 10. Decisões a tomar (não decididas)
- 11. Ordem sugerida para a engenharia

## Por quê

Atualiza PRODUCT.md e PRODUCT_METRICS.md para o MVP, reescreve docs/squads.md e
docs/validation.md com as decisões fechadas, e cria os documentos de feed, mural,
landing, notificações e ajuda, denúncias e pedidos, identidade e perfil,
competências, privacidade, integrações, staff, métricas e próximos passos.

## Specs atualizadas

- PRODUCT_METRICS.md
- docs/metricas.md

## Diff original

Reconstruído de `git show 11fab06`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/PRODUCT_METRICS.md b/PRODUCT_METRICS.md
index 9a2646c..bf3ab45 100644
--- a/PRODUCT_METRICS.md
+++ b/PRODUCT_METRICS.md
@@ -2,7 +2,7 @@
 
 ## Purpose
 
-Como o He4rt Hub mede se está cumprindo o propósito do PRODUCT.md: membros evoluindo de forma demonstrável, com trajetória documentada e trabalho validado. Este arquivo define o que medir, como medir e as metas de partida. Toda meta aqui é hipótese v0 e é revisada com dado real 60 dias após o lançamento de cada etapa.
+Como o He4rt Hub mede se está cumprindo o propósito do PRODUCT.md: membros evoluindo de forma demonstrável, com trajetória documentada e trabalho validado. Este arquivo define o que medir, como medir e as metas de partida. Toda meta aqui é hipótese v0 e é revisada com dado real 60 dias após o lançamento de cada etapa. A medição vale para o MVP, as etapas 1 e 2 do Release Strategy do PRODUCT.md; as seções Opportunities e XP and Achievements valem quando as etapas 3 e 4 chegarem (`docs/proximos-passos.md`). O catálogo do que o código dispara de fato está em `docs/metricas.md`.
 
 ## North Star
 
@@ -29,7 +29,8 @@ O funil do Hub tem três etapas próprias, depois do alcance que vem da marca.
 - **Membro ativo:** acessa o Hub diariamente ou passa a usar a plataforma com frequência. Medido como membro com acesso em pelo menos 3 dias distintos nos últimos 7.
 - **Retenção:** percentual de contas novas que voltam em 7 e em 30 dias. Hipótese v0: 35% em D7 e 20% em D30.
 - **Feed:** membros que publicaram no diário de aprendizado no mês. Hipótese v0: 15% dos membros ativos.
-- **Squads ativos:** squads com projeto encaminhado no período. Squad inativo continua existindo e não conta aqui.
+- **Squads ativos:** squads com projeto ativo no período. Squad inativo continua existindo e não conta aqui.
+- **Enquete do objetivo:** membros que responderam à enquete mensal ("Como você está em relação ao seu objetivo?") no mês. A resposta é só da pessoa e a staff vê apenas números agregados, sem nomes. Sem hipótese v0 definida ainda.
 
 ## Validation Operations
 
@@ -61,17 +62,20 @@ XP é reconhecimento no perfil. Não libera acesso, não aparece em ranking e n
 | Validação recebida                  | 80 por validação                    |
 | Publicação no diário de aprendizado | 5 por publicação, até 20 por semana |
 
-- Conquistas são marcos fixos (primeiro squad, primeira validação, primeiro projeto publicado) ou concedidas pela administração.
+- Conquistas são marcos fixos (primeiro squad, primeira validação, primeiro projeto publicado) ou concedidas pela administração. Nenhuma conquista liga-se a uma recusa, nem fica visível só para a pessoa.
 - Nenhum valor é editável pelo membro, e nenhuma ação manual gera XP.
 
 ## Usability
 
 - PostHog registra os eventos do funil e de cada funcionalidade.
 - Clarity registra mapa de calor e fluxo de navegação, com dados pessoais mascarados e campos de texto ocultos.
-- Toda funcionalidade nova entra com evento definido antes do desenvolvimento.
+- PostHog e Clarity estão decididos e ainda não integrados; o mapa para a engenharia vive em `docs/metricas.md`.
+- Toda funcionalidade nova entra com evento definido antes do desenvolvimento. Evento que dispara e não está em Core Events entra aqui ou sai do código.
 
 ## Core Events
 
+Os eventos de squads que o código já dispara estão todos aqui. Os de identidade, comunidade e validação que disparam e ainda não estão aqui ficam em `docs/metricas.md`, até o time decidir cada um.
+
 | Evento                          | Quando dispara                                        |
 | ------------------------------- | ----------------------------------------------------- |
 | account_created                 | Conta criada no Hub                                   |
@@ -79,10 +83,29 @@ XP é reconhecimento no perfil. Não libera acesso, não aparece em ranking e n
 | trajectory_record_added         | Registro novo na trajetória                           |
 | squad_test_submitted            | Pull request do teste de entrada aberto               |
 | squad_test_approved             | Pull request do teste de entrada merged pela staff    |
-| squad_project_created           | Projeto de squad criado pela staff                    |
+| squad_created                   | Staff cria um squad                                   |
+| squad_rule_updated              | Staff muda um número da tela de Regras dos squads     |
+| squad_project_created           | Projeto de squad criado, pela staff ou pelo capitão do próprio squad |
+| squad_project_members_carried   | Projeto novo criado com pessoas do anterior           |
+| squad_continuation_declined     | Pessoa levada diz "Não vou continuar"                 |
+| squad_project_extended          | Capitão estende o prazo; vira pedido depois das extensões livres |
+| squad_project_extension_decided | Staff decide um pedido de prorrogação                 |
+| squad_project_end_requested     | Capitão pede o encerramento do projeto                |
+| squad_project_end_approved      | Staff aprova o pedido de encerramento                 |
+| squad_project_end_refused       | Staff recusa o pedido, com motivo                     |
+| squad_project_closed            | Projeto encerrado, pela staff direto ou por pedido aprovado |
 | squad_application_submitted     | Candidatura enviada a um projeto                      |
 | squad_application_decided       | Capitão aceita ou recusa uma candidatura              |
+| squad_application_withdrawn     | Membro desiste da candidatura, ou diz "Não vou entrar" |
 | squad_joined                    | Membro entra em um squad                              |
+| squad_leave_announced           | Membro ou capitão avisa a saída, ou responde "Quero sair" à mensagem de inatividade |
+| squad_left                      | Chega o dia da saída avisada, ou o capitão libera o lugar por inatividade |
+| squad_member_removed            | Staff tira um membro do squad, com motivo             |
+| squad_member_reassigned         | Staff transfere um membro para outro squad            |
+| squad_captain_invited           | Staff convida alguém para capitão                     |
+| squad_captain_invitation_answered | Convidado aceita ou recusa o convite de capitão     |
+| squad_captain_changed           | Novo capitão assume                                   |
+| squad_subcaptain_vote_opened    | Capitão abre a votação de subcapitão                  |
 | delivery_accepted               | Entrega aceita no squad                               |
 | delivery_returned               | Entrega devolvida pelo capitão                        |
 | validator_application_submitted | Pedido de habilitação de validador enviado            |
@@ -101,6 +124,7 @@ XP é reconhecimento no perfil. Não libera acesso, não aparece em ranking e n
 | validation_unpublished          | Membro despublica uma validação                       |
 | validation_contested            | Contestação aberta sobre uma validação                |
 | feed_post_created               | Publicação no diário de aprendizado                   |
+| objective_check_in_answered     | Membro responde à enquete mensal do objetivo; a resposta fica fora das propriedades |
 | feed_project_published          | Projeto pessoal divulgado no Feed                    |
 | feed_project_updated            | Autor atualiza o texto do projeto pessoal             |
 | feed_project_read_failed        | Leitura do repositório falha ao preparar a publicação  |
@@ -129,5 +153,6 @@ XP é reconhecimento no perfil. Não libera acesso, não aparece em ranking e n
 - Números que mudam nunca ficam fixos em copy ou interface.
 - Cadastros da plataforma e membros do Discord nunca são somados.
 - Métrica apurada pela plataforma não é editada à mão.
+- A resposta da enquete do objetivo é só da pessoa: não entra em propriedade de evento, e a staff vê só números agregados.
 - Dados de menores de idade seguem a LGPD e não entram em gravação de sessão sem mascaramento.
 - Revisão das hipóteses v0: 60 dias após o lançamento de cada etapa do roadmap.
diff --git a/docs/metricas.md b/docs/metricas.md
new file mode 100644
index 0000000..c6e6caf
--- /dev/null
+++ b/docs/metricas.md
@@ -0,0 +1,446 @@
+# Eventos de medição
+
+Catálogo dos eventos que o protótipo grava hoje, conferido no código em 04/12/2026. Lê com o
+`PRODUCT_METRICS.md`, que define o que medir e as metas. Este arquivo mostra o que de fato dispara.
+
+## Estado atual
+
+Os eventos só gravam numa tabela local. **PostHog e Clarity não estão integrados.** O time decidiu integrar
+em 04/12 (ainda não implementado): ver "Integração do PostHog e do Clarity: mapa para a engenharia", no fim.
+
+O que o código mostra:
+
+- `track()` (`src/mocks/analytics.ts`) só acrescenta o evento em `state.events` e escreve no log de
+  debug. Não chama nenhum serviço externo.
+- A API grava cada evento na tabela `analytics_events` (`server/database/schema.sql`, `server/database/write-state.ts`).
+  O comentário do schema diz "What PostHog would receive".
+- Só a staff recebe a lista de eventos (`server/actions.ts`, `state.events` fica vazio para os outros).
+- Não há `posthog` nem `clarity` no `package.json`, e o `index.html` não carrega script de medição.
+  As únicas menções no código são o comentário em `src/mocks/db.ts`, o comentário do schema e o texto
+  de `src/modules/panel-app/features/auth/pages/usage-data.tsx`.
+- Esse texto (o aviso de coleta, ligado ao "Li e aceito" do cadastro) diz que PostHog e Clarity
+  registram o uso. Hoje isso não acontece. Mascaramento de dados pessoais e campos ocultos na gravação de
+  sessão também não existem, porque não há gravação.
+- Não existe mapa de calor nem fluxo de navegação. Os eventos cobrem só ações com handler.
+- As propriedades levam ids e escolhas, nunca texto livre do membro.
+
+Resumo da conferência:
+
+| Contagem | Eventos |
+| --- | --- |
+| Declarados em `AnalyticsEventName` | 97 |
+| Disparam hoje | 94 |
+| Declarados e nunca disparam | 3 |
+| Em "Core Events" do `PRODUCT_METRICS.md` | 49 |
+| Em "Core Events" e disparam | 46 |
+| Disparam e não estão em "Core Events" | 48 |
+
+Dois eventos não passam por `track()`: `squad_left` (saída do capitão ou do membro no dia marcado) e
+`squad_captain_changed` entram direto em `state.events` em `src/mocks/squads.ts`.
+
+## Como ler as tabelas
+
+- **Origem:** arquivo que dispara. Caminhos a partir de `src/modules/panel-app/features/`, salvo quando
+  começam por `src/`.
+- **No PRODUCT_METRICS:** "Sim" quando o evento está em "Core Events".
+- Propriedades entre chaves são as chaves do objeto gravado.
+
+## Identidade
+
+Conta, onboarding, perfil, trajetória e Matriz.
+
+| Evento | Quando dispara | Propriedades | Origem | No PRODUCT_METRICS |
+| --- | --- | --- | --- | --- |
+| `account_created` | Cadastro concluído, por e-mail ou provedor social | `userId`, `method` | `auth/actions.ts` | Sim |
+| `onboarding_started` | Primeira vez que um membro sem perfil cai nas perguntas | `userId`, `origin` | `auth/actions.ts` | Não |
+| `onboarding_step_completed` | Resposta salva numa pergunta, ou GitHub vinculado na etapa dele | `userId`, `step` | `auth/actions.ts` | Não |
+| `onboarding_skipped` | Pergunta de linguagens pulada | `userId`, `step` | `auth/actions.ts` | Não |
+| `onboarding_completed` | Última pergunta respondida ou pulada | `userId` | `auth/actions.ts` | Não |
+| `signup_blocked_underage` | Cadastro recusado por idade | `method` | `auth/actions.ts` | Não |
+| `account_linked` | Conta vinculada (GitHub, LinkedIn, Discord ou Google), inclusive no cadastro social | `userId`, `provider` | `src/modules/panel-app/lib/linked-accounts.ts` | Não |
+| `profile_completed` | Perfil chega a completo pela primeira vez (salvar o perfil, vincular conta ou resolver a sugestão do GitHub) | `userId` | `account/settings/actions.ts`, `src/modules/panel-app/lib/linked-accounts.ts` | Sim |
+| `profile_published` | Membro publica o perfil | `userId` | `account/settings/actions.ts` | Não |
+| `profile_unpublished` | Membro despublica o perfil | `userId` | `account/settings/actions.ts` | Não |
+| `profile_cover_updated` | Capa do perfil trocada ou removida | `userId`, `removed` | `src/modules/landing/features/community/profiles/actions.ts` | Não |
+| `trajectory_record_added` | Registro novo na trajetória, ou publicação no diário do Feed | `userId`, `type`, `recordId` (no diário: `type: 'feed_post'`, `recordId`, sem `userId`) | `account/settings/trajectory/actions.ts`, `community/feed/actions.ts` | Sim |
+| `trajectory_record_updated` | Registro editado, ou visibilidade dele trocada | `userId`, `type`, `recordId`, `visibility` (só na troca de visibilidade) | `account/settings/trajectory/actions.ts` | Não |
+| `trajectory_record_deleted` | Registro apagado | `userId`, `type`, `recordId` | `account/settings/trajectory/actions.ts` | Não |
+| `skill_matrix_updated` | Membro salva uma etapa da Matriz | `area`, `seniority`, `rated` | `matriz/matriz/actions.ts` | Sim |
+| `skill_matrix_completed` | Membro conclui a Matriz pela primeira vez | `area` | `matriz/matriz/actions.ts` | Sim |
+| `skill_matrix_plan_updated` | Membro escolhe o prazo da reavaliação ou do próximo nível | `reassessIn`, `promotionIn` | `matriz/matriz/actions.ts` | Sim |
+
+## Comunidade
+
+Feed, Mural, Fórum e Showcase. O Fórum ainda tem rotas (`/app/discussions`) e eventos.
+
+| Evento | Quando dispara | Propriedades | Origem | No PRODUCT_METRICS |
+| --- | --- | --- | --- | --- |
+| `feed_post_created` | Publicação no diário de aprendizado | `postId`, `sharedOnFeed`, `shownOnProfile` | `community/feed/actions.ts` | Sim |
+| `feed_post_blocked` | Moderação automática barra uma publicação | `field` | `community/feed/actions.ts` | Não |
+| `feed_post_edited` | Autor edita o texto (só quando o texto muda) | `postId` | `community/feed/actions.ts` | Não |
+| `feed_post_visibility_changed` | Autor muda o que a publicação mostra (Feed, perfil, contagem de reações) | `postId` e os campos alterados | `community/feed/actions.ts` | Não |
+| `feed_post_deleted` | Autor apaga a publicação | `postId` | `community/feed/actions.ts` | Não |
+| `feed_post_removed` | Staff remove a publicação, com motivo | `postId` | `src/modules/panel-admin/features/community/moderation/actions.ts` | Não |
+| `feed_comment_removed` | Staff remove um comentário, com motivo | `commentId` | `src/modules/panel-admin/features/community/moderation/actions.ts` | Não |
+| `feed_post_reacted` | Membro marca ou desmarca uma reação | `postId`, `type`, `on` | `community/feed/actions.ts` | Não |
+| `feed_collection_created` | Coleção nova criada | `collectionId` | `community/feed/actions.ts` | Não |
+| `feed_post_collected` | Publicação posta em coleções | `postId`, `count` | `community/feed/actions.ts` | Não |
+| `feed_post_saved` | Publicação salva ou tirada dos salvos | `postId`, `saved` | `community/feed/actions.ts` | Não |
+| `feed_comment_created` | Comentário publicado | `postId`, `commentId`, `ownPost` | `community/feed/actions.ts` | Não |
+| `feed_comment_blocked` | Moderação automática barra um comentário | `postId` | `community/feed/actions.ts` | Não |
+| `feed_comment_deleted` | Autor apaga o comentário | `commentId` | `community/feed/actions.ts` | Não |
+| `feed_project_published` | Projeto pessoal divulgado no Feed | `projectId` | `community/feed/actions.ts` | Sim |
+| `feed_project_updated` | Autor atualiza o texto do projeto pessoal | `projectId` | `community/feed/actions.ts` | Sim |
+| `feed_project_read_failed` | Leitura do repositório falha ao preparar a publicação | nenhuma | `community/feed/actions.ts` | Sim |
+| `mural_viewed` | Membro abre o Mural; limpa o ponto de posts não vistos | nenhuma | `community/mural/actions.ts` | Sim |
+| `mural_post_published` | Staff publica ou agenda um post (rascunho não dispara) | `postId`, `kind`, `scheduled`, `notificationMode` (`simulation`) | `community/mural/actions.ts` | Sim |
+| `mural_post_updated` | Staff edita um post, preservando a versão anterior | `postId`, `kind`, `notifiedMembers` | `community/mural/actions.ts` | Sim |
+| `mural_post_unpublished` | Staff retira o post da leitura pública | `postId`, `kind` | `src/modules/panel-app/actions.ts` | Sim |
+| `mural_post_pinned` | Staff fixa ou desafixa um comunicado | `postId`, `pinned` | `src/modules/panel-app/actions.ts` | Sim |
+| `mural_reaction_toggled` | Membro marca ou desmarca uma reação no Mural | `postId`, `type`, `on` | `src/modules/panel-app/actions.ts` | Sim |
+| `mural_event_added_to_calendar` | Membro escolhe um app de agenda; não prova que salvou nele | `postId`, `app` | `src/modules/panel-app/actions.ts` | Sim |
+| `discussion_created` | Discussão aberta no Fórum | `discussionId`, `category`, `contextType` | `community/discussions/actions.ts` | Sim |
+| `discussion_replied` | Resposta publicada numa discussão | `discussionId`, `isAuthor` | `community/discussions/actions.ts` | Sim |
+| `discussion_solution_changed` | Solução marcada ou trocada numa discussão | `discussionId`, `replyId`, `userId` | `community/discussions/actions.ts` | Não |
+| `showcase_guidelines_accepted` | Membro aceita as diretrizes do Showcase | nenhuma | `community/showcase/actions.ts` | Não |
+| `showcase_draft_started` | Membro escolhe a área e começa a apresentar um projeto | `area` | `community/showcase/actions.ts` | Sim |
+| `showcase_project_published` | Projeto publicado no Showcase | `area`, `helpRequests`, `sharedOnFeed` | `community/showcase/actions.ts` | Sim |
+| `showcase_feedback_published` | Retorno publicado num projeto | `questions` | `community/showcase/actions.ts` | Sim |
+| `showcase_feedback_replied` | Resposta a um retorno | `questions` | `community/showcase/actions.ts` | Sim |
+| `showcase_feedback_deleted` | Autor apaga um retorno ou uma resposta | `reply`, `replies` | `community/showcase/actions.ts` | Sim |
+
+## Squads
+
+Squads, projetos, candidatura, teste de entrada, entregas e saída.
+
+| Evento | Quando dispara | Propriedades | Origem | No PRODUCT_METRICS |
+| --- | --- | --- | --- | --- |
+| `squad_test_submitted` | PR do teste de entrada aberto (webhook simulado) | `userId` | `src/mocks/github.ts` | Sim |
+| `squad_test_approved` | PR do teste mesclado pela staff (webhook simulado) | `userId` | `src/mocks/github.ts` | Sim |
+| `squad_created` | Staff cria um squad | `squadId`, `withCaptain` | `src/modules/panel-admin/features/squads/squads/actions.ts` | Não |
+| `squad_rule_updated` | Staff muda um número da tela de Regras dos squads | `key`, `from`, `to` | `src/modules/panel-admin/features/squads/rules/actions.ts` | Não |
+| `squad_project_created` | Projeto criado, pela staff ou pelo capitão do próprio squad (os dois contam) | `squadId`, `projectId`, `repositoryMode` | `src/modules/panel-admin/features/squads/squads/actions.ts`, `squads/squads/projects/actions.ts` | Sim |
+| `squad_project_members_carried` | Projeto novo criado com pessoas do anterior | `squadId`, `projectId`, `carried`, `notCarried` | `squads/squads/projects/actions.ts` | Não |
+| `squad_continuation_declined` | Pessoa levada diz "Não vou continuar" | `squadId`, `projectId`, `userId` | `squads/squads/projects/actions.ts` | Não |
+| `squad_project_extended` | Capitão estende o prazo; vira pedido depois das extensões livres | `projectId`, `weeks`, `staff` | `squads/squads/projects/actions.ts` | Não |
+| `squad_project_extension_decided` | Staff decide um pedido de prorrogação | `projectId`, `decision` | `src/modules/panel-admin/features/squads/squads/actions.ts` | Não |
+| `squad_project_end_requested` | Capitão pede o encerramento do projeto | `squadId`, `projectId`, `requestId` | `squads/squads/projects/actions.ts` | Não |
+| `squad_project_end_approved` | Staff aprova o pedido de encerramento | `squadId`, `projectId`, `requestId` | `src/modules/panel-admin/features/squads/squads/actions.ts` | Não |
+| `squad_project_end_refused` | Staff recusa o pedido, com motivo | `squadId`, `projectId`, `requestId` | `src/modules/panel-admin/features/squads/squads/actions.ts` | Não |
+| `squad_project_closed` | Projeto encerrado, pela staff direto ou por pedido aprovado | `squadId`, `projectId`, `by` (`staff` ou `request`) | `src/modules/panel-admin/features/squads/squads/actions.ts`, `squads/squads/projects/actions.ts` | Não |
+| `squad_application_submitted` | Candidatura enviada a um projeto | `userId`, `projectId` | `squads/squads/applications/actions.ts` | Sim |
+| `squad_application_decided` | Capitão põe na lista de espera, oferece o lugar, aceita ou recusa | `applicationId`, `decision` (`waitlisted`, `offered`, `accepted`, `declined`) | `squads/squads/applications/actions.ts` | Sim |
+| `squad_application_withdrawn` | Membro desiste da candidatura, ou diz "Não vou entrar" | `applicationId`, `projectId`, `from` | `squads/applications/actions.ts` | Não |
+| `squad_joined` | Membro aceita o convite do GitHub e entra no squad (webhook simulado) | `userId`, `squadId` | `src/mocks/github.ts` | Sim |
+| `squad_leave_announced` | Membro ou capitão avisa a saída, ou responde "Quero sair" à mensagem de inatividade | `squadId`, `userId`, `role`, `projectId` (não vai no capitão) | `squads/squads/members/actions.ts` | Não |
+| `squad_left` | Chega o dia da saída avisada, ou o capitão libera o lugar por inatividade | `squadId`, `projectId`, `userId`, `role`, `reason` (só inatividade; no dia da saída do capitão não há `projectId`) | `src/mocks/squads.ts`, `squads/squads/members/actions.ts` | Não |
+| `squad_member_removed` | Staff tira um membro do squad, com motivo | `squadId`, `projectId`, `userId` | `src/modules/panel-admin/features/squads/squads/actions.ts` | Não |
+| `squad_member_reassigned` | Staff transfere um membro para outro squad | `fromSquadId`, `toSquadId`, `userId`, `fromRole`, `toRole` | `src/modules/panel-admin/features/squads/squads/actions.ts` | Não |
+| `squad_captain_invited` | Staff convida alguém para capitão | `squadId`, `kind` (`successor`, `replacement`, `vacancy`) | `src/modules/panel-admin/features/squads/squads/actions.ts` | Não |
+| `squad_captain_invitation_answered` | Convidado aceita ou recusa o convite de capitão | `squadId`, `decision` | `squads/squads/actions.ts` | Não |
+| `squad_captain_changed` | Novo capitão assume (gravado direto, sem `track()`) | `squadId`, `kind` (`replaced`, `allocated`) | `src/mocks/squads.ts` | Não |
+| `squad_subcaptain_vote_opened` | Capitão abre a votação de subcapitão; a abertura automática não grava evento | `squadId`, `by` | `squads/squads/members/actions.ts` | Não |
+| `delivery_accepted` | Capitão aceita uma entrega | `deliveryId`, `credited` | `src/mocks/squads.ts` | Sim |
+| `delivery_returned` | Capitão devolve uma entrega | `deliveryId` | `squads/squads/deliveries/actions.ts` | Sim |
+
+## Validação
+
+Habilitação de validador, pedido, fila, registro, publicação e contestação.
+
+| Evento | Quando dispara | Propriedades | Origem | No PRODUCT_METRICS |
+| --- | --- | --- | --- | --- |
+| `validator_application_submitted` | Pedido de habilitação enviado | `userId` | `validation/validator-application/actions.ts` | Sim |
+| `validator_application_decided` | Staff aprova ou recusa o pedido | `applicationId`, `decision` (`approved`, `declined`) | `src/modules/panel-admin/features/validation/actions.ts` | Sim |
+| `validator_approver_updated` | Super admin qualifica ou revoga staff para aprovar validadores | `userId`, `approves` | `src/modules/panel-admin/features/validation/actions.ts` | Não |
+| `validation_requested` | Pedido de validação criado | `requestId` | `validation/requests/actions.ts` | Sim |
+| `validation_assigned` | Pedido oferecido a um validador (distribuição automática ou troca pela staff) | `requestId` | `src/mocks/validation.ts`, `src/modules/panel-admin/features/validation/actions.ts` | Sim |
+| `validation_offer_accepted` | Validador aceita uma oferta | `requestId` | `validation/queue/actions.ts` | Sim |
+| `validation_offer_declined` | Validador recusa uma oferta, com o motivo | `requestId`, `reason` | `validation/queue/actions.ts` | Sim |
+| `validation_conflict_declared` | Validador devolve o pedido por conflito de interesse | `requestId` | `validation/queue/actions.ts` | Sim |
+| `validation_request_released` | Pedido volta à fila: oferta sem resposta no prazo, registro vencido, ou validador que entrou no projeto. Não diz a etapa | `requestId` | `src/mocks/validation.ts` | Não |
+| `validator_pause_requested` | Validador pede pausa | nenhuma | `validation/queue/settings/actions.ts` | Sim |
+| `validator_exit_requested` | Validador pede para sair do time | nenhuma | `validation/queue/settings/actions.ts` | Sim |
+| `validator_area_change_requested` | Validador pede uma especialização adicional | nenhuma | `validation/queue/settings/actions.ts` | Sim |
+| `validation_recorded` | Validação registrada | `validationId`, `insufficientEvidence` | `validation/queue/actions.ts` | Sim |
+| `validation_published` | Membro publica uma validação no perfil | `validationId` | `validation/validations/actions.ts` | Sim |
+| `validation_unpublished` | Membro despublica uma validação | `validationId` | `validation/validations/actions.ts` | Sim |
+| `validation_contested` | Contestação aberta, pelo membro ou pela staff (a da staff já é rodada 2) | `validationId`, `round` | `validation/validations/actions.ts`, `src/modules/panel-admin/features/validation/actions.ts` | Sim |
+| `validation_contestation_decided` | Staff decide uma contestação | `contestationId`, `outcome` | `src/modules/panel-admin/features/validation/actions.ts` | Não |
+
+## Oportunidades
+
+Nenhum evento dispara. O Hub não tem a área de vagas: não há rota, tela nem ação de vagas em
+`src/modules/panel-app/routes.tsx`. Os dois eventos do `PRODUCT_METRICS.md` não existem no código:
+
+| Evento | Quando deveria disparar | Origem | No PRODUCT_METRICS |
+| --- | --- | --- | --- |
+| `job_viewed` | Vaga aberta por membro elegível | Não existe | Sim |
+| `job_applied` | Candidatura enviada com consentimento | Não existe | Sim |
+
+## Eventos que disparam e não estão no PRODUCT_METRICS
+
+48 eventos, agrupados por domínio. Estão nas tabelas acima com "Não".
+
+- **Identidade (11):** `onboarding_started`, `onboarding_step_completed`, `onboarding_skipped`,
+  `onboarding_completed`, `signup_blocked_underage`, `account_linked`, `profile_published`,
+  `profile_unpublished`, `profile_cover_updated`, `trajectory_record_updated`, `trajectory_record_deleted`.
+- **Comunidade (15):** `feed_post_blocked`, `feed_post_edited`, `feed_post_visibility_changed`,
+  `feed_post_deleted`, `feed_post_removed`, `feed_comment_removed`, `feed_post_reacted`,
+  `feed_collection_created`, `feed_post_collected`, `feed_post_saved`, `feed_comment_created`,
+  `feed_comment_blocked`, `feed_comment_deleted`, `discussion_solution_changed`,
+  `showcase_guidelines_accepted`.
+- **Squads (19):** `squad_created`, `squad_rule_updated`, `squad_project_members_carried`,
+  `squad_continuation_declined`, `squad_project_extended`, `squad_project_extension_decided`,
+  `squad_project_end_requested`, `squad_project_end_approved`, `squad_project_end_refused`,
+  `squad_project_closed`, `squad_application_withdrawn`, `squad_leave_announced`, `squad_left`,
+  `squad_member_removed`, `squad_member_reassigned`, `squad_captain_invited`,
+  `squad_captain_invitation_answered`, `squad_captain_changed`, `squad_subcaptain_vote_opened`.
+- **Validação (3):** `validator_approver_updated`, `validation_request_released`,
+  `validation_contestation_decided`.
+
+Cada um entra no `PRODUCT_METRICS.md` ou sai do código (princípio 10: funcionalidade nova entra com
+evento definido). A decisão é do time de produto.
+
+Dois casos merecem atenção:
+
+- `showcase_guidelines_accepted`: o `docs/showcase.md` já diz "falta entrar no `PRODUCT_METRICS.md`".
+- `validation_request_released` cobre o que `docs/validation.md` chama de `validation_request_expired`,
+  mas sem a etapa (oferta ou registro).
+
+## Eventos do PRODUCT_METRICS que nunca disparam
+
+3 eventos de "Core Events" não existem no código:
+
+| Evento | Por quê |
+| --- | --- |
+| `validation_request_expired` | Nem está declarado em `AnalyticsEventName`. O prazo vencido vira `validation_request_released`, e o motivo `expired` fica só na recusa gravada (`declines`). `docs/validation.md` ainda o lista como "já no PRODUCT_METRICS" |
+| `job_viewed` | Não há área de vagas (etapa 3 do roadmap) |
+| `job_applied` | Não há área de vagas (etapa 3 do roadmap) |
+
+## Eventos declarados que nunca disparam
+
+Estão em `AnalyticsEventName`, não estão no `PRODUCT_METRICS.md` e nenhum código os grava:
+
+| Evento | Observação |
+| --- | --- |
+| `email_verified` | A confirmação de e-mail grava `email_verified_at` no usuário, sem evento. A conquista "E-mail confirmado" cita este evento |
+| `profile_about_saved` | Salvar o texto "Sobre" não grava evento. A conquista "Sobre mim" cita este evento |
+| `validation_review_decided` | A revisão das primeiras validações não existe mais (`docs/validation.md`). A conquista "Sem rodinhas" ainda cita este evento |
+
+O campo `event` do catálogo de conquistas (`src/mocks/achievements.ts`) cita outros eventos que nem estão
+declarados (`job_applied`, `org_pr_merged`, `readme_credit_merged`, `squad_captain_assigned`,
+`jobfinder_prep_completed`, `profile_link_copied`, `trajectory_helper_credited`,
+`trajectory_milestone_tagged`). Hoje esse campo é só um rótulo: as conquistas são derivadas do estado,
+não dos eventos.
+
+## Integração do PostHog e do Clarity: mapa para a engenharia
+
+**Decidido em 04/12, ainda não implementado.** O time decidiu integrar o PostHog (eventos) e o Clarity
+(mapa de calor e fluxo). Hoje não há nenhum código de integração (ver "Estado atual").
+
+Esta seção separa dois tipos de afirmação:
+
+- **O código mostra:** conferido nos arquivos citados.
+- **A decidir:** o repositório não responde. Fica listado em "Decisões a tomar", sem resposta inventada.
+
+### 1. Onde o evento nasce
+
+O código mostra:
+
+- Toda ação mockada roda na API (Bun), dentro de `server/actions.ts`. `track()` é chamado dentro do
+  handler da ação, no servidor.
+- Depois que a ação termina, a API devolve ao navegador os eventos novos (`tracked`) só para o log de
+  debug (`src/mocks/api.ts`). O navegador não chama `track()` por conta própria.
+- Por isso a integração do PostHog cabe no servidor, no ponto onde `track()` grava hoje. O navegador não
+  envia nenhum evento de produto.
+- O Clarity roda no navegador, nas páginas. Hoje o `index.html` não carrega nenhum script dele.
+- `squad_left` e `squad_captain_changed` não passam por `track()`: entram direto em `state.events`
+  (`src/mocks/squads.ts`). Uma troca feita só em `track()` perde os dois.
+- Várias funções rodam fora de uma ação do usuário, antes de cada leitura ou ação (como o
+  agendador do Laravel), por exemplo `settleCaptainExits`, `settleMemberExits` e `releaseStale`. Os eventos
+  delas (`squad_left`, `validation_request_released`) não têm pessoa agindo.
+
+### 2. Eventos e propriedades
+
+A lista completa, com propriedades e arquivo de cada um, está nas tabelas de domínio acima. O tipo
+`AnalyticsEventName` em `src/mocks/analytics.ts` tem 97 nomes. `track(event, props)` aceita
+`Record<string, unknown>`: o tipo não limita as propriedades, então quem integrar precisa de uma lista
+fechada por evento (a das tabelas) para o envio.
+
+O código mostra, sobre as propriedades:
+
+- Nenhum evento leva texto livre do membro, nome, e-mail, data de nascimento nem senha. Os valores são
+  ids, nomes de etapa, áreas, contagens, booleanos e motivos de uma lista fixa.
+- O `register` só passa ao log o aceite dos termos (`acceptedTerms`), com o comentário "no name, e-mail,
+  password or birth date" (`auth/actions.ts`).
+- `signup_blocked_underage` só leva `method`, para não guardar dado de quem foi barrado.
+
+### 3. Dados que precisam de cuidado
+
+O código mostra onde cada dado vive. A coluna da direita diz o que a integração precisa garantir.
+
+| Dado | Onde está | Aparece em evento hoje? | O que a integração precisa garantir |
+| --- | --- | --- | --- |
+| E-mail | `users.email` (`server/database/schema.sql`); `pending_social_identities.email` | Não | Nunca entra em propriedade nem como identificador |
+| Data de nascimento | `users.birth_date`, obrigatória | Não | Nunca sai. Só o resultado (`signup_blocked_underage`) pode sair, sem a data |
+| Nome, senha e hash de senha | `users` | Não | Nunca saem. O hash de senha nem sai da API |
+| Objetivo e resposta de "quanto isso aproximou" | `users.objective`; `feed_posts.objective_progress`. O objetivo e a resposta são só do membro (`PRODUCT.md`) | Não: `feed_post_created` só leva `postId`, `sharedOnFeed`, `shownOnProfile` | Não incluir nas propriedades. A enquete mensal futura também é só da pessoa, e a staff vê só números agregados |
+| Textos do Feed, comentários, Showcase, Fórum e Mural | tabelas de cada recurso | Não | Só ids e contagens, como hoje |
+| Motivo da recusa de oferta do validador | `reason` de `validation_offer_declined` | Sim, como chave de uma lista fixa | O motivo é visto só pela staff. Decidir se pode ir ao PostHog (ver decisões) |
+| Descrição de conflito de interesse | `conflicts.description` | Não: `validation_conflict_declared` só leva `requestId` | Só a staff lê. Não incluir |
+| Motivo da saída do capitão, retorno do capitão, motivo de remoção | tabelas de squads | Não | Só a staff ou a pessoa lê. Não incluir |
+| Nível e autoavaliação da Matriz | `skill_matrix_updated` | Sim: `area`, `seniority`, `rated` | São dado do perfil. Decidir se ficam |
+| Identificadores (`userId`, `postId`, `requestId`…) | gerados pelo Hub | Sim | São pseudônimos, não anônimos: ligam ao banco. Tratar como dado pessoal (LGPD) |
+| Provedor de login (`provider`, `method`) | `account_linked`, `account_created`, `signup_blocked_underage` | Sim | Só o nome do provedor. Nunca o `handle` |
+| Conteúdo digitado nos campos | formulários | Não é evento | Campo de texto precisa ficar oculto na gravação do Clarity (ver abaixo) |
+| Contestação, validação e conteúdo de pedidos | tabelas de validação | Não: só ids | A validação é privada por padrão. Só ids saem |
+
+O `PRODUCT.md` e o `PRODUCT_METRICS.md` pedem: dados pessoais mascarados, campos de texto ocultos na
+gravação de sessão e dados de menores sem gravação sem mascaramento.
+
+Além dos eventos, o log de debug mostra a entrada das ações (`mockAction(nome, input, …)`). Essa entrada
+tem respostas do onboarding e outros dados do formulário. Ela só vai ao painel de debug. A integração
+não pode reaproveitar esse log como fonte.
+
+### 4. O que o aviso de coleta e os termos prometem
+
+Fontes: `src/modules/panel-app/features/auth/pages/usage-data.tsx` e `terms.tsx`. O aviso está ligado
+ao "Li e aceito" do cadastro (`register.tsx`).
+
+| O texto promete | O código faz hoje | O que a integração entrega |
+| --- | --- | --- |
+| "PostHog: registra eventos de uso, como a criação de conta, a entrada em um squad e a publicação no Feed" | Os três eventos existem e gravam só na tabela local (`account_created`, `squad_joined`, `feed_post_created`) | Enviar ao PostHog |
+| "Microsoft Clarity: registra mapas de calor e o percurso de navegação" | Nada | Ligar o Clarity nas três áreas (`/`, `/app`, `/admin`) |
+| "A coleta começa no primeiro acesso" | Os eventos só existem depois de uma ação na API. Um visitante da landing ou do perfil público não gera evento. Não há aviso para ele: o aviso só aparece no cadastro | Decidir como o visitante é avisado (ver decisões) |
+| "Os dados pessoais são mascarados, e o conteúdo digitado nos campos não aparece nas gravações de sessão" | Não há gravação, então nada está mascarado | Configurar o mascaramento e ocultar campos de texto no Clarity |
+| "Única finalidade: melhorar o Hub" | Não há uso para outro fim | Manter. Não enviar o dado a terceiros além das duas ferramentas |
+| "Nenhuma informação do perfil é compartilhada com empresas sem o consentimento" | Verdadeiro: não há integração de vagas | Manter |
+| "Exclusão, acesso e correção pelo e-mail da He4rt, resposta em até 15 dias" | Não existe fluxo no Hub. Excluir a própria conta não existe | O pedido de exclusão precisa alcançar o PostHog e o Clarity |
+| "Idade mínima 18; abaixo disso nenhum dado digitado é armazenado" | Verdadeiro para a conta e o formulário. O evento `signup_blocked_underage` grava só o método | O evento pode sair, sem dado pessoal. Sem gravação de sessão dessa tela, ou com mascaramento |
+
+O aceite do aviso é uma caixa no cadastro. O código mostra que `acceptedTerms` é conferido na ação, mas o
+schema não tem coluna que guarde o aceite nem a data dele. Não há recusa parcial (só aceitar tudo ou não
+criar a conta).
+
+### 5. Identidade: ligar o evento à pessoa sem expor dado
+
+O código mostra:
+
+- O id do usuário (`users.id`) é gerado pelo Hub. Não é o e-mail nem o nome.
+- 25 dos 94 eventos que disparam levam `userId` nas propriedades. Os outros 69 não dizem quem agiu:
+  `track()` não recebe a pessoa, e as propriedades trazem só o id do objeto (`postId`, `requestId`…).
+- A API sabe quem agiu: confere o primeiro parâmetro `userId`, `actorId`, `memberId` ou `validatorId`
+  contra a sessão (`AGENTS.md`).
+- Há duas sessões separadas, `web` (`/app`) e `admin` (`/admin`). Eventos da staff e de membros usam
+  contextos diferentes.
+- Quem não tem conta (visitante) não tem id.
+
+A decidir:
+
+- Usar `users.id` como identificador do PostHog (`distinct_id`) e nunca o e-mail. É o caminho que cabe no
+  que o código já tem. Falta aprovar.
+- Colocar a pessoa que agiu no envio, em um lugar só (a função que grava o evento), em vez de repetir
+  `userId` em cada chamada. Isso muda a assinatura de `track()`.
+- Como ligar o visitante que cria conta depois (identificador anônimo do navegador, trocado pelo `users.id`
+  no `account_created`).
+- Se a staff aparece com identificador próprio e fica fora das métricas de membro.
+- Se o Clarity recebe o `users.id` (para ligar a gravação à pessoa) ou fica anônimo.
+- Menores de idade: o produto só aceita 18+ no cadastro, mas o `PRODUCT.md` fala em proteção para
+  menores. A regra de 18+ para contas vindas da Basement e do Job Finder está em aberto (`docs/proximos-passos.md`).
+
+### 6. Eventos fora do PRODUCT_METRICS e eventos que nunca disparam
+
+Já listados acima. Resumo para a engenharia:
+
+- **48 eventos disparam e não estão no `PRODUCT_METRICS.md`.** Decidir, evento a evento, se vão ao PostHog.
+  Sem decisão, o envio pode ser só dos 46 que estão lá e disparam.
+- **3 eventos estão no `PRODUCT_METRICS.md` e nunca disparam:** `validation_request_expired`,
+  `job_viewed` e `job_applied`. O primeiro precisa de decisão (usar `validation_request_released`, com
+  a etapa, ou criar o evento). Os outros dois dependem da etapa 3 (Vagas exclusivas).
+- **3 eventos declarados no código nunca disparam:** `email_verified`, `profile_about_saved` e
+  `validation_review_decided`. Podem ser removidos do tipo ou implementados.
+- O `PRODUCT.md` diz "Funcionalidade nova entra com evento de medição definido". O Showcase tem 2
+  eventos propostos que não existem no código (`showcase_report_created`, `showcase_moderation_applied`).
+- As métricas "Perfil ativado", "membro ativo" (3 dias em 7) e "retenção" do `PRODUCT_METRICS.md` precisam de
+  um evento de acesso. Nenhum evento de acesso ou de página existe hoje (o único "de leitura" é
+  `mural_viewed`). O PostHog pode cobrir isso com a captura de páginas. Decidir.
+
+### 7. A tabela local de eventos
+
+O código mostra (`server/database/schema.sql`, `write-state.ts`, `read-state.ts`):
+
+```sql
+CREATE TABLE analytics_events (
+  id INTEGER PRIMARY KEY AUTOINCREMENT,
+  event TEXT NOT NULL,
+  props TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(props)),
+  at TEXT NOT NULL
+);
+```
+
+- Sem coluna da pessoa. Só `event`, `props` (JSON) e `at`.
+- Cada escrita de estado regrava a tabela inteira a partir de `state.events` (do mais antigo ao mais
+  novo). A tabela não é podada: só o log de debug tem limite.
+- Cada leitura de estado carrega toda a tabela (`SELECT * FROM analytics_events ORDER BY id DESC`) e a manda
+  à staff em `GET /api/state`. Os outros recebem a lista vazia.
+- O comentário do schema diz "What PostHog would receive". O mesmo comentário aparece em
+  `src/mocks/db.ts`.
+- Em Laravel, a tabela viraria uma migration, como as demais.
+
+### 8. O que muda ao trocar a tabela pelo PostHog
+
+O código mostra o que existe. As linhas "A decidir" não têm resposta no repositório.
+
+| Ponto | Hoje | Ao integrar |
+| --- | --- | --- |
+| Destino | Tabela `analytics_events` | PostHog, pelo servidor, no ponto de `track()` |
+| Quem lê | A staff, pelo estado da API e pelo explorador de `/api` | PostHog. Os painéis dos números saem de lá |
+| Pessoa | Só em parte, em `props.userId` | `distinct_id` em todo evento (ver seção 5) |
+| Falha do envio | Não existe: a gravação é local e na mesma transação | A decidir: o evento falho é perdido, reenviado ou guardado na tabela |
+| Atomicidade | O evento grava na mesma transação da ação. Se a ação falha, o evento não grava | A decidir: enviar só depois de a transação fechar, para não mandar evento de ação desfeita |
+| Reprocessamento | A tabela guarda todo o histórico | A decidir: manter a tabela como cópia de auditoria, ou aposentá-la |
+| Dados do seed | O seed começa sem eventos (`events: []`) | O seed não envia nada. Dado semeado existe só para desenvolvimento (`PRODUCT.md`) |
+| Ambiente de desenvolvimento e debug | Tudo grava local | Não enviar do modo debug nem do dev. Evita sujar o PostHog com dado semeado |
+| Exclusão a pedido | Sem fluxo | O pedido do aviso de coleta (15 dias) precisa apagar a pessoa também no PostHog e no Clarity |
+| Painel de debug | Mostra `analytics: <evento>` | Continua. É só para desenvolvimento |
+| Funil | Calculável da tabela | Funil do `PRODUCT_METRICS.md` (conta, perfil ativado, prática em squad, trabalho validado) vira funil no PostHog |
+
+### 9. Clarity: o que fica por conta da engenharia
+
+A decidir (o repositório não tem nada do Clarity):
+
+- Onde o script entra (o `index.html` é o único ponto de entrada das três áreas).
+- Quais telas ficam fora da gravação: cadastro, onboarding, configurações, Matriz, diário do Feed,
+  registro de validação e as telas de staff. São as que têm dado pessoal ou resposta privada.
+- Mascaramento padrão ligado, campos de texto ocultos e nenhum texto digitado visível na gravação.
+- Como o Clarity respeita a idade e o aviso de coleta antes do aceite.
+- Se o Clarity recebe o `users.id` (seção 5).
+
+### 10. Decisões a tomar (não decididas)
+
+Todas **em aberto**. Só a integração em si foi decidida (04/12).
+
+1. Identificador do PostHog (`users.id`) e do visitante anônimo.
+2. Quais dos 48 eventos fora do `PRODUCT_METRICS.md` vão ao PostHog, e quais entram no documento.
+3. O que fazer com `validation_request_expired`, `email_verified`, `profile_about_saved` e
+   `validation_review_decided`.
+4. O motivo da recusa de oferta (`validation_offer_declined.reason`) e a Matriz (`seniority`) saem do Hub?
+5. Aviso e aceite para o visitante, e onde o aceite do aviso fica gravado.
+6. Telas fora da gravação do Clarity.
+7. Envio só depois da transação, falha de envio e destino da tabela local.
+8. Exclusão a pedido nos dois serviços.
+9. Evento de acesso e de página para membro ativo e retenção.
+10. Ambientes que enviam (produção só, ou também homologação).
+11. Quem tem acesso aos painéis do PostHog e do Clarity. Pela decisão de 04/12, a staff vê só números
+    agregados da enquete do objetivo. Falta dizer se a mesma regra vale para os painéis.
+
+### 11. Ordem sugerida para a engenharia
+
+Esta ordem é só sugestão, para quem for criar o back-end:
+
+1. Fechar as decisões 1, 2 e 5.
+2. Passar a pessoa que agiu para a função que grava o evento (`track()`), sem mudar as propriedades.
+3. Enviar os eventos ao PostHog a partir do servidor, só em produção, depois da transação.
+4. Ligar o Clarity com mascaramento e as telas excluídas.
+5. Ajustar o texto do aviso de coleta ao que a integração faz (ou o contrário).
+6. Fechar os grupos de eventos: o que entra no `PRODUCT_METRICS.md` e o que sai.
````
