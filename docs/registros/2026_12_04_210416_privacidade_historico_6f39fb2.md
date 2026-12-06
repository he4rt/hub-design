---
area: privacidade
tipo: Correção da spec
orb: Backend relacional com autenticação
specs: [docs/privacidade.md]
commit_conferido: 6f39fb2d9fd6293c5ac52681c564766beeed4827
---

# Baixar meus dados e excluir a própria conta em Configurações

## O que mudou

O commit publicou a versão de `docs/privacidade.md` identificada pelo patch integral abaixo. Adições, exclusões, decisões e pendências estão preservadas literalmente, inclusive textos depois corrigidos. A spec já existia nesta data; este arquivo apenas reconstrói seu registro.

## Por quê

Reconstrução histórica a partir do Git, sem atribuir uma nova decisão ao time. O timestamp do nome é a data de autoria real (`%ad`) do commit, convertida para Brasília: 2026-12-04T21:04:16-03:00. A data de commit (`%cI`) é 2026-12-05T00:04:16Z; não substitui a data de autoria nem a data de uma reunião. A reconstrução foi feita em 2026-12-06.

Fonte: [`6f39fb2`](https://github.com/he4rt/hub-design/commit/6f39fb2d9fd6293c5ac52681c564766beeed4827). O conteúdo abaixo retrata aquela revisão, não garante que a regra histórica continue vigente; o estado atual está nas specs.

## Specs atualizadas

- `docs/privacidade.md`

## Evidência preservada

````diff
diff --git a/docs/privacidade.md b/docs/privacidade.md
index 8afb300..d270635 100644
--- a/docs/privacidade.md
+++ b/docs/privacidade.md
@@ -178,2 +178,2 @@ Notas:
-- Qualquer item privado de uma conta excluída: os termos dizem que as validações ficam sem o nome do
-  titular e as contribuições nos squads ficam no log.
+- Qualquer item privado de uma conta excluída: o conteúdo privado sai com a conta. Ficam só o público e
+  coletivo, como "Um membro", e as validações e as contribuições nos squads, sem o nome do titular (termos).
@@ -231,4 +231,7 @@ Não são regra. Cada item diz o que o código faz hoje.
-- **Excluir conta.** O membro não exclui a própria conta; o pedido vai por e-mail em até 15 dias. Os termos
-  dizem que as validações ficam sem o nome do titular. O levantamento de lacunas registra uma decisão do
-  Daniel (02/12): as validações somem para o membro e ficam no histórico de quem registrou. Os dois textos
-  diferem. A exclusão pela staff está em [`staff.md`](./staff.md).
+- **Excluir conta.** O membro exclui a própria conta em Configurações (anonimiza; o pedido por e-mail em até
+  15 dias dos termos continua valendo). Foi implementado o que os termos dizem: as contribuições nos squads
+  ficam no log e as validações ficam sem o nome do titular. O levantamento de lacunas registra uma decisão do
+  Daniel (02/12): as validações somem para o membro, inclusive no perfil público, e ficam no histórico de quem
+  registrou. Os dois textos diferem e o time não resolveu (ver
+  [`identidade-e-perfil.md`](./identidade-e-perfil.md#em-aberto)). A exclusão pela staff está em
+  [`staff.md`](./staff.md).
@@ -253 +255,0 @@ Não são regra. Cada item diz o que o código faz hoje.
-- **Exclusão de conta pelo membro,** e a anonimização das validações.
````
