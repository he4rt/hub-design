---
area: integracoes
tipo: Correção da spec
orb: Backend relacional com autenticação
specs: [docs/integracoes.md]
commit_conferido: 3f904e3d280ca8e95a43dbda3fcfccc08b4d1c65
---

# Consolidar decisões e trabalho parcial do MVP

## O que mudou

O commit publicou a versão de `docs/integracoes.md` identificada pelo patch integral abaixo. Adições, exclusões, decisões e pendências estão preservadas literalmente, inclusive textos depois corrigidos. A spec já existia nesta data; este arquivo apenas reconstrói seu registro.

## Por quê

Reconstrução histórica a partir do Git, sem atribuir uma nova decisão ao time. O timestamp do nome é a data de autoria real (`%ad`) do commit, convertida para Brasília: 2026-12-05T17:48:23-03:00. A data de commit (`%cI`) é 2026-12-05T20:48:43Z; não substitui a data de autoria nem a data de uma reunião. A reconstrução foi feita em 2026-12-06.

Fonte: [`3f904e3`](https://github.com/he4rt/hub-design/commit/3f904e3d280ca8e95a43dbda3fcfccc08b4d1c65). O conteúdo abaixo retrata aquela revisão, não garante que a regra histórica continue vigente; o estado atual está nas specs.

## Specs atualizadas

- `docs/integracoes.md`

## Evidência preservada

````diff
diff --git a/docs/integracoes.md b/docs/integracoes.md
index e421a67..4d02a65 100644
--- a/docs/integracoes.md
+++ b/docs/integracoes.md
@@ -2,0 +3,4 @@
+**Revisão de 05/12:** login com Discord/Google deve permanecer disponível como opção. Há OAuth real
+escrito, mas configuração e teste com os provedores continuam pendentes do MVP, assim como PostHog e
+Clarity. Integração escrita não equivale a serviço configurado. Ver [`pendencias-mvp.md`](./pendencias-mvp.md).
+
@@ -264,2 +268,2 @@ Não são regra. Cada item diz o que o código faz hoje.
-- **18+ para contas da Basement e do Job Finder.** O cadastro do Hub confere a idade; o login de uma conta
-  vinda de lá não confere (levantamento de lacunas).
+- **Aplicação do 18+ a contas externas.** A regra foi confirmada: também vale para Basement e Job Finder.
+  Falta completar a aplicação no fluxo; não há base antiga de produção a migrar.
@@ -271,2 +275,2 @@ Não são regra. Cada item diz o que o código faz hoje.
-- **Job Finder (Vagalupa).** O nome só aparece no levantamento de lacunas. Falta confirmar se é o nome do
-  Job Finder.
+- **Job Finder (Vagalupa).** Dandan confirmou que Job Finder é o nome fantasia do Vagalupa. Não é mais
+  dúvida de identidade do produto.
@@ -277,2 +281,2 @@ Não são regra. Cada item diz o que o código faz hoje.
-- **GitHub opcional.** O `PRODUCT.md` o exige de todos; o time decidiu exigir só para squad, candidatura e
-  validação. Falta decidir quando a pessoa vincula, por exemplo, para publicar um projeto pessoal.
+- **GitHub opcional.** A entrada no Hub já não exige vínculo. A prévia de repositório no Feed continua
+  exigindo a conta vinculada como fonte; ajustar orientação sem voltar a obrigar GitHub no onboarding.
@@ -282,2 +286,2 @@ Não são regra. Cada item diz o que o código faz hoje.
-- **PostHog e Clarity.** Os eventos só gravam na tabela local, e o aviso de coleta diz que a coleta é ativa.
-  Falta decidir se o aviso muda ou se a integração entra antes do lançamento.
+- **PostHog e Clarity.** Integração já aprovada para o MVP. Faltam configuração, mascaramento e teste;
+  o aviso de coleta deve refletir a operação real, sem prometer uma ferramenta inativa.
````
