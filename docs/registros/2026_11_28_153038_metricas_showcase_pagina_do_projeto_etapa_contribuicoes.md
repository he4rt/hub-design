---
area: metricas
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [PRODUCT_METRICS.md]
commit_conferido: 1f81f7b
---

# Showcase: página do projeto, etapa Contribuições

## O que mudou

- `PRODUCT_METRICS.md` alterado (+2 −0 linhas).

## Por quê

A conversa do projeto, do retorno mais novo ao mais antigo: filtros por
pergunta com contagem (zero em amarelo) guardados na URL, "Sobre: assunto"
no retorno que cita uma pergunta, "Útil" que alterna e conta sem reordenar,
e respostas em ramo com a etiqueta "Quem publicou". Estados vazios para o
projeto sem retornos e para a pergunta que ninguém respondeu.

Ações de retorno, resposta e "Útil", com os eventos de métrica.

## Specs atualizadas

- PRODUCT_METRICS.md

## Diff original

Reconstruído de `git show 1f81f7b`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/PRODUCT_METRICS.md b/PRODUCT_METRICS.md
index 2682f84..98a40a3 100644
--- a/PRODUCT_METRICS.md
+++ b/PRODUCT_METRICS.md
@@ -110,6 +110,8 @@ XP é reconhecimento no perfil. Não libera acesso, não aparece em ranking e n
 | discussion_replied             | Resposta publicada em uma discussão do Fórum          |
 | showcase_draft_started         | Membro escolhe a área e começa a apresentar um projeto no Showcase |
 | showcase_project_published     | Projeto publicado no Showcase, com área e número de perguntas de ajuda |
+| showcase_feedback_published    | Retorno publicado num projeto do Showcase, com o número de perguntas que ele cita |
+| showcase_feedback_replied      | Resposta a um retorno do Showcase                                  |
 | skill_matrix_updated           | Membro salva uma etapa da Matriz (áreas, hoje ou meta) |
 | skill_matrix_completed         | Membro conclui a Matriz com o nível de hoje e a meta de 6 meses |
 | skill_matrix_plan_updated      | Membro escolhe o prazo da próxima reavaliação ou do próximo nível na Matriz |
````
