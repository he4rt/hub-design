---
area: design
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/design-system/estados.md]
commit_conferido: 0d9f94f
---

# Squads: página pública com funções e janela, e candidatura por critério

## O que mudou

- `docs/design-system/estados.md` alterado (+5 −0 linhas).

## Por quê

A página do squad mostra o projeto atual, os lugares livres por função, os
critérios de cada função, o piso da staff e o estado da janela de candidatura
(Em breve, Abertas, Fecham hoje, Encerradas, Pausadas). O projeto atual leva
para a página do squad; a página do projeto fica para projetos encerrados.

A candidatura pede o código de conduta, a função principal, a segunda opção e,
em cada critério, uma evidência ou "Ainda não tenho". Função sem lugar livre não
aceita candidatura. O capitão vê as evidências por critério. Projetos sem
funções continuam com as perguntas.

## Specs atualizadas

- docs/design-system/estados.md

## Diff original

Reconstruído de `git show 0d9f94f`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/design-system/estados.md b/docs/design-system/estados.md
index 0db9e5e..6de0472 100644
--- a/docs/design-system/estados.md
+++ b/docs/design-system/estados.md
@@ -39,6 +39,11 @@ Mapa dos estados do domínio para a família semântica de cor. Um estado nunca
 | abertas | candidatura do mural | success | Abertas |
 | fecham hoje | candidatura do mural | warning | Fecham hoje |
 | encerradas | candidatura do mural | neutral | Encerradas |
+| em breve | janela de candidatura do projeto | neutral | Em breve |
+| abertas | janela de candidatura do projeto | success | Abertas |
+| fecham hoje | janela de candidatura do projeto | warning | Fecham hoje |
+| encerradas | janela de candidatura do projeto | neutral | Encerradas |
+| pausadas | janela de candidatura do projeto (squad sem capitão; o motivo não aparece) | neutral | Pausadas |
 | rascunho | post do mural (só a staff vê) | neutral | Rascunho |
 | agendado | post do mural (só a staff vê) | info | Agendado |
 | despublicado | post do mural (só a staff vê) | neutral | Despublicado |
````
