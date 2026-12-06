---
area: landing
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/landing.md]
commit_conferido: 3f904e3
---

# Consolidar decisões e trabalho parcial do MVP

## O que mudou

- `docs/landing.md` alterado (+7 −1 linhas).

## Por quê

Atualiza PRODUCT, métricas e documentação por domínio, separando pendências
do MVP das próximas etapas. Preserva os lotes parciais de implementação,
modelagem, telas e testes para continuidade na branch de trabalho.

Verificação: build bloqueado por nominationId e improvement duplicados
em src/mocks/db.ts. Lint termina com dois avisos. Não representa MVP pronto.

## Specs atualizadas

- docs/landing.md

## Diff original

Reconstruído de `git show 3f904e3`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/landing.md b/docs/landing.md
index 489ded7..5a786fe 100644
--- a/docs/landing.md
+++ b/docs/landing.md
@@ -1,5 +1,11 @@
 # Landing
 
+**Revisão de 05/12:** comunicado fixado continua no Feed, mas não deve ganhar destaque de fixado na
+landing. Conferir a prévia pública é pendência do MVP; a prévia de Instagram é proposta para retomar
+depois. A revisão de como cadastrar, publicar e gerenciar os eventos da comunidade na landing também
+fica nos próximos passos, por solicitação da Dandan. Estado em [`pendencias-mvp.md`](./pendencias-mvp.md).
+GitHub já é opcional no onboarding.
+
 Regras da landing page do Hub (`/`): os blocos, a chamada para o cadastro (CTA) e a prévia do Mural. O
 código está em `src/modules/landing/features/home/pages/welcome.tsx` e em
 `src/modules/landing/layouts/landing-layout.tsx`.
@@ -30,7 +36,7 @@ como **Decidido em 04/12, ainda não implementado**.
 | Squad inativo | Não aparece na landing, porque não diz nada a quem chega | Código (`welcome.tsx`) |
 | Capitão | O nome só aparece se o perfil dele estiver publicado | Código |
 | Mural na landing | Três posts publicados, sem eventos. Qualquer pessoa pode ler | Código |
-| GitHub | Só é exigido para entrar em squad, se candidatar e pedir validação. Entrar no Hub não exige | Decidido em 04/12 (consenso). Ainda não implementado: o onboarding exige hoje |
+| GitHub | Só é exigido para entrar em squad, se candidatar e pedir validação. Entrar no Hub não exige | Consenso; onboarding já não exige |
 
 ## Regras
 
````
