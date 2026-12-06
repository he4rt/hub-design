---
area: docs
tipo: Correção da spec
orb: Reconstruído do git log (autor do commit: Daniel Reis)
specs: [AGENTS.md]
commit_conferido: 05816bc
---

# docs: require Dandan and 7K as co-authors on every commit

## O que mudou

- `AGENTS.md` alterado (+12 −0 linhas).

Seções novas ou renomeadas:

- Commits

## Por quê

O commit `05816bc` não traz justificativa além do título.

## Specs atualizadas

- AGENTS.md

## Diff original

Reconstruído de `git show 05816bc`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/AGENTS.md b/AGENTS.md
index 1109ec3..f7bcf60 100644
--- a/AGENTS.md
+++ b/AGENTS.md
@@ -218,3 +218,15 @@ useDebugActions('Usuários', [
 - Use as ações de debug para passar por cada estado: vazio, erro, carregando (latência de 3000ms) e
   com muitos dados.
 - Abra, selecione, feche e abra de novo cada overlay que você mudou, com teclado e com toque.
+
+## Commits
+
+Todo commit termina com os dois co-autores, nesta ordem, depois de uma linha em branco:
+
+```text
+Co-authored-by: Dandan <d.mariano.costa@gmail.com>
+Co-authored-by: 7K <zthetr7k@gmail.com>
+```
+
+Não deixe no commit trailers de ferramenta, como `Amp-Thread-ID` ou `Co-Authored-By` de um modelo.
+Quando a ferramenta acrescenta um sozinho, remova antes do push.
````
