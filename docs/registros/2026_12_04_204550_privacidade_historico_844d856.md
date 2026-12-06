---
area: privacidade
tipo: Correção da spec
orb: Backend relacional com autenticação
specs: [docs/privacidade.md]
commit_conferido: 844d856618db1d0781bb7b83f5c5d9ce78c0e217
---

# Senha em Configurações: trocar a senha e criar uma em conta só com login social

## O que mudou

O commit publicou a versão de `docs/privacidade.md` identificada pelo patch integral abaixo. Adições, exclusões, decisões e pendências estão preservadas literalmente, inclusive textos depois corrigidos. A spec já existia nesta data; este arquivo apenas reconstrói seu registro.

## Por quê

Reconstrução histórica a partir do Git, sem atribuir uma nova decisão ao time. O timestamp do nome é a data de autoria real (`%ad`) do commit, convertida para Brasília: 2026-12-04T20:45:50-03:00. A data de commit (`%cI`) é 2026-12-04T23:45:50Z; não substitui a data de autoria nem a data de uma reunião. A reconstrução foi feita em 2026-12-06.

Fonte: [`844d856`](https://github.com/he4rt/hub-design/commit/844d856618db1d0781bb7b83f5c5d9ce78c0e217). O conteúdo abaixo retrata aquela revisão, não garante que a regra histórica continue vigente; o estado atual está nas specs.

## Specs atualizadas

- `docs/privacidade.md`

## Evidência preservada

````diff
diff --git a/docs/privacidade.md b/docs/privacidade.md
index a0bf3fb..8afb300 100644
--- a/docs/privacidade.md
+++ b/docs/privacidade.md
@@ -81,0 +82 @@ mostra "Este perfil é privado" a quem não é o dono. O dono confere o recorte
+| Se a conta tem senha (`hasPassword`) | Sim | Não | Não | Sim |
````
