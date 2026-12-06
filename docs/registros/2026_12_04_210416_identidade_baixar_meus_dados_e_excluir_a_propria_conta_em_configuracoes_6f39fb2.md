---
area: identidade
tipo: Funcionalidade
orb: Squads
specs: [docs/identidade-e-perfil.md]
commit_conferido: 6f39fb2d9fd6293c5ac52681c564766beeed4827
data_autoria: 2026-12-04T21:04:16-03:00
---

# Baixar meus dados e excluir a própria conta em Configurações

## O que mudou

Reconstrução do commit [6f39fb2](https://github.com/he4rt/hub-design/commit/6f39fb2d9fd6293c5ac52681c564766beeed4827).
O diff original abaixo preserva integralmente as inclusões, remoções, limites, exemplos e notas das specs desta orb nesse commit.
O timestamp do nome é a data de autoria do Git (`%aI`/`%ad`) convertida para Brasília (`America/Sao_Paulo`), não a data desta reconstrução nem a do merge.

## Por quê

Preservar a sequência verificável da documentação anterior ao modelo de registros.
O título reproduz a mensagem original; este registro não atribui nova aprovação a uma regra histórica.
Regras substituídas ou hipóteses do diff são histórico, não contrato atual. O estado vigente está nas specs.

## Specs atualizadas

- `docs/identidade-e-perfil.md`

## Alteração original preservada

````diff
diff --git a/docs/identidade-e-perfil.md b/docs/identidade-e-perfil.md
index 44b5e4c..c8f5e5e 100644
--- a/docs/identidade-e-perfil.md
+++ b/docs/identidade-e-perfil.md
@@ -165,7 +165,8 @@ só algumas perguntas para o Hub." e começa onde parou.
 - O aceite do Showcase (diretrizes) e o do código de conduta (primeira candidatura a um squad) são pedidos
   uma vez, no momento da ação. Estão em [`showcase.md`](./showcase.md) e [`squads.md`](./squads.md).
 - Pedidos de acesso, correção ou exclusão de dados vão pelo e-mail da He4rt, com resposta em até 15 dias
-  (texto dos termos). Não há tela para isso.
+  (texto dos termos). O membro também baixa os próprios dados e exclui a conta em Configurações (ver
+  [Perfil](#perfil)).
 
 ## Perfil
 
@@ -189,6 +190,31 @@ Rota `/app/settings/profile`, em quatro abas: **Perfil**, **Trajetória**, **Pub
   `password_created`, só com `userId`.
 - **Conta:** nome e e-mail. O e-mail não pode estar em uso por outra conta. O nome passa pela moderação
   automática.
+- **Seus dados** (cartão abaixo de Senha). "Baixar meus dados" baixa um arquivo JSON
+  (`he4rt-meus-dados-AAAA-MM-DD.json`) com o que a API devolve à própria pessoa: conta (sem senha), perfil,
+  trajetória com o histórico, publicações (Feed, comentários, discussões, Showcase, coleções e salvos),
+  teste de entrada, candidaturas e participações em squad, créditos de entrega, validações recebidas e dadas
+  com os pedidos e contestações, e notificações. Nunca vai o hash de senha, nem o que só a staff lê (quem
+  removeu uma publicação, conflitos declarados por validadores), nem texto ou dado de outra pessoa. Ler os
+  próprios dados não é uma mudança: a ação não deixa recibo de idempotência na API. Evento: `data_exported`.
+- **Excluir conta** (cartão abaixo de Seus dados). Segue a seção 5 dos termos. O cartão avisa que não tem volta
+  e o botão "Excluir minha conta" abre uma confirmação que lista o que sai e o que fica e pede a senha (ou o
+  e-mail digitado, em conta só de login social). A conta fica **anonimizada**: a linha do usuário permanece, com
+  o nome "Um membro", e-mail `<id>@conta-excluida.invalid`, usuário `membro-<id>` e `deletedAt`; o login e todas
+  as sessões da conta caem.
+  - Sai: nome, e-mail, data de nascimento, bio, objetivo, situação, ponto de partida, cidade, foto, redes
+    vinculadas, senha e sessões; o perfil e a trajetória com o histórico, a Matriz, as candidaturas, o teste de
+    entrada, as notificações, os salvos, as coleções e as reações; as publicações do Feed não compartilhadas com
+    a comunidade (o diário); os rascunhos do Showcase; as validações pedidas e ainda sem validador (canceladas);
+    a pessoa sai dos squads em que estava (o log registra a saída).
+  - Fica, assinado por "Um membro": o que era público e coletivo (publicações compartilhadas no Feed,
+    comentários, discussões, projetos publicados no Showcase e o retorno que a pessoa deu); o log dos squads, as
+    entregas e os créditos (as contribuições); as validações recebidas e dadas, sem o nome do titular (o nome do
+    validador no registro vira "Um membro"; o perfil publicado some, então nada leva à pessoa).
+  - Recusa, com o que fazer antes: capitão de squad (avise a saída em Meu squad e passe o squad), validador
+    ativo ou com validação aceita em andamento (pause ou saia do time em Validador › Configurações) e conta da
+    staff (a exclusão da staff é do super admin, em Usuários). Senha ou e-mail errados também recusam. Quando a
+    ação recusa, o cartão mostra o motivo no lugar do botão. Evento: `account_deleted`.
 - A cobertura do perfil (completude) é calculada pela plataforma a cada gravação e o membro não a edita:
 
 | Campo | Pontos | Campo | Pontos |
@@ -301,7 +327,7 @@ Resumo. O catálogo, as regras de apuração e a visibilidade estão em [`achiev
 | `/app/forgot-password`, `/app/reset-password/:token` | Recuperar senha | Visitante |
 | `/app/onboarding` | Perguntas do perfil | Conta sem onboarding |
 | `/app/terms`, `/app/usage-data` | Termos e aviso de coleta | Todos |
-| `/app/settings/profile` | Perfil, trajetória, publicação | Membro |
+| `/app/settings/profile` | Perfil, trajetória, publicação; Senha, Seus dados e Excluir conta na aba Perfil | Membro |
 | `/members/:username` | Perfil público | Todos, conforme a publicação |
 
 ### Ações
@@ -321,6 +347,8 @@ Resumo. O catálogo, as regras de apuração e a visibilidade estão em [`achiev
 | `panel-app.settings.profile.update` | `updateProfile` | Dono | "O nome precisa ter ao menos 2 caracteres.", "Este e-mail já está em uso." |
 | `panel-app.settings.password.update` | `updatePassword` | Dono, conta com senha | "A senha atual está incorreta.", "A senha precisa ter ao menos 8 caracteres.", "As senhas não conferem.", "A nova senha precisa ser diferente da atual.", "Sua conta entra só com login social. Crie uma senha primeiro." |
 | `panel-app.settings.password.store` | `createPassword` | Dono, conta sem senha | Os da senha nova, e "Sua conta já tem senha. Troque a senha." |
+| `panel-app.settings.data-export.show` | `exportMyData` | Dono | "Esta ação é de outra conta." |
+| `panel-app.settings.account.destroy` | `deleteAccount` | Dono | "A senha está incorreta.", "Digite o seu e-mail como está na conta.", e o motivo do bloqueio (capitão, validador, staff) |
 | `panel-app.settings.member-profile.update` | `updateMemberProfile` | Dono | Áreas, Sobre, foto, cidade, idiomas e portfólio inválidos |
 | `panel-app.settings.profile-publication.store` e `.destroy` | `setProfilePublished` | Dono | Mensagem do validador ativo ao despublicar |
 | `panel-app.settings.linked-accounts.store` e `.destroy` | `connectAccount`, `disconnectAccount` | Dono | "Este GitHub já está vinculado a outra conta.", "Esta é a única forma de entrar na sua conta. Vincule outra ou crie uma senha antes." (a senha se cria em Configurações › Senha) |
@@ -338,7 +366,7 @@ outra conta."). Nenhuma ação do perfil aceita outro usuário.
 `account_created`, `onboarding_started`, `onboarding_step_completed`, `onboarding_skipped`,
 `onboarding_completed`, `github_required_refused`, `account_linked`, `profile_completed`, `profile_published`,
 `profile_unpublished`, `signup_blocked_underage`, `trajectory_record_added`, `trajectory_record_updated`,
-`trajectory_record_deleted`, `profile_cover_updated`, `password_changed`, `password_created`, `login_locked`. O catálogo completo e o que dispara de fato está em
+`trajectory_record_deleted`, `profile_cover_updated`, `password_changed`, `password_created`, `login_locked`, `data_exported`, `account_deleted`. O catálogo completo e o que dispara de fato está em
 [`metricas.md`](./metricas.md). Os eventos só gravam numa tabela local.
 
 ## Quem vê o quê
@@ -393,11 +421,19 @@ Não são regra. Cada item diz o que o código faz hoje.
 - **Confirmação de e-mail sem tela.** A ação e a rota existem e nenhuma tela as chama. Falta decidir onde
   a pessoa pede e confirma, e se o e-mail confirmado muda alguma regra (hoje só a conquista "e-mail
   confirmado" lê o campo). `verifyEmail` também não dispara `email_verified`.
-- **Excluir conta.** O Hub não tem a opção de o membro excluir a própria conta; o pedido vai por e-mail. Os
-  termos dizem que, na exclusão, as contribuições nos squads ficam no log e as validações ficam sem o nome
-  do titular. O levantamento de lacunas de 04/12 registra uma decisão do Daniel de 02/12 com outro texto
-  (as validações somem para o membro e ficam no histórico de quem registrou). Os dois não batem. A
-  exclusão pela staff está em [`staff.md`](./staff.md).
+- **Excluir conta: o que acontece com as validações.** O Hub já deixa o membro excluir a própria conta
+  (Configurações › Excluir conta) e implementa o que os **termos de uso** dizem, que é o que a pessoa leu e
+  aceitou: as contribuições nos squads ficam no log e as validações, dadas ou recebidas, ficam **sem o nome do
+  titular**. O levantamento de lacunas de 04/12 registra uma decisão do Daniel de 02/12 com outro texto:
+  as validações **deixam de existir para o membro, inclusive no perfil público**, e continuam no histórico de
+  quem as registrou. Os dois não batem e o time não resolveu: o código não escolheu o lado do Daniel. Hoje, na
+  conta excluída, a validação continua no histórico do validador (com o membro como "Um membro") e some do
+  perfil público porque o perfil deixa de existir; o que a decisão do Daniel pede a mais é apagar também o
+  registro do histórico de quem validou. Falta o time dizer qual texto vale (e então mudar os termos ou
+  `anonymizeAccount` em `src/mocks/account-deletion.ts`). Outros pontos em aberto da exclusão: o pedido por
+  e-mail dos termos (seção 5) continua valendo e a seção não menciona a tela; a conta da staff não se exclui
+  pela tela; o PostHog e o Clarity (ainda não integrados) precisarão apagar a pessoa também. A exclusão pela
+  staff está em [`staff.md`](./staff.md).
 - **Termos novos.** Os termos dizem que o membro precisa aceitar uma nova versão para continuar. O código
   só grava o aceite do cadastro e não tem versão nem novo aceite.
 - **"Um membro".** A decisão de 04/12 diz que quem não quer aparecer deixa o perfil não publicado e
@@ -435,7 +471,6 @@ Não são regra. Cada item diz o que o código faz hoje.
   do Feed e da Matriz.
 - **Idade no login.** Ver Em aberto: o código só confere no cadastro.
 - **Confirmação de e-mail na interface.** Só a ação e a rota.
-- **Exclusão de conta pelo membro.**
 - **Nova versão dos termos com novo aceite.**
 - **Regra de apuração de 44 conquistas.** Das 84 do catálogo, 44 ainda não têm regra no código
   (`src/mocks/achievements.ts`). Também não há concessão manual: a staff não tem tela para conceder
````
