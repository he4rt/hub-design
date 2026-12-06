---
area: metricas
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/metricas.md]
commit_conferido: 4d435f6
---

# GitHub opcional no onboarding: só squad, candidatura e validação exigem o vínculo

## O que mudou

- `docs/metricas.md` alterado (+6 −5 linhas).

## Por quê

O onboarding deixa de ter a pergunta do GitHub e termina com quatro perguntas.
Candidatura, lugar oferecido, pedido de validação e pedido de validador recusam
sem o GitHub, com a mensagem de para que ele serve, e as telas trocam o botão por
"Vincular o GitHub". Cada recusa dispara github_required_refused.

## Specs atualizadas

- docs/metricas.md

## Diff original

Reconstruído de `git show 4d435f6`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/metricas.md b/docs/metricas.md
index c6e6caf..83f54bb 100644
--- a/docs/metricas.md
+++ b/docs/metricas.md
@@ -28,12 +28,12 @@ Resumo da conferência:
 
 | Contagem | Eventos |
 | --- | --- |
-| Declarados em `AnalyticsEventName` | 97 |
-| Disparam hoje | 94 |
+| Declarados em `AnalyticsEventName` | 98 |
+| Disparam hoje | 95 |
 | Declarados e nunca disparam | 3 |
 | Em "Core Events" do `PRODUCT_METRICS.md` | 49 |
 | Em "Core Events" e disparam | 46 |
-| Disparam e não estão em "Core Events" | 48 |
+| Disparam e não estão em "Core Events" | 49 |
 
 Dois eventos não passam por `track()`: `squad_left` (saída do capitão ou do membro no dia marcado) e
 `squad_captain_changed` entram direto em `state.events` em `src/mocks/squads.ts`.
@@ -57,6 +57,7 @@ Conta, onboarding, perfil, trajetória e Matriz.
 | `onboarding_skipped` | Pergunta de linguagens pulada | `userId`, `step` | `auth/actions.ts` | Não |
 | `onboarding_completed` | Última pergunta respondida ou pulada | `userId` | `auth/actions.ts` | Não |
 | `signup_blocked_underage` | Cadastro recusado por idade | `method` | `auth/actions.ts` | Não |
+| `github_required_refused` | Uma ação que exige o GitHub (candidatura, lugar oferecido, pedido de validação, pedido de validador) recusou porque a conta não o tem | `userId`, `action` (`squad_application`, `squad_seat_confirmation`, `validation_request`, `validator_application`) | `src/mocks/squads.ts` | Não |
 | `account_linked` | Conta vinculada (GitHub, LinkedIn, Discord ou Google), inclusive no cadastro social | `userId`, `provider` | `src/modules/panel-app/lib/linked-accounts.ts` | Não |
 | `profile_completed` | Perfil chega a completo pela primeira vez (salvar o perfil, vincular conta ou resolver a sugestão do GitHub) | `userId` | `account/settings/actions.ts`, `src/modules/panel-app/lib/linked-accounts.ts` | Sim |
 | `profile_published` | Membro publica o perfil | `userId` | `account/settings/actions.ts` | Não |
@@ -179,9 +180,9 @@ Nenhum evento dispara. O Hub não tem a área de vagas: não há rota, tela nem
 
 ## Eventos que disparam e não estão no PRODUCT_METRICS
 
-48 eventos, agrupados por domínio. Estão nas tabelas acima com "Não".
+49 eventos, agrupados por domínio. Estão nas tabelas acima com "Não".
 
-- **Identidade (11):** `onboarding_started`, `onboarding_step_completed`, `onboarding_skipped`,
+- **Identidade (12):** `github_required_refused`, `onboarding_started`, `onboarding_step_completed`, `onboarding_skipped`,
   `onboarding_completed`, `signup_blocked_underage`, `account_linked`, `profile_published`,
   `profile_unpublished`, `profile_cover_updated`, `trajectory_record_updated`, `trajectory_record_deleted`.
 - **Comunidade (15):** `feed_post_blocked`, `feed_post_edited`, `feed_post_visibility_changed`,
````
