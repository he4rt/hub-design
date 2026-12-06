---
area: metricas
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [PRODUCT_METRICS.md]
commit_conferido: 980b4f3
---

# Mural da He4rt: POC B contextual, destaques do dia e reações novas

## O que mudou

- `PRODUCT_METRICS.md` alterado (+7 −0 linhas).

## Por quê

- Mural em /app/mural com histórico, filtros por tipo, "Destaques do dia",
  agenda no calendário, leitura e notificações por tipo.
- Feed B: comunicado fixado com reações, coluna "Próximos encontros" e
  "Completar perfil" de volta na sidebar.
- Reações com os ícones novos: Inspirador, Aprendi, Apoio e Gostei no Feed;
  Hype, Uau! e Conquista no Mural. Migração converte as reações gravadas.
- Correções da auditoria no Showcase e no Mural (abas, alvos de toque) e
  na capa e foto do perfil.

## Specs atualizadas

- PRODUCT_METRICS.md

## Diff original

Reconstruído de `git show 980b4f3`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/PRODUCT_METRICS.md b/PRODUCT_METRICS.md
index 8bb00c8..64d1eea 100644
--- a/PRODUCT_METRICS.md
+++ b/PRODUCT_METRICS.md
@@ -99,6 +99,13 @@ XP é reconhecimento no perfil. Não libera acesso, não aparece em ranking e n
 | feed_project_published          | Projeto pessoal divulgado no Feed                    |
 | feed_project_updated            | Autor atualiza o texto do projeto pessoal             |
 | feed_project_read_failed        | Leitura do repositório falha ao preparar a publicação  |
+| mural_viewed                    | Membro abre o mural; limpa o ponto de posts não vistos |
+| mural_post_published            | Staff publica ou agenda, com tipo e indicador de agendamento; não comprova entrega de notificação |
+| mural_post_updated              | Staff edita, preservando a versão anterior            |
+| mural_post_unpublished          | Staff retira o post da leitura pública                |
+| mural_post_pinned               | Staff fixa ou desafixa um comunicado                  |
+| mural_reaction_toggled          | Membro marca ou desmarca uma reação, sem ranking      |
+| mural_event_added_to_calendar   | Membro escolhe um app de agenda; não comprova que salvou nele |
 | discussion_created             | Discussão aberta no Fórum, com categoria e tipo de contexto |
 | discussion_replied             | Resposta publicada em uma discussão do Fórum          |
 | showcase_draft_started         | Membro escolhe a área e começa a apresentar um projeto no Showcase |
````
