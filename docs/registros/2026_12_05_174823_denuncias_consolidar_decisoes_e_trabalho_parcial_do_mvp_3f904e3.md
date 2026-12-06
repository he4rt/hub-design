---
area: denuncias
tipo: Funcionalidade
orb: Squads
specs: [docs/denuncias-e-pedidos.md, docs/identidade-e-perfil.md, docs/squads.md, docs/staff.md]
commit_conferido: 3f904e3d280ca8e95a43dbda3fcfccc08b4d1c65
data_autoria: 2026-12-05T17:48:23-03:00
---

# Consolidar decisões e trabalho parcial do MVP

## O que mudou

Reconstrução do commit [3f904e3](https://github.com/he4rt/hub-design/commit/3f904e3d280ca8e95a43dbda3fcfccc08b4d1c65).
O diff original abaixo preserva integralmente as inclusões, remoções, limites, exemplos e notas das specs desta orb nesse commit.
O timestamp do nome é a data de autoria do Git (`%aI`/`%ad`) convertida para Brasília (`America/Sao_Paulo`), não a data desta reconstrução nem a do merge.

## Por quê

Preservar a sequência verificável da documentação anterior ao modelo de registros.
O título reproduz a mensagem original; este registro não atribui nova aprovação a uma regra histórica.
Regras substituídas ou hipóteses do diff são histórico, não contrato atual. O estado vigente está nas specs.

## Specs atualizadas

- `docs/denuncias-e-pedidos.md`
- `docs/identidade-e-perfil.md`
- `docs/squads.md`
- `docs/staff.md`

## Alteração original preservada

````diff
diff --git a/docs/denuncias-e-pedidos.md b/docs/denuncias-e-pedidos.md
index 3172b6c..efd3f4f 100644
--- a/docs/denuncias-e-pedidos.md
+++ b/docs/denuncias-e-pedidos.md
@@ -2,12 +2,18 @@
 
 Regras do canal de denúncias e da fila de **Pedidos** da staff (`/admin/squads/requests`). A fila existe no
 código, em `src/modules/panel-admin/features/squads/squads/requests` e em `staffRequests`
-(`src/mocks/squads.ts`). O **canal de denúncias** só está decidido: não tem tela, tabela nem ação.
+(`src/mocks/squads.ts`). O **canal de denúncias** tem implementação parcial no checkout, ainda
+pendente de integração e verificação para o MVP.
 
 Este documento separa os dois com clareza:
 
-- **Pedidos** é o que o código faz hoje.
-- **Canal de denúncias** é **Decidido em 04/12, ainda não implementado**.
+- **Pedidos de squad:** fila existente, com alterações parciais de revisão de projeto e sugestões de issues.
+- **Canal de denúncias e dúvidas:** código parcial em `/app/staff` e `/admin/community/reports`,
+  com ações, tabelas e recorte por quem lê (`src/mocks/reports.ts`). Falta comprovar permissões,
+  anonimato, primeira resposta, decisão e recurso. Continua **pendente do MVP**.
+
+O estado atualizado de entrega prevalece sobre as notas de ausência da conferência anterior abaixo:
+[`pendencias-mvp.md`](./pendencias-mvp.md). Ter arquivos não comprova que o fluxo funciona.
 
 Os pedidos de squads (encerramento, extensão, alocar capitão) estão também em [`squads.md`](./squads.md).
 A moderação manual do Feed está em [`feed.md`](./feed.md). A denúncia no Showcase é proposta em
@@ -21,8 +27,8 @@ A moderação manual do Feed está em [`feed.md`](./feed.md). A denúncia no Sho
 - O prazo da staff é de 3 dias, ajustável na tela de Regras dos squads. Passado o prazo, a linha mostra
   "Venceu em [data]". Nada é decidido sozinho.
 - O membro não envia pedido nenhum à staff por essa fila. Quem pede é o capitão, por ações de squad.
-- O **canal de denúncias** foi decidido em 04/12 e não existe no código: quem vê, prazos e o que cada
-  parte recebe.
+- O **canal de denúncias** foi decidido em 04/12: quem vê, prazos e o que cada parte recebe.
+  A implementação parcial ainda não é uma entrega concluída.
 - A denúncia é anônima para a pessoa denunciada. A staff sabe quem denunciou. O capitão nunca vê.
 
 ## Decisões
@@ -159,15 +165,15 @@ O canal de denúncias não tem evento. O `showcase.md` propõe `showcase_report_
 
 ## Ainda não implementado
 
-- **Canal de denúncias.** Decidido em 04/12. Não há botão de denunciar, tela da staff, tabela, grupo
-  designado, aviso a quem denunciou, aviso à pessoa denunciada nem recurso.
-- **Revisão do projeto do capitão.** Decidido em 04/12: rascunho, checklist e prazo de 3 dias. Não
-  existe esse tipo de pedido. Hoje o capitão cria o projeto sem conferência da staff (`squads.md`).
+- **Canal de denúncias.** Botões, telas, ações, modelo e recorte têm código parcial. Falta integrar e
+  comprovar grupo designado, permissões, avisos, decisão e recurso. Pendente do MVP.
+- **Revisão do projeto do capitão.** Rascunho, checklist e prazo de 3 dias têm código parcial nas
+  páginas de projeto e Pedidos; ainda pendentes de integração e verificação para o MVP.
 - **Alerta de pedido sem resposta.** Decidido em 04/12 para a revisão do projeto: destaque na fila, com
   alerta. Hoje todo pedido vencido só mostra "Venceu em".
-- **Encerrar o projeto pela conferência da staff.** Decidido em 04/12: a staff confere ou devolve
-  dizendo o que falta, e sai o "pedir de novo em 7 dias". O código ainda recusa com motivo e usa a
-  regra `end_request_retry_days` (7).
+- **Encerrar o projeto pela conferência da staff.** Código parcial remove a espera de 7 dias e
+  registra critérios conferidos. Verificar pedido, devolução e encerramento direto; nenhum deles pode
+  dispensar a conclusão do projeto.
 - **Contestação na fila.** Entra quando tiver tela.
 
 ## Em aberto
diff --git a/docs/identidade-e-perfil.md b/docs/identidade-e-perfil.md
index 51ef8ec..a53ab4e 100644
--- a/docs/identidade-e-perfil.md
+++ b/docs/identidade-e-perfil.md
@@ -1,5 +1,9 @@
 # Identidade e perfil
 
+**Revisão de 05/12:** este documento reúne regras e a conferência anterior do protótipo. O estado de
+entrega atualizado está em [`pendencias-mvp.md`](./pendencias-mvp.md): perfil e enquete têm alterações
+parciais, enquanto conta, senha e OAuth já têm código registrado. Não confundir isso com release verificado.
+
 Spec do domínio "Identidade e trajetória" do `PRODUCT.md`: cadastro, login, onboarding, perfil, trajetória
 e perfil público. É o "documento complementar de identidade" que o `PRODUCT.md` cita. A Matriz e as
 competências estão em [`competencias.md`](./competencias.md), o que cada dado mostra a quem está em
@@ -91,7 +95,8 @@ para o app, ou para o onboarding se ele não terminou.
   termina. Mora na API, na tabela `login_attempts` (`guard`, `email`, `attempts`, `locked_until`,
   `last_attempt_at`), fora do modelo: as ações a leem pelo `loginThrottle` de `src/mocks/login-throttle.ts`,
   que a API instala, e `replaceRows` não a apaga. Os números são constantes nomeadas (`LOGIN_MAX_ATTEMPTS`,
-  `LOGIN_LOCK_MINUTES`) e são sugestão; o time não decidiu (ver [Em aberto](#em-aberto)). Evento:
+  `LOGIN_LOCK_MINUTES`), aprovados pela Dandan: 5 erros e 15 minutos. Configuração pelo super admin
+  fica para próximos passos. Evento:
   `login_locked`, com `guard`, sem e-mail. A senha certa de um membro na entrada da administração não conta
   como erro. Login social e a troca de senha logada não passam por este limite.
 - **Login social.** Discord, GitHub e Google, nas telas de entrar e de cadastrar. O resultado depende do
@@ -152,7 +157,9 @@ só algumas perguntas para o Hub." e começa onde parou.
 
 - O cadastro confere a idade: 18 anos ou mais. É a única conferência.
 - O login de uma conta já existente (e-mail e senha, ou provedor social com e-mail de uma conta) não
-  confere a idade, inclusive nas contas vindas da Basement e do Job Finder. Ver [Em aberto](#em-aberto).
+  confere a idade, inclusive nas contas vindas da Basement e do Job Finder. **Regra confirmada:** 18+
+  também vale para essas contas. A integração precisa impedir entrada abaixo da idade; não há base antiga
+  de produção a migrar. O estado atual do código não é uma exceção à regra.
 - Os termos e o aviso de coleta dizem a mesma coisa: abaixo de 18 a conta não é criada e nenhum dado é
   guardado.
 
@@ -412,12 +419,9 @@ funcionam com `HUB_DEBUG=1`.
 
 Não são regra. Cada item diz o que o código faz hoje.
 
-- **Limite de tentativas de login.** O código limita a 5 senhas erradas seguidas, com espera de 15 minutos,
-  por e-mail e por entrada (membro e administração). Os números são sugestão; o time não os decidiu, nem se
-  a espera deve ser por e-mail, por IP ou pelos dois, nem se a troca de senha logada também deve ter limite.
-- **Idade no login.** O `PRODUCT.md` fala em proteção a menores e o cadastro bloqueia menores de 18. O
-  login de conta antiga, inclusive da Basement e do Job Finder, não confere a idade. O time ainda não
-  decidiu se o 18+ vale para essas contas e como conferir.
+- **Limite por IP e troca de senha.** O limite aprovado é 5 senhas erradas e 15 minutos, implementado
+  por e-mail e entrada. Proteções adicionais não foram definidas. Configuração pelo super admin é evolução
+  posterior, não motivo para retirar a proteção atual.
 - **Confirmação de e-mail sem tela.** A ação e a rota existem e nenhuma tela as chama. Falta decidir onde
   a pessoa pede e confirma, e se o e-mail confirmado muda alguma regra (hoje só a conquista "e-mail
   confirmado" lê o campo). `verifyEmail` também não dispara `email_verified`.
@@ -426,11 +430,12 @@ Não são regra. Cada item diz o que o código faz hoje.
   aceitou: as contribuições nos squads ficam no log e as validações, dadas ou recebidas, ficam **sem o nome do
   titular**. O levantamento de lacunas de 04/12 registra uma decisão do Daniel de 02/12 com outro texto:
   as validações **deixam de existir para o membro, inclusive no perfil público**, e continuam no histórico de
-  quem as registrou. Os dois não batem e o time não resolveu: o código não escolheu o lado do Daniel. Hoje, na
+  quem as registrou. Não afirmar contradição sem conferir o acesso resultante. Hoje, na
   conta excluída, a validação continua no histórico do validador (com o membro como "Um membro") e some do
-  perfil público porque o perfil deixa de existir; o que a decisão do Daniel pede a mais é apagar também o
-  registro do histórico de quem validou. Falta o time dizer qual texto vale (e então mudar os termos ou
-  `anonymizeAccount` em `src/mocks/account-deletion.ts`). Outros pontos em aberto da exclusão: o pedido por
+  perfil público porque o perfil deixa de existir. O texto citado da decisão também preserva o histórico
+  de quem registrou: ele **não autoriza apagá-lo**. Falta conferir a diferença concreta de acesso e alinhar
+  a redação dos termos, sem presumir conflito nem escolher uma remoção adicional. Se necessário, ajustar
+  `anonymizeAccount` em `src/mocks/account-deletion.ts`. Outros pontos em aberto da exclusão: o pedido por
   e-mail dos termos (seção 5) continua valendo e a seção não menciona a tela; a conta da staff não se exclui
   pela tela; o PostHog e o Clarity (ainda não integrados) precisarão apagar a pessoa também. A exclusão pela
   staff está em [`staff.md`](./staff.md).
@@ -440,8 +445,6 @@ Não são regra. Cada item diz o que o código faz hoje.
   "aparece como Um membro". Hoje só o visitante vê "Um membro" (nas páginas públicas de squad e projeto); o
   membro logado vê o nome e a foto de quem não publicou. O time não disse se o membro logado também deve
   ver "Um membro".
-- **"Aberta a oportunidades".** O interruptor que só a staff vê continua? A sugestão do time é manter como
-  está. Sem decisão.
 - **Completude e squad.** O cartão "Complete seu perfil" diz que Áreas, Linguagens, GitHub e Sobre são
   "necessários para entrar em squad", e que Cidade, Situação, LinkedIn e Foto são "necessários para se
   candidatar a vagas". Nenhuma ação confere isso: a candidatura confere teste de entrada, GitHub e código
@@ -456,8 +459,8 @@ Não são regra. Cada item diz o que o código faz hoje.
 - **Usuário.** O código não permite trocar o usuário, que é o link do perfil. Sem decisão sobre troca.
 - **Origem da conta.** O Hub guarda a origem como um campo. Sem decisão sobre quem é a fonte oficial
   única da identidade quando a Basement e o Job Finder existirem. Ver [`integracoes.md`](./integracoes.md).
-- **XP.** O `PRODUCT_METRICS.md` tem uma tabela de XP. O código não calcula XP, e os estágios da jornada
-  trocaram os níveis. Se o XP aparece no perfil público é pergunta aberta da spec de conquistas.
+- **XP.** Depois do MVP. A tabela de `PRODUCT_METRICS.md` é hipótese para a etapa de gamificação, não
+  requisito da entrega atual. Conquistas manuais da staff são um fluxo separado, com tela própria.
 - **Participação em squad no perfil.** A decisão de 04/12 tira o interruptor. Falta dizer o que acontece
   com quem já escondeu uma participação (hoje isso muda o estágio público da jornada).
 - **Modelo das conquistas no perfil.** A spec de conquistas guarda três modelos em teste; o perfil mostra a
@@ -465,16 +468,15 @@ Não são regra. Cada item diz o que o código faz hoje.
 
 ## Ainda não implementado
 
-- **Participação em squad sempre no perfil.** Decidido em 04/12: sai a opção de esconder. O código ainda
-  tem o interruptor (`panel-app.settings.trajectory.squad-participations.update`).
-- **Enquete mensal do objetivo.** Decidido em 04/12, consenso. Não existe tela, tabela nem evento. Depende
-  do Feed e da Matriz.
-- **Idade no login.** Ver Em aberto: o código só confere no cadastro.
+- **Participação em squad sempre no perfil.** Remoção do interruptor e mudanças no grafo estão parciais;
+  pendentes de integração e validação para o MVP.
+- **Enquete mensal do objetivo.** Consenso do time. Há card, histórico, ações e modelo parciais; falta
+  concluir a entrega e confirmar privacidade na API. Não é mais correto dizer que não há arquivos.
+- **Idade na entrada de conta externa.** Regra 18+ já decidida; falta completar a aplicação no fluxo.
 - **Confirmação de e-mail na interface.** Só a ação e a rota.
 - **Nova versão dos termos com novo aceite.**
-- **Regra de apuração de 44 conquistas.** Das 84 do catálogo, 44 ainda não têm regra no código
-  (`src/mocks/achievements.ts`). Também não há concessão manual: a staff não tem tela para conceder
-  "Evento He4rt" nem "Da comunidade para a comunidade".
-- **XP.** Não existe cálculo nem exibição.
-- **Login real com Discord e Google.** Hoje simulados; fora do debug a API os recusa.
+- **Conquistas automáticas sem regra e XP.** Depois do MVP. A concessão manual já tem tela em
+  `/admin/community/achievements`; ver `staff.md`.
+- **Login com Discord e Google em produção.** OAuth e botões existem; faltam credenciais e teste com
+  os provedores. Não esconder os botões. Ver `integracoes.md`.
 - **Troca de usuário e de data de nascimento.**
diff --git a/docs/squads.md b/docs/squads.md
index 75011fd..43855b8 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -4,15 +4,21 @@ Spec da etapa 2 do `PRODUCT.md` (Squads e validação), parte de squads. A valid
 [`validation.md`](./validation.md). Este documento é o "documento complementar de squads" que o
 `PRODUCT.md` cita: comportamento exato, limites e exceções.
 
-Toda URL, ação e evento abaixo é proposta para o protótipo mockado e para o port no Laravel. Nada
-aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fake e por ações de debug.
+As regras abaixo são o contrato do protótipo e do port no Laravel. A API usa Bun e SQLite; o GitHub
+tem integração real quando configurado e simulação por debug sem credenciais (`integracoes.md`).
+
+**Estado em 05/12:** há alterações parciais de projeto, entrada e pessoas no checkout. Elas continuam
+**pendentes do MVP**, não concluídas nem adiadas. O inventário de telas, modelos e verificação está em
+[`pendencias-mvp.md`](./pendencias-mvp.md). Descrições antigas do código abaixo são referências da
+conferência de 04/12; ausência de marca não comprova implementação verificada.
 
 **Decisões de 04/12/2026.** O time de produto fechou um conjunto de regras em 04/12 (Daniel e Renan
 não responderam). Este documento as incorpora assim:
 
 - **Decidido** (ou **Decidido, por maioria**) vira regra. Na maioria, a nota diz quem discordou.
 - Onde o código ainda não faz o que o time decidiu, a regra leva a marca **Decidido em 04/12, ainda
-  não implementado**, com uma frase sobre o que o código faz hoje. Sem a marca, o código já faz.
+  não implementado**, com uma frase sobre a conferência original. O estado atualizado de entrega está
+  em `pendencias-mvp.md`.
 - Quando uma regra mudou, vem a regra nova e uma linha **Mudou em 04/12: antes era …**.
 - **Proposta** e o que está **em aberto** não são regra: ficam em "Em aberto", no fim.
 
@@ -45,23 +51,23 @@ não responderam). Este documento as incorpora assim:
 | Onde o projeto nasce | No Hub, com campos padronizados: objetivo e critérios de aceite | Daniel, rodada 1 |
 | Critérios de avaliação | Saem do projeto (03/12): o validador usa os focos da área. O campo fica só para ler pedidos de validação antigos | Dandan |
 | Quem segue para o projeto novo | O capitão escolhe pessoa por pessoa ao criar o projeto; quem é levada pode recusar com "Não vou continuar" em 3 dias; quem não é levada recebe um retorno privado (03/12, confirmado em 04/12) | Dandan; time de produto, 04/12 |
-| Encerramento | O projeto só encerra com os critérios de aceite cumpridos. O capitão pede; a staff confere ou devolve dizendo o que falta. O capitão não encerra por desistência: se não quer seguir, pede para sair (04/12). Mudou em 04/12: antes era "a staff aprova ou recusa com motivo, e o capitão pede de novo só 7 dias depois" (03/12). Decidido em 04/12, ainda não implementado: o código ainda tem a regra dos 7 dias | Time de produto, 04/12 |
+| Encerramento | O projeto só encerra com os critérios de aceite cumpridos. O capitão pede; a staff confere ou devolve dizendo o que falta. O capitão não encerra por desistência: se não quer seguir, pede para sair (04/12). Mudou em 04/12: antes era "a staff aprova ou recusa com motivo, e o capitão pede de novo só 7 dias depois" (03/12). Implementado em 04/12: `requestProjectEnd` pede os critérios marcados e a staff devolve com o que falta (`decideProjectEnd`); `end_request_retry_days` saiu | Time de produto, 04/12 |
 | Troca de capitão | Sempre com motivo: "a troca precisa de motivo, não pode ser porque alguém da staff quer" (03/12) | Dandan |
 | GitHub | Exigido só para entrar em squad, se candidatar e pedir validação. Para entrar no Hub e usar Feed e Mural, não é exigido (04/12, consenso). Mudou em 04/12: antes era "obrigatório para todo mundo na plataforma" (Daniel, rodada 1). Implementado em 04/12: o onboarding não pede mais o GitHub, e candidatura, lugar oferecido e pedido de validação recusam sem ele | Time de produto, 04/12 |
 | Teste de entrada | Um PR merged num repositório da organização He4rt, revisado por uma pessoa, sem merge automático. Vale para sempre e para qualquer squad, como piso; o nível do projeto fica nos critérios por função. Teste por nível de complexidade fica para depois do MVP (04/12) | Daniel, rodadas 1 e 2; time de produto, 04/12 |
 | Quem revisa o teste | Qualquer pessoa da staff da He4rt | Daniel, rodada 3 |
-| Seleção | O capitão decide 100%, pelos critérios de cada função; perguntas abertas são opcionais. Cada critério é "Essencial" ou "Desejável": apta é quem cumpre todos os essenciais e metade dos desejáveis, arredondando para cima (04/12). Mudou em 04/12: antes era "metade dos critérios, nenhum obrigatório". Decidido em 04/12, ainda não implementado | Daniel, rodada 1; critérios por função, Dandan em 03/12; Essencial e Desejável, time de produto, 04/12 |
+| Seleção | O capitão decide 100%, pelos critérios de cada função; perguntas abertas são opcionais. Cada critério é "Essencial" ou "Desejável": apta é quem cumpre todos os essenciais e metade dos desejáveis, arredondando para cima (04/12). Mudou em 04/12: antes era "metade dos critérios, nenhum obrigatório". Implementado em 04/12 (`meetsCriteria`) | Daniel, rodada 1; critérios por função, Dandan em 03/12; Essencial e Desejável, time de produto, 04/12 |
 | Recusa | Sempre com motivo e retorno construtivo; um "não" sozinho não é enviado | Daniel, rodada 1 |
 | Retorno do capitão | Um retorno escrito em toda decisão (aceite, lista de espera, recusa), visível ao membro, ao capitão e à administração; substituiu as anotações e os dois campos da recusa | Daniel, rodada 2; retorno único, Dandan em 02/12 |
 | Acesso ao repositório | Dado quando o capitão aceita a candidatura | Daniel, rodada 1 |
 | Admin e super admin | Admin aloca o capitão; super admin faz tudo | Daniel, rodada 1 |
-| Quem cria o projeto | A staff ou o capitão, só no próprio squad, os dois com lugares e critérios por função (03/12). O capitão cria como rascunho e a staff aprova com um checklist antes de abrir as candidaturas; o projeto criado pela staff não passa por revisão (04/12). Mudou em 04/12: antes era "sem conferência da staff". Decidido em 04/12, ainda não implementado: o projeto do capitão já nasce ativo | Dandan; time de produto, 04/12 |
+| Quem cria o projeto | A staff ou o capitão, só no próprio squad, os dois com lugares e critérios por função (03/12). O capitão cria como rascunho e a staff aprova com um checklist antes de abrir as candidaturas; o projeto criado pela staff não passa por revisão (04/12). Mudou em 04/12: antes era "sem conferência da staff". Implementado em 04/12: o projeto do capitão nasce `draft` e a staff o aprova em Pedidos | Dandan; time de produto, 04/12 |
 | Regras das POCs de squads | Aprovadas como estão em "Regras aprovadas das POCs" | Dandan |
 | Grupo de código | `squads` (e `validation` para a validação) | Daniel, rodada 2 |
-| Funções do projeto | Um catálogo de áreas de desenvolvimento, definido pela staff numa tela (como Regras dos squads) e ligado às áreas da validação. Hoje: Front-end, Back-end, Mobile. O capitão escolhe as funções de que o projeto precisa; as demais ficam ocultas. Função nova entra abrindo antes a área na validação (04/12). Quais áreas entram no MVP está em aberto. Decidido em 04/12, ainda não implementado: as três funções são fixas no código (`SQUAD_ROLE_LABELS`), sem catálogo nem tela | Time de produto, 04/12 |
+| Funções do projeto | Um catálogo de áreas de desenvolvimento, definido pela staff numa tela (como Regras dos squads) e ligado às áreas da validação. Hoje: Front-end, Back-end, Mobile. O capitão escolhe as funções de que o projeto precisa; as demais ficam ocultas. Função nova entra abrindo antes a área na validação (04/12). Quais áreas entram no MVP está em aberto. Implementado em 04/12: o catálogo fica em `project_areas`, com a tela `/admin/squads/areas`; o código ainda usa `SQUAD_ROLE_LABELS` para os nomes | Time de produto, 04/12 |
 | Um projeto por vez | O squad tem um projeto ativo por vez, sem exceção. O projeto pausado continua sendo o projeto do squad. A pessoa pode fazer vários projetos no mesmo squad, um depois do outro (04/12, consenso). O código já limita a um projeto ativo; decidido em 04/12, ainda não implementado o estado pausado do projeto, que não existe | Time de produto, 04/12 |
-| Squad inativo | Nunca é apagado, porque guarda o histórico das pessoas. Sem projeto ativo, sai do Explorar padrão e aparece no filtro "Inativos" ou por link direto (04/12, consenso). Decidido em 04/12, ainda não implementado: o catálogo mostra os inativos num grupo "Inativos" no fim da lista, sem esconder do padrão | Time de produto, 04/12 |
-| Brasão | O Hub sorteia um brasão ao criar o squad, evitando os que estão em uso; o capitão personaliza; a staff não escolhe (04/12, consenso). Mudou em 04/12: antes era "escolhido pela staff ao criar o squad". Decidido em 04/12, ainda não implementado: a tela Novo squad ainda deixa a staff escolher | Time de produto, 04/12 |
+| Squad inativo | Nunca é apagado, porque guarda o histórico das pessoas. Sem projeto ativo, sai do Explorar padrão e aparece no filtro "Inativos" ou por link direto (04/12, consenso). Implementado em 04/12: o catálogo mostra os inativos só no filtro "Inativos" (`?filtro=inativos`) | Time de produto, 04/12 |
+| Brasão | O Hub sorteia um brasão ao criar o squad, evitando os que estão em uso; o capitão personaliza; a staff não escolhe (04/12, consenso). Mudou em 04/12: antes era "escolhido pela staff ao criar o squad". Implementado em 04/12: `createSquad` sorteia com `drawCrest` e a tela Novo squad não tem o seletor | Time de produto, 04/12 |
 | Inatividade | O capitão é avisado aos 7 dias sem atividade e pode liberar o lugar a partir de 14 dias sem atividade, contados da última atividade e não somados ao aviso; a pessoa tem 3 dias para responder (04/12). Mudou em 04/12: antes era 10 e 20 dias. Decidido em 04/12, ainda não implementado: o código usa 10 e 20 | Time de produto, 04/12 |
 | Saída do capitão | Sai na hora, sem período de transição; diz o motivo à staff, que é a única que o lê; o squad é avisado da saída e de quem assume, sem o motivo (04/12, maioria). Mudou em 04/12: antes era aviso com data, 7 dias recomendados. Decidido em 04/12, ainda não implementado | Time de produto, 04/12 |
 | Subcapitão | A votação abre sozinha 7 dias depois que o capitão assume, com 3 dias de inscrição e 3 de votação (04/12, maioria). Mudou em 04/12: antes eram 14, 7 e 7 dias. Decidido em 04/12, ainda não implementado | Time de produto, 04/12 |
@@ -131,7 +137,7 @@ critérios, e a entrada em duas camadas. Ficam fora desta spec:
 O capitão é um papel por squad (`Squad.captainId`), não um valor de `User.role`. Squad sem capitão é
 uma **vacancy**.
 
-As linhas "Aprovar o projeto do capitão", "Marcar issues" e "Sugerir issues" são regra de 04/12. Decidido em 04/12, ainda não implementado.
+As linhas "Aprovar o projeto do capitão", "Marcar issues" e "Sugerir issues" são regra de 04/12 e já estão no protótipo.
 
 ## Integração com o GitHub
 
@@ -222,15 +228,18 @@ As linhas "Aprovar o projeto do capitão", "Marcar issues" e "Sugerir issues" s
    e um campo opcional "Observação" do capitão. O projeto criado pela staff não passa por revisão. A staff
    tem 3 dias (regra "Prazo da staff para decidir um pedido"); sem resposta no prazo, o pedido fica em
    destaque na fila de Pedidos, com alerta, e nada é aprovado sozinho. Mudou em 04/12: antes as
-   candidaturas abriam quando o GitHub criava o repositório, sem a staff (Dandan, 03/12). Decidido em 04/12, ainda não implementado: o projeto
-   do capitão nasce `provisioning` e vira `active` sem revisão, e a fila de Pedidos não tem esse tipo.
+   candidaturas abriam quando o GitHub criava o repositório, sem a staff (Dandan, 03/12). Hoje o projeto
+   do capitão nasce `draft` (chip "Aguardando a staff"), entra em Pedidos como "Projeto novo do capitão" e só vira
+   `provisioning` quando a staff marca o checklist inteiro (`approveProjectDraft`); o repositório só é criado nesse
+   momento. Os campos novos são `projects.audience`, `projects.scope`, a definição de pronto e a revisão em
+   `project_reviews` (com a Observação do capitão e a escolha de quem continua, que só vale na aprovação).
 6. O nome do projeto é único no squad, contando os encerrados, porque cada um mantém o seu endereço.
 7. O capitão escolhe, ao criar o projeto, as funções de que precisa, do catálogo de áreas da staff (ver
    "Funções do projeto"). As demais ficam ocultas, e a validação segue as funções configuradas no projeto.
-   Decidido em 04/12, ainda não implementado: as funções são Front-end, Back-end e Mobile, fixas no código.
+   Hoje o catálogo está em `project_areas`, com a tela `/admin/squads/areas`; o projeto só abre funções ativas no catálogo, e o pedido de validação só oferece as áreas das funções do projeto (`projectValidationAreas`).
 8. O projeto tem uma definição de pronto (por exemplo: PR revisado, testes, README) que vale para toda
-   tarefa, e cada tarefa tem o seu "Pronto quando", o específico dela (04/12, consenso). Decidido em 04/12, ainda não implementado: o modelo
-   do projeto e o board não têm esses campos.
+   tarefa, e cada tarefa tem o seu "Pronto quando", o específico dela (04/12, consenso). A definição de pronto fica em `project_definition_of_done`
+   (ao menos 1 item, obrigatória) e o "Pronto quando" em `board_items.done_when`, lido da seção "Pronto quando" do corpo da issue.
 
 ### Teste de entrada
 
@@ -248,8 +257,11 @@ As linhas "Aprovar o projeto do capitão", "Marcar issues" e "Sugerir issues" s
    depois do MVP.
 8. As issues do teste: a staff marca issues no GitHub com um rótulo (por exemplo "teste-de-entrada") e a
    página do teste as lista. Capitães também marcam; membros de fora podem sugerir issues. Sem issues, a
-   página diz "Sem issues no momento" e oferece propor uma melhoria num repositório da He4rt. Decidido em 04/12, ainda não implementado: a
-   página só aponta `he4rt/primeiro-commit` e aceita qualquer repositório da organização.
+   página diz "Sem issues no momento" e oferece propor uma melhoria num repositório da He4rt. Dandan (04/12): quem aprova a issue sugerida por
+   membro de fora é a staff, na fila de Pedidos (aprova e a issue entra na lista, ou recusa com motivo; a pessoa é
+   avisada no sino). Implementado: a página lista `entry_test_issues`, mostra "Sem issues no momento" com o link para propor e
+   tem o formulário de sugestão (`suggestEntryTestIssue`); o webhook `issues.labeled` com "teste-de-entrada" só vale
+   de quem é da staff ou capitão (`entryTestIssueLabeled`).
 
 ### Candidatura
 
@@ -290,7 +302,7 @@ As linhas "Aprovar o projeto do capitão", "Marcar issues" e "Sugerir issues" s
 5. O App abre um PR que atualiza a seção "Quem fez" do README. O mesmo dado alimenta a divulgação.
 6. Entrega devolvida volta a `pending` quando o item muda de novo no board. Nada é apagado.
 
-### Indicação do capitão para validação (02/12, revista em 04/12; sem tela)
+### Indicação do capitão para validação (02/12, revista em 05/12; implementação parcial)
 
 - O capitão indica alguém do squad para validação numa área (Front-end, Back-end, Mobile) e nos focos que
   a validação já usa, a partir de uma entrega aceita da pessoa. A indicação vai para a mesma fila do
@@ -298,9 +310,11 @@ As linhas "Aprovar o projeto do capitão", "Marcar issues" e "Sugerir issues" s
 - **Convite com aceite (04/12).** O capitão pergunta à pessoa: "Quero te indicar para validação em
   Front-end. Topa?". Só vai ao validador se ela aceitar. Nada fica escondido da pessoa.
   Mudou em 04/12: antes a pessoa nunca sabia que foi indicada quando o resultado era "ainda não", e o
-  retorno ficava só com o capitão. Decidido em 04/12, ainda não implementado: a indicação ainda não existe no código nem tem tela.
+  retorno ficava só com o capitão. Há código parcial de indicação no checkout de 05/12; o fluxo completo
+  com aceite ainda precisa ser verificado para o MVP.
 - Pedir a própria validação continua possível. Se o capitão já indicou a pessoa na mesma área, o Hub
-  mostra a indicação e não deixa duplicar (04/12, consenso). Decidido em 04/12, ainda não implementado: sem indicação, não há o que checar.
+  mostra a indicação e não deixa duplicar (04/12, consenso). O bloqueio de duplicação precisa ser
+  verificado junto da indicação no lote parcial do MVP.
 - Uma validação por entrega e área. Para pedir de novo, a pessoa precisa de uma entrega nova ou de um PR
   que mostre a melhoria (04/12; 7K concorda). Decidido em 04/12, ainda não implementado: o pedido de validação limita a um aberto por projeto
   (`docs/validation.md` tem o detalhe).
@@ -309,8 +323,7 @@ As linhas "Aprovar o projeto do capitão", "Marcar issues" e "Sugerir issues" s
   fila.
 - O capitão não aceita nem recusa o resultado: ele o lê numa tela própria.
 - Quem não pode validar um pedido: quem é ou foi do mesmo squad do membro (qualquer projeto, em qualquer época, capitão incluído) e quem trabalhou com ele em outro squad. Decidido pela Dandan em 04/12; o código já faz isso (`inConflict`, em `src/mocks/validation.ts`).
-- Falta ajustar o PRODUCT.md, que diz que a validação "não é indicação": lá o sentido é indicação
-  de contratação.
+- A indicação para validação não é indicação de contratação.
 
 ### Encerrar projeto e squad inativo
 
@@ -320,15 +333,15 @@ As linhas "Aprovar o projeto do capitão", "Marcar issues" e "Sugerir issues" s
    squads. Há um pedido por vez.
 2. A staff confere os critérios. Aprova (o projeto termina) ou devolve, dizendo o que falta, e o capitão lê
    em Meu squad. Mudou em 04/12: antes a staff "recusava com motivo" e o capitão pedia de novo só 7 dias
-   depois. Decidido em 04/12, ainda não implementado: o código ainda impõe os 7 dias (`end_request_retry_days`) e a recusa só pede motivo.
+   depois. Implementado: a regra `end_request_retry_days` saiu, o pedido grava os critérios marcados (`project_end_requests.criteria_met`) e a staff devolve com ao menos 10 caracteres do que falta.
 3. O capitão não encerra por desistência. Se não quer seguir, pede para sair (ver "Saída e troca de
-   capitão"). Decidido em 04/12, ainda não implementado: o capitão ainda pode pedir o encerramento com qualquer motivo.
-4. A staff e o super admin também encerram direto. O log ganha "Projeto encerrado". O time não disse se a
-   staff encerra sem conferir os critérios (ver "Em aberto").
+   capitão"). Implementado: `requestProjectEnd` recusa o pedido sem todos os critérios marcados, e o "descartado" não existe (Dandan, 04/12: o projeto só encerra quando concluído).
+4. A staff e o super admin também devem conferir todos os critérios ao encerrar direto. O log ganha
+   "Projeto encerrado". Não há exceção para encerrar por desistência nem descartar um projeto.
 5. O repositório fica arquivado ou aberto a contribuições externas, à escolha de quem pediu ou encerrou.
 6. Sem projeto ativo, o squad fica `inactive`. Squad nunca é apagado, porque guarda o histórico das
    pessoas; log e histórico ficam. O squad inativo sai do Explorar padrão e aparece no filtro "Inativos" ou
-   por link direto (04/12, consenso). Decidido em 04/12, ainda não implementado: o catálogo mostra os inativos num grupo no fim da lista.
+   por link direto (04/12, consenso). Implementado: o catálogo mostra os inativos só no filtro "Inativos" (`?filtro=inativos`); o link direto continua abrindo.
 7. Projeto encerrado com candidatura em aberto: ver "Projeto encerrado" em "Candidatura por função".
 
 ### Quem segue para o projeto novo (03/12)
@@ -395,8 +408,7 @@ números são os de "Regras dos squads" e ficam num lugar só (ver Números).
 - Todo squad tem um brasão: forma, símbolo e cor. O Hub sorteia um ao criar o squad, evitando os que já
   estão em uso; o capitão o personaliza depois em Meu squad ("Mudar o brasão",
   `panel-app.squads.crest.update`); a staff não escolhe (04/12, consenso). Mudou em 04/12: antes a staff
-  escolhia o brasão ao criar o squad. Decidido em 04/12, ainda não implementado: a tela Novo squad do admin ainda tem o seletor de brasão
-  (`CrestPicker`), e a ação `createSquad` recebe o brasão da staff; não há sorteio.
+  escolhia o brasão ao criar o squad. Implementado: a tela Novo squad do admin não tem mais o seletor, e `createSquad` sorteia com `drawCrest`, que evita os brasões em uso.
 - Colunas `crest_shape`, `crest_symbol` e `crest_color` em `squads`; desenho em
   `src/components/squads/squad-crest.tsx`. Aparece no squad do admin e em Meu squad, e também na página
   pública do squad, na do projeto e no catálogo (`Squad.crest`).
@@ -409,7 +421,7 @@ números são os de "Regras dos squads" e ficam num lugar só (ver Números).
   cada um como "Essencial" ou "Desejável"; são até 2 essenciais por função, no mínimo 1. A pessoa é apta
   quando cumpre todos os essenciais e metade dos desejáveis, arredondando para cima. Pesos por critério
   ficam para depois do MVP. Mudou em 04/12: antes era "apta com metade dos critérios, nenhum obrigatório".
-  Decidido em 04/12, ainda não implementado: o código tem só "metade dos critérios" (`criteriaNeeded`), sem a marca Essencial ou Desejável.
+  Implementado: `project_role_criteria.essential`; a regra `role_essentials_max` (2) limita os essenciais e `meetsCriteria` decide a aptidão.
   Um critério descreve algo que dá para ver num PR ou repositório; não vale anos de experiência,
   formação, empresa ou traço pessoal. A tela de novo projeto mostra esse guia (decidido em 03/12). Cada
   critério leva um foco da validação da área da função (`src/lib/feedback-topics.ts`, os mesmos focos
@@ -424,10 +436,10 @@ números são os de "Regras dos squads" e ficam num lugar só (ver Números).
   catálogo numa tela parecida com a de Regras dos squads (`/admin/squads/rules`). Ao criar o projeto, o
   capitão escolhe as funções de que precisa; as demais ficam ocultas. A validação segue as funções
   configuradas no projeto. Função nova entra abrindo antes a área na validação. Hoje o catálogo tem
-  Front-end, Back-end e Mobile. Quais áreas entram no MVP está em aberto (ver "Em aberto").
-  Mudou em 04/12: antes as funções eram três, fixas. Decidido em 04/12, ainda não implementado: as áreas
-  são fixas no código (`SQUAD_ROLE_LABELS`), sem catálogo ajustável, sem a tela da staff e sem a escolha
-  do capitão ao criar o projeto (o projeto mostra as três). Não há função Full-stack: quem faz as duas
+  Front-end, Back-end e Mobile. No MVP, manter as áreas existentes da validação; ampliar a lista exige
+  abrir e definir a nova área nela antes, não apenas acrescentar uma função ao projeto.
+  Mudou em 04/12: antes as funções eram três, fixas. Implementado: as áreas vêm de `project_areas`,
+  a staff as ajusta em `/admin/squads/areas`, e o capitão escolhe as funções ao criar o projeto. Não há função Full-stack: quem faz as duas
   se candidata a uma e pode se candidatar de novo à outra (decidido em 03/12).
 - A janela de candidaturas fecha sozinha com 3 candidaturas por lugar livre, até 15 por projeto.
 - Reabrir (decidido em 02/12): com a janela fechada, o capitão abre outra, com nova data, só quando há
@@ -437,8 +449,8 @@ números são os de "Regras dos squads" e ficam num lugar só (ver Números).
   Todo mundo recebe retorno escrito, inclusive quem é escolhido.
   No protótipo (03/12): cada critério com evidência tem "Confere" e "Não confere"; sem evidência, não
   confere. Com os essenciais e metade dos desejáveis conferidos (arredondando para cima), a pessoa é
-  apta: o capitão aceita ou põe na lista de espera. Abaixo disso, só recusa. Decidido em 04/12, ainda não implementado: hoje basta metade dos
-  critérios conferidos, sem distinguir essenciais. A conferência fica gravada na
+  apta: o capitão aceita ou põe na lista de espera. Abaixo disso, só recusa. Implementado: o capitão só aceita quem cumpre todos os
+  essenciais (`aptness`). A conferência fica gravada na
   candidatura (`squad_application_evidence.confirmed`).
 - Quem é apto e não cabe vai para a **lista de espera**: faltou lugar, não algo na pessoa.
 - Quem não atende recebe "Ainda não atende", com o retorno. Contestar fica para depois do MVP.
@@ -457,8 +469,7 @@ números são os de "Regras dos squads" e ficam num lugar só (ver Números).
   convite pendente do GitHub não viram "Recusada", sem retorno do capitão. O nome na tela é "Projeto
   encerrado", com uma curta justificativa, e o teste de entrada continua valendo: a pessoa pode se
   candidatar ao próximo projeto (04/12). Mudou em 04/12: antes o estado se chamava "Encerrada", com o
-  texto "O projeto acabou antes da decisão. Seu teste de entrada continua valendo." (03/12). Decidido em 04/12, ainda não implementado: o
-  chip e os textos ainda dizem "Encerrada" e "O projeto acabou antes da decisão" (o estado `ended`).
+  texto "O projeto acabou antes da decisão. Seu teste de entrada continua valendo." (03/12). Implementado: o estado `ended` aparece como "Projeto encerrado" no chip, na jornada e no sino.
 
 ### Oferta de lugar e lista de espera
 
@@ -611,19 +622,21 @@ não diz quem divergiu.
   resposta da staff.
 - **Acompanhamento do capitão.** O motivo da saída fica só com a staff. Ao alocar um capitão, a staff vê o
   histórico dele: projetos que conduziu, quantos concluiu e de quantos saiu antes, diferenciando quem
-  passou o bastão de quem saiu sem aviso. O Hub não bloqueia ninguém sozinho. Quem saiu antes de concluir
+  passou o bastão de quem saiu sem aviso. Não há bloqueio automático por qualquer saída; a exceção
+  aprovada é o bloqueio de 14 dias do capitão que pausou, ajustável nas regras. Quem saiu antes de concluir
   duas vezes seguidas conversa com a staff antes de assumir de novo. Não é punição. Decidido em 04/12, ainda não implementado: não existe essa
   visão na tela de alocar capitão.
 - **Afastamento temporário.** O subcapitão assume como interino. Sem subcapitão, a staff convida um
   interino, que aceita ou recusa. Só se ninguém assumir, o projeto pausa. Decidido em 04/12, ainda não implementado: não existe interino nem
   o estado pausado do projeto.
-- **Projeto que não tem como seguir (maioria; 7K e Dandan concordam).** Depois de 14 dias sem capitão
-  (ajustável), o projeto aparece em Acompanhamento para a staff. A staff analisa: se a estrutura não faz
-  sentido, um novo capitão reorganiza o projeto e pode indicar sucessor; se o projeto perdeu o sentido,
-  ele é descartado, e as entregas aceitas e validadas continuam na trajetória de quem participou, abrindo
-  espaço para as pessoas tentarem outro projeto. "Pausado", com motivo, é o último recurso. Falta a Dandan
-  confirmar o estado "descartado" (ver "Em aberto"). Decidido em 04/12, ainda não implementado: o Acompanhamento só lista inatividade, e não há
-  regra de 14 dias sem capitão.
+- **Projeto que não tem como seguir.** Dandan confirmou: não existe "descartado". O projeto fica
+  **Pausado**, com motivo, e a staff recebe lembretes periódicos para reativá-lo. Só encerra quando
+  concluído. O checkout contém rotina de pausa/retomada e acompanhamento, mas a entrega está parcial
+  e pendente do MVP. A periodicidade dos lembretes precisa ser confirmada; 7 dias é valor de implementação,
+  não decisão registrada do time.
+- **Capitão que pausou.** Fica 14 dias sem conduzir outro projeto, com prazo ajustável em Regras dos
+  squads (confirmado pela Dandan). Isso é diferente de punir automaticamente qualquer saída. O interino
+  não pede encerramento por conclusão: espera o capitão voltar.
 - Trocar o capitão pela staff continua como nas "Ações do super admin" (03/12): com motivo, em convite. A
   proposta de registrar no histórico só a troca e a data (em vez do motivo) está em "Em aberto".
 
@@ -678,9 +691,9 @@ valem desde a rodada 3.
   regra "Prazo da staff para decidir um pedido".
 - Devolver o pedido de encerramento: a staff devolve dizendo o que falta dos critérios de aceite (04/12).
   Mudou em 04/12: antes (03/12) a staff recusava com motivo e o capitão pedia de novo 7 dias depois.
-  Decidido em 04/12, ainda não implementado: o código ainda impõe os 7 dias.
+  Implementado.
 - Projeto novo do capitão (04/12): entra na fila com o checklist de aprovação. Pedido sem resposta em 3
-  dias fica em destaque, com alerta, e nada é aprovado sozinho. Decidido em 04/12, ainda não implementado: este tipo não existe na fila.
+  dias fica em destaque, com alerta, e nada é aprovado sozinho. Implementado (`project-review`), e a sugestão de issue do teste de entrada também entra na fila (`entry-test-issue`, Dandan, 04/12).
 
 ## Modelo de dados
 
@@ -688,6 +701,12 @@ Tipos do `src/mocks/db.ts`, espelhando as Data classes do Laravel. Datas em ISO
 do perfil público (thread "Conceito do perfil público", não commitado) já tem `Squad`,
 `SquadProject`, `Delivery`, `ProjectParticipant` e `ProjectEvidence`; os tipos abaixo os estendem.
 
+Tabelas de 04/12 deste lote (veja `server/database/schema.sql`): `project_reviews` (revisão do rascunho: Observação,
+quem continua, checklist), `project_definition_of_done`, `project_areas` (catálogo de funções),
+`entry_test_issues` e `entry_test_issue_suggestions`; colunas `projects.audience`, `projects.scope`,
+`project_role_criteria.essential`, `board_items.done_when` e `project_end_requests.criteria_met`.
+O estado `draft` do projeto e o log `project-approved` são novos.
+
 ```ts
 type UserRole = 'member' | 'admin' | 'super-admin' // staff = admin | super-admin
 
@@ -836,7 +855,7 @@ type GithubSync = {
 
 | Página | URL | Arquivo | Conteúdo |
 | --- | --- | --- | --- |
-| Squads | `/squads` | `landing/features/squads/squads/pages/index.tsx` | Ativos (filtro "abertas" na URL) e, no fim, os inativos; projeto atual, stack, capitão ou "vacancy", lugares abertos. Em 04/12: inativos só no filtro "Inativos" ou por link direto (ainda não implementado) |
+| Squads | `/squads` | `landing/features/squads/squads/pages/index.tsx` | Ativos (filtro "abertas" na URL) e, no fim, os inativos; projeto atual, stack, capitão ou "vacancy", lugares abertos. Em 04/12: inativos só no filtro "Inativos" ou por link direto (`?filtro=inativos`) |
 | Detalhe do squad | `/squads/:squad` | `.../squads/pages/show.tsx` | Objetivo e critérios de aceite do projeto atual, capitão, membros, log do squad, botão Candidatar-se |
 | Projeto | `/squads/:squad/projects/:project` | `.../squads/projects/pages/show.tsx` | Objetivo, critérios de aceite, membros com o que cada um fez, entregas aceitas, link do repositório |
 
@@ -847,7 +866,7 @@ junto. A URL do squad não muda depois de publicada.
 
 | Página | URL | Arquivo | Conteúdo e estados |
 | --- | --- | --- | --- |
-| Teste de entrada | `/app/squads/entry-test` | `panel-app/features/squads/entry-test/pages/show.tsx` | Instruções; estado: sem PR, PR aberto esperando a staff, aprovado, fechado sem merge (link para os comentários). Em 04/12: lista as issues marcadas, ou "Sem issues no momento" com a opção de propor uma melhoria; sugerir issue (ainda não implementado) |
+| Teste de entrada | `/app/squads/entry-test` | `panel-app/features/squads/entry-test/pages/show.tsx` | Instruções; estado: sem PR, PR aberto esperando a staff, aprovado, fechado sem merge (link para os comentários). Em 04/12: lista as issues marcadas, ou "Sem issues no momento" com a opção de propor uma melhoria; formulário para sugerir issue; a sugestão vai para Pedidos |
 | Candidatura | `/app/squads/:squad/projects/:project/applications/create` | `.../squads/squads/applications/pages/create.tsx` | Perguntas do capitão; bloqueada sem teste aprovado, sem lugar ou com candidatura pendente |
 | Minhas candidaturas | `/app/squads/applications` | `.../squads/applications/pages/index.tsx` | Estado de cada uma, retorno do capitão, convite do GitHub pendente |
 | Meu squad | `/app/squads/:squad` | `.../squads/squads/pages/show.tsx` | Visão geral: pessoas, entregas do projeto, card do projeto (duração e "Termina em"), convite para capitão (quem só foi convidado, sem estar no squad, vê o convite como a página inteira: "Convite para capitão do <squad>", brasão, descrição, quem convidou e quando, motivo, Aceitar e Recusar), mensagem do capitão sobre atividade, subcapitão e votação, Pedir validação, Sair do squad |
@@ -859,7 +878,7 @@ junto. A URL do squad não muda depois de publicada.
 | Seção | URL | Arquivo | Conteúdo |
 | --- | --- | --- | --- |
 | Candidaturas | `/app/squads/:squad/applications` | `.../squads/squads/applications/pages/index.tsx` | Lista por projeto; painel com evidências, perfil, PR do teste; retorno único com Aceitar, Lista de espera e Recusar |
-| Novo projeto | `/app/squads/:squad/projects/create` | `.../squads/squads/projects/pages/create.tsx` | Só sem projeto ativo: objetivo, critérios, lugares por função (até 8 pessoas), até 5 critérios por função, prazo das candidaturas e repositório. Em 04/12: cria um rascunho que a staff aprova, escolhe as funções do catálogo e marca cada critério como Essencial ou Desejável (ainda não implementado) |
+| Novo projeto | `/app/squads/:squad/projects/create` | `.../squads/squads/projects/pages/create.tsx` | Só sem projeto ativo: objetivo, critérios, lugares por função (até 8 pessoas), até 5 critérios por função, prazo das candidaturas e repositório. Em 04/12: cria um rascunho que a staff aprova, escolhe as funções do catálogo e marca cada critério como Essencial ou Desejável; define a definição de pronto e a Observação para a staff |
 | Formulário de candidatura (antes "Perguntas e lugares") | `/app/squads/:squad/projects/:project/edit` | `.../squads/squads/projects/pages/edit.tsx` | Lugares por função (até 8 pessoas com o capitão; nenhuma função abaixo de quem já ocupa ou tem lugar reservado), perguntas opcionais, encerrar projeto |
 | Entregas para aceitar | `/app/squads/:squad/deliveries` | `.../squads/squads/deliveries/pages/index.tsx` | Pendentes, com critério, crédito pré-preenchido e evidências; Aceitar e Devolver |
 | ~~Membros~~ | `/app/squads/:squad/members` | (removida) | Aba removida em 03/12: repetia a lista Pessoas da Visão geral. A URL redireciona para `/app/squads/:squad`; o botão Formulário de candidatura foi para o card do projeto, na coluna da direita de Meu squad |
@@ -869,13 +888,13 @@ junto. A URL do squad não muda depois de publicada.
 | Página | URL | Arquivo | Conteúdo |
 | --- | --- | --- | --- |
 | Squads | `/admin/squads` | `panel-admin/features/squads/squads/pages/index.tsx` | Todos os squads, estado, capitão, projeto atual ("N sem atividade" quando há casos de inatividade), pendências do capitão |
-| Novo squad | `/admin/squads/create` | `.../squads/squads/pages/create.tsx` | Nome, descrição, brasão, capitão (convidado). Em 04/12: o brasão é sorteado pelo Hub e a staff não o escolhe (ainda não implementado) |
+| Novo squad | `/admin/squads/create` | `.../squads/squads/pages/create.tsx` | Nome, descrição, capitão (convidado). Desde 04/12 o brasão é sorteado pelo Hub e a staff não o escolhe |
 | Squad | `/admin/squads/:squad` | `.../squads/squads/pages/show.tsx` | Brasão; inativo numa linha ("Inativo, sem projeto." + Novo projeto, "Inativo, sem capitão." + Alocar capitão); convite de capitão com Cancelar; Escolher sucessor durante o aviso; subcapitão; lista "Pessoas" com a função sob o nome; "Acompanhamento" (quem está sem atividade, dias, estado da mensagem e quando o lugar pode ser liberado); log; ações de super admin com motivo |
 | Novo projeto | `/admin/squads/:squad/projects/create` | `.../squads/squads/projects/pages/create.tsx` | Campos padronizados, criar ou vincular repositório |
 | Testes de entrada | `/admin/squads/entry-tests` | `.../squads/entry-tests/pages/index.tsx` | PRs esperando revisão, mais antigos primeiro, com link para o GitHub |
-| Pedidos | `/admin/squads/requests` | `.../squads/squads/requests/pages/index.tsx` | Fila única de decisões da staff: tipo, squad, projeto, quem pediu, prazo, estado e decisão; Decidir abre a decisão. Em 04/12: ganha o projeto novo do capitão, com checklist (ainda não implementado) |
+| Pedidos | `/admin/squads/requests` | `.../squads/squads/requests/pages/index.tsx` | Fila única de decisões da staff: tipo, squad, projeto, quem pediu, prazo, estado e decisão; Decidir abre a decisão. Em 04/12: ganha o projeto novo do capitão, com checklist, e a sugestão de issue do teste de entrada; o pedido vencido fica em destaque, com alerta |
 | Regras dos squads | `/admin/squads/rules` | `.../squads/rules/pages/index.tsx` | Os números dos squads, histórico de mudanças; Alterar só para o super admin |
-| Áreas dos projetos (catálogo de funções) | a definir, parecida com Regras dos squads | a criar | Decidido em 04/12, ainda não implementado: a staff ajusta as áreas da validação que viram funções de projeto |
+| Áreas dos projetos (catálogo de funções) | `/admin/squads/areas` | `.../squads/areas/pages/index.tsx` | A staff ativa e desativa as áreas da validação que viram funções de projeto; o catálogo nunca fica vazio |
 | Integração GitHub | `/admin/system/github` | `.../system/github/pages/show.tsx` | App instalado, último webhook, última varredura, divergências, Sincronizar agora |
 
 ### Avisos
@@ -929,7 +948,7 @@ o prefixo `/app/squads/` com `{squad}`.
 | `PUT /app/squads/{squad}/applications/{application}/notes` | `panel-app.squads.applications.notes.update` | `saveApplicationNotes` | Capitão, super admin | Candidatura do squad; moderação aprova o texto |
 | `PATCH /app/squads/{squad}/applications/{application}` | `panel-app.squads.applications.update` | `acceptApplication`, `declineApplication` | Capitão, super admin | `pending`; aceitar exige lugar livre; recusar exige `reason` e `nextSteps` com pelo menos 30 caracteres cada e aprovados pela moderação |
 | `PATCH /app/squads/{squad}/projects/{project}` | `panel-app.squads.projects.update` | `updateProjectSettings`, `endProject` | Capitão (lugares), staff (encerrar) | Lugares por função, até 8 pessoas, nenhuma função abaixo de quem ocupa ou tem lugar reservado; encerrar é da staff e exige projeto `active` |
-| `POST /app/squads/{squad}/projects/{project}/end-requests` | `panel-app.squads.projects.end-requests.store` | `requestProjectEnd` | Capitão | Projeto `active`; motivo com ao menos 10 caracteres; nenhum pedido pendente; 7 dias depois da última recusa (sai em 04/12; o capitão só pede com os critérios de aceite cumpridos, ainda não implementado) |
+| `POST /app/squads/{squad}/projects/{project}/end-requests` | `panel-app.squads.projects.end-requests.store` | `requestProjectEnd` | Capitão | Projeto `active`; motivo com ao menos 10 caracteres; nenhum pedido pendente; todos os critérios de aceite marcados como cumpridos; sem espera depois de uma devolução (a regra dos 7 dias saiu em 04/12) |
 | `DELETE /app/squads/{squad}/projects/{project}/continuation` | `panel-app.squads.projects.continuation.destroy` | `declineContinuation` | Quem seguiu | Participação levada pelo capitão, ainda dentro dos 3 dias |
 | `PATCH /admin/squads/{squad}/projects/{project}` | `panel-admin.squads.projects.update` | `closeProject` | Staff | Projeto `active`; aprova um pedido pendente |
 | `PATCH /admin/squads/{squad}/end-requests/{request}` | `panel-admin.squads.projects.end-requests.update` | `decideProjectEnd` | Staff | Pedido `pending`; aprovar encerra; recusar exige motivo com ao menos 10 caracteres |
@@ -939,7 +958,7 @@ o prefixo `/app/squads/` com `{squad}`.
 | `DELETE /app/squads/{squad}/member-exit` | `panel-app.squads.member-exit.destroy` | `cancelLeaveSquad` | O próprio membro | Aviso dado e ainda dentro das 24 horas |
 | `POST /admin/squads` | `panel-admin.squads.store` | `createSquad` | Staff | Nome e slug únicos |
 | `POST /admin/squads/{squad}/projects` | `panel-admin.squads.projects.store` | `createProject` | Staff | Squad sem projeto ativo; objetivo e ao menos um critério de aceite; capitão com GitHub vinculado; repositório inexistente (criar) ou da organização (vincular) |
-| `POST /app/squads/{squad}/projects` | `panel-app.squads.projects.store` | `createSquadProject` | Capitão do squad | Os mesmos campos do admin; decisão sobre cada pessoa do projeto anterior, com retorno de ao menos 30 caracteres a quem não segue; ao menos um lugar, até 8 pessoas com o capitão; de 1 a 5 critérios por função aberta (em 04/12: de 1 a 2 essenciais, ainda não implementado); candidaturas fechando numa data futura; nome inédito no squad |
+| `POST /app/squads/{squad}/projects` | `panel-app.squads.projects.store` | `createSquadProject` | Capitão do squad | Os mesmos campos do admin; decisão sobre cada pessoa do projeto anterior, com retorno de ao menos 30 caracteres a quem não segue; ao menos um lugar, até 8 pessoas com o capitão; de 1 a 5 critérios por função aberta (de 1 a 2 essenciais, regra `role_essentials_max`); candidaturas fechando numa data futura; nome inédito no squad |
 | `PATCH /admin/squads/{squad}/captain` | `panel-admin.squads.captain.update` | `changeCaptain` | Staff para alocar em vaga ou escolher sucessor no aviso; super admin para trocar | Cria um convite; motivo obrigatório ao trocar (ao menos 10 caracteres); um convite aberto por squad; novo capitão com GitHub vinculado; lugar livre no projeto |
 | `DELETE /admin/squads/captain-invitations/{invitation}` | `panel-admin.squads.captain-invitations.destroy` | `cancelCaptainInvitation` | Staff | Convite pendente ou agendado |
 | `PATCH /app/squads/captain-invitations/{invitation}` | `panel-app.squads.captain-invitations.update` | `acceptCaptainInvitation`, `declineCaptainInvitation` | Convidado | Convite pendente dele; aceitar fecha a participação atual e assume (ou agenda para a data de saída); recusar volta a Pedidos |
@@ -957,6 +976,11 @@ o prefixo `/app/squads/` com `{squad}`.
 | `DELETE /app/squads/{squad}/members/{membership}` | `panel-app.squads.members.destroy` | `freeInactiveSeat` | Capitão ou super admin | 20 dias sem atividade (em 04/12 passa a 14, ainda não implementado); mensagem mandada no trecho atual e sem resposta há 3 dias; sem aviso de saída. Fecha com "Lugar livre por inatividade" |
 | `DELETE /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.destroy` | `removeMember` | Super admin | Motivo obrigatório |
 | `PATCH /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.update` | `reassignMember` | Super admin | Motivo; squad de destino com projeto ativo |
+| `PATCH /admin/squads/projects/{project}/review` | `panel-admin.squads.projects.review.update` | `approveProjectDraft` | Staff | Projeto `draft` com revisão `pending`; os cinco itens do checklist marcados; o projeto vira `provisioning` |
+| `PATCH /admin/squads/areas/{area}` | `panel-admin.squads.areas.update` | `updateProjectArea` | Staff | Área aberta na validação; valor diferente do atual; o catálogo mantém ao menos uma função ativa |
+| `POST /app/squads/entry-test/issue-suggestions` | `panel-app.squads.entry-test.issue-suggestions.store` | `suggestEntryTestIssue` | Membro | Link de issue ou repositório da He4rt; título com ao menos 5 e texto de 20 a 280 caracteres; até 3 pendentes; sem duplicar a lista |
+| `PATCH /admin/squads/entry-test/issue-suggestions/{suggestion}` | `panel-admin.squads.entry-test.issue-suggestions.update` | `decideEntryTestIssueSuggestion` | Staff | Sugestão `pending`; aprovar põe a issue na lista, recusar exige motivo com ao menos 10 caracteres; a pessoa é avisada no sino |
+| `POST /webhooks/github` (`issues.labeled`) | `github.webhook.issues.labeled` | `entryTestIssueLabeled` | GitHub | Rótulo "teste-de-entrada" posto por quem é da staff ou capitão; tirar o rótulo tira a issue da lista |
 | `PATCH /admin/squads/rules/{rule}` | `panel-admin.squads.rules.update` | `updateSquadRule` | Super admin | Regra com efeito no Hub; inteiro dentro do limite; valor diferente do atual; motivo com ao menos 10 caracteres |
 | `POST /admin/system/github/sync` | `panel-admin.system.github.sync.store` | `syncGithub` | Staff | |
 | `POST /api/github/webhook` | (sem ação mockada; simulado pelas ações de debug) | | GitHub | Assinatura válida; entrega idempotente |
@@ -1137,29 +1161,24 @@ junto.
 
 - O que é "mudar a natureza do teste" (por exemplo, o teste por nível de complexidade depois do MVP) e quem
   decide.
-- Quem aprova a sugestão de issue feita por um membro de fora.
+- A staff aprova a sugestão de issue de membro de fora (decidido pela Dandan). A entrega ainda deve ser
+  conferida no lote parcial; não é mais uma pergunta de produto.
 
 **Projeto e funções**
 
-- Quais áreas do catálogo entram no MVP. O 7K sugeriu Análise de Dados, Infraestrutura, QA, DevOps,
-  Cybersecurity e PO (se o capitão não for o PO). Como a validação trata PO e QA.
-- O estado "descartado" do projeto que não tem como seguir contradiz "o projeto só encerra concluído". Falta
-  a Dandan confirmar.
+- Áreas adicionais: o MVP segue as atuais da validação. Análise de Dados, Infraestrutura, QA, DevOps,
+  Cybersecurity e PO foram sugestões do 7K, não novas habilitações aprovadas.
 - O que acontece com a candidatura e a lista de espera quando o projeto é pausado. O 7K respondeu "Sim", sem
   dizer a quê.
-- Se a staff encerra um projeto direto, sem conferir os critérios de aceite. O código deixa.
 
 **Saída, troca e afastamento do capitão**
 
 - O prazo de cada passo da sucessão do capitão. A sugestão é 2 dias; o time só decidiu "prazo curto".
 - Troca de capitão (proposta, em discussão): o motivo é obrigatório e fica só com a staff, e o histórico do
   squad registra só a troca e a data ("Júlia assumiu como capitã em 04/12"). Ninguém do time contestou.
-- Capitão que pausou (Amanda, a única que respondeu): fica bloqueado de ser capitão de outro projeto, salvo
-  justificativa plausível.
-- Afastamento temporário, proposta da Dandan sem confirmação: quem pode ser interino (o subcapitão, alguém do
-  squad ou alguém que não está em nenhum squad; capitão ou membro de outro squad não pode); o prazo do
-  afastamento (por exemplo 30 dias, com uma prorrogação pela staff); no fim, a staff convida o interino para
-  ser capitão; o interino não pede encerramento por conclusão, espera o capitão.
+- Afastamento temporário: faltam duração, eventual prorrogação e detalhamento de quem pode ser interino
+  além do subcapitão. O prazo de 30 dias foi exemplo, não confirmação. Já está fechado que o interino
+  mantém o trabalho e espera o capitão voltar para pedir a conclusão.
 - Pausa e quem espera (Amanda, a única que respondeu): com o projeto pausado, as pessoas ficam livres para
   participar de outro projeto da mesma área e perdem a vaga reservada no pausado; quem não achar pode esperar
   a retomada; ao despausar, o Hub notifica quem estava no squad.
@@ -1172,18 +1191,17 @@ junto.
 
 **Validação**
 
-- "Retorno para crescer" no lugar de "ainda não" no resultado da indicação. Ninguém respondeu. Com a regra de
-  que nada fica escondido da pessoa, falta dizer quem lê esse retorno (esta segunda parte é lacuna deste
-  documento).
+- "Retorno para crescer" substitui "ainda não" por confirmação da Dandan. Não voltar ao retorno
+  escondido só do capitão; a indicação depende do aceite da pessoa.
 
 **Perfil**
 
-- "Aberta a oportunidades": o selo público fica para depois do MVP. O interruptor que só a staff vê, já no
-  código, continua? A sugestão é continuar como está.
+- "Aberta a oportunidades": o selo público fica para depois do MVP; o interruptor que só a staff vê
+  continua, por confirmação da Dandan.
 
 **Interface**
 
-- Central de ajuda (ideia da Dandan, sem tela): ícone ao lado do sino e uma página com perguntas por tópico
+- Central de ajuda (escopo solicitado pela Dandan, implementação parcial e pendente do MVP): ícone ao lado do sino e uma página com perguntas por tópico
   (Squads, Candidatura, Inatividade, Validação, Perfil), com imagens e "Copiar como Markdown"; no fim,
   "Ainda com dúvida?" manda para a fila de Pedidos. Descrições curtas; a explicação longa vai para um FAQ com
   ícone de ajuda, só onde explica uma regra que a pessoa precisa entender para agir.
diff --git a/docs/staff.md b/docs/staff.md
index 4777391..6d0d22e 100644
--- a/docs/staff.md
+++ b/docs/staff.md
@@ -1,5 +1,11 @@
 # Staff e painel de administração
 
+**Estado em 05/12:** usuários, suspensão, papéis, exclusão permanente, atividade e conquistas manuais
+têm implementação registrada. Revisão de projetos, catálogo, sucessão e denúncias têm código parcial
+e continuam **pendentes do MVP**. A tela própria de regras da validação ainda falta.
+O estado de entrega atualizado está em [`pendencias-mvp.md`](./pendencias-mvp.md); notas de ausência
+da conferência original abaixo não substituem esse inventário.
+
 Spec do painel `/admin` e dos papéis de staff do `PRODUCT.md` ("Papéis: membro, capitão de squad,
 validador, staff (administração) e super admin"). É o "documento complementar de administração" do domínio
 "Comunidade" (Administração: moderação, vagas, squads, validadores e conquistas manuais). Squads e validação
@@ -309,10 +315,8 @@ Não são regra. Cada item diz o que o código faz hoje.
   prazo). O papel de super admin continua só do seed.
 - **Limite da concessão de conquista manual.** Hoje qualquer pessoa da staff cria e concede, com motivo. A pergunta 6
   da spec de conquistas (limite por pessoa, por período) segue em aberto.
-- **Grupo da staff do canal de denúncias.** O time decidiu 2 ou 3 pessoas designadas. O código não tem como
-  designá-las nem uma tela.
-- **"Aberta a oportunidades".** O interruptor que só a staff vê, e a coluna em Usuários, continuam? A
-  sugestão do time é manter como está. Sem decisão.
+- **Grupo da staff do canal de denúncias.** O time decidiu 2 ou 3 pessoas designadas. Há código parcial
+  de designação e fila; falta verificar autorização e anonimato. Não é mais ausência de arquivos.
 - **Personificar um usuário.** `PRODUCT.md` e o levantamento de lacunas tratam como ideia. Existe só como
   atalho de debug ("Entrar como …"), que muda o store direto e só funciona com `HUB_DEBUG=1`. Sem decisão
   sobre existir em produção, com quais limites e com que registro.
@@ -321,7 +325,8 @@ Não são regra. Cada item diz o que o código faz hoje.
 - **Advertência de membro.** Os termos descrevem advertência, suspensão e exclusão por conduta. A suspensão e a
   exclusão existem; a advertência não. Falta decidir o prazo da suspensão (hoje fica até a staff reativar) e se a
   pessoa pode contestar.
-- **Quem aprova a sugestão de issue de um membro de fora** (teste de entrada). Em aberto na decisão de 04/12.
+- **Sugestão de issue de membro de fora.** Aprovação pela staff já confirmada; conferir o lote parcial
+  de entrada. Não depende de nova decisão do time.
 - **Staff vê tudo pela API.** A sessão `admin` recebe o estado inteiro, incluindo a data de nascimento e as
   matrizes, e nenhuma tela mostra isso. Falta decidir se a API deve cortar o que o painel não usa.
 - **Confirmação do prazo de 3 dias.** O número existe em Regras dos squads (`staff_request_days`), mas a
````
