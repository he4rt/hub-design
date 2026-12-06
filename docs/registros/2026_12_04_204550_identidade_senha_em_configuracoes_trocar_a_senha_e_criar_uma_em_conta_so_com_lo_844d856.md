---
area: identidade
tipo: Funcionalidade
orb: Squads
specs: [docs/identidade-e-perfil.md]
commit_conferido: 844d856618db1d0781bb7b83f5c5d9ce78c0e217
data_autoria: 2026-12-04T20:45:50-03:00
---

# Senha em Configurações: trocar a senha e criar uma em conta só com login social

## O que mudou

Reconstrução do commit [844d856](https://github.com/he4rt/hub-design/commit/844d856618db1d0781bb7b83f5c5d9ce78c0e217).
O diff original abaixo preserva integralmente as inclusões, remoções, limites, exemplos e notas das specs desta orb nesse commit.
O timestamp do nome é a data de autoria do Git (`%aI`/`%ad`) convertida para Brasília (`America/Sao_Paulo`), não a data desta reconstrução nem a do merge.

## Por quê

Preservar a sequência verificável da documentação anterior ao modelo de registros.
O título reproduz a mensagem original; este registro não atribui nova aprovação a uma regra histórica.
Regras substituídas ou hipóteses do diff são histórico, não contrato atual. O estado vigente está nas specs.

## Specs atualizadas

- `docs/identidade-e-perfil.md`

## Alteração original preservada

````diff
diff --git a/docs/identidade-e-perfil.md b/docs/identidade-e-perfil.md
index fe4217c..20d2d2d 100644
--- a/docs/identidade-e-perfil.md
+++ b/docs/identidade-e-perfil.md
@@ -169,6 +169,13 @@ Rota `/app/settings/profile`, em quatro abas: **Perfil**, **Trajetória**, **Pub
   objetivo e link do portfólio (`https://`).
 - **Contas vinculadas:** GitHub, Discord, Google e LinkedIn. "Desconectar" some quando a conta é o único
   login (aparece "Único login"). Validador ativo não desconecta GitHub nem LinkedIn.
+- **Senha** (cartão logo abaixo de Conta). Conta com senha: "Trocar senha", com senha atual, nova senha (ao
+  menos 8 caracteres, o mesmo mínimo do cadastro) e confirmação; senha atual errada, nova igual à atual e
+  confirmação diferente são recusadas. Conta que veio só de login social (sem senha): "Criar senha", sem
+  senha atual. Nos dois casos a API encerra as outras sessões `web` da conta (como a recuperação de senha) e
+  mantém a de quem trocou; a sessão da staff não é tocada. A tela sabe qual dos dois mostrar pelo campo
+  `hasPassword`, que a API calcula do hash e só manda ao dono e à staff. Eventos: `password_changed` e
+  `password_created`, só com `userId`.
 - **Conta:** nome e e-mail. O e-mail não pode estar em uso por outra conta. O nome passa pela moderação
   automática.
 - A cobertura do perfil (completude) é calculada pela plataforma a cada gravação e o membro não a edita:
@@ -301,9 +308,11 @@ Resumo. O catálogo, as regras de apuração e a visibilidade estão em [`achiev
 | `panel-app.email-verification-notification.store` | `sendEmailVerification` | Dono da conta | "Seu e-mail já está confirmado." Sem tela |
 | `panel-app.email-verification.store` | `verifyEmail` | Quem tem o link | "Este link expirou ou já foi usado. Peça um novo." |
 | `panel-app.settings.profile.update` | `updateProfile` | Dono | "O nome precisa ter ao menos 2 caracteres.", "Este e-mail já está em uso." |
+| `panel-app.settings.password.update` | `updatePassword` | Dono, conta com senha | "A senha atual está incorreta.", "A senha precisa ter ao menos 8 caracteres.", "As senhas não conferem.", "A nova senha precisa ser diferente da atual.", "Sua conta entra só com login social. Crie uma senha primeiro." |
+| `panel-app.settings.password.store` | `createPassword` | Dono, conta sem senha | Os da senha nova, e "Sua conta já tem senha. Troque a senha." |
 | `panel-app.settings.member-profile.update` | `updateMemberProfile` | Dono | Áreas, Sobre, foto, cidade, idiomas e portfólio inválidos |
 | `panel-app.settings.profile-publication.store` e `.destroy` | `setProfilePublished` | Dono | Mensagem do validador ativo ao despublicar |
-| `panel-app.settings.linked-accounts.store` e `.destroy` | `connectAccount`, `disconnectAccount` | Dono | "Este GitHub já está vinculado a outra conta.", "Esta é a única forma de entrar na sua conta. Vincule outra ou crie uma senha antes." |
+| `panel-app.settings.linked-accounts.store` e `.destroy` | `connectAccount`, `disconnectAccount` | Dono | "Este GitHub já está vinculado a outra conta.", "Esta é a única forma de entrar na sua conta. Vincule outra ou crie uma senha antes." (a senha se cria em Configurações › Senha) |
 | `panel-app.settings.github-suggestion.update` e `.destroy` | `resolveGithubSuggestion` | Dono | "Não há sugestão do GitHub." |
 | `panel-app.settings.trajectory.store`, `.update`, `.destroy` | `saveTrajectoryRecord`, `deleteTrajectoryRecord` | Dono | Revise o campo; evidência recusada; registro de origem não editável |
 | `panel-app.settings.trajectory.visibility.update` | `setTrajectoryVisibility` | Dono | "Escolha quem pode ver o registro." |
@@ -318,7 +327,7 @@ outra conta."). Nenhuma ação do perfil aceita outro usuário.
 `account_created`, `onboarding_started`, `onboarding_step_completed`, `onboarding_skipped`,
 `onboarding_completed`, `github_required_refused`, `account_linked`, `profile_completed`, `profile_published`,
 `profile_unpublished`, `signup_blocked_underage`, `trajectory_record_added`, `trajectory_record_updated`,
-`trajectory_record_deleted`, `profile_cover_updated`. O catálogo completo e o que dispara de fato está em
+`trajectory_record_deleted`, `profile_cover_updated`, `password_changed`, `password_created`. O catálogo completo e o que dispara de fato está em
 [`metricas.md`](./metricas.md). Os eventos só gravam numa tabela local.
 
 ## Quem vê o quê
````
