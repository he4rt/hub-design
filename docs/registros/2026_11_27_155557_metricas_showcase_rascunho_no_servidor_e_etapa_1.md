---
area: metricas
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [PRODUCT_METRICS.md]
commit_conferido: b050d72
---

# Showcase: rascunho no servidor e etapa 1 de Apresentar um projeto

## O que mudou

- `PRODUCT_METRICS.md` alterado (+2 −0 linhas).

## Por quê

/app/showcase/new abre com o caminho, o stepper das quatro etapas e a escolha
da área em cards com as ilustrações (cores dos tokens). Continuar cria o
rascunho do membro no servidor, ou muda a área do que ele já tem.

O ShowcaseProject passa a ser também o rascunho: publishedAt nulo, slug só na
publicação, um por membro e visível só ao autor. Ganha os campos do formulário
(link, tipo, fonte, área própria, ferramentas, imagens, artigo, sobre).

## Specs atualizadas

- PRODUCT_METRICS.md

## Diff original

Reconstruído de `git show b050d72`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/PRODUCT_METRICS.md b/PRODUCT_METRICS.md
index bc6ecb4..8bb00c8 100644
--- a/PRODUCT_METRICS.md
+++ b/PRODUCT_METRICS.md
@@ -101,6 +101,8 @@ XP é reconhecimento no perfil. Não libera acesso, não aparece em ranking e n
 | feed_project_read_failed        | Leitura do repositório falha ao preparar a publicação  |
 | discussion_created             | Discussão aberta no Fórum, com categoria e tipo de contexto |
 | discussion_replied             | Resposta publicada em uma discussão do Fórum          |
+| showcase_draft_started         | Membro escolhe a área e começa a apresentar um projeto no Showcase |
+| showcase_project_published     | Projeto publicado no Showcase, com área e número de perguntas de ajuda |
 | job_viewed                      | Vaga aberta por membro elegível                       |
 | job_applied                     | Candidatura enviada com consentimento                 |
 
````
