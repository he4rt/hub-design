---
area: docs
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [AGENTS.md]
commit_conferido: 96c0931
---

# feat: add the learning diary feed

## O que mudou

- `AGENTS.md` alterado (+1 −0 linhas).

## Por quê

Feed at /app/feed with the community diary and the member's own
publications, ten at a time, and Nova publicação at /app/feed/new with
what was learned, how it was applied and how much it got the member closer
to the objective. Automatic moderation blocks offensive text, sharing on
the Feed is on by default and showing on the public profile is off.
Authors change where a publication shows or delete it; deleted ones stay
stored for moderation. Every publication is a trajectory record.

## Specs atualizadas

- AGENTS.md

## Diff original

Reconstruído de `git show 96c0931`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/AGENTS.md b/AGENTS.md
index f7bcf60..5882832 100644
--- a/AGENTS.md
+++ b/AGENTS.md
@@ -79,6 +79,7 @@ Laravel (`src/Features/<Group>/<Feature>/`):
 | `panel-admin` | `system`  | `activity`, `mails`, `settings`, `docs`    |
 | `panel-admin` | `account` | `profile`                                  |
 | `panel-app`   | `account` | `settings`, `two-factor-setup`             |
+| `panel-app`   | `community` | `feed`, `discussions`                    |
 
 - Ao planejar uma feature nova, sugira o grupo e diga por quê. Quando nenhum grupo serve, sugira um novo
   e pergunte antes de criar.
````
