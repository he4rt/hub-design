---
area: docs
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/proximos-passos.md]
commit_conferido: bfe2117
---

# Mudar capitão de squad exige motivo; decisões da Dandan de 04/12 em proximos-passos

## O que mudou

- `docs/proximos-passos.md` alterado (+8 −8 linhas).

## Por quê

O commit `bfe2117` não traz justificativa além do título.

## Specs atualizadas

- docs/proximos-passos.md

## Diff original

Reconstruído de `git show bfe2117`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/proximos-passos.md b/docs/proximos-passos.md
index a42299c..63d66ea 100644
--- a/docs/proximos-passos.md
+++ b/docs/proximos-passos.md
@@ -91,10 +91,10 @@ Amanda e Sther, além da Dandan.
 | 2 | Quem aprova uma issue sugerida por membro de fora? | Time | A lista de issues na página do teste de entrada, quando a sugestão vem de fora | A staff e os capitães marcam issues com um rótulo. Membros de fora podem sugerir (7K). Sem issues: "Sem issues no momento" e a opção de propor uma melhoria |
 | 3 | Quais áreas entram na lista do MVP, e como a validação trata PO e QA? A tela do catálogo já está decidida (ver abaixo) | Time | A lista inicial do catálogo e a ordem de abrir cada área na validação. Função nova só entra depois de abrir a área na validação | Hoje: Front-end, Back-end e Mobile. O 7K sugeriu Análise de Dados, Infraestrutura, QA, DevOps, Cybersecurity e PO (se o capitão não for o PO). Na v1 a validação é só de desenvolvimento; Dados e QA são focos dentro das áreas (`docs/validation.md`) |
 | 4 | Estado "descartado" do projeto ou "só encerra concluído"? | Dandan confirma | O fluxo do projeto que não tem como seguir | A decisão de 04/12 diz que o projeto só encerra com os critérios de aceite cumpridos. A proposta de projeto "descartado" (7K e Dandan) a contradiz. As entregas aceitas e validadas ficariam na trajetória |
-| 5 | Prazo e prorrogação do afastamento temporário do capitão. Quem pode ser interino? | Time | A regra do afastamento temporário | Decidido: o subcapitão assume; sem subcapitão, a staff convida um interino; só se ninguém assumir o projeto pausa. Proposta da Dandan, sem confirmação: prazo de 30 dias com uma prorrogação pela staff; interino pode ser subcapitão, alguém do squad ou alguém sem squad; capitão ou membro de outro squad não pode |
+| 5 | Prazo e prorrogação do afastamento temporário do capitão. Quem pode ser interino? | Dandan | Nada | **Decidido** pela Dandan nas conversas com a Amanda (04/12). Detalhe em `docs/squads.md` |
 | 6 | O que acontece com candidatura e lista de espera quando o projeto é pausado? | Time | A pausa do projeto | O 7K respondeu "Sim", sem dizer a quê. A Amanda: com o projeto pausado, as pessoas ficam livres para outro projeto da mesma área e perdem a vaga reservada |
-| 7 | A staff pode convidar o capitão de outro squad ativo? | Dandan, 04/12 | Nada | **Decidido:** pode, mas só se o squad de origem já tem subcapitão pronto. A trava está no código. Falta exigir um subcapitão em todo squad |
-| 8 | O capitão que pausou fica bloqueado de conduzir outro projeto? | Time | O acompanhamento do capitão | Só a Amanda respondeu: fica bloqueado, salvo justificativa plausível. Já está decidido que o Hub não bloqueia ninguém sozinho |
+| 7 | A staff pode convidar o capitão de outro squad ativo? | Dandan, 04/12 | Nada | **Decidido:** pode, mas só se o squad de origem já tem subcapitão pronto, a pessoa aceita e a staff escreve o motivo da mudança. A trava está no código. Falta exigir um subcapitão em todo squad |
+| 8 | O capitão que pausou fica bloqueado de conduzir outro projeto? | Dandan, 04/12 | O estado "Pausado" | **Decidido:** sim, com um prazo curto, ajustável em Regras dos squads. O número ainda não existe, e o estado "Pausado" também não |
 
 #### Catálogo de áreas: o que está decidido e o que está em aberto
 
@@ -112,8 +112,8 @@ Amanda e Sther, além da Dandan.
 | # | Pergunta | Quem decide | O que bloqueia | O que já se sabe |
 | --- | --- | --- | --- | --- |
 | 9 | Quem não pode validar | Dandan, 04/12 | Nada | **Decidido:** não valida quem é ou foi do mesmo squad do membro, nem quem trabalhou com ele em outro squad. O código já faz isso. Ver "Decidido pela Dandan em 04/12" |
