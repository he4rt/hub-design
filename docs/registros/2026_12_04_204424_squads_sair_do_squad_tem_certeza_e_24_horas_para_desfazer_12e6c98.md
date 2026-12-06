---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: 12e6c9886fac6e5a484bb7616b0aa8375a877189
data_autoria: 2026-12-04T20:44:24-03:00
---

# Sair do squad: Tem certeza? e 24 horas para desfazer

## O que mudou

Reconstrução do commit [12e6c98](https://github.com/he4rt/hub-design/commit/12e6c9886fac6e5a484bb7616b0aa8375a877189).
O diff original abaixo preserva integralmente as inclusões, remoções, limites, exemplos e notas das specs desta orb nesse commit.
O timestamp do nome é a data de autoria do Git (`%aI`/`%ad`) convertida para Brasília (`America/Sao_Paulo`), não a data desta reconstrução nem a do merge.

## Por quê

Preservar a sequência verificável da documentação anterior ao modelo de registros.
O título reproduz a mensagem original; este registro não atribui nova aprovação a uma regra histórica.
Regras substituídas ou hipóteses do diff são histórico, não contrato atual. O estado vigente está nas specs.

## Specs atualizadas

- `docs/squads.md`

## Alteração original preservada

````diff
diff --git a/docs/squads.md b/docs/squads.md
index 4f5ed05..0cefb8c 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -72,9 +72,11 @@ não responderam). Este documento as incorpora assim:
 - **Staff** é quem acessa o painel admin: os papéis `admin` e `super-admin`. Hoje `User.role` só tem
   `admin` e `member`; o papel `super-admin` é novo.
 - ~~Um membro pode estar em mais de um squad ao mesmo tempo.~~ Substituída: o membro está em um squad por vez e troca por transferência (ver "Regras aprovadas das POCs").
-- O membro pode sair do squad sozinho, com aviso (decidido em 02/12): ele avisa que quer sair e tem
-  3 dias para repensar e cancelar. Durante o aviso, continua no squad e com acesso ao repositório.
-  Depois dos 3 dias, sai, e o lugar fica livre. Tirar alguém do squad é só do super admin; o capitão
+- O membro pode sair do squad sozinho (decidido em 04/12, maioria: Sther, Amanda e Dandan; o 7K pediu só um
+  "Tem certeza?", sem prazo): ele clica em "Sair do squad", confirma em "Tem certeza?" e tem 24 horas para
+  desfazer, sem aprovação da staff. Durante as 24 horas, continua no squad e com acesso ao repositório, e o
+  capitão e o super admin veem o aviso. Depois, sai, e o lugar fica livre. **Mudou em 04/12:** antes eram
+  3 dias. Implementado: regra `member_exit_undo_hours`, ajustável em Regras dos squads. Tirar alguém do squad é só do super admin; o capitão
   não tira. Quem saiu não abre mais Meu squad nem o Board: lê a página pública do squad (03/12).
 - A participação no squad aparece sempre no perfil público, porque é o maior feito da pessoa no Hub
   (decidido em 03/12). Em 04/12 o time decidiu que ela não sai do perfil: a participação em squad faz
@@ -525,7 +527,7 @@ de novo. As regras abaixo ficam para quando ela entrar.
   continuar no projeto?"), com ao menos 20 caracteres e moderação automática.
 - A pessoa lê a mensagem em Meu squad, como vinda do capitão (nome, foto, texto e data), com duas
   respostas: "Vou continuar" (a contagem recomeça) ou "Quero sair" (começa o aviso de saída do membro,
-  o mesmo de "Sair do squad", com 3 dias para repensar). O capitão lê a resposta em Decidir agora por 7
+  o mesmo de "Sair do squad", com 24 horas para desfazer). O capitão lê a resposta em Decidir agora por 7
   dias, e a saída entra no histórico do squad.
 - Prazo mínimo depois da mensagem (decidido em 03/12): o capitão ganha "Liberar o lugar", com
   confirmação, só quando a pessoa tem 14 dias sem atividade (era 20) **e** passaram 3 dias da mensagem sem
@@ -659,7 +661,7 @@ valem desde a rodada 3.
 | Novo pedido de encerramento depois de uma recusa | Sai em 04/12. Ainda não implementado: o código mantém a regra de 7 dias |
 | Prazo da staff para decidir um pedido | 3 dias (vale também para aprovar o projeto do capitão, 04/12) |
 | Duração máxima da janela de candidaturas | 30 dias |
