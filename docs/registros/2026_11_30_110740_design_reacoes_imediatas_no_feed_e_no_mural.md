---
area: design
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/design-system/README.md]
commit_conferido: 8af54a1
---

# Reações imediatas no Feed e no Mural; Comentar na paleta das reações

## O que mudou

- `docs/design-system/README.md` alterado (+1 −1 linhas).

## Por quê

- A reação aparece no clique (useOptimistic) e só volta se a ação falhar;
  um segundo clique na mesma reação durante o envio é ignorado.
- O ícone de Comentar e o envio do comentário usam --reaction-accent, o roxo
  rosado dos ícones de reação.

## Specs atualizadas

- docs/design-system/README.md

## Diff original

Reconstruído de `git show 8af54a1`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/design-system/README.md b/docs/design-system/README.md
index 613806c..7fc86a0 100644
--- a/docs/design-system/README.md
+++ b/docs/design-system/README.md
@@ -20,7 +20,7 @@ Sistema visual do He4rt Hub, a plataforma que registra a trajetória dos membros
 - Recusar e devolver usam `danger-text` sobre `surface` com `border-strong`. Nunca botão vermelho sólido: a ação exige motivo, e o visual pede a mesma calma.
 - O tema escuro fica perto do preto: a página abaixo de #0D0D0D, os cards e a sidebar em #0D0D0D, texto #F2F2F2 e apoio #BFBFBF. A sidebar acompanha o tema: faixa `surface-2` com texto #0D0D0D no claro, #0D0D0D no escuro, separada da página por uma borda. O membro escolhe o tema no menu; sem escolha, vale o do sistema.
 - Na trajetória o roxo é a linha do membro e os nós; os ramos dos squads usam as cores de metrô (`lane-1` a `lane-5`). Avatares e o anel de foco ficam neutros.
-- No Feed e nas discussões de projeto do Fórum, azul orienta contexto, documentos e conversa; âmbar destaca a dúvida no Fórum e o marcador de uma publicação salva. Nas reações, verde significa “Isso me ajudou”, azul acompanha aprendizado e âmbar acompanha “Inspirador”. A cor fica nos ícones, links e fundos discretos; ícone e rótulo explicam o significado sem depender dela. Um projeto pessoal nunca recebe verde de aprovação ou validação.
+- No Feed e nas discussões de projeto do Fórum, azul orienta contexto e documentos; âmbar destaca a dúvida no Fórum e o marcador de uma publicação salva. As reações usam os ícones ilustrados, sem cor no botão; o ícone de Comentar e o envio do comentário usam `reaction-accent`, o roxo rosado desses ícones. A cor fica nos ícones, links e fundos discretos; ícone e rótulo explicam o significado sem depender dela. Um projeto pessoal nunca recebe verde de aprovação ou validação.
 
 ## Tipografia
 
````
