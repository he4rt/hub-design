---
area: privacidade
tipo: Correção da spec
orb: Backend relacional com autenticação
specs: [docs/privacidade.md]
commit_conferido: 3f904e3d280ca8e95a43dbda3fcfccc08b4d1c65
---

# Consolidar decisões e trabalho parcial do MVP

## O que mudou

O commit publicou a versão de `docs/privacidade.md` identificada pelo patch integral abaixo. Adições, exclusões, decisões e pendências estão preservadas literalmente, inclusive textos depois corrigidos. A spec já existia nesta data; este arquivo apenas reconstrói seu registro.

## Por quê

Reconstrução histórica a partir do Git, sem atribuir uma nova decisão ao time. O timestamp do nome é a data de autoria real (`%ad`) do commit, convertida para Brasília: 2026-12-05T17:48:23-03:00. A data de commit (`%cI`) é 2026-12-05T20:48:43Z; não substitui a data de autoria nem a data de uma reunião. A reconstrução foi feita em 2026-12-06.

Fonte: [`3f904e3`](https://github.com/he4rt/hub-design/commit/3f904e3d280ca8e95a43dbda3fcfccc08b4d1c65). O conteúdo abaixo retrata aquela revisão, não garante que a regra histórica continue vigente; o estado atual está nas specs.

## Specs atualizadas

- `docs/privacidade.md`

## Evidência preservada

````diff
diff --git a/docs/privacidade.md b/docs/privacidade.md
index d270635..e3da8d3 100644
--- a/docs/privacidade.md
+++ b/docs/privacidade.md
@@ -2,0 +3,6 @@
+**Revisão de 05/12:** as regras de privacidade continuam obrigatórias mesmo nos lotes parciais.
+Denúncias, enquete e mudanças da trajetória ainda precisam de conferência do recorte da API; não
+estão aprovadas só porque a tela esconde dados. Estado em [`pendencias-mvp.md`](./pendencias-mvp.md).
+O Hub exige 18 anos ou mais, inclusive para contas de outros produtos. "Aberta a oportunidades"
+continua só para a staff. Não há consentimento de recrutamento implícito ao publicar o perfil.
+
````
