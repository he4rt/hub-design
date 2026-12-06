---
area: design
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/design-system/estados.md]
commit_conferido: 3f904e3
---

# Consolidar decisões e trabalho parcial do MVP

## O que mudou

- `docs/design-system/estados.md` alterado (+12 −1 linhas).

## Por quê

Atualiza PRODUCT, métricas e documentação por domínio, separando pendências
do MVP das próximas etapas. Preserva os lotes parciais de implementação,
modelagem, telas e testes para continuidade na branch de trabalho.

Verificação: build bloqueado por nominationId e improvement duplicados
em src/mocks/db.ts. Lint termina com dois avisos. Não representa MVP pronto.

## Specs atualizadas

- docs/design-system/estados.md

## Diff original

Reconstruído de `git show 3f904e3`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/design-system/estados.md b/docs/design-system/estados.md
index f978ac1..88df66c 100644
--- a/docs/design-system/estados.md
+++ b/docs/design-system/estados.md
@@ -4,10 +4,13 @@ Mapa dos estados do domínio para a família semântica de cor. Um estado nunca
 
 | Estado | Entidade | Família | Texto do chip |
 | --- | --- | --- | --- |
+| `draft` | projeto do capitão, antes da aprovação da staff | warning | Aguardando a staff |
 | `provisioning` | projeto | neutral | Preparando |
+| `paused` | projeto sem quem o conduza, último recurso | neutral | Pausado |
 | `active` | projeto, squad | success | Ativo |
 | `inactive` | squad | neutral | Inativo |
 | vacancy | squad sem capitão | warning | Sem capitão · vacancy |
+| awaiting-captain | squad cujo capitão saiu e a sucessão está em andamento | warning | Aguardando capitão |
 | `open` | teste de entrada | info | Aguardando revisão |
 | `approved` | teste de entrada | success | Teste aprovado |
 | `closed` | teste de entrada | neutral | Fechado sem merge |
@@ -17,10 +20,18 @@ Mapa dos estados do domínio para a família semântica de cor. Um estado nunca
 | `accepted` | candidatura | success | Aceita |
 | `declined` | candidatura | neutral | Recusada com retorno |
 | `invite-expired` | candidatura | neutral | Convite não aceito |
-| `ended` | candidatura (o projeto acabou antes da decisão) | neutral | Encerrada |
+| `ended` | candidatura (o projeto acabou antes da decisão) | neutral | Projeto encerrado (com uma curta justificativa) |
 | devolvida | entrega | warning | Devolvida |
+| `returned` | pedido de encerramento devolvido pela staff, com o que falta | neutral | Devolvido |
 | `queued` | pedido de validação | neutral | Na fila |
 | `offered` | pedido de validação | info | Oferecido a um validador |
+| `awaiting-other-validator` | andamento do pedido de validação (membro e capitão) | warning | Aguardando outro validador |
+| `invited` | indicação do capitão | warning | Aguardando resposta |
+| `received` | denúncia ou mensagem à staff | warning | Recebida |
+| `acknowledged` | denúncia ou mensagem à staff | info | Em análise |
+| `decided` | denúncia ou mensagem à staff | success | Decidida |
+| `accepted` | indicação do capitão | success | Aceita |
+| `declined` | indicação do capitão | neutral | Não aceita |
 | `assigned` | pedido de validação | info | Com um validador |
 | `recorded` | validação | success | Registrada |
 | ativo | validador | success | Ativo |
````
