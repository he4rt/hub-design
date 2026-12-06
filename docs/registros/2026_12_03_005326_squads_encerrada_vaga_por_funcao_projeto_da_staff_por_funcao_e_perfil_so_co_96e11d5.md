---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: 96e11d559ed4cc6386052df640a8380ce8267149
data_autoria: 2026-12-03T00:53:26-03:00
---

# Encerrada, vaga por função, projeto da staff por função e perfil só com o que é dos squads

## O que mudou

Reconstrução do commit [96e11d5](https://github.com/he4rt/hub-design/commit/96e11d559ed4cc6386052df640a8380ce8267149).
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
index ca55813..d9554c8 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -19,7 +19,7 @@ aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fak
   sempre com retorno.
 - O capitão aceita entregas contra os critérios de aceite e registra quem fez o quê. O validador lê o PR
   e o pedido de validação do membro; o capitão não escreve um contexto à parte.
-- O projeto é criado pela staff ou pelo capitão do próprio squad (ADR-0003), e a staff aloca o capitão. O super admin pode tudo, e cada ação dele sobre pessoas
+- O projeto é criado pela staff ou pelo capitão do próprio squad (decidido pela Dandan; a ADR-0003 citada antes não existe no repositório), e a staff aloca o capitão. O super admin pode tudo, e cada ação dele sobre pessoas
   entra no log do squad com autor e motivo.
 - O log é público na página do squad: cada nome com perfil publicado leva ao perfil, e o visitante vê
   "um membro" no lugar de quem não publicou. O motivo de uma saída ou realocação fica com o squad e
@@ -33,12 +33,12 @@ aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fak
 | GitHub | Obrigatório para todo mundo na plataforma | Daniel, rodada 1 |
 | Teste de entrada | Um PR merged num repositório da organização He4rt, revisado por uma pessoa, sem merge automático | Daniel, rodadas 1 e 2 |
 | Quem revisa o teste | Qualquer pessoa da staff da He4rt | Daniel, rodada 3 |
-| Seleção | O capitão decide 100%, por candidatura com perguntas dele | Daniel, rodada 1 |
+| Seleção | O capitão decide 100%, pelos critérios de cada função; perguntas abertas são opcionais | Daniel, rodada 1; critérios por função, Dandan em 03/12 |
 | Recusa | Sempre com motivo e retorno construtivo; um "não" sozinho não é enviado | Daniel, rodada 1 |
 | Retorno do capitão | Um retorno escrito em toda decisão (aceite, lista de espera, recusa), visível ao membro, ao capitão e à administração; substituiu as anotações e os dois campos da recusa | Daniel, rodada 2; retorno único, Dandan em 02/12 |
 | Acesso ao repositório | Dado quando o capitão aceita a candidatura | Daniel, rodada 1 |
 | Admin e super admin | Admin aloca o capitão; super admin faz tudo | Daniel, rodada 1 |
-| Quem cria o projeto | A staff ou o capitão, só no próprio squad, sem conferência da staff | ADR-0003, Dandan |
+| Quem cria o projeto | A staff ou o capitão, só no próprio squad, sem conferência da staff, os dois com lugares e critérios por função (03/12) | Dandan |
 | Regras das POCs de squads | Aprovadas como estão em "Regras aprovadas das POCs" | Dandan |
 | Grupo de código | `squads` (e `validation` para a validação) | Daniel, rodada 2 |
 
@@ -50,7 +50,10 @@ aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fak
 - O membro pode sair do squad sozinho, com aviso (decidido em 02/12): ele avisa que quer sair e tem
   3 dias para repensar e cancelar. Durante o aviso, continua no squad e com acesso ao repositório.
   Depois dos 3 dias, sai, e o lugar fica livre. Tirar alguém do squad é só do super admin; o capitão
-  não tira.
+  não tira. Quem saiu não abre mais Meu squad nem o Board: lê a página pública do squad (03/12).
+- A participação no squad aparece sempre no perfil público, porque é o maior feito da pessoa no Hub
+  (decidido em 03/12). Em Configurações, aba Trajetória, a pessoa pode esconder um projeto; o histórico
+  do squad não muda.
 - O membro vê todo o histórico do squad: entradas, saídas, projetos, entregas, revisões creditadas e
   troca de capitão (decidido em 02/12).
 - O teste de entrada vale para sempre e para qualquer squad, como o XP "uma vez" do
@@ -115,7 +118,7 @@ uma **vacancy**.
   (PR de créditos), Members (times e convites), Projects da organização (ler e escrever).
 - **Webhooks:** `repository`, `pull_request`, `pull_request_review`, `issues`, `push`, `projects_v2`,
   `projects_v2_item`, `membership`, `organization`.
-- **Endpoint:** `POST /webhooks/github`, com assinatura `X-Hub-Signature-256` verificada. Cada
+- **Endpoint:** `POST /api/github/webhook`, com assinatura `X-Hub-Signature-256` verificada. Cada
   entrega é gravada pelo `X-GitHub-Delivery` para ser idempotente e processada em fila.
 
 | Evento do GitHub | O que o Hub faz |
@@ -166,8 +169,8 @@ uma **vacancy**.
 1. A staff, no admin, ou o capitão, em Meu squad, abre **Novo projeto** e preenche: nome, objetivo
    final, critérios de aceite, critérios de avaliação (competências), stack, nível esperado, lugares e
    repositório (criar a partir do template ou vincular um existente da organização). Só a staff escolhe
-   o capitão; o capitão cria projetos só no próprio squad, e quem fica do projeto anterior mantém o
-   lugar (ver "Regras aprovadas das POCs").
+   o capitão; o capitão cria projetos só no próprio squad e escolhe quem do projeto anterior segue
+   para o novo (ver "Regras aprovadas das POCs").
 2. O projeto nasce `provisioning`. O App cria ou vincula o repositório, copia o board, cria o time
    `squad-<slug>`, dá `maintain` ao capitão e escreve objetivo e critérios no README.
 3. O webhook confirma, o projeto fica `active`, o squad fica `active` e o log ganha "Projeto
@@ -179,7 +182,7 @@ uma **vacancy**.
 
 ### Teste de entrada
 
-1. A página Preparação (Fundação) e a página Teste de entrada explicam o teste e apontam
+1. A página Teste de entrada explica o teste (a página Preparação, da Fundação, ainda não existe) e apontam
    `he4rt/primeiro-commit`. Qualquer outro repositório da organização também vale.
 2. O membro faz fork, commit e abre um PR com a conta GitHub vinculada.
 3. O Hub detecta o PR pelo webhook, sem o membro colar link.
@@ -194,11 +197,12 @@ uma **vacancy**.
    em 03/12): servem para o que os critérios não cobrem, como a disponibilidade, que o Hub já sugere ao
    criar o projeto, e não contam para a pessoa ser apta. Nos projetos antigos, sem funções, as perguntas
    são a candidatura inteira.
