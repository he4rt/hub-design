---
area: conquistas
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/achievements/spec.md]
commit_conferido: 9f637cf
---

# Landing: squads, validação no "Como funciona", Mural e termos de uso

## O que mudou

- `docs/achievements/spec.md` alterado (+3 −3 linhas).

## Por quê

- Landing com seções separadas, squads com destaque do squad, "Ver todos
  os squads" e o Mural com trechos dos avisos.
- Página pública /squads com todos os squads, inclusive os inativos.
- Página do squad para visitante: sem critérios, piso, passos e histórico;
  pessoas só com perfil publicado; lugares livres em chip.
- Termos de uso e aviso de dados de uso em tom institucional, com aceite
  no cadastro e o código de conduta da He4rt.
- "Diário" vira Feed nos textos e nas conquistas.

## Specs atualizadas

- docs/achievements/spec.md

## Diff original

Reconstruído de `git show 9f637cf`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/achievements/spec.md b/docs/achievements/spec.md
index 826ab8e..0daf3e0 100644
--- a/docs/achievements/spec.md
+++ b/docs/achievements/spec.md
@@ -93,15 +93,15 @@ Nenhuma conta para o acesso: publicar é participação, não competência.
 
 | # | Chave | Conquista | Como desbloqueia | Evento | Etapa | Acesso | Privada |
 | --- | --- | --- | --- | --- | --- | --- | --- |
-| 24 | `dear-diary` | Querido diário | Primeira publicação | `feed_post_created` | F | Não |  |
+| 24 | `dear-diary` | Primeira publicação | Primeira publicação | `feed_post_created` | F | Não |  |
 | 25 | `shared-learning` | Compartilhou o que aprendeu | Primeira publicação compartilhada no Feed | `feed_post_created` | F | Não |  |
 | 26 | `on-display` | Na vitrine | Primeira publicação mostrada no perfil público | `feed_post_visibility_changed` | F | Não |  |
 | 27 | `linked-to-trajectory` | Ligado à trajetória | Publicação ligada a um registro de aprendizagem | `feed_post_created` | F | Não |  |
 | 28 | `after-class` | Depois da aula | Publicação ligada a um curso da Basement | `feed_post_created` | F | Não |  |
 | 29 | `applied-in-squad` | Aplicado no squad | Publicação ligada a uma entrega aceita | `feed_post_created` | 2 | Não |  |
 | 30 | `seven-posts` | Sete publicações | 7 publicações (exemplo do Daniel) | `feed_post_created` | F | Não |  |
-| 31 | `seven-weeks-diary` | Sete semanas de diário | Publicou em 7 semanas diferentes | Derivado | F | Não |  |
-| 32 | `six-months-diary` | Seis meses de diário | Publicou em 6 meses diferentes | Derivado | F | Não |  |
+| 31 | `seven-weeks-diary` | Sete semanas publicando | Publicou em 7 semanas diferentes | Derivado | F | Não |  |
+| 32 | `six-months-diary` | Seis meses publicando | Publicou em 6 meses diferentes | Derivado | F | Não |  |
 | 33 | `what-i-dont-know` | O que ainda não sei | Publicação com o campo "o que ainda não sei" | `feed_post_created` | D | Não |  |
 
 A 30 premia volume. Ela entra, mas o perfil nunca mostra quantas publicações o membro tem.
````
