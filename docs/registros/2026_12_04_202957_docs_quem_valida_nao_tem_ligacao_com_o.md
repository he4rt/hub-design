---
area: docs
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/proximos-passos.md]
commit_conferido: 4052703
---

# Quem valida não tem ligação com o membro; Matriz ligada às competências no PRODUCT

## O que mudou

- `docs/proximos-passos.md` alterado (+18 −8 linhas).

Seções novas ou renomeadas:

- Decidido pela Dandan em 04/12

## Por quê

Não valida quem é ou foi do mesmo squad do membro, nem quem trabalhou com ele em
outro squad. PRODUCT.md ganha a regra de telas do mesmo assunto mostrarem as mesmas
informações. proximos-passos registra a P19 como pendência do Felipe e o que a Dandan
decidiu em 04/12.

## Specs atualizadas

- docs/proximos-passos.md

## Diff original

Reconstruído de `git show 4052703`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/proximos-passos.md b/docs/proximos-passos.md
index d4ac692..25c80ab 100644
--- a/docs/proximos-passos.md
+++ b/docs/proximos-passos.md
@@ -111,10 +111,10 @@ Amanda e Sther, além da Dandan.
 
 | # | Pergunta | Quem decide | O que bloqueia | O que já se sabe |
 | --- | --- | --- | --- | --- |
-| 9 | Quem não pode validar: ninguém do squad, ou só quem é do mesmo projeto? | Time. As regras de validação em `docs/validation.md` vêm do Daniel | Alinhar o doc ao código | `docs/validation.md` e o `PRODUCT.md` dizem "de fora do squad". O código tira só quem é do mesmo projeto. A pergunta do 7K está sem decisão |
+| 9 | Quem não pode validar | Dandan, 04/12 | Nada | **Decidido:** não valida quem é ou foi do mesmo squad do membro, nem quem trabalhou com ele em outro squad. O código já faz isso. Ver "Decidido pela Dandan em 04/12" |
 | 10 | Trocar "ainda não" por "Retorno para crescer"? | Time | O texto do resultado da indicação do capitão | Ninguém respondeu |
 | 11 | Mínimo de anos de atuação para ser validador? | Time | O roteiro de aprovação | `docs/validation.md`: a sugestão é não fixar na v1 e calibrar na prática |
-| 12 | Como fica a validação aberta (P19)? | Time | Não dá para dizer: o repositório não descreve a P19 | Vem do levantamento de Validadores. Descrever antes de decidir |
+| 12 | Como fica a validação aberta (P19)? | Felipe | Não dá para dizer: o repositório não descreve a P19 | **Pendência do Felipe.** A ideia é dele e não está escrita em lugar nenhum. Ele descreve a P19 antes de o time decidir |
 | 13 | Os Avisos da validação passam para o sino, e o painel Avisos sai? | Time | A tela da fila do validador | Hoje os avisos estão no sino e num painel lateral aberto pela fila |
 
 ### Perfil, Matriz e identidade
@@ -130,13 +130,23 @@ Amanda e Sther, além da Dandan.
 
 | # | Pergunta | Quem decide | O que bloqueia | O que já se sabe |
 | --- | --- | --- | --- | --- |
-| 18 | Critério de acesso ao mural de vagas | Time | A etapa 3 inteira e a checklist de acesso | `docs/achievements/spec.md`: opção A (piso literal do roadmap), B (piso com tempo de evidência, recomendada) ou C (tempo de casa e publicações, que muda o `PRODUCT.md`). Regra de hoje: ter participado de squad ou ter validação registrada |
+| 18 | Critério de acesso ao mural de vagas | Time | A etapa 3 inteira | **Fica depois do MVP** (Dandan, 04/12). Opções na `docs/achievements/spec.md`: A (piso literal do roadmap), B (piso com tempo de evidência) ou C (tempo de casa e publicações, que muda o `PRODUCT.md`). Regra de hoje: ter participado de squad ou ter validação registrada |
 | 19 | "Participou de squad" é entrar ou ter entrega aceita? | Time | O piso de acesso à vaga e as conquistas de squad | Pergunta 2 da spec de conquistas |
 | 20 | Evidência insuficiente conta para "Validado"? | Time | O estágio "Validado" da jornada | Pergunta 3 da spec de conquistas. A validação com evidência insuficiente é uma validação registrada |
-| 21 | O XP aparece no perfil sem comparação com outros membros? | Time | O perfil público na etapa 4 | Pergunta 5 da spec. O `PRODUCT.md` já diz que XP não aparece em ranking |
-| 22 | Qual é a fonte para "He4rt antes do Hub"? | Time | A conquista 80, que é manual | Pergunta 7 da spec. Opções citadas: cargo do Discord, cadastro antigo |
+| 21 | O XP aparece no perfil sem comparação com outros membros? | Time | O perfil público na etapa 4 | XP é gamificação, que está sendo pensada em outro lugar: **fica depois do MVP** (Dandan, 04/12). O `PRODUCT.md` já diz que XP não aparece em ranking |
+| 22 | Qual é a fonte para "He4rt antes do Hub"? | Time | A conquista 80, que é manual | A Dandan lembra que todo o histórico de contribuições antigas existe e nada é apagado; não sabe se as contas antigas permanecem. Falta escolher qual registro vale como prova (cargo do Discord, cadastro antigo ou o histórico de contribuições) |
 
-Quem concede conquista manual, e com que limite, também está em aberto (pergunta 6 da spec).
+Quem concede conquista manual: **só a staff**, e só conquistas que ela mesma criar e controlar (Dandan, 04/12). Falta a tela de concessão. O limite continua em aberto (pergunta 6 da spec).
+
+### Decidido pela Dandan em 04/12
+
+| Tema | Decisão | Estado |
+| --- | --- | --- |
+| Quem não pode validar | Não valida quem é ou foi do mesmo squad do membro (qualquer projeto, em qualquer época, capitão incluído), nem quem trabalhou com ele em outro squad. A validação é de alguém sem ligação com o membro | No código (`inConflict`, em `src/mocks/validation.ts`), com teste |
+| Matriz e Competências | As duas se ligam. A validação dita as áreas, e telas que tratam do mesmo assunto mostram as mesmas informações | Regra no `PRODUCT.md`. A ligação ainda não existe no código |
+| Mural de vagas | Depois do MVP | Sem código |
+| XP | Depois do MVP (gamificação) | Sem código |
+| Conquista manual | Só a staff, para conquistas que ela mesma criar e controlar | Falta a tela |
 
 ### Decidido com discordância, e propostas
 
@@ -198,9 +208,9 @@ Depende de: itens 1 a 8 decididos e do passo 1.
 
 ### 5. Validação: o que falta depois das decisões
 
-Depende de: itens 9 a 13 decididos.
+Depende de: itens 10 a 13 decididos. A P19 (item 12) é pendência do Felipe.
 
-- Alinhar quem não pode validar no doc e no código.
+- Quem não pode validar já está decidido e no código (ver "Decidido pela Dandan em 04/12").
 - Indicação do capitão para a validação, com o texto do item 10.
 - Áreas novas da validação, quando o catálogo de funções crescer (item 3).
 
````
