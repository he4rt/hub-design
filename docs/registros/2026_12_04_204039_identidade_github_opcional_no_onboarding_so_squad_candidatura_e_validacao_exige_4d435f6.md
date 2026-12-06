---
area: identidade
tipo: Funcionalidade
orb: Squads
specs: [docs/identidade-e-perfil.md, docs/squads.md]
commit_conferido: 4d435f6a2884ce6577861e185ecee977a4301241
data_autoria: 2026-12-04T20:40:39-03:00
---

# GitHub opcional no onboarding: só squad, candidatura e validação exigem o vínculo

## O que mudou

Reconstrução do commit [4d435f6](https://github.com/he4rt/hub-design/commit/4d435f6a2884ce6577861e185ecee977a4301241).
O diff original abaixo preserva integralmente as inclusões, remoções, limites, exemplos e notas das specs desta orb nesse commit.
O timestamp do nome é a data de autoria do Git (`%aI`/`%ad`) convertida para Brasília (`America/Sao_Paulo`), não a data desta reconstrução nem a do merge.

## Por quê

Preservar a sequência verificável da documentação anterior ao modelo de registros.
O título reproduz a mensagem original; este registro não atribui nova aprovação a uma regra histórica.
Regras substituídas ou hipóteses do diff são histórico, não contrato atual. O estado vigente está nas specs.

## Specs atualizadas

- `docs/identidade-e-perfil.md`
- `docs/squads.md`

## Alteração original preservada

````diff
diff --git a/docs/identidade-e-perfil.md b/docs/identidade-e-perfil.md
index 75672d6..fe4217c 100644
--- a/docs/identidade-e-perfil.md
+++ b/docs/identidade-e-perfil.md
@@ -23,8 +23,8 @@ Este documento as incorpora assim:
   única e compartilhada com a Basement e o Job Finder. No protótipo, a conta mora na tabela `users` do
   Hub e a origem (`hub`, `basement`, `job-finder`) é só um campo.
 - O cadastro é a partir de 18 anos. Quem informa menos não ganha conta, e nada do que digitou é guardado.
-- Depois do cadastro vêm as perguntas do perfil (onboarding): GitHub, objetivo, áreas, ponto de partida
-  e linguagens. Hoje o GitHub é obrigatório para todos; o time decidiu que só será exigido para squad,
+- Depois do cadastro vêm as perguntas do perfil (onboarding): objetivo, áreas, ponto de partida
+  e linguagens. O GitHub não é pergunta do onboarding: é opcional para entrar no Hub e só é exigido para squad,
   candidatura e validação.
 - Todo perfil nasce privado. O membro publica o perfil, e só então qualquer pessoa com o link o lê, em
   `/members/:username`.
@@ -38,7 +38,7 @@ Este documento as incorpora assim:
 | --- | --- | --- |
 | Idade mínima | 18 anos, conferida no cadastro. Abaixo disso, não cria conta e não guarda nada | Código; `PRODUCT.md` (LGPD, menores) |
 | Termos e aviso de coleta | Um só aceite no cadastro, com os dois textos linkados | Código |
-| GitHub | Só é exigido para entrar em squad, se candidatar e pedir validação. Para entrar no Hub e usar Feed e Mural, não. Decidido em 04/12, ainda não implementado: o onboarding só termina com o GitHub vinculado | Time de produto, 04/12 (consenso) |
+| GitHub | Só é exigido para entrar em squad, se candidatar e pedir validação. Para entrar no Hub e usar Feed e Mural, não. Implementado: o onboarding não pede o GitHub, e as ações de squad, candidatura e validação recusam sem ele | Time de produto, 04/12 (consenso) |
 | Perfil | Nasce privado. O membro publica | Código; `PRODUCT.md` ("O membro controla a vitrine") |
 | Visibilidade dos registros | Três níveis por registro: privado, comunidade (membros logados) e público. O formulário começa em privado | Código |
 | Projeto de squad no perfil | A participação em squad faz parte da trajetória e não sai do perfil. Sai a opção de esconder. Quem não quer aparecer deixa o perfil não publicado (aparece como "Um membro"). Decidido em 04/12, ainda não implementado: o código tem o interruptor em Configurações › Trajetória | Time de produto, 04/12 (7K, Amanda, Dandan) |
@@ -107,17 +107,16 @@ para o app, ou para o onboarding se ele não terminou.
 
 ## Onboarding
 
-Rota `/app/onboarding`, uma pergunta por tela, com "Pergunta N de 5". Abre na primeira pergunta ainda sem
+Rota `/app/onboarding`, uma pergunta por tela, com "Pergunta N de 4". Abre na primeira pergunta ainda sem
 resposta. Quem criou a conta na Basement ou no Job Finder vê "Sua conta He4rt foi criada na Basement. Faltam
 só algumas perguntas para o Hub." e começa onde parou.
 
 | # | Pergunta | Opções | Obrigatória |
 | --- | --- | --- | --- |
-| 1 | Vincule o seu GitHub | Vínculo pelo GitHub (OAuth) | Sim, hoje |
-| 2 | O que você quer agora? | Aprender; Conseguir trabalho; Evoluir onde estou | Sim |
-| 3 | Quais áreas te interessam? | Front-end, Back-end, Full-stack, Mobile, QA, DevOps, Dados/IA, Cybersec; ao menos uma | Sim |
-| 4 | Qual é o seu ponto de partida? | Estou começando; Júnior; Pleno; Sênior | Sim |
-| 5 | Quais linguagens te interessam? | Até 5, de uma lista fixa de 23 | Não: tem "Pular" |
+| 1 | O que você quer agora? | Aprender; Conseguir trabalho; Evoluir onde estou | Sim |
+| 2 | Quais áreas te interessam? | Front-end, Back-end, Full-stack, Mobile, QA, DevOps, Dados/IA, Cybersec; ao menos uma | Sim |
+| 3 | Qual é o seu ponto de partida? | Estou começando; Júnior; Pleno; Sênior | Sim |
+| 4 | Quais linguagens te interessam? | Até 5, de uma lista fixa de 23 | Não: tem "Pular" |
 
 - Só se avança depois de responder as anteriores: "Responda às etapas anteriores antes de continuar."
 - A última resposta (ou o "Pular" das linguagens) termina o onboarding (`onboardedAt`) e dispara
@@ -126,8 +125,15 @@ só algumas perguntas para o Hub." e começa onde parou.
 - O ponto de partida não aparece no perfil público. O texto da tela promete que o capitão o vê ao analisar
   uma candidatura, mas a API não manda o campo a outras contas (ver [Em aberto](#em-aberto)).
 - O objetivo pode ser mudado depois em Configurações.
-- O app só abre com o onboarding terminado **e** o GitHub vinculado. Quem desvincula o GitHub volta para a
-  primeira pergunta.
+- O app só abre com o onboarding terminado. O GitHub não conta: quem não o vinculou usa o Feed e o Mural
+  normalmente. A última pergunta avisa que o GitHub é opcional e que é preciso para entrar num squad, se
+  candidatar ou pedir validação.
+- **GitHub nas ações.** Sem o GitHub, estas ações recusam com uma mensagem que diz para quê ele serve, e a
+  tela troca o botão por "Vincular o GitHub" (que leva a Configurações › Contas vinculadas): se candidatar
+  a um projeto ("Vincule o GitHub para participar de squads."), confirmar o lugar oferecido, pedir validação
+  ("Vincule o GitHub para pedir validação.") e pedir para ser validador ("Vincule o seu GitHub para
+  validar."). O teste de entrada acha o PR pela conta do GitHub: sem o vínculo a página leva a vinculá-lo e o
+  webhook é ignorado. Cada recusa dispara `github_required_refused`, com a ação que pediu.
 - Ao vincular o GitHub, o Hub deixa uma sugestão de áreas e linguagens para a pessoa adicionar ao perfil ou
   descartar (em Contas vinculadas). A sugestão é fixa no protótipo (ver [`integracoes.md`](./integracoes.md)).
 
@@ -275,7 +281,7 @@ Resumo. O catálogo, as regras de apuração e a visibilidade estão em [`achiev
 | `/app/login` | Entrar | Visitante |
 | `/app/register` | Criar conta | Visitante |
 | `/app/forgot-password`, `/app/reset-password/:token` | Recuperar senha | Visitante |
-| `/app/onboarding` | Perguntas do perfil | Conta sem onboarding ou sem GitHub |
+| `/app/onboarding` | Perguntas do perfil | Conta sem onboarding |
 | `/app/terms`, `/app/usage-data` | Termos e aviso de coleta | Todos |
 | `/app/settings/profile` | Perfil, trajetória, publicação | Membro |
 | `/members/:username` | Perfil público | Todos, conforme a publicação |
@@ -310,7 +316,7 @@ outra conta."). Nenhuma ação do perfil aceita outro usuário.
 ### Eventos de medição
 
 `account_created`, `onboarding_started`, `onboarding_step_completed`, `onboarding_skipped`,
-`onboarding_completed`, `account_linked`, `profile_completed`, `profile_published`,
+`onboarding_completed`, `github_required_refused`, `account_linked`, `profile_completed`, `profile_published`,
 `profile_unpublished`, `signup_blocked_underage`, `trajectory_record_added`, `trajectory_record_updated`,
 `trajectory_record_deleted`, `profile_cover_updated`. O catálogo completo e o que dispara de fato está em
 [`metricas.md`](./metricas.md). Os eventos só gravam numa tabela local.
@@ -338,7 +344,7 @@ O quadro completo está em [`privacidade.md`](./privacidade.md). No perfil:
   provedor." ou "Vincule a conta pelo próprio provedor.").
 - **GitHub:** sem configuração, `/api/github/oauth/start` mostra "GitHub não configurado". GitHub sem
   e-mail público ou verificado: "Seu GitHub não mostra um e-mail. Crie a conta com e-mail e senha e vincule
-  o GitHub nas perguntas do perfil." GitHub de outra conta: "Este GitHub já está vinculado a outra conta."
+  o GitHub depois, em Configurações." GitHub de outra conta: "Este GitHub já está vinculado a outra conta."
 - **Onboarding:** pergunta pulada fora da ordem; "Pular" em pergunta obrigatória.
 - **Perfil:** nada preenchido (cartão de completude); perfil privado; perfil sem trajetória ("ainda não
   publicou registros na trajetória"); perfil inexistente; foto ou capa grande demais; Sobre acima de 5.000
@@ -349,7 +355,7 @@ O quadro completo está em [`privacidade.md`](./privacidade.md). No perfil:
 ## Ações de debug
 
 Cada tela registra as suas (Alt+D): preencher conta da Basement e do Job Finder no login; menor de 18,
-sem aceite, usuário em uso e e-mail já cadastrado no cadastro; vincular GitHub simulado e recomeçar as
+sem aceite, usuário em uso e e-mail já cadastrado no cadastro; recomeçar as
 perguntas no onboarding; abrir cada aba, perfil completo, sem trajetória, privado, de validador e
 inexistente, e vários cenários de trajetória no perfil público. As ações que mudam o estado direto só
 funcionam com `HUB_DEBUG=1`.
@@ -400,9 +406,6 @@ Não são regra. Cada item diz o que o código faz hoje.
 
 ## Ainda não implementado
 
-- **GitHub opcional.** Decidido em 04/12, consenso: o GitHub só é exigido para squad, candidatura e
-  validação. O onboarding ainda só termina com o GitHub vinculado, e o app volta ao onboarding quem o
-  desvincula.
 - **Participação em squad sempre no perfil.** Decidido em 04/12: sai a opção de esconder. O código ainda
   tem o interruptor (`panel-app.settings.trajectory.squad-participations.update`).
 - **Enquete mensal do objetivo.** Decidido em 04/12, consenso. Não existe tela, tabela nem evento. Depende
diff --git a/docs/squads.md b/docs/squads.md
index 43ac709..4f5ed05 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -47,7 +47,7 @@ não responderam). Este documento as incorpora assim:
 | Quem segue para o projeto novo | O capitão escolhe pessoa por pessoa ao criar o projeto; quem é levada pode recusar com "Não vou continuar" em 3 dias; quem não é levada recebe um retorno privado (03/12, confirmado em 04/12) | Dandan; time de produto, 04/12 |
 | Encerramento | O projeto só encerra com os critérios de aceite cumpridos. O capitão pede; a staff confere ou devolve dizendo o que falta. O capitão não encerra por desistência: se não quer seguir, pede para sair (04/12). Mudou em 04/12: antes era "a staff aprova ou recusa com motivo, e o capitão pede de novo só 7 dias depois" (03/12). Decidido em 04/12, ainda não implementado: o código ainda tem a regra dos 7 dias | Time de produto, 04/12 |
 | Troca de capitão | Sempre com motivo: "a troca precisa de motivo, não pode ser porque alguém da staff quer" (03/12) | Dandan |
-| GitHub | Exigido só para entrar em squad, se candidatar e pedir validação. Para entrar no Hub e usar Feed e Mural, não é exigido (04/12, consenso). Mudou em 04/12: antes era "obrigatório para todo mundo na plataforma" (Daniel, rodada 1). Decidido em 04/12, ainda não implementado: o onboarding ainda exige vincular o GitHub | Time de produto, 04/12 |
+| GitHub | Exigido só para entrar em squad, se candidatar e pedir validação. Para entrar no Hub e usar Feed e Mural, não é exigido (04/12, consenso). Mudou em 04/12: antes era "obrigatório para todo mundo na plataforma" (Daniel, rodada 1). Implementado em 04/12: o onboarding não pede mais o GitHub, e candidatura, lugar oferecido e pedido de validação recusam sem ele | Time de produto, 04/12 |
 | Teste de entrada | Um PR merged num repositório da organização He4rt, revisado por uma pessoa, sem merge automático. Vale para sempre e para qualquer squad, como piso; o nível do projeto fica nos critérios por função. Teste por nível de complexidade fica para depois do MVP (04/12) | Daniel, rodadas 1 e 2; time de produto, 04/12 |
 | Quem revisa o teste | Qualquer pessoa da staff da He4rt | Daniel, rodada 3 |
 | Seleção | O capitão decide 100%, pelos critérios de cada função; perguntas abertas são opcionais. Cada critério é "Essencial" ou "Desejável": apta é quem cumpre todos os essenciais e metade dos desejáveis, arredondando para cima (04/12). Mudou em 04/12: antes era "metade dos critérios, nenhum obrigatório". Decidido em 04/12, ainda não implementado | Daniel, rodada 1; critérios por função, Dandan em 03/12; Essencial e Desejável, time de produto, 04/12 |
@@ -97,9 +97,10 @@ critérios, e a entrada em duas camadas. Ficam fora desta spec:
 - Em 04/12 o time decidiu que o GitHub só é exigido para entrar em squad, se candidatar e pedir
   validação. O `PRODUCT.md` ainda diz "O GitHub é obrigatório para todos" e precisa ser atualizado por
   quem cuida dele. Nada da lista de 04/12 está no `PRODUCT.md`: a regra vale por este documento.
-- O onboarding exige vincular o GitHub na primeira pergunta; quem entrou pelo GitHub já a tem
-  respondida, e uma conta antiga sem GitHub volta a essa pergunta ao entrar no app. Decidido em 04/12, ainda não implementado: com a regra
-  nova, o onboarding deixa de exigir.
+- O onboarding não pede o GitHub (decidido em 04/12). Quem não o vinculou entra no app e usa o Feed e o
+  Mural; ao tentar se candidatar, confirmar um lugar oferecido ou pedir validação, a ação recusa com
+  "Vincule o GitHub para participar de squads." (ou "...para pedir validação.") e a tela leva a
+  Configurações › Contas vinculadas.
 - A identidade é compartilhada com a Basement e o Job Finder, e quem cuida dela precisa saber da
   nova exigência.
 
````
