---
area: identidade
tipo: Funcionalidade
orb: Squads
specs: [docs/identidade-e-perfil.md]
commit_conferido: ea82399f4d6fbac894c4a8e86455f7628ccf97f9
data_autoria: 2026-12-04T20:49:29-03:00
---

# Limite de tentativas de login: 5 senhas erradas esperam 15 minutos, no membro e na administração

## O que mudou

Reconstrução do commit [ea82399](https://github.com/he4rt/hub-design/commit/ea82399f4d6fbac894c4a8e86455f7628ccf97f9).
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
index 20d2d2d..44b5e4c 100644
--- a/docs/identidade-e-perfil.md
+++ b/docs/identidade-e-perfil.md
@@ -83,6 +83,17 @@ para o app, ou para o onboarding se ele não terminou.
 
 - **E-mail e senha.** Vale para conta criada no Hub, na Basement ou no Job Finder: a identidade é
   compartilhada. Erro único e genérico: "E-mail ou senha inválidos."
+- **Limite de tentativas.** Depois de 5 senhas erradas seguidas para o mesmo e-mail, esse e-mail espera 15
+  minutos: "Muitas tentativas. Tente de novo em N minutos." A mensagem sai já na quinta senha errada e vale
+  também para a senha certa durante a espera. O contador é por e-mail digitado (sem diferenciar maiúsculas) e
+  por entrada, `/app/login` e `/admin/login` contam à parte, e existe ou não conta com aquele e-mail: a
+  resposta é a mesma, para a tela não revelar quem tem cadastro. Zera no login correto e quando a espera
+  termina. Mora na API, na tabela `login_attempts` (`guard`, `email`, `attempts`, `locked_until`,
+  `last_attempt_at`), fora do modelo: as ações a leem pelo `loginThrottle` de `src/mocks/login-throttle.ts`,
+  que a API instala, e `replaceRows` não a apaga. Os números são constantes nomeadas (`LOGIN_MAX_ATTEMPTS`,
+  `LOGIN_LOCK_MINUTES`) e são sugestão; o time não decidiu (ver [Em aberto](#em-aberto)). Evento:
+  `login_locked`, com `guard`, sem e-mail. A senha certa de um membro na entrada da administração não conta
+  como erro. Login social e a troca de senha logada não passam por este limite.
 - **Login social.** Discord, GitHub e Google, nas telas de entrar e de cadastrar. O resultado depende do
   e-mail que o provedor devolve:
 
@@ -298,7 +309,7 @@ Resumo. O catálogo, as regras de apuração e a visibilidade estão em [`achiev
 | Ação (nome) | Função | Quem | Erro esperado |
 | --- | --- | --- | --- |
 | `panel-app.registration.store` | `register` | Visitante | Os da tabela do cadastro |
-| `panel-app.session.store` | `login` | Visitante | "E-mail ou senha inválidos." |
+| `panel-app.session.store` | `login` | Visitante | "E-mail ou senha inválidos.", "Muitas tentativas. Tente de novo em N minutos." |
 | `panel-app.social-session.store` | `socialLogin` | Visitante, vindo do provedor | Fora do debug a API recusa Discord e Google |
 | `panel-app.social-registration.destroy` | `cancelSocialSignUp` | Visitante | |
 | `panel-app.onboarding.update` | `answerOnboardingStep` | Dono da conta | "Escolha um objetivo.", "Escolha ao menos uma área.", "Escolha até 5 linguagens.", "Esta pergunta não pode ser pulada." |
@@ -327,7 +338,7 @@ outra conta."). Nenhuma ação do perfil aceita outro usuário.
 `account_created`, `onboarding_started`, `onboarding_step_completed`, `onboarding_skipped`,
 `onboarding_completed`, `github_required_refused`, `account_linked`, `profile_completed`, `profile_published`,
 `profile_unpublished`, `signup_blocked_underage`, `trajectory_record_added`, `trajectory_record_updated`,
-`trajectory_record_deleted`, `profile_cover_updated`, `password_changed`, `password_created`. O catálogo completo e o que dispara de fato está em
+`trajectory_record_deleted`, `profile_cover_updated`, `password_changed`, `password_created`, `login_locked`. O catálogo completo e o que dispara de fato está em
 [`metricas.md`](./metricas.md). Os eventos só gravam numa tabela local.
 
 ## Quem vê o quê
@@ -373,6 +384,9 @@ funcionam com `HUB_DEBUG=1`.
 
 Não são regra. Cada item diz o que o código faz hoje.
 
+- **Limite de tentativas de login.** O código limita a 5 senhas erradas seguidas, com espera de 15 minutos,
+  por e-mail e por entrada (membro e administração). Os números são sugestão; o time não os decidiu, nem se
+  a espera deve ser por e-mail, por IP ou pelos dois, nem se a troca de senha logada também deve ter limite.
 - **Idade no login.** O `PRODUCT.md` fala em proteção a menores e o cadastro bloqueia menores de 18. O
   login de conta antiga, inclusive da Basement e do Job Finder, não confere a idade. O time ainda não
   decidiu se o 18+ vale para essas contas e como conferir.
````
