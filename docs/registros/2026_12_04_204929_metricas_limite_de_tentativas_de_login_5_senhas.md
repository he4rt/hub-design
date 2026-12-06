---
area: metricas
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/metricas.md]
commit_conferido: ea82399
---

# Limite de tentativas de login: 5 senhas erradas esperam 15 minutos, no membro e na administração

## O que mudou

- `docs/metricas.md` alterado (+6 −5 linhas).

## Por quê

O contador mora na API (tabela login_attempts, por entrada e e-mail, com ou sem conta),
zera no login correto e dá a mesma resposta para qualquer e-mail. Os números são
constantes nomeadas e sugestão: o time não os decidiu.

## Specs atualizadas

- docs/metricas.md

## Diff original

Reconstruído de `git show ea82399`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/metricas.md b/docs/metricas.md
index 948ca2c..9878520 100644
--- a/docs/metricas.md
+++ b/docs/metricas.md
@@ -28,12 +28,12 @@ Resumo da conferência:
 
 | Contagem | Eventos |
 | --- | --- |
-| Declarados em `AnalyticsEventName` | 100 |
-| Disparam hoje | 97 |
+| Declarados em `AnalyticsEventName` | 101 |
+| Disparam hoje | 98 |
 | Declarados e nunca disparam | 3 |
 | Em "Core Events" do `PRODUCT_METRICS.md` | 49 |
 | Em "Core Events" e disparam | 46 |
-| Disparam e não estão em "Core Events" | 51 |
+| Disparam e não estão em "Core Events" | 52 |
 
 Dois eventos não passam por `track()`: `squad_left` (saída do capitão ou do membro no dia marcado) e
 `squad_captain_changed` entram direto em `state.events` em `src/mocks/squads.ts`.
@@ -60,6 +60,7 @@ Conta, onboarding, perfil, trajetória e Matriz.
 | `github_required_refused` | Uma ação que exige o GitHub (candidatura, lugar oferecido, pedido de validação, pedido de validador) recusou porque a conta não o tem | `userId`, `action` (`squad_application`, `squad_seat_confirmation`, `validation_request`, `validator_application`) | `src/mocks/squads.ts` | Não |
 | `password_changed` | Membro com senha troca a senha em Configurações | `userId` | `account/settings/actions.ts` | Não |
 | `password_created` | Membro de login social cria a primeira senha | `userId` | `account/settings/actions.ts` | Não |
+| `login_locked` | A quinta senha errada seguida de um e-mail fecha o login dele por 15 minutos | `guard` (`web` ou `admin`) | `auth/actions.ts`, `src/modules/panel-admin/features/auth/actions.ts` | Não |
 | `account_linked` | Conta vinculada (GitHub, LinkedIn, Discord ou Google), inclusive no cadastro social | `userId`, `provider` | `src/modules/panel-app/lib/linked-accounts.ts` | Não |
 | `profile_completed` | Perfil chega a completo pela primeira vez (salvar o perfil, vincular conta ou resolver a sugestão do GitHub) | `userId` | `account/settings/actions.ts`, `src/modules/panel-app/lib/linked-accounts.ts` | Sim |
 | `profile_published` | Membro publica o perfil | `userId` | `account/settings/actions.ts` | Não |
@@ -182,9 +183,9 @@ Nenhum evento dispara. O Hub não tem a área de vagas: não há rota, tela nem
 
 ## Eventos que disparam e não estão no PRODUCT_METRICS
 
-51 eventos, agrupados por domínio. Estão nas tabelas acima com "Não".
+52 eventos, agrupados por domínio. Estão nas tabelas acima com "Não".
 
-- **Identidade (14):** `github_required_refused`, `password_changed`, `password_created`, `onboarding_started`, `onboarding_step_completed`, `onboarding_skipped`,
+- **Identidade (15):** `github_required_refused`, `password_changed`, `password_created`, `login_locked`, `onboarding_started`, `onboarding_step_completed`, `onboarding_skipped`,
   `onboarding_completed`, `signup_blocked_underage`, `account_linked`, `profile_published`,
   `profile_unpublished`, `profile_cover_updated`, `trajectory_record_updated`, `trajectory_record_deleted`.
 - **Comunidade (15):** `feed_post_blocked`, `feed_post_edited`, `feed_post_visibility_changed`,
````