-| 10 | Trocar "ainda não" por "Retorno para crescer"? | Time | O texto do resultado da indicação do capitão | Ninguém respondeu |
-| 11 | Mínimo de anos de atuação para ser validador? | Time | O roteiro de aprovação | `docs/validation.md`: a sugestão é não fixar na v1 e calibrar na prática |
+| 10 | Trocar "ainda não" por "Retorno para crescer"? | Dandan, 04/12 | Nada | **Decidido:** sim. Ainda não implementado |
+| 11 | Mínimo de anos de atuação para ser validador? | Dandan, 04/12 | Nada | **Decidido:** sem mínimo de anos; basta ser maior de 18 anos |
 | 12 | Como fica a validação aberta (P19)? | Felipe | Não dá para dizer: o repositório não descreve a P19 | **Pendência do Felipe.** A ideia é dele e não está escrita em lugar nenhum. Ele descreve a P19 antes de o time decidir |
 | 13 | Os Avisos da validação passam para o sino, e o painel Avisos sai? | Time | A tela da fila do validador | Hoje os avisos estão no sino e num painel lateral aberto pela fila |
 
@@ -121,10 +121,10 @@ Amanda e Sther, além da Dandan.
 
 | # | Pergunta | Quem decide | O que bloqueia | O que já se sabe |
 | --- | --- | --- | --- | --- |
-| 14 | O interruptor "Aberta a oportunidades", que só a staff vê, continua? | Time | Sem registro | O selo público fica fora do MVP (7K). Sugestão: o interruptor continua como está |
+| 14 | O interruptor "Aberta a oportunidades", que só a staff vê, continua? | Dandan, 04/12 | Nada | **Decidido:** continua como está |
 | 15 | Matriz: o membro pode baixar a meta? | Time | A regra da meta da Matriz | Hoje a meta só pode ficar no nível de hoje ou acima. Preferência da Dandan: poder refazer a autoavaliação e baixar o nível. O time não respondeu |
 | 16 | Senioridade e áreas da Matriz | Time | A Matriz como parte do perfil | O `PRODUCT.md` diz "sem senioridade geral". A Matriz pede de Júnior 1 a Sênior. A Matriz tem 4 áreas (Front-end, Back-end, Cybersegurança e QA), o perfil tem 8 e a validação tem 3 |
-| 17 | 18+ vale para contas que vêm da Basement e do Job Finder? | Time | A integração e a identidade única | O Hub exige 18 anos no cadastro. O `PRODUCT.md` também fala em proteção para menores de idade (LGPD) |
+| 17 | 18+ vale para contas que vêm da Basement e do Job Finder? | Dandan, 04/12 | Nada | **Decidido:** sim, o 18+ vale também para essas contas. O Basement pode ter menores, e o Daniel decide isso na integração |
 
 ### Oportunidades e reconhecimento
 
@@ -134,7 +134,7 @@ Amanda e Sther, além da Dandan.
 | 19 | "Participou de squad" é entrar ou ter entrega aceita? | Time | O piso de acesso à vaga e as conquistas de squad | Pergunta 2 da spec de conquistas |
 | 20 | Evidência insuficiente conta para "Validado"? | Time | O estágio "Validado" da jornada | Pergunta 3 da spec de conquistas. A validação com evidência insuficiente é uma validação registrada |
 | 21 | O XP aparece no perfil sem comparação com outros membros? | Time | O perfil público na etapa 4 | XP é gamificação, que está sendo pensada em outro lugar: **fica depois do MVP** (Dandan, 04/12). O `PRODUCT.md` já diz que XP não aparece em ranking |
-| 22 | Qual é a fonte para "He4rt antes do Hub"? | Time | A conquista 80, que é manual | A Dandan lembra que todo o histórico de contribuições antigas existe e nada é apagado; não sabe se as contas antigas permanecem. Falta escolher qual registro vale como prova (cargo do Discord, cadastro antigo ou o histórico de contribuições) |
+| 22 | Qual é a fonte para "He4rt antes do Hub"? | Dandan, 04/12 | Nada | **Decidido:** o histórico de contribuições antigas |
 
 Quem concede conquista manual: **só a staff**, e só conquistas que ela mesma criar e controlar (Dandan, 04/12). Falta a tela de concessão. O limite continua em aberto (pergunta 6 da spec).
 
````