-| Aviso de saída do membro | 3 dias |
+| Prazo para desfazer a saída do membro | 24 horas (era 3 dias de aviso) |
 
 ### Pedidos da staff
 
@@ -930,8 +932,8 @@ o prefixo `/app/squads/` com `{squad}`.
 | `PATCH /admin/squads/{squad}/end-requests/{request}` | `panel-admin.squads.projects.end-requests.update` | `decideProjectEnd` | Staff | Pedido `pending`; aprovar encerra; recusar exige motivo com ao menos 10 caracteres |
 | `PATCH /app/squads/{squad}/deliveries/{delivery}` | `panel-app.squads.deliveries.update` | `acceptDelivery`, `returnDelivery` | Capitão, super admin | `pending` (o que o merge do capitão não aceitou sozinho); aceitar exige ao menos um crédito com `part` preenchido, `context` e PR com merge; a entrega só do capitão é recusada (aceita no GitHub, pela aprovação de outra pessoa do time) |
 | ~~`PATCH /app/squads/{squad}/members/{membership}`~~ | ~~`panel-app.squads.members.update`~~ | (removida) | | Removida em 03/12 com a aba Membros. A responsabilidade em texto livre saiu do modelo: a função diz o que a pessoa faz, e as entregas, o que ela fez. Os textos já gravados foram para o histórico, no "Entrou no squad" de cada pessoa |
-| `POST /app/squads/{squad}/member-exit` | `panel-app.squads.member-exit.store` | `leaveSquad` | O próprio membro | Participação ativa, sem aviso dado; o capitão usa o aviso dele. Sai 3 dias depois, quando o lugar fica livre |
-| `DELETE /app/squads/{squad}/member-exit` | `panel-app.squads.member-exit.destroy` | `cancelLeaveSquad` | O próprio membro | Aviso dado e ainda dentro dos 3 dias |
+| `POST /app/squads/{squad}/member-exit` | `panel-app.squads.member-exit.store` | `leaveSquad` | O próprio membro | Participação ativa, sem aviso dado; o capitão usa o aviso dele. Sai 24 horas depois, quando o lugar fica livre |
+| `DELETE /app/squads/{squad}/member-exit` | `panel-app.squads.member-exit.destroy` | `cancelLeaveSquad` | O próprio membro | Aviso dado e ainda dentro das 24 horas |
 | `POST /admin/squads` | `panel-admin.squads.store` | `createSquad` | Staff | Nome e slug únicos |
 | `POST /admin/squads/{squad}/projects` | `panel-admin.squads.projects.store` | `createProject` | Staff | Squad sem projeto ativo; objetivo e ao menos um critério de aceite; capitão com GitHub vinculado; repositório inexistente (criar) ou da organização (vincular) |
 | `POST /app/squads/{squad}/projects` | `panel-app.squads.projects.store` | `createSquadProject` | Capitão do squad | Os mesmos campos do admin; decisão sobre cada pessoa do projeto anterior, com retorno de ao menos 30 caracteres a quem não segue; ao menos um lugar, até 8 pessoas com o capitão; de 1 a 5 critérios por função aberta (em 04/12: de 1 a 2 essenciais, ainda não implementado); candidaturas fechando numa data futura; nome inédito no squad |
@@ -990,7 +992,7 @@ Novos, já no `PRODUCT_METRICS.md`:
 | Explorar squads | Não segui para o projeto novo (com retorno) |
 | Entregas para aceitar | Gerar 10 entregas pendentes; Aceitar sem crédito (erro esperado) |
 | Admin Squads | Criar projeto com repositório existente (erro esperado); Provisionamento falha |
-| Admin Squad | Capitão pede o encerramento; Capitão avisa a saída para daqui a 3 dias; Convidado recusa o convite (vai para Pedidos); Entrar como Marina ou Daniel |
+| Admin Squad | Capitão pede o encerramento; Capitão avisa a saída para o dia seguinte; Convidado recusa o convite (vai para Pedidos); Entrar como Marina ou Daniel |
 | Integração GitHub | Gerar divergência de acesso; Webhook atrasado 2 dias |
 | Regras dos squads | Entrar como super admin ou staff; Mudar o prazo da oferta; Valor fora do limite (erro esperado); Sem motivo; Gerar 20 mudanças; Esvaziar o histórico |
 | Pedidos | Pedido vencido; Pedidos em todos os projetos; Capitão pede a terceira extensão; Convidado recusa ser capitão do Bot do Discord; Recusa curta (erro esperado); Esvaziar |
````
