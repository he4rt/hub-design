---
area: metricas
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/metricas.md]
commit_conferido: f75b045
---

# Preferências de notificação: ligar e desligar o aviso do sino por tipo

## O que mudou

- `docs/metricas.md` alterado (+19 −7 linhas).

## Por quê

- Configurações > Notificações: convite de capitão, candidaturas, inatividade, entregas e pedidos à staff, com tudo ligado por padrão (panel-app.settings.notification-preferences.update).
- Desligado, o aviso não é criado (notify confere a preferência). Decisão da staff sobre a pessoa, avisos da validação e segurança não desligam, e a ação recusa um tipo obrigatório.
- Tabela notification_opt_outs; evento notification_preferences_updated; docs/notificacoes-e-ajuda.md e docs/metricas.md com os eventos novos desta leva.

## Specs atualizadas

- docs/metricas.md

## Diff original

Reconstruído de `git show f75b045`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/metricas.md b/docs/metricas.md
index 3f55796..f77d42d 100644
--- a/docs/metricas.md
+++ b/docs/metricas.md
@@ -28,12 +28,12 @@ Resumo da conferência:
 
 | Contagem | Eventos |
 | --- | --- |
-| Declarados em `AnalyticsEventName` | 103 |
-| Disparam hoje | 100 |
+| Declarados em `AnalyticsEventName` | 115 |
+| Disparam hoje | 112 |
 | Declarados e nunca disparam | 3 |
 | Em "Core Events" do `PRODUCT_METRICS.md` | 49 |
 | Em "Core Events" e disparam | 46 |
-| Disparam e não estão em "Core Events" | 54 |
+| Disparam e não estão em "Core Events" | 66 |
 
 Dois eventos não passam por `track()`: `squad_left` (saída do capitão ou do membro no dia marcado) e
 `squad_captain_changed` entram direto em `state.events` em `src/mocks/squads.ts`.
@@ -61,7 +61,11 @@ Conta, onboarding, perfil, trajetória e Matriz.
 | `password_changed` | Membro com senha troca a senha em Configurações | `userId` | `account/settings/actions.ts` | Não |
 | `password_created` | Membro de login social cria a primeira senha | `userId` | `account/settings/actions.ts` | Não |
 | `data_exported` | Membro baixa os próprios dados em Configurações | `userId` | `account/settings/actions.ts` | Não |
-| `account_deleted` | Membro exclui a própria conta (anonimização) | `userId` | `account/settings/actions.ts` | Não |
+| `account_deleted` | Membro exclui a própria conta (anonimização), ou a staff a exclui em Usuários (`by: staff`) | `userId`, `by` (só quando é a staff) | `account/settings/actions.ts`, `src/modules/panel-admin/features/setup/users/actions.ts` | Não |
+| `member_suspended` | Staff suspende um membro, com motivo | `userId` | `src/modules/panel-admin/features/setup/users/actions.ts` | Não |
+| `member_reinstated` | Staff reativa um membro suspenso | `userId` | `src/modules/panel-admin/features/setup/users/actions.ts` | Não |
+| `user_role_changed` | Super admin promove à staff ou tira o papel | `userId`, `from`, `to` | `src/modules/panel-admin/features/setup/users/actions.ts` | Não |
+| `notification_preferences_updated` | Membro salva os avisos do sino que desligou | `turnedOff` (lista de tipos) | `account/notifications/actions.ts` | Não |
 | `login_locked` | A quinta senha errada seguida de um e-mail fecha o login dele por 15 minutos | `guard` (`web` ou `admin`) | `auth/actions.ts`, `src/modules/panel-admin/features/auth/actions.ts` | Não |
 | `account_linked` | Conta vinculada (GitHub, LinkedIn, Discord ou Google), inclusive no cadastro social | `userId`, `provider` | `src/modules/panel-app/lib/linked-accounts.ts` | Não |
 | `profile_completed` | Perfil chega a completo pela primeira vez (salvar o perfil, vincular conta ou resolver a sugestão do GitHub) | `userId` | `account/settings/actions.ts`, `src/modules/panel-app/lib/linked-accounts.ts` | Sim |
@@ -88,6 +92,9 @@ Feed, Mural, Fórum e Showcase. O Fórum ainda tem rotas (`/app/discussions`) e
 | `feed_post_deleted` | Autor apaga a publicação | `postId` | `community/feed/actions.ts` | Não |
 | `feed_post_removed` | Staff remove a publicação, com motivo | `postId` | `src/modules/panel-admin/features/community/moderation/actions.ts` | Não |
 | `feed_comment_removed` | Staff remove um comentário, com motivo | `commentId` | `src/modules/panel-admin/features/community/moderation/actions.ts` | Não |
