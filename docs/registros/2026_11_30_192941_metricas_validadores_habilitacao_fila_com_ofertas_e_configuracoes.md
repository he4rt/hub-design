---
area: metricas
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [PRODUCT_METRICS.md]
commit_conferido: a0576cb
---

# Validadores: habilitação, fila com ofertas e configurações do validador

## O que mudou

- `PRODUCT_METRICS.md` alterado (+6 −2 linhas).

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

- PRODUCT_METRICS.md

## Diff original

Reconstruído de `git show a0576cb`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/PRODUCT_METRICS.md b/PRODUCT_METRICS.md
index bda3b68..846c831 100644
--- a/PRODUCT_METRICS.md
+++ b/PRODUCT_METRICS.md
@@ -88,9 +88,13 @@ XP é reconhecimento no perfil. Não libera acesso, não aparece em ranking e n
 | validator_application_submitted | Pedido de habilitação de validador enviado            |
 | validator_application_decided   | Staff aprova ou recusa um pedido de habilitação       |
 | validation_requested            | Pedido de validação criado                            |
-| validation_assigned             | Validação distribuída a um validador                  |
+| validation_assigned             | Pedido oferecido a um validador                       |
+| validation_offer_accepted       | Validador aceita uma oferta                           |
+| validation_offer_declined       | Validador recusa uma oferta, com o motivo             |
+| validation_request_expired      | Oferta ou prazo de registro expira                    |
 | validation_conflict_declared    | Validador devolve um pedido por conflito de interesse |
-| validation_review_decided       | Staff aprova ou devolve uma validação em revisão      |
+| validator_pause_requested       | Validador pede pausa                                  |
+| validator_exit_requested        | Validador pede para sair do time                      |
 | validation_recorded             | Validação registrada                                  |
 | validation_published            | Membro publica uma validação no perfil                |
 | validation_unpublished          | Membro despublica uma validação                       |
````
