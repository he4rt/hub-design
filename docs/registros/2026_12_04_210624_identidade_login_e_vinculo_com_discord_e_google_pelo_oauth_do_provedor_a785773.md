---
area: identidade
tipo: Funcionalidade
orb: Squads
specs: [docs/identidade-e-perfil.md]
commit_conferido: a7857738b51c1530d561e4335ab823bfe6409f3e
data_autoria: 2026-12-04T21:06:24-03:00
---

# Login e vínculo com Discord e Google pelo OAuth do provedor

## O que mudou

Reconstrução do commit [a785773](https://github.com/he4rt/hub-design/commit/a7857738b51c1530d561e4335ab823bfe6409f3e).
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
index c8f5e5e..51ef8ec 100644
--- a/docs/identidade-e-perfil.md
+++ b/docs/identidade-e-perfil.md
@@ -336,7 +336,7 @@ Resumo. O catálogo, as regras de apuração e a visibilidade estão em [`achiev
 | --- | --- | --- | --- |
 | `panel-app.registration.store` | `register` | Visitante | Os da tabela do cadastro |
 | `panel-app.session.store` | `login` | Visitante | "E-mail ou senha inválidos.", "Muitas tentativas. Tente de novo em N minutos." |
-| `panel-app.social-session.store` | `socialLogin` | Visitante, vindo do provedor | Fora do debug a API recusa Discord e Google |
+| `panel-app.social-session.store` | `socialLogin` | Visitante, vindo do provedor | Chamada só pelo callback de OAuth (`server/social-oauth.ts`); fora do debug a API recusa a chamada direta do navegador |
 | `panel-app.social-registration.destroy` | `cancelSocialSignUp` | Visitante | |
 | `panel-app.onboarding.update` | `answerOnboardingStep` | Dono da conta | "Escolha um objetivo.", "Escolha ao menos uma área.", "Escolha até 5 linguagens.", "Esta pergunta não pode ser pulada." |
 | `panel-app.session.destroy` | `logout` | Membro | |
````
