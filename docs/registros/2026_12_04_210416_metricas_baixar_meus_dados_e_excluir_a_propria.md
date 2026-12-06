---
area: metricas
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/metricas.md]
commit_conferido: 6f39fb2
---

# Baixar meus dados e excluir a própria conta em Configurações

## O que mudou

- `docs/metricas.md` alterado (+8 −6 linhas).

## Por quê

- "Baixar meus dados" (panel-app.settings.data-export.show): JSON com conta, perfil, trajetória, publicações, squads, validações e notificações do próprio membro, sem hash de senha, sem notas só da staff e sem dado de outra pessoa; sem recibo de idempotência.
- "Excluir conta" (panel-app.settings.account.destroy): anonimiza a conta como dizem os Termos (contribuições no log; validações sem o nome do titular), confirmada com a senha ou com o e-mail digitado em conta só social; recusa capitão, validador ativo e staff; a API encerra todas as sessões.
- users.deleted_at no schema, na escrita e na leitura; eventos data_exported e account_deleted.
- Em aberto, sem escolher lado: Termos × decisão do Daniel de 02/12 sobre as validações.

## Specs atualizadas

- docs/metricas.md

## Diff original

Reconstruído de `git show 6f39fb2`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/metricas.md b/docs/metricas.md
index 9878520..3f55796 100644
--- a/docs/metricas.md
+++ b/docs/metricas.md
@@ -28,12 +28,12 @@ Resumo da conferência:
 
 | Contagem | Eventos |
 | --- | --- |
-| Declarados em `AnalyticsEventName` | 101 |
-| Disparam hoje | 98 |
+| Declarados em `AnalyticsEventName` | 103 |
+| Disparam hoje | 100 |
 | Declarados e nunca disparam | 3 |
 | Em "Core Events" do `PRODUCT_METRICS.md` | 49 |
 | Em "Core Events" e disparam | 46 |
-| Disparam e não estão em "Core Events" | 52 |
+| Disparam e não estão em "Core Events" | 54 |
 
 Dois eventos não passam por `track()`: `squad_left` (saída do capitão ou do membro no dia marcado) e
 `squad_captain_changed` entram direto em `state.events` em `src/mocks/squads.ts`.
@@ -60,6 +60,8 @@ Conta, onboarding, perfil, trajetória e Matriz.
 | `github_required_refused` | Uma ação que exige o GitHub (candidatura, lugar oferecido, pedido de validação, pedido de validador) recusou porque a conta não o tem | `userId`, `action` (`squad_application`, `squad_seat_confirmation`, `validation_request`, `validator_application`) | `src/mocks/squads.ts` | Não |
 | `password_changed` | Membro com senha troca a senha em Configurações | `userId` | `account/settings/actions.ts` | Não |
 | `password_created` | Membro de login social cria a primeira senha | `userId` | `account/settings/actions.ts` | Não |
+| `data_exported` | Membro baixa os próprios dados em Configurações | `userId` | `account/settings/actions.ts` | Não |
+| `account_deleted` | Membro exclui a própria conta (anonimização) | `userId` | `account/settings/actions.ts` | Não |
 | `login_locked` | A quinta senha errada seguida de um e-mail fecha o login dele por 15 minutos | `guard` (`web` ou `admin`) | `auth/actions.ts`, `src/modules/panel-admin/features/auth/actions.ts` | Não |
 | `account_linked` | Conta vinculada (GitHub, LinkedIn, Discord ou Google), inclusive no cadastro social | `userId`, `provider` | `src/modules/panel-app/lib/linked-accounts.ts` | Não |
 | `profile_completed` | Perfil chega a completo pela primeira vez (salvar o perfil, vincular conta ou resolver a sugestão do GitHub) | `userId` | `account/settings/actions.ts`, `src/modules/panel-app/lib/linked-accounts.ts` | Sim |
@@ -183,9 +185,9 @@ Nenhum evento dispara. O Hub não tem a área de vagas: não há rota, tela nem
 
 ## Eventos que disparam e não estão no PRODUCT_METRICS
 
-52 eventos, agrupados por domínio. Estão nas tabelas acima com "Não".
+54 eventos, agrupados por domínio. Estão nas tabelas acima com "Não".
 
-- **Identidade (15):** `github_required_refused`, `password_changed`, `password_created`, `login_locked`, `onboarding_started`, `onboarding_step_completed`, `onboarding_skipped`,
+- **Identidade (17):** `github_required_refused`, `password_changed`, `password_created`, `login_locked`, `data_exported`, `account_deleted`, `onboarding_started`, `onboarding_step_completed`, `onboarding_skipped`,
   `onboarding_completed`, `signup_blocked_underage`, `account_linked`, `profile_published`,
   `profile_unpublished`, `profile_cover_updated`, `trajectory_record_updated`, `trajectory_record_deleted`.
 - **Comunidade (15):** `feed_post_blocked`, `feed_post_edited`, `feed_post_visibility_changed`,
@@ -319,7 +321,7 @@ ao "Li e aceito" do cadastro (`register.tsx`).
 | "Os dados pessoais são mascarados, e o conteúdo digitado nos campos não aparece nas gravações de sessão" | Não há gravação, então nada está mascarado | Configurar o mascaramento e ocultar campos de texto no Clarity |
 | "Única finalidade: melhorar o Hub" | Não há uso para outro fim | Manter. Não enviar o dado a terceiros além das duas ferramentas |
 | "Nenhuma informação do perfil é compartilhada com empresas sem o consentimento" | Verdadeiro: não há integração de vagas | Manter |
-| "Exclusão, acesso e correção pelo e-mail da He4rt, resposta em até 15 dias" | Não existe fluxo no Hub. Excluir a própria conta não existe | O pedido de exclusão precisa alcançar o PostHog e o Clarity |
+| "Exclusão, acesso e correção pelo e-mail da He4rt, resposta em até 15 dias" | O Hub tem "Baixar meus dados" e "Excluir conta" em Configurações; o pedido por e-mail não tem fluxo | O pedido de exclusão precisa alcançar o PostHog e o Clarity |
 | "Idade mínima 18; abaixo disso nenhum dado digitado é armazenado" | Verdadeiro para a conta e o formulário. O evento `signup_blocked_underage` grava só o método | O evento pode sair, sem dado pessoal. Sem gravação de sessão dessa tela, ou com mascaramento |
 
 O aceite do aviso é uma caixa no cadastro. O código mostra que `acceptedTerms` é conferido na ação, mas o
````
