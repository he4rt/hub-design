---
area: metricas
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [PRODUCT_METRICS.md]
commit_conferido: e6b33b6
---

# Matriz: autoavaliação de habilidades no app (teste)

## O que mudou

- `PRODUCT_METRICS.md` alterado (+3 −0 linhas).

## Por quê

Nova funcionalidade provisória em /app/matriz, com o item "Matriz" e a
etiqueta "teste" na navegação lateral e no "Mais" do celular.

- Área e nível: uma área entre Front-end, Back-end, Cybersegurança e QA,
  e a senioridade de Júnior 1 a Sênior.
- Hoje: nota de 1 a 10 em 5 habilidades técnicas da área e 5
  interpessoais, em cards que recolhem, com a frase guia de cada nível,
  o radar e o grau de força de cada grupo.
- Meta (6 meses): 3 prioridades técnicas e 3 interpessoais, com o nível
  que o membro quer alcançar e a evolução prevista no radar.
- Página final: hoje e meta, força do perfil, os 6 focos, as habilidades
  por grupo, o prazo da próxima reavaliação e o do próximo nível.

Modelo em skill_matrices e skill_matrix_skills, com migração aditiva;
ações panel-app.skill-matrix.update e panel-app.skill-matrix.plan.update;
só o próprio membro lê a sua matriz.

## Specs atualizadas

- PRODUCT_METRICS.md

## Diff original

Reconstruído de `git show e6b33b6`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/PRODUCT_METRICS.md b/PRODUCT_METRICS.md
index 64d1eea..2682f84 100644
--- a/PRODUCT_METRICS.md
+++ b/PRODUCT_METRICS.md
@@ -110,6 +110,9 @@ XP é reconhecimento no perfil. Não libera acesso, não aparece em ranking e n
 | discussion_replied             | Resposta publicada em uma discussão do Fórum          |
 | showcase_draft_started         | Membro escolhe a área e começa a apresentar um projeto no Showcase |
 | showcase_project_published     | Projeto publicado no Showcase, com área e número de perguntas de ajuda |
+| skill_matrix_updated           | Membro salva uma etapa da Matriz (áreas, hoje ou meta) |
+| skill_matrix_completed         | Membro conclui a Matriz com o nível de hoje e a meta de 6 meses |
+| skill_matrix_plan_updated      | Membro escolhe o prazo da próxima reavaliação ou do próximo nível na Matriz |
 | job_viewed                      | Vaga aberta por membro elegível                       |
 | job_applied                     | Candidatura enviada com consentimento                 |
 
````
