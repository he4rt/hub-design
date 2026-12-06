---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: 186518f4f40739055fb909ae48c9cc31f851cffe
data_autoria: 2026-12-02T21:47:26-03:00
---

# Troca anotações e recusa em dois campos pelo retorno único

## O que mudou

Reconstrução do commit [186518f](https://github.com/he4rt/hub-design/commit/186518f4f40739055fb909ae48c9cc31f851cffe).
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
index 2bfa4e0..39af9bc 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -35,7 +35,7 @@ aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fak
 | Quem revisa o teste | Qualquer pessoa da staff da He4rt | Daniel, rodada 3 |
 | Seleção | O capitão decide 100%, por candidatura com perguntas dele | Daniel, rodada 1 |
 | Recusa | Sempre com motivo e retorno construtivo; um "não" sozinho não é enviado | Daniel, rodada 1 |
-| Anotações do capitão | Pontos fortes e de melhoria visíveis ao membro, ao capitão e à administração | Daniel, rodada 2 |
+| Retorno do capitão | Um retorno escrito em toda decisão (aceite, lista de espera, recusa), visível ao membro, ao capitão e à administração; substituiu as anotações e os dois campos da recusa | Daniel, rodada 2; retorno único, Dandan em 02/12 |
 | Acesso ao repositório | Dado quando o capitão aceita a candidatura | Daniel, rodada 1 |
 | Admin e super admin | Admin aloca o capitão; super admin faz tudo | Daniel, rodada 1 |
 | Quem cria o projeto | A staff ou o capitão, só no próprio squad, sem conferência da staff | ADR-0003, Dandan |
@@ -55,8 +55,7 @@ aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fak
   troca de capitão (decidido em 02/12).
 - O teste de entrada vale para sempre e para qualquer squad, como o XP "uma vez" do
   `PRODUCT_METRICS.md`.
-- O motivo e o "o que fortalecer" da recusa têm pelo menos 30 caracteres cada, para não virarem
-  "boa sorte".
+- O retorno de toda decisão de candidatura tem pelo menos 30 caracteres, para não virar "boa sorte".
 - O PR do próprio capitão é aprovado no GitHub por outra pessoa do time, escolhida pelo rodízio de
   revisores do time do squad. Quem aprovou é quem aceita a entrega; o super admin não entra no fluxo.
 
@@ -195,15 +194,16 @@ uma **vacancy**.
 1. O capitão define as perguntas da candidatura e os lugares do projeto.
 2. O membro com teste aprovado se candidata respondendo às perguntas. Uma candidatura `pending` por
    projeto; ele pode desistir enquanto estiver `pending`.
-3. Na aba **Candidaturas**, o capitão vê respostas, perfil, trajetória, o PR do teste e o histórico
-   de squads, e anota pontos fortes e pontos de melhoria. O membro, o capitão e a administração veem
-   as anotações.
+3. Na aba **Candidaturas**, o capitão vê as evidências por critério (ou as respostas, nos projetos
+   antigos), perfil, trajetória, o PR do teste e o histórico de squads.
 4. **Aceitar** exige lugar livre. O App adiciona a pessoa ao time do squad (e convida à organização
    se ela ainda não for membro). A candidatura fica `accepted`; quando o convite é aceito, vira
    participação ativa, o log ganha "Entrou no squad" e dispara `squad_joined`.
-5. **Recusar** exige dois campos: "por que agora não" e "o que fortalecer para a próxima". O membro
-   recebe o retorno no Hub e pode se candidatar de novo.
-6. Anotações e retorno passam pela moderação automática antes de serem salvos, porque o membro lê.
+5. Toda decisão (aceitar, pôr na lista de espera, recusar) leva um **retorno único** escrito, com pelo
+   menos 30 caracteres: o que a pessoa já atende, o que faltou e o que fortalecer. O membro lê o retorno
+   em Minhas candidaturas e, se recusado, pode se candidatar de novo. Oferecer o lugar a quem está na
+   lista não pede outro retorno.
+6. O retorno passa pela moderação automática antes de ser salvo, porque o membro lê.
 
 ### Entregas
 
@@ -549,14 +549,14 @@ junto. A URL do squad não muda depois de publicada.
 | --- | --- | --- | --- |
 | Teste de entrada | `/app/squads/entry-test` | `panel-app/features/squads/entry-test/pages/show.tsx` | Instruções; estado: sem PR, PR aberto esperando a staff, aprovado, fechado sem merge (link para os comentários) |
 | Candidatura | `/app/squads/:squad/projects/:project/applications/create` | `.../squads/squads/applications/pages/create.tsx` | Perguntas do capitão; bloqueada sem teste aprovado, sem lugar ou com candidatura pendente |
-| Minhas candidaturas | `/app/squads/applications` | `.../squads/applications/pages/index.tsx` | Estado de cada uma, anotações do capitão, retorno da recusa, convite do GitHub pendente |
+| Minhas candidaturas | `/app/squads/applications` | `.../squads/applications/pages/index.tsx` | Estado de cada uma, retorno do capitão, convite do GitHub pendente |
 | Meu squad | `/app/squads/:squad` | `.../squads/squads/pages/show.tsx` | Board espelhado, minhas entregas, histórico "eu × time", Pedir validação, Sair do squad |
 
 ### Capitão (seções de Meu squad, visíveis só a ele e ao super admin)
 
 | Seção | URL | Arquivo | Conteúdo |
 | --- | --- | --- | --- |
-| Candidaturas | `/app/squads/:squad/applications` | `.../squads/squads/applications/pages/index.tsx` | Lista por projeto; painel com perfil, respostas, PR do teste, anotações; Aceitar e Recusar |
+| Candidaturas | `/app/squads/:squad/applications` | `.../squads/squads/applications/pages/index.tsx` | Lista por projeto; painel com evidências, perfil, PR do teste; retorno único com Aceitar, Lista de espera e Recusar |
 | Novo projeto | `/app/squads/:squad/projects/create` | `.../squads/squads/projects/pages/create.tsx` | Só sem projeto ativo: objetivo, critérios, lugares por função (até 8 pessoas), até 5 critérios por função, prazo das candidaturas e repositório |
 | Perguntas e lugares | `/app/squads/:squad/projects/:project/edit` | `.../squads/squads/projects/pages/edit.tsx` | Perguntas da candidatura, lugares, encerrar projeto |
 | Entregas para aceitar | `/app/squads/:squad/deliveries` | `.../squads/squads/deliveries/pages/index.tsx` | Pendentes, com critério, crédito pré-preenchido e evidências; Aceitar e Devolver |
@@ -722,18 +722,18 @@ Funcionalidade: Candidatura ao squad
 
   Cenário: Recusa sem retorno não é enviada
     Dado que "Bruno" se candidatou ao projeto "checkout"
-    Quando o capitão tenta recusar sem preencher "o que fortalecer para a próxima"
-    Então o botão "Recusar" fica desabilitado
+    Quando o capitão tenta decidir sem escrever o retorno
+    Então os botões "Aceitar" e "Recusar" ficam desabilitados
     E nenhum retorno chega a "Bruno"
 
   Cenário: Recusa com retorno chega ao membro
-    Quando o capitão recusa "Bruno" com o motivo e o que fortalecer
-    Então "Bruno" vê o motivo, o que fortalecer e as anotações em Minhas candidaturas
+    Quando o capitão recusa "Bruno" com o retorno
+    Então "Bruno" lê o retorno em Minhas candidaturas
     E pode se candidatar de novo
 
-  Cenário: Anotações do capitão são lidas pelo membro
-    Dado que o capitão anotou pontos fortes e de melhoria na candidatura de "Ana"
-    Então "Ana", o capitão e a administração veem as anotações
+  Cenário: Quem é aceito também recebe retorno
+    Dado que o capitão aceitou "Ana" com o retorno
+    Então "Ana", o capitão e a administração leem o retorno
     E nenhum outro membro do squad as vê
 
   Cenário: Projeto lotado
````
