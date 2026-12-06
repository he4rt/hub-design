---
area: squads
tipo: Correção da spec
orb: Squads
specs: [docs/squads.md]
commit_conferido: ff3eca75fbe74a7dbc7def9c0e87627e4b6a01fe
data_autoria: 2026-12-02T00:32:31-03:00
---

# Squads: projeto criado pelo capitão e regras aprovadas das POCs

## O que mudou

Reconstrução do commit [ff3eca7](https://github.com/he4rt/hub-design/commit/ff3eca75fbe74a7dbc7def9c0e87627e4b6a01fe).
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
index 3634d2b..f92f8ed 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -19,7 +19,7 @@ aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fak
   sempre com retorno.
 - O capitão aceita entregas contra os critérios de aceite e registra quem fez o quê. Esse registro é
   o contexto que o validador lê.
-- O admin inicia o projeto e aloca o capitão. O super admin pode tudo, e cada ação dele sobre pessoas
+- O projeto é criado pela staff ou pelo capitão do próprio squad (ADR-0003), e a staff aloca o capitão. O super admin pode tudo, e cada ação dele sobre pessoas
   entra no log do squad com autor e motivo.
 - O log é público na página do squad: cada nome com perfil publicado leva ao perfil, e o visitante vê
   "um membro" no lugar de quem não publicou. O motivo de uma saída ou realocação fica com o squad e
@@ -37,14 +37,16 @@ aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fak
 | Recusa | Sempre com motivo e retorno construtivo; um "não" sozinho não é enviado | Daniel, rodada 1 |
 | Anotações do capitão | Pontos fortes e de melhoria visíveis ao membro, ao capitão e à administração | Daniel, rodada 2 |
 | Acesso ao repositório | Dado quando o capitão aceita a candidatura | Daniel, rodada 1 |
-| Admin e super admin | Admin inicia o projeto e aloca o capitão; super admin faz tudo | Daniel, rodada 1 |
+| Admin e super admin | Admin aloca o capitão; super admin faz tudo | Daniel, rodada 1 |
+| Quem cria o projeto | A staff ou o capitão, só no próprio squad | ADR-0003, Dandan |
+| Regras das POCs de squads | Aprovadas como estão em "Regras aprovadas das POCs" | Dandan |
 | Grupo de código | `squads` (e `validation` para a validação) | Daniel, rodada 2 |
 
 ### Suposições que o Daniel pode vetar
 
 - **Staff** é quem acessa o painel admin: os papéis `admin` e `super-admin`. Hoje `User.role` só tem
   `admin` e `member`; o papel `super-admin` é novo.
-- Um membro pode estar em mais de um squad ao mesmo tempo, desde que o capitão de cada um aceite.
+- ~~Um membro pode estar em mais de um squad ao mesmo tempo.~~ Substituída: o membro está em um squad por vez e troca por transferência (ver "Regras aprovadas das POCs").
 - O membro pode sair do squad sozinho. Tirar alguém do squad é só do super admin; o capitão não tira.
 - O teste de entrada vale para sempre e para qualquer squad, como o XP "uma vez" do
   `PRODUCT_METRICS.md`.
@@ -75,7 +77,8 @@ papéis, projeto com objetivo e critérios, e a entrada em duas camadas. Ficam f
 | Aceitar ou devolver entregas | | do próprio squad | | sim |
 | Editar responsabilidades dos membros | | do próprio squad | | sim |
 | Sair do squad | sim | trocando o capitão antes | | |
-| Criar squad e projeto, alocar capitão | | | sim | sim |
+| Criar projeto | | do próprio squad | sim | sim |
+| Criar squad, alocar capitão | | | sim | sim |
 | Encerrar projeto | | do próprio squad | sim | sim |
 | Trocar capitão, tirar ou realocar membro | | | | sim |
 | Sincronizar com o GitHub | | | sim | sim |
@@ -140,14 +143,18 @@ uma **vacancy**.
 
 ### Criar projeto
 
-1. O admin abre **Novo projeto** num squad e preenche: nome, objetivo final, critérios de aceite,
-   critérios de avaliação (competências), stack, nível esperado, lugares, capitão e repositório
-   (criar a partir do template ou vincular um existente da organização).
+1. A staff, no admin, ou o capitão, em Meu squad, abre **Novo projeto** e preenche: nome, objetivo
+   final, critérios de aceite, critérios de avaliação (competências), stack, nível esperado, lugares e
+   repositório (criar a partir do template ou vincular um existente da organização). Só a staff escolhe
+   o capitão; o capitão cria projetos só no próprio squad, e quem fica do projeto anterior mantém o
+   lugar (ver "Regras aprovadas das POCs").
 2. O projeto nasce `provisioning`. O App cria ou vincula o repositório, copia o board, cria o time
    `squad-<slug>`, dá `maintain` ao capitão e escreve objetivo e critérios no README.
 3. O webhook confirma, o projeto fica `active`, o squad fica `active` e o log ganha "Projeto
    iniciado".
 4. Um squad tem no máximo um projeto `active` por vez.
+5. Em aberto (ADR-0003): se o projeto criado pelo capitão passa por conferência da staff antes de abrir
+   candidaturas.
 
 ### Teste de entrada
 
@@ -199,6 +206,128 @@ Trocar capitão, tirar membro e realocar membro para outro squad exigem motivo.
 entrada no log do squad com autor e motivo, e ajusta o time no GitHub. Nada do que a pessoa fez é
 removido do log nem do histórico dela.
 
+## Regras aprovadas das POCs
+
+Regras desenhadas nas POCs de squads (`/app/squads/pocs` e `/admin/squads/*-poc`) e aprovadas pela
+Dandan. As telas ainda são POCs com estado local: cada regra vira ação, banco e API quando a tela for
+portada. Os números são a hipótese v0 de "Regras dos squads" e ficam num lugar só (ver Números).
+
+### Projeto e tamanho
+
+- O squad tem no máximo 8 pessoas, contando o capitão.
+- O capitão escolhe um tamanho ao criar o projeto: Dupla (2), Trio (3), Quinteto (5) ou Grande (7).
+  O tamanho conta todo mundo e só preenche os lugares que faltam.
+- Quem fica do projeto anterior mantém o lugar e a função. Abaixo de 8 pessoas, todo projeto novo abre
+  pelo menos 1 lugar.
+- Duração prevista em semanas: 4, 6, 8 ou 12. A data final conta a partir do início, que só acontece
+  depois que todas as pessoas que se candidataram receberam retorno.
+- O capitão pode copiar critérios que ele mesmo escreveu em outro projeto; nada vem preenchido sozinho,
+  e a cópia vira a versão 1 do novo projeto.
+- O capitão estende o prazo duas vezes sozinho. A terceira extensão é um pedido à staff, que aprova ou
+  recusa, sem conversa no meio. Toda extensão entra no log.
+- Quem fica no squad quando um projeto novo começa recebe um aviso informativo, sem confirmação. É o
+  momento natural de sair.
+- O capitão só encerra o projeto com aprovação da staff.
+
+### Brasão
+
+- Todo squad tem um brasão: forma, símbolo e cor, escolhidos pela staff ao criar o squad, que o
+  capitão pode trocar depois.
+
+### Candidatura por função
+
+- **Piso da staff:** teste de entrada aprovado, GitHub vinculado e código de conduta aceito. É o mesmo em
+  todo squad, eliminatório e conferido pelo Hub. O capitão vê e nunca muda.
+- **Critérios do capitão:** até 5 por função. A pessoa é apta com metade deles; nenhum é obrigatório.
+- A pessoa se candidata a uma função principal e, se quiser, a uma segunda opção.
+- A janela de candidaturas fecha sozinha com 3 candidaturas por lugar livre, até 15 por projeto.
+- O capitão confere critério por critério, com um clique em cada, e escreve um retorno único no fim.
+  Todo mundo recebe retorno escrito, inclusive quem é escolhido.
+- Quem é apto e não cabe vai para a **lista de espera**: faltou lugar, não algo na pessoa.
+- Quem não atende recebe "Ainda não atende", com o retorno, e pode contestar.
+- Fora de um squad, a pessoa pode ter várias candidaturas ao mesmo tempo. Confirmar uma encerra as
+  outras, sem recusa.
+- Se os critérios mudam com candidatura aberta, a candidatura continua e é conferida pela versão que a
+  pessoa leu. O aviso informa; ela mantém ou retira.
+- Uma nova candidatura depois de "Ainda não atende" mostra "O que mudou" só nos critérios que faltaram; a
+  anterior fica no histórico.
+- Projeto encerrado com candidatura aberta: a candidatura e a lista de espera se encerram, sem recusa.
+
+### Oferta de lugar e lista de espera
+
+- Uma oferta por pessoa. Pela função principal só se ela atende aos critérios dela; senão, pela segunda
+  opção.
+- O lugar oferecido fica reservado por 3 dias. Quem perde o prazo volta ao fim da lista de espera.
+- Quando um lugar abre, o Hub indica a primeira da lista e o capitão confere em 2 dias.
+- Quem desiste de um lugar reservado libera o lugar para a próxima da lista, que tem 3 dias cheios.
+- Vários lugares abertos ao mesmo tempo: as ofertas saem juntas, um lugar reservado para cada, para
+  ninguém perder o lugar para alguém mais rápido.
+- Com a lista de Front-end vazia, uma pessoa Full-stack pode ocupar o lugar se atende aos critérios
+  dele; ao confirmar, a função dela passa a ser a do lugar.
+- Os critérios de uma função ficam travados enquanto há oferta dela em andamento.
+- O capitão ajusta os lugares, nunca abaixo dos ocupados e reservados.
+- Convite do GitHub: um reenvio só. A pessoa pode avisar que não vai, e o capitão pode liberar o lugar
+  antes do prazo.
+
+### Contestação
+
+- A pessoa contesta "Ainda não atende" em 3 dias, apontando o critério. A staff revisa só o critério
+  apontado, em 3 dias, e o projeto espera a decisão.
+- Contestação aceita antes do início: a candidatura volta para o capitão.
+- Contestação aceita com os lugares já preenchidos: abre um lugar a mais, só para ela.
+- Contestação mantida: a pessoa pode se candidatar de novo.
+- Só a staff vê o histórico de contestações e retornos de cada capitão, para achar critérios mal escritos.
+
+### Um squad por vez e transferência
+
+- O membro está em um squad por vez.
+- Dentro de um squad, ele tem uma candidatura de transferência por vez. Confirmar o lugar no squad novo
+  o tira do atual; o lugar dele volta para a lista de espera do squad que deixou.
+
+### Atividade
+
+- Não há pausa: um lugar parado é um lugar que outra pessoa poderia ocupar.
+- Aos 10 dias sem atividade no GitHub, o Hub avisa a pessoa: continuar ou sair. Sem resposta em 5 dias,
+  o capitão fala com ela por fora do Hub.
+- Aos 20 dias sem atividade, o lugar fica livre e chama a lista de espera. Não é punição, e nada sai do
+  histórico da pessoa.
+
+### Subcapitão e sucessão
+
+- Quem quer ser subcapitão se indica; o squad vota sim ou não em 7 dias, sem placar. Sem ninguém
+  indicado, o capitão convida.
+- O subcapitão deixa o papel quando quiser, sem sair do squad nem do lugar.
+- O capitão sai com aviso de 15 dias. O subcapitão assume, e o squad elege um subcapitão novo.
+- Sem subcapitão, quem quiser se indica para capitão e o squad vota em 7 dias. Sem maioria de sim, ou com
+  o squad vazio, a staff aloca o capitão; até lá, fila e ofertas ficam pausadas.
+
+### Números (Regras dos squads)
+
+Um valor para todos os squads. Só o super admin muda, com motivo; a mudança entra no log, vale só para
+processos novos e os capitães são avisados no Hub. A staff só lê.
+
+| Regra | Valor |
+| --- | --- |
+| Prazo para confirmar a oferta | 3 dias |
+| Capitão confere o lugar que abriu | 2 dias |
+| Candidaturas por lugar livre | 3 |
+| Teto de candidaturas por janela | 15 |
+| Critérios do capitão por função | 5 |
+| Tamanho máximo, com o capitão | 8 pessoas |
+| Reenvios do convite do GitHub | 1 |
+| Extensões sem a staff | 2 |
+| Aviso de inatividade | 10 dias |
+| Lugar livre por inatividade | 20 dias |
+| Aviso de saída do capitão | 15 dias |
+| Votação de subcapitão e capitão | 7 dias |
+| Contestar e responder | 3 dias cada |
+
+### Pedidos da staff
+
+- As decisões que esperam a staff (contestação, terceira extensão, encerramento, alocar capitão) ficam
+  numa fila única, **Pedidos**, cada uma com o prazo.
+- Em aberto: recusar o pedido de encerramento do projeto.
+
 ## Modelo de dados
 
 Tipos do `src/mocks/db.ts`, espelhando as Data classes do Laravel. Datas em ISO 8601. O protótipo
````
