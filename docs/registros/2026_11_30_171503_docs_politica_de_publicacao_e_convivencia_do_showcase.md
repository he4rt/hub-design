---
area: docs
tipo: Correção da spec
orb: Reconstruído do git log (autor do commit: Amp)
specs: [AGENTS.md]
commit_conferido: 49c17ef
---

# docs: política de publicação e convivência do Showcase

## O que mudou

- `AGENTS.md` alterado (+2 −2 linhas).

## Por quê

O commit `49c17ef` não traz justificativa além do título.

## Specs atualizadas

- AGENTS.md

## Diff original

Reconstruído de `git show 49c17ef`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/AGENTS.md b/AGENTS.md
index 2b58d01..f81b405 100644
--- a/AGENTS.md
+++ b/AGENTS.md
@@ -121,8 +121,8 @@ membro nas laterais; não há feature `home`.
 O perfil público é um só, em `/members/:username` (`landing/community/profiles`): lê a identidade do
 `User` e os registros da trajetória, com recorte por quem lê (dono, membro, visitante). O que o perfil e
 a home dividem (trajetória, visibilidade, datas, evidências) fica em `src/lib`. Squads e validação
-seguem `docs/squads.md` e `docs/validation.md`; conquistas e jornada são calculadas em
-`src/mocks/achievements.ts`, nunca semeadas.
+seguem `docs/squads.md` e `docs/validation.md`, e o Showcase segue `docs/showcase.md`; conquistas e
+jornada são calculadas em `src/mocks/achievements.ts`, nunca semeadas.
 
 - Ao planejar uma feature nova, sugira o grupo e diga por quê. Quando nenhum grupo serve, sugira um novo
   e pergunte antes de criar.
````
