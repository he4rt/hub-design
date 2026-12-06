---
area: metricas
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [PRODUCT_METRICS.md]
commit_conferido: 2505221
---

# feat: simplify feed and move project help to forum

## O que mudou

- `PRODUCT_METRICS.md` alterado (+5 −0 linhas).

## Por quê

Add light and dark themes, refine publication interactions and showcase personal
projects with compact GitHub previews. Keep project questions and repository
context in forum discussions, preserving existing conversations and privacy.
Upgrade existing SQLite databases without resetting their data.

## Specs atualizadas

- PRODUCT_METRICS.md

## Diff original

Reconstruído de `git show 2505221`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/PRODUCT_METRICS.md b/PRODUCT_METRICS.md
index 7412730..bc6ecb4 100644
--- a/PRODUCT_METRICS.md
+++ b/PRODUCT_METRICS.md
@@ -96,6 +96,11 @@ XP é reconhecimento no perfil. Não libera acesso, não aparece em ranking e n
 | validation_unpublished          | Membro despublica uma validação                       |
 | validation_contested            | Contestação aberta sobre uma validação                |
 | feed_post_created               | Publicação no diário de aprendizado                   |
+| feed_project_published          | Projeto pessoal divulgado no Feed                    |
+| feed_project_updated            | Autor atualiza o texto do projeto pessoal             |
+| feed_project_read_failed        | Leitura do repositório falha ao preparar a publicação  |
+| discussion_created             | Discussão aberta no Fórum, com categoria e tipo de contexto |
+| discussion_replied             | Resposta publicada em uma discussão do Fórum          |
 | job_viewed                      | Vaga aberta por membro elegível                       |
 | job_applied                     | Candidatura enviada com consentimento                 |
 
````
