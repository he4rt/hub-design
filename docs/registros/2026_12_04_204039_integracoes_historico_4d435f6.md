---
area: integracoes
tipo: Correção da spec
orb: Backend relacional com autenticação
specs: [docs/integracoes.md]
commit_conferido: 4d435f6a2884ce6577861e185ecee977a4301241
---

# GitHub opcional no onboarding: só squad, candidatura e validação exigem o vínculo

## O que mudou

O commit publicou a versão de `docs/integracoes.md` identificada pelo patch integral abaixo. Adições, exclusões, decisões e pendências estão preservadas literalmente, inclusive textos depois corrigidos. A spec já existia nesta data; este arquivo apenas reconstrói seu registro.

## Por quê

Reconstrução histórica a partir do Git, sem atribuir uma nova decisão ao time. O timestamp do nome é a data de autoria real (`%ad`) do commit, convertida para Brasília: 2026-12-04T20:40:39-03:00. A data de commit (`%cI`) é 2026-12-04T23:40:39Z; não substitui a data de autoria nem a data de uma reunião. A reconstrução foi feita em 2026-12-06.

Fonte: [`4d435f6`](https://github.com/he4rt/hub-design/commit/4d435f6a2884ce6577861e185ecee977a4301241). O conteúdo abaixo retrata aquela revisão, não garante que a regra histórica continue vigente; o estado atual está nas specs.

## Specs atualizadas

- `docs/integracoes.md`

## Evidência preservada

````diff
diff --git a/docs/integracoes.md b/docs/integracoes.md
index 34302cc..7246b7f 100644
--- a/docs/integracoes.md
+++ b/docs/integracoes.md
@@ -38 +38 @@ port no Laravel.
-| GitHub | Obrigatório no `PRODUCT.md` para todos. Decidido em 04/12 (consenso): só para entrar em squad, se candidatar e pedir validação. Ainda não implementado: o onboarding exige o vínculo | Time de produto, 04/12 |
+| GitHub | Obrigatório no `PRODUCT.md` para todos. Decidido em 04/12 (consenso): só para entrar em squad, se candidatar e pedir validação. Implementado: o onboarding não exige o vínculo | Time de produto, 04/12 |
@@ -90,2 +89,0 @@ port no Laravel.
-- **"Vincular GitHub simulado"** (debug do onboarding) vincula o usuário do Hub como GitHub, sem passar
-  pelo GitHub.
@@ -101 +99 @@ port no Laravel.
-- Onboarding: primeira pergunta, "Vincule o seu GitHub". Hoje obrigatória.
+- Onboarding: não pergunta. A última pergunta só avisa que o GitHub é opcional.
@@ -103 +101 @@ port no Laravel.
-- Teste de entrada, candidatura, entrega e pedido de validação conferem o vínculo (ver
+- Teste de entrada, candidatura, lugar oferecido e pedido de validação conferem o vínculo, e sem ele a tela troca o botão por "Vincular o GitHub" (ver
@@ -249,2 +247,2 @@ Eventos: `account_linked` (com o provedor). Os de squad que dependem do GitHub (
-Login: "Preencher conta da Basement" e "Preencher conta do Job Finder". Onboarding: "Vincular GitHub
-simulado". Integração GitHub (staff): "Gerar divergência de acesso" e "Webhook atrasado 2 dias".
+Login: "Preencher conta da Basement" e "Preencher conta do Job Finder". Onboarding: sem ações
+sobre o GitHub. Integração GitHub (staff): "Gerar divergência de acesso" e "Webhook atrasado 2 dias".
@@ -289 +286,0 @@ Não são regra. Cada item diz o que o código faz hoje.
-- **GitHub opcional para usar o Hub.** Decidido em 04/12; o onboarding exige o vínculo.
````
