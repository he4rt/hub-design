---
area: docs
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [AGENTS.md]
commit_conferido: e1f22b0
---

# feat: make the feed the home of the hub

## O que mudou

- `AGENTS.md` alterado (+3 −0 linhas).

## Por quê

The Feed is now /app: the member's profile preview on the left, the
learning diary in the middle and the trajectory with the blocks of the
member's moment on the right. /app/feed redirects home and the old
dashboard is gone.

- Four learning reactions, with a per-post switch for who sees counts.
- Study tracks ("trilhas") group a member's publications by theme and
  filter the trajectory on the public profile.
- Members save others' publications and read them in "Salvos".

## Specs atualizadas

- AGENTS.md

## Diff original

Reconstruído de `git show e1f22b0`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/AGENTS.md b/AGENTS.md
index 5882832..12b70a2 100644
--- a/AGENTS.md
+++ b/AGENTS.md
@@ -81,6 +81,9 @@ Laravel (`src/Features/<Group>/<Feature>/`):
 | `panel-app`   | `account` | `settings`, `two-factor-setup`             |
 | `panel-app`   | `community` | `feed`, `discussions`                    |
 
+No `panel-app`, a home (`/app`) é o Feed (`community/feed`), com o perfil e os blocos do momento do
+membro nas laterais; não há feature `home`.
+
 - Ao planejar uma feature nova, sugira o grupo e diga por quê. Quando nenhum grupo serve, sugira um novo
   e pergunte antes de criar.
 - Um grupo é um agrupamento estável, não o título da seção no menu. Não mova a feature quando só o
````
