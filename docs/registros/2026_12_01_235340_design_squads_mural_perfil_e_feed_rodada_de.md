---
area: design
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/design-system/estados.md]
commit_conferido: fb0aeb4
---

# Squads, Mural, perfil e Feed: rodada de ajustes da landing

## O que mudou

- `docs/design-system/estados.md` alterado (+1 −1 linhas).

## Por quê

- Página pública do squad: faixa do topo com os quadradinhos da landing,
  seções sem cards, card lateral de candidatura e histórico público com
  links para os perfis publicados.
- Meu squad no padrão da página pública: board em largura total, entregas,
  critérios e histórico à esquerda, projeto e ações fixos à direita.
- Showcase: caixa "Divulgar também no Feed" ao publicar; o Feed mostra o
  card do projeto com link, e os retornos ficam no Showcase.
- Graphs: o ramo do squad nasce da linha do membro em degradê, na landing
  e na trajetória do perfil.
- Mural: destaques do dia com borda roxa, linha do tempo única, ícones das
  redes e convite do WhatsApp configurável no admin.
- Perfil: aba Showcase no lugar do Fórum; Publicações mostra só o que a
  pessoa escolheu mostrar. "Aproximou do objetivo" só a autora vê.

## Specs atualizadas

- docs/design-system/estados.md

## Diff original

Reconstruído de `git show fb0aeb4`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/design-system/estados.md b/docs/design-system/estados.md
index 6de0472..b59ee0b 100644
--- a/docs/design-system/estados.md
+++ b/docs/design-system/estados.md
@@ -34,7 +34,7 @@ Mapa dos estados do domínio para a família semântica de cor. Um estado nunca
 | em breve | evento do mural | neutral | Em breve |
 | hoje | evento do mural | info | Hoje |
 | ao vivo | evento do mural | success | Ao vivo |
-| aconteceu | evento do mural | neutral | Aconteceu |
+| encerrado | evento do mural | neutral | Encerrado |
 | em breve | candidatura do mural | neutral | Em breve |
 | abertas | candidatura do mural | success | Abertas |
 | fecham hoje | candidatura do mural | warning | Fecham hoje |
````
