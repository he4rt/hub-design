---
area: metricas
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [PRODUCT_METRICS.md]
commit_conferido: 7ff9e26
---

# Quem segue, encerramento com a staff, Pedidos e Regras dos squads, telas refeitas e perfil só registra

## O que mudou

- `PRODUCT_METRICS.md` alterado (+14 −0 linhas).

## Por quê

- Capitão escolhe quem segue para o projeto novo; quem segue tem 3 dias para "Não vou continuar";
  quem não segue recebe retorno privado.
- Capitão pede o encerramento; a staff aprova ou recusa com motivo (novo pedido em 7 dias).
- Pedidos: fila única da staff. Regras dos squads: números no banco, só o super admin muda, com motivo.
- Troca de capitão encerra a participação do antigo; 13 eventos de métrica novos.
- Critérios de avaliação saem das telas; filtro do catálogo corrigido.
- Entregas (lista, pendente, aceita), candidaturas do capitão, convite, Mural e FAQ refeitos.
- HelpPopover e regra de texto curto no AGENTS.md e no design system.
- Conquistas seguem a origem, sem botão de ocultar; perfil só registra; Showcase com
  "Não mostrar no perfil"; experiência do validador nasce pública.

## Specs atualizadas

- PRODUCT_METRICS.md

## Diff original

Reconstruído de `git show 7ff9e26`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/PRODUCT_METRICS.md b/PRODUCT_METRICS.md
index 917c1af..0463579 100644
--- a/PRODUCT_METRICS.md
+++ b/PRODUCT_METRICS.md
@@ -85,6 +85,20 @@ XP é reconhecimento no perfil. Não libera acesso, não aparece em ranking e n
 | squad_joined                    | Membro entra em um squad                              |
 | delivery_accepted               | Entrega aceita no squad                               |
 | delivery_returned               | Entrega devolvida pelo capitão                        |
+| squad_created                   | Staff cria um squad                                   |
+| squad_application_withdrawn     | Membro desiste da candidatura ou do lugar reservado   |
+| squad_leave_announced           | Membro ou capitão avisa a saída do squad              |
+| squad_left                      | Saída efetiva, no dia avisado                         |
+| squad_project_end_requested     | Capitão pede à staff o encerramento do projeto        |
+| squad_project_end_approved      | Staff aprova o pedido de encerramento                 |
+| squad_project_end_refused       | Staff recusa o pedido de encerramento, com motivo     |
+| squad_project_closed            | Projeto encerrado, por pedido aprovado ou pela staff  |
+| squad_captain_changed           | Staff aloca capitão ou super admin troca, com motivo  |
+| squad_member_removed            | Super admin tira um membro, com motivo                |
+| squad_member_reassigned         | Super admin realoca um membro, com motivo             |
+| squad_project_members_carried   | Capitão cria o projeto e escolhe quem segue           |
+| squad_continuation_declined     | Quem seguiu diz "Não vou continuar" em 3 dias         |
+| squad_rule_updated              | Super admin muda uma regra dos squads, com motivo     |
 | validator_application_submitted | Pedido de habilitação de validador enviado            |
 | validator_application_decided   | Staff aprova ou recusa um pedido de habilitação       |
 | validation_requested            | Pedido de validação criado                            |
````