+| `feed_post_restored` | Staff desfaz a remoção de uma publicação | `postId` | `src/modules/panel-admin/features/community/moderation/actions.ts` | Não |
+| `feed_comment_restored` | Staff desfaz a remoção de um comentário | `commentId` | `src/modules/panel-admin/features/community/moderation/actions.ts` | Não |
+| `feed_comment_edited` | Autor muda o texto do próprio comentário (só quando o texto muda) | `commentId` | `community/feed/actions.ts` | Não |
 | `feed_post_reacted` | Membro marca ou desmarca uma reação | `postId`, `type`, `on` | `community/feed/actions.ts` | Não |
 | `feed_collection_created` | Coleção nova criada | `collectionId` | `community/feed/actions.ts` | Não |
 | `feed_post_collected` | Publicação posta em coleções | `postId`, `count` | `community/feed/actions.ts` | Não |
@@ -114,6 +121,11 @@ Feed, Mural, Fórum e Showcase. O Fórum ainda tem rotas (`/app/discussions`) e
 | `showcase_feedback_published` | Retorno publicado num projeto | `questions` | `community/showcase/actions.ts` | Sim |
 | `showcase_feedback_replied` | Resposta a um retorno | `questions` | `community/showcase/actions.ts` | Sim |
 | `showcase_feedback_deleted` | Autor apaga um retorno ou uma resposta | `reply`, `replies` | `community/showcase/actions.ts` | Sim |
+| `showcase_project_updated` | Autor salva a edição de um projeto publicado | `area` | `community/showcase/actions.ts` | Não |
+| `showcase_project_deleted` | Autor exclui um projeto publicado (os retornos ficam arquivados) | `area`, `feedbacks` | `community/showcase/actions.ts` | Não |
+| `staff_achievement_created` | Staff cria uma conquista manual | `key` | `src/modules/panel-admin/features/community/achievements/actions.ts` | Não |
+| `achievement_granted` | Staff concede uma conquista manual a um membro | `key`, `source` (`administration`) | `src/modules/panel-admin/features/community/achievements/actions.ts` | Não |
+| `achievement_revoked` | Staff revoga uma concessão | `key` | `src/modules/panel-admin/features/community/achievements/actions.ts` | Não |
 
 ## Squads
 
@@ -185,12 +197,12 @@ Nenhum evento dispara. O Hub não tem a área de vagas: não há rota, tela nem
 
 ## Eventos que disparam e não estão no PRODUCT_METRICS
 
-54 eventos, agrupados por domínio. Estão nas tabelas acima com "Não".
+66 eventos, agrupados por domínio. Estão nas tabelas acima com "Não".
 
-- **Identidade (17):** `github_required_refused`, `password_changed`, `password_created`, `login_locked`, `data_exported`, `account_deleted`, `onboarding_started`, `onboarding_step_completed`, `onboarding_skipped`,
+- **Identidade (22):** `member_suspended`, `member_reinstated`, `user_role_changed`, `notification_preferences_updated`, `github_required_refused`, `password_changed`, `password_created`, `login_locked`, `data_exported`, `account_deleted`, `onboarding_started`, `onboarding_step_completed`, `onboarding_skipped`,
   `onboarding_completed`, `signup_blocked_underage`, `account_linked`, `profile_published`,
   `profile_unpublished`, `profile_cover_updated`, `trajectory_record_updated`, `trajectory_record_deleted`.
-- **Comunidade (15):** `feed_post_blocked`, `feed_post_edited`, `feed_post_visibility_changed`,
+- **Comunidade (23):** `feed_post_restored`, `feed_comment_restored`, `feed_comment_edited`, `showcase_project_updated`, `showcase_project_deleted`, `staff_achievement_created`, `achievement_granted`, `achievement_revoked`, `feed_post_blocked`, `feed_post_edited`, `feed_post_visibility_changed`,
   `feed_post_deleted`, `feed_post_removed`, `feed_comment_removed`, `feed_post_reacted`,
   `feed_collection_created`, `feed_post_collected`, `feed_post_saved`, `feed_comment_created`,
   `feed_comment_blocked`, `feed_comment_deleted`, `discussion_solution_changed`,
````
