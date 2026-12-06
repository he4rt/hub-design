---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: b4f241dc0fbccc7f343c0f0bccc38e1b828991ec
data_autoria: 2026-12-02T15:37:26-03:00
---

# Um squad por vez, transferência e saída do capitão

## O que mudou

Reconstrução do commit [b4f241d](https://github.com/he4rt/hub-design/commit/b4f241dc0fbccc7f343c0f0bccc38e1b828991ec).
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
index 4ffedcc..c10102a 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -289,7 +289,13 @@ portada. Os números são a hipótese v0 de "Regras dos squads" e ficam num luga
 
 ### Um squad por vez e transferência
 
-- O membro está em um squad por vez.
+- O membro está em um squad por vez. O capitão também, para não ficar sobrecarregado: lidera um
+  squad só e não participa de outro.
+- A staff pode alocar como capitão quem está em outro squad. A pessoa é avisada no Hub e precisa aceitar:
+  ao aceitar, sai do squad em que estava; se recusar, a staff aloca outra pessoa. Ainda sem tela.
+- O capitão não se candidata a outro squad que já tem capitão. Para trocar, ele avisa a saída e pede à
+  staff um squad sem capitão, onde entra como capitão depois da data que informou. Até o pedido ter tela
+  (Pedidos), a candidatura dele é recusada.
 - Dentro de um squad, ele tem uma candidatura de transferência por vez. Confirmar o lugar no squad novo
   o tira do atual; o lugar dele volta para a lista de espera do squad que deixou.
 
@@ -303,12 +309,22 @@ portada. Os números são a hipótese v0 de "Regras dos squads" e ficam num luga
 
 ### Subcapitão e sucessão
 
-- Quem quer ser subcapitão se indica; o squad vota sim ou não em 7 dias, sem placar. Sem ninguém
-  indicado, o capitão convida.
+- Quando um capitão assume, o Hub avisa que ele abre a votação para subcapitão em até 14 dias. Ele
+  pode abrir antes; se não abrir até a data, a votação abre sozinha.
+- Aberta a votação, quem quer ser subcapitão se inscreve em 7 dias. Depois, o squad vota sim ou não em
+  cada inscrito em 7 dias, sem placar. Sem ninguém inscrito, o capitão convida.
 - O subcapitão deixa o papel quando quiser, sem sair do squad nem do lugar.
-- O capitão sai com aviso de 15 dias. O subcapitão assume, e o squad elege um subcapitão novo.
-- Sem subcapitão, quem quiser se indica para capitão e o squad vota em 7 dias. Sem maioria de sim, ou com
-  o squad vazio, a staff aloca o capitão; até lá, fila e ofertas ficam pausadas.
+- A votação é só para subcapitão. Não há votação para capitão.
+- Ninguém segura o capitão. Ele avisa a saída e informa a data em que sai, a partir do dia seguinte. A
+  tela sugere o aviso recomendado (7 dias), sem bloquear uma data mais próxima, e pede confirmação. O
+  aviso é definitivo: a data não muda e não há desistência. Se mudar de ideia, ele fala com a staff, que
+  pode alocá-lo de novo como capitão na data. O aviso entra no log, e o squad inteiro vê um card com a
+  data.
+- Até a data, ele continua capitão e ninguém é alocado no lugar dele, nem pela staff: o prazo é dele.
+- Na data, o capitão sai do squad. Com subcapitão, o subcapitão assume e o squad elege um subcapitão
+  novo. Sem subcapitão, a staff aloca o capitão a partir desse dia; até ele assumir, o squad fica
+  `inactive` e o projeto fica parado, sem candidaturas e sem aceitar entregas. Nada é encerrado.
+- O subcapitão ainda não existe no Hub: hoje, na data, o squad sempre espera a staff.
 
 ### Números (Regras dos squads)
 
@@ -327,8 +343,10 @@ processos novos e os capitães são avisados no Hub. A staff só lê.
 | Extensões sem a staff | 2 |
 | Aviso de inatividade | 10 dias |
 | Lugar livre por inatividade | 20 dias |
-| Aviso de saída do capitão | 15 dias |
-| Votação de subcapitão e capitão | 7 dias |
+| Aviso recomendado de saída do capitão | 7 dias |
+| Capitão abre a votação de subcapitão | 14 dias |
+| Inscrição para subcapitão | 7 dias |
+| Votação de subcapitão | 7 dias |
 | Contestar e responder | 3 dias cada |
 
 ### Pedidos da staff
````
