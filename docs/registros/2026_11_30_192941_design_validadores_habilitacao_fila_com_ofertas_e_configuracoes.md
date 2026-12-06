---
area: design
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/design-system/estados.md]
commit_conferido: a0576cb
---

# Validadores: habilitação, fila com ofertas e configurações do validador

## O que mudou

- `docs/design-system/estados.md` alterado (+9 −2 linhas).

## Por quê

- Habilitação: página do programa antes do formulário; especialização
  principal e secundária; orientação com medidor de resposta; referências e
  certificações; modal de envio e status do pedido (em análise, recusado com
  motivo, justificativa, o que melhorar e contagem para pedir de novo,
  aprovado com boas-vindas). A recusa da staff no admin traz os mesmos campos.
- Fila: o pedido é oferecido ao validador, que lê no painel lateral antes de
  aceitar ou recusar com motivo; a recusa devolve o pedido à fila e ele não
  volta ao mesmo validador. Listas separadas de pedidos na fila e aceitos para
  validar, com o prazo de registro.
- Configurações do validador: áreas entre as aprovadas, pausa e saída do time
  pedidas com motivo e aprovadas pela staff, com o status do pedido.
- Modelo, schema, leitura e gravação atualizados juntos; docs/validation.md e
  PRODUCT.md descrevem o fluxo.

## Specs atualizadas

- docs/design-system/estados.md

## Diff original

Reconstruído de `git show a0576cb`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/design-system/estados.md b/docs/design-system/estados.md
index 88c281a..0db9e5e 100644
--- a/docs/design-system/estados.md
+++ b/docs/design-system/estados.md
@@ -16,11 +16,18 @@ Mapa dos estados do domínio para a família semântica de cor. Um estado nunca
 | `declined` | candidatura | neutral | Recusada com retorno |
 | devolvida | entrega | warning | Devolvida |
 | `queued` | pedido de validação | neutral | Na fila |
-| `assigned` | pedido de validação | info | Atribuído a um validador |
-| `in-review` | validação | warning | Em revisão do admin |
+| `offered` | pedido de validação | info | Oferecido a um validador |
+| `assigned` | pedido de validação | info | Com um validador |
 | `recorded` | validação | success | Registrada |
+| ativo | validador | success | Ativo |
+| pausa pedida | validador | warning | Pausa em análise |
+| pausado | validador | neutral | Pausado |
+| saída pedida | validador | warning | Saída em análise |
 | evidência insuficiente | validação | neutral | Evidência insuficiente |
 | contestação aberta | validação | warning | Revisão em andamento |
+| não lida | validação recebida | info | Nova |
+| privada | validação recebida | neutral | Privada |
+| publicada | validação recebida | success | Publicada no perfil |
 | Técnica / Não técnica | item do board | brand-tint / neutral | Técnica · Não técnica |
 | competência | critério de avaliação | brand-tint | nome da competência |
 | `unavailable` | repositório de projeto pessoal | neutral | Repositório indisponível |
````
