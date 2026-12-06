---
area: metricas
tipo: Correção da spec
orb: Reconstruído do git log (autor do commit: Amp)
specs: [PRODUCT_METRICS.md]
commit_conferido: 210f1be
---

# PRODUCT.md e PRODUCT_METRICS.md voltam ao texto anterior

## O que mudou

- `PRODUCT_METRICS.md` alterado (+1 −15 linhas).

## Por quê

As mudanças nesses dois arquivos esperam a aprovação do time. Ficam no
documento de decisões até lá.

## Specs atualizadas

- PRODUCT_METRICS.md

## Diff original

Reconstruído de `git show 210f1be`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/PRODUCT_METRICS.md b/PRODUCT_METRICS.md
index 0463579..9a2646c 100644
--- a/PRODUCT_METRICS.md
+++ b/PRODUCT_METRICS.md
@@ -79,26 +79,12 @@ XP é reconhecimento no perfil. Não libera acesso, não aparece em ranking e n
 | trajectory_record_added         | Registro novo na trajetória                           |
 | squad_test_submitted            | Pull request do teste de entrada aberto               |
 | squad_test_approved             | Pull request do teste de entrada merged pela staff    |
-| squad_project_created           | Projeto de squad criado pela staff ou pelo capitão    |
+| squad_project_created           | Projeto de squad criado pela staff                    |
 | squad_application_submitted     | Candidatura enviada a um projeto                      |
 | squad_application_decided       | Capitão aceita ou recusa uma candidatura              |
 | squad_joined                    | Membro entra em um squad                              |
 | delivery_accepted               | Entrega aceita no squad                               |
 | delivery_returned               | Entrega devolvida pelo capitão                        |
-| squad_created                   | Staff cria um squad                                   |
-| squad_application_withdrawn     | Membro desiste da candidatura ou do lugar reservado   |
-| squad_leave_announced           | Membro ou capitão avisa a saída do squad              |
-| squad_left                      | Saída efetiva, no dia avisado                         |
-| squad_project_end_requested     | Capitão pede à staff o encerramento do projeto        |
-| squad_project_end_approved      | Staff aprova o pedido de encerramento                 |
-| squad_project_end_refused       | Staff recusa o pedido de encerramento, com motivo     |
-| squad_project_closed            | Projeto encerrado, por pedido aprovado ou pela staff  |
-| squad_captain_changed           | Staff aloca capitão ou super admin troca, com motivo  |
-| squad_member_removed            | Super admin tira um membro, com motivo                |
-| squad_member_reassigned         | Super admin realoca um membro, com motivo             |
-| squad_project_members_carried   | Capitão cria o projeto e escolhe quem segue           |
-| squad_continuation_declined     | Quem seguiu diz "Não vou continuar" em 3 dias         |
-| squad_rule_updated              | Super admin muda uma regra dos squads, com motivo     |
 | validator_application_submitted | Pedido de habilitação de validador enviado            |
 | validator_application_decided   | Staff aprova ou recusa um pedido de habilitação       |
 | validation_requested            | Pedido de validação criado                            |
````