-2. O membro com teste aprovado se candidata respondendo às perguntas. Uma candidatura `pending` por
+2. O membro com teste aprovado se candidata a uma função, com link e relato em cada critério que diz
+   atender, e responde às perguntas, se houver. Uma candidatura `pending` por
    projeto; ele pode desistir enquanto estiver `pending`.
 3. Na aba **Candidaturas**, o capitão vê as evidências por critério (ou as respostas, nos projetos
    antigos), perfil, trajetória, o PR do teste e o histórico de squads.
-4. **Aceitar** exige lugar livre. O App adiciona a pessoa ao time do squad (e convida à organização
+4. **Aceitar** exige lugar livre na função da candidatura, depois da lista de espera dessa função (03/12). O App adiciona a pessoa ao time do squad (e convida à organização
    se ela ainda não for membro). A candidatura fica `accepted`; quando o convite é aceito, vira
    participação ativa, o log ganha "Entrou no squad" e dispara `squad_joined`.
 5. Toda decisão (aceitar, pôr na lista de espera, recusar) leva um **retorno único** escrito, com pelo
@@ -263,16 +267,21 @@ hipótese v0 de "Regras dos squads" e ficam num lugar só (ver Números).
 - O squad tem no máximo 8 pessoas, contando o capitão.
 - O capitão escolhe um tamanho ao criar o projeto: Dupla (2), Trio (3), Quinteto (5) ou Grande (7).
   O tamanho conta todo mundo e só preenche os lugares que faltam.
-- Quem fica do projeto anterior mantém o lugar e a função. Abaixo de 8 pessoas, todo projeto novo abre
-  pelo menos 1 lugar.
+- Quem segue para o projeto novo (decidido em 03/12): ao criar o projeto, o capitão escolhe, pessoa
+  por pessoa, quem do projeto anterior segue, com a mesma função e o mesmo lugar. Um time que funciona
+  e entrega vale mais, mas levar sempre todo mundo parece panelinha e fecha lugares. Abaixo de 8
+  pessoas, todo projeto novo abre pelo menos 1 lugar.
 - Duração prevista em semanas: 4, 6, 8 ou 12. A data final conta a partir do início, que só acontece
   depois que todas as pessoas que se candidataram receberam retorno.
-- O capitão pode copiar critérios que ele mesmo escreveu em outro projeto; nada vem preenchido sozinho,
-  e a cópia vira a versão 1 do novo projeto.
+- O capitão pode reaproveitar os critérios do último projeto encerrado do squad; nada vem preenchido
+  sozinho (ver "Candidatura por função").
 - O capitão estende o prazo duas vezes sozinho. A terceira extensão é um pedido à staff, que aprova ou
   recusa, sem conversa no meio. Toda extensão entra no log.
-- Quem fica no squad quando um projeto novo começa recebe um aviso informativo, sem confirmação. É o
-  momento natural de sair.
+- Quem segue recebe o aviso de que continua no projeto novo, com "Não vou continuar" por 3 dias; sem
+  resposta, continua. O subcapitão segue no papel sem confirmar, e o aviso lembra que ele pode deixar
+  o papel quando quiser.
+- Quem não segue sai junto com o fim do projeto, sem recusa e sem motivo, e lê "O <projeto> terminou.
+  Você pode se candidatar ao <próximo>." O histórico não muda.
 - O capitão só encerra o projeto com aprovação da staff.
 
 ### Brasão
@@ -320,7 +329,9 @@ hipótese v0 de "Regras dos squads" e ficam num lugar só (ver Números).
   lista de critérios por função.
 - Uma nova candidatura depois de "Ainda não atende" mostra "O que mudou" só nos critérios que faltaram; a
   anterior fica no histórico.
-- Projeto encerrado com candidatura aberta: a candidatura e a lista de espera se encerram, sem recusa.
+- Projeto encerrado com candidatura aberta: a candidatura, a lista de espera, o lugar oferecido e o
+  convite pendente ficam "Encerrada", sem recusa e sem retorno do capitão. A pessoa lê "O projeto acabou
+  antes da decisão. Seu teste de entrada continua valendo." e pode se candidatar ao próximo (03/12).
 
 ### Oferta de lugar e lista de espera
 
@@ -336,8 +347,9 @@ reservado. Ainda falta a indicação automática do Hub com os 2 dias do capitã
 - Vários lugares abertos ao mesmo tempo: as ofertas saem juntas, um lugar reservado para cada, para
   ninguém perder o lugar para alguém mais rápido.
 - O capitão ajusta os lugares, nunca abaixo dos ocupados e reservados.
-- Convite do GitHub: um reenvio só. A pessoa pode avisar que não vai, e o capitão pode liberar o lugar
-  antes do prazo.
+- Convite do GitHub (03/12): reserva o lugar por 7 dias, com um reenvio só, de mais 7 dias. Vencido, o
+  capitão reenvia ou libera o lugar; vencido depois do reenvio, o lugar é liberado sozinho. A pessoa
+  pode avisar "Não vou entrar", o que libera o lugar na hora.
 
 ### Contestação
 
@@ -403,6 +415,7 @@ processos novos e os capitães são avisados no Hub. A staff só lê.
 | Teto de candidaturas por janela | 15 |
 | Critérios do capitão por função | 5 |
 | Tamanho máximo, com o capitão | 8 pessoas |
+| Prazo do convite do GitHub | 7 dias |
 | Reenvios do convite do GitHub | 1 |
 | Extensões sem a staff | 2 |
 | Aviso de inatividade | 10 dias |
@@ -647,7 +660,7 @@ o prefixo `/app/squads/` com `{squad}`.
 | `DELETE /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.destroy` | `removeMember` | Super admin | Motivo obrigatório |
 | `PATCH /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.update` | `reassignMember` | Super admin | Motivo; squad de destino com projeto ativo |
 | `POST /admin/system/github/sync` | `panel-admin.system.github.sync.store` | `syncGithub` | Staff | |
-| `POST /webhooks/github` | (sem ação mockada; simulado pelas ações de debug) | | GitHub | Assinatura válida; entrega idempotente |
+| `POST /api/github/webhook` | (sem ação mockada; simulado pelas ações de debug) | | GitHub | Assinatura válida; entrega idempotente |
 
 ## Eventos de medição
 
````
