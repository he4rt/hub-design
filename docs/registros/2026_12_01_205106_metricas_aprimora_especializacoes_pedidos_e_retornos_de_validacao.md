---
area: metricas
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [PRODUCT_METRICS.md]
commit_conferido: c1ac66c
---

# Aprimora especializações, pedidos e retornos de validação

## O que mudou

- `PRODUCT_METRICS.md` alterado (+1 −0 linhas).

## Por quê

Inclui acompanhamento de especialização, saída e suspensão do validador, histórico de avaliações e pedidos com contribuição, área e foco. Preserva dados legados e apresenta retornos em cards recolhíveis com um único status no cabeçalho.

## Specs atualizadas

- PRODUCT_METRICS.md

## Diff original

Reconstruído de `git show c1ac66c`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/PRODUCT_METRICS.md b/PRODUCT_METRICS.md
index 846c831..9a2646c 100644
--- a/PRODUCT_METRICS.md
+++ b/PRODUCT_METRICS.md
@@ -95,6 +95,7 @@ XP é reconhecimento no perfil. Não libera acesso, não aparece em ranking e n
 | validation_conflict_declared    | Validador devolve um pedido por conflito de interesse |
 | validator_pause_requested       | Validador pede pausa                                  |
 | validator_exit_requested        | Validador pede para sair do time                      |
+| validator_area_change_requested | Validador solicita uma especialização adicional       |
 | validation_recorded             | Validação registrada                                  |
 | validation_published            | Membro publica uma validação no perfil                |
 | validation_unpublished          | Membro despublica uma validação                       |
````
