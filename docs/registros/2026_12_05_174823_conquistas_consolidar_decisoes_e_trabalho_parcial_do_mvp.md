---
area: conquistas
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/achievements/spec.md]
commit_conferido: 3f904e3
---

# Consolidar decisões e trabalho parcial do MVP

## O que mudou

- `docs/achievements/spec.md` alterado (+9 −6 linhas).

## Por quê

Atualiza PRODUCT, métricas e documentação por domínio, separando pendências
do MVP das próximas etapas. Preserva os lotes parciais de implementação,
modelagem, telas e testes para continuidade na branch de trabalho.

Verificação: build bloqueado por nominationId e improvement duplicados
em src/mocks/db.ts. Lint termina com dois avisos. Não representa MVP pronto.

## Specs atualizadas

- docs/achievements/spec.md

## Diff original

Reconstruído de `git show 3f904e3`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/achievements/spec.md b/docs/achievements/spec.md
index 6307126..398c241 100644
--- a/docs/achievements/spec.md
+++ b/docs/achievements/spec.md
@@ -11,6 +11,9 @@ público, do Feed e da autenticação.
 
 ## Princípios
 
+- **Escopo revisto em 05/12.** XP e mural de vagas ficam para depois do MVP. A criação e a concessão
+  manual de conquistas pela staff pertencem ao MVP; a existência de código não comprova a entrega.
+  Consulte [`../pendencias-mvp.md`](../pendencias-mvp.md) para o estado de implementação.
 - **Reconhecimento, não acesso.** Conquista e XP aparecem no perfil e nunca liberam nada. O acesso à área de
   vagas sai de uma checklist de evidência, que ainda espera decisão (ver "Acesso à área de vagas").
 - **Apurada pela plataforma.** O membro não pede, não edita e não apaga. Só a administração concede as
@@ -33,7 +36,7 @@ agora. Nunca caem.
 | 2 | Preparado | Teste de entrada aprovado | `squad_test_approved` |
 | 3 | Praticante | Entrou num squad | `squad_joined` |
 | 4 | Com entrega | Primeira entrega aceita | `delivery_accepted` |
-| 5 | Validado | Primeira validação registrada | `validation_recorded` |
+| 5 | Validado | Primeira validação registrada com evidência suficiente | `validation_recorded` |
 
 **Contribuidor** é paralelo aos cinco: atuou como capitão, validador ou revisor do teste de entrada. Aparece
 ao lado do estágio, nunca no lugar dele.
@@ -254,13 +257,13 @@ Eventos novos: `achievement_unlocked`, `achievement_granted`, `achievement_publi
 
 1. Critério do mural: A, B ou C.
 2. "Participou de squad" é entrar ou ter entrega aceita.
-3. Validação com evidência insuficiente conta para o estágio "Validado".
+3. Resolvido: evidência insuficiente não conta para o estágio "Validado".
 4. Qual modelo de perfil fica, ou se fica uma combinação.
-5. O XP aparece no perfil público ou só para o membro.
-6. Quem concede conquista manual (só a administração ou também capitães) e com que limite.
-7. Existe fonte confiável para "He4rt antes do Hub" (cargo do Discord, cadastro antigo).
+5. XP fica para depois do MVP; sua exibição será definida nessa etapa.
+6. Resolvido: só a staff cria e concede conquistas manuais, com tela de gestão. Limites adicionais não foram definidos.
+7. Resolvido: "He4rt antes do Hub" usa o histórico de contribuições antigas, sem depender da existência de contas antigas.
 8. As conquistas 49 (`returned-and-accepted`) e 71 (`feedback-worked`) são privadas e ligadas a uma
    devolução e a uma recusa. A decisão de 04/12 diz que nenhuma conquista liga-se a uma recusa nem é visível
-   só para a pessoa. O time não disse se elas saem.
+   só para a pessoa. Se dependem de recusa, ficam excluídas pela mesma regra; o catálogo deve refletir isso.
 9. A conquista 74 (`no-training-wheels`) depende da revisão das primeiras validações, que deixou de
    existir (`validation.md`). Sem decisão se sai ou muda.
````
