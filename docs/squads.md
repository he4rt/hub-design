# Squads

| | |
| --- | --- |
| Status | Parcial na main |
| Último registro | [2026_12_06_205300_squads_converter_spec_e_conferir_regras](./registros/2026_12_06_205300_squads_converter_spec_e_conferir_regras.md) |
| Conferido com a main | 2026-12-06, commit a89bf4f |
| Orb responsável | Squads |

## Resumo

Spec da etapa 2 do `PRODUCT.md` (Squads e validação), parte de squads. A validação está em
[`validation.md`](./validation.md). Este documento é o "documento complementar de squads" que o
`PRODUCT.md` cita: comportamento exato, limites e exceções.

As regras abaixo são o contrato do protótipo e do port no Laravel. A API usa Bun e SQLite; o GitHub
tem integração real quando configurado e simulação por debug sem credenciais (`integracoes.md`).

As decisões registradas do time em 04/12 são o contrato; propostas não aprovadas continuam em "Em aberto".
O histórico original, incluindo votos, hipóteses e regras substituídas, está em [`registros/`](./registros/).
Código presente não significa fluxo verificado: projeto, entrada e pessoas continuam parciais para o MVP.
O inventário transversal está em [`pendencias-mvp.md`](./pendencias-mvp.md).

- O projeto nasce no Hub, com objetivo final e critérios de aceite. Um
  GitHub App da He4rt cria o repositório e o board na organização, e os webhooks trazem cada tarefa
  de volta.
- Cada informação tem um único dono. Código, PRs e board ficam no GitHub, e o Hub mostra o board só
  para leitura. Pessoas, capitão, candidaturas, entregas aceitas e log ficam no Hub.
- Para entrar num squad são duas camadas: o **teste de entrada** (um PR merged num repositório da
  He4rt, revisado por qualquer pessoa da staff) e a **candidatura**, que o capitão aceita ou recusa
  sempre com retorno. O GitHub só é exigido daqui para a frente (04/12): para entrar em squad, se
  candidatar e pedir validação.
- O capitão aceita entregas contra os critérios de aceite e registra quem fez o quê. O validador lê o PR
  e o pedido de validação do membro; o capitão não escreve um contexto à parte.
- O projeto é criado pela staff ou pelo capitão do próprio squad (decidido pela Dandan; a ADR-0003 citada antes não existe no repositório), e a staff aloca o capitão. O super admin pode tudo, e cada ação dele sobre pessoas
  entra no log do squad com autor e motivo.
- O projeto do capitão nasce como rascunho e a staff o aprova com um checklist antes de abrir as
  candidaturas; o da staff não passa por revisão (04/12). O squad tem um projeto ativo por vez, e só
  encerra quando os critérios de aceite foram cumpridos.
- O log é público na página do squad: cada nome com perfil publicado leva ao perfil, e o visitante vê
  "um membro" no lugar de quem não publicou. O motivo de uma saída ou realocação fica com o squad e
  com quem ele cita.

## Decisões

| Tema | Decisão | Origem |
| --- | --- | --- |
| Onde o projeto nasce | No Hub, com campos padronizados: objetivo e critérios de aceite | Daniel, rodada 1 |
| Critérios de avaliação | Saem do projeto (03/12): o validador usa os focos da área. O campo fica só para ler pedidos de validação antigos | Dandan |
| Quem segue para o projeto novo | O capitão escolhe pessoa por pessoa ao criar o projeto; quem é levada pode recusar com "Não vou continuar" em 3 dias; quem não é levada recebe um retorno privado (03/12, confirmado em 04/12) | Dandan; time de produto, 04/12 |
| Encerramento | Só com critérios de aceite cumpridos. O capitão pede; a staff confere ou devolve dizendo o que falta. Sem espera para pedir novamente. Quem desiste pede para sair; não encerra o projeto | Time de produto, 04/12 |
| Troca de capitão | Sempre com motivo: "a troca precisa de motivo, não pode ser porque alguém da staff quer" (03/12) | Dandan |
| GitHub | Exigido para squad, candidatura e validação, não para entrar no Hub ou usar Feed e Mural. O onboarding não o pede | Time de produto, 04/12 (consenso) |
| Teste de entrada | Um PR merged num repositório da organização He4rt, revisado por uma pessoa, sem merge automático. Vale para sempre e para qualquer squad, como piso; o nível do projeto fica nos critérios por função. Teste por nível de complexidade fica para depois do MVP (04/12) | Daniel, rodadas 1 e 2; time de produto, 04/12 |
| Quem revisa o teste | Qualquer pessoa da staff da He4rt | Daniel, rodada 3 |
| Seleção | O capitão decide pelos critérios da função. Perguntas abertas são opcionais. Apta é quem cumpre todos os essenciais e metade dos desejáveis, arredondando para cima; sem pesos | Daniel; time de produto, 04/12 |
| Recusa | Sempre com motivo e retorno construtivo; um "não" sozinho não é enviado | Daniel, rodada 1 |
| Retorno do capitão | Um retorno escrito em toda decisão (aceite, lista de espera, recusa), visível ao membro, ao capitão e à administração; substituiu as anotações e os dois campos da recusa | Daniel, rodada 2; retorno único, Dandan em 02/12 |
| Acesso ao repositório | Dado quando o capitão aceita a candidatura | Daniel, rodada 1 |
| Admin e super admin | Admin aloca o capitão; super admin faz tudo | Daniel, rodada 1 |
| Quem cria o projeto | Staff ou capitão do próprio squad, com lugares/critérios por função. O do capitão nasce `draft` e a staff aprova com checklist em Pedidos; o da staff dispensa revisão | Dandan; time de produto, 04/12 |
| Regras das POCs de squads | Aprovadas como estão em "Regras aprovadas das POCs" | Dandan |
| Grupo de código | `squads` (e `validation` para a validação) | Daniel, rodada 2 |
| Funções do projeto | Um catálogo de áreas de desenvolvimento, definido pela staff numa tela (como Regras dos squads) e ligado às áreas da validação. Hoje: Front-end, Back-end, Mobile. O capitão escolhe as funções de que o projeto precisa; as demais ficam ocultas. Função nova entra abrindo antes a área na validação (04/12). Quais áreas entram no MVP está em aberto. Implementado em 04/12: o catálogo fica em `project_areas`, com a tela `/admin/squads/areas`; o código ainda usa `SQUAD_ROLE_LABELS` para os nomes | Time de produto, 04/12 |
| Um projeto por vez | O squad tem um projeto ativo por vez, sem exceção. O projeto pausado continua sendo o projeto do squad. A pessoa faz os projetos do squad em sequência. Há estados e rotinas de pausa/retomada; validação integrada pendente | Time de produto, 04/12 |
| Squad inativo | Nunca é apagado, porque guarda o histórico das pessoas. Sem projeto ativo, sai do Explorar padrão e aparece no filtro "Inativos" ou por link direto (04/12, consenso). Implementado em 04/12: o catálogo mostra os inativos só no filtro "Inativos" (`?filtro=inativos`) | Time de produto, 04/12 |
| Brasão | O Hub sorteia evitando os em uso; capitão personaliza; staff não escolhe. `createSquad` usa `drawCrest` | Time de produto, 04/12 (consenso) |
| Inatividade | Aviso aos 7 dias; liberação a partir de 14 dias desde a última atividade e só depois de 3 dias sem resposta à mensagem. Os valores atuais de `SQUAD_RULES` são 7/14/3 | Time de produto, 04/12 |
| Saída do capitão | Imediata, sem transição. Motivo obrigatório só para a staff; squad avisado sem o motivo. Há ação `leaveCaptaincy` e sucessão, sem aviso de saída com data | Time de produto, 04/12 |
| Subcapitão | Abertura automática após 7 dias, 3 dias de inscrição e 3 de votação; valores atuais 7/3/3, com reposição no acompanhamento | Time de produto, 04/12 |
| Perfil | A participação permanece na trajetória do perfil publicado. Não há controle individual de ocultar; a pessoa pode despublicar o perfil inteiro | Time de produto, 04/12 |

## Fluxos

### Criar projeto

1. A staff, no admin, ou o capitão, em Meu squad, abre **Novo projeto** e preenche: nome, objetivo
   final, critérios de aceite, stack, nível esperado, lugares e
   repositório (criar a partir do template ou vincular um existente da organização). Só a staff escolhe
   o capitão; o capitão cria projetos só no próprio squad e escolhe quem do projeto anterior segue
   para o novo (ver "Regras aprovadas das POCs").
2. O projeto da staff nasce `provisioning`; o do capitão nasce `draft` e só chega a `provisioning` após a revisão do passo 5. O App cria ou vincula o repositório, copia o board, cria o time
   `squad-<slug>`, dá `maintain` ao capitão e escreve objetivo e critérios no README.
3. O webhook confirma, o projeto fica `active`, o squad fica `active` e o log ganha "Projeto
   iniciado".
4. Um squad tem um projeto ativo por vez, sem exceção (04/12). O projeto pausado continua contando como o
   projeto do squad. A pessoa pode fazer vários projetos no mesmo squad, um depois do outro.
5. O projeto criado pelo capitão é um rascunho: a staff o aprova com um checklist antes de abrir as
   candidaturas (04/12). Checklist: o que é; para quem serve e quem se beneficia; escopo; stack; funções;
   e um campo opcional "Observação" do capitão. O projeto criado pela staff não passa por revisão. A staff
   tem 3 dias (regra "Prazo da staff para decidir um pedido"); sem resposta no prazo, o pedido fica em
   destaque na fila de Pedidos, com alerta, e nada é aprovado sozinho. Mudou em 04/12: antes as
   candidaturas abriam quando o GitHub criava o repositório, sem a staff (Dandan, 03/12). Hoje o projeto
   do capitão nasce `draft` (chip "Aguardando a staff"), entra em Pedidos como "Projeto novo do capitão" e só vira
   `provisioning` quando a staff marca o checklist inteiro (`approveProjectDraft`); o repositório só é criado nesse
   momento. Os campos novos são `projects.audience`, `projects.scope`, a definição de pronto e a revisão em
   `project_reviews` (com a Observação do capitão e a escolha de quem continua, que só vale na aprovação).
6. O nome do projeto é único no squad, contando os encerrados, porque cada um mantém o seu endereço.
7. O capitão escolhe, ao criar o projeto, as funções de que precisa, do catálogo de áreas da staff (ver
   "Funções do projeto"). As demais ficam ocultas, e a validação segue as funções configuradas no projeto.
   Hoje o catálogo está em `project_areas`, com a tela `/admin/squads/areas`; o projeto só abre funções ativas no catálogo, e o pedido de validação só oferece as áreas das funções do projeto (`projectValidationAreas`).
8. O projeto tem uma definição de pronto (por exemplo: PR revisado, testes, README) que vale para toda
   tarefa, e cada tarefa tem o seu "Pronto quando", o específico dela (04/12, consenso). A definição de pronto fica em `project_definition_of_done`
   (ao menos 1 item, obrigatória) e o "Pronto quando" em `board_items.done_when`, lido da seção "Pronto quando" do corpo da issue.

### Teste de entrada

1. A página Teste de entrada explica o teste (a página Preparação, da Fundação, ainda não existe) e apontam
   `he4rt/primeiro-commit`. Qualquer outro repositório da organização também vale.
2. O membro faz fork, commit e abre um PR com a conta GitHub vinculada.
3. O Hub detecta o PR pelo webhook, sem o membro colar link.
4. Qualquer pessoa da staff revisa, conversa nos comentários do PR e faz o merge no GitHub. O merge
   aprova o teste. Não há merge automático.
5. O Hub lista em **Testes de entrada** (admin) os PRs esperando revisão, do mais antigo para o mais
   novo, para nenhum ficar esquecido.
6. O GitHub é exigido aqui, na candidatura e no pedido de validação; não para entrar no Hub (04/12).
7. O teste vale para sempre e para qualquer squad, como piso. O nível do projeto fica nos critérios por
   função. Teste por nível de complexidade (issues de iniciante, intermediário e avançado) fica para
   depois do MVP.
8. As issues do teste: a staff marca issues no GitHub com um rótulo (por exemplo "teste-de-entrada") e a
   página do teste as lista. Capitães também marcam; membros de fora podem sugerir issues. Sem issues, a
   página diz "Sem issues no momento" e oferece propor uma melhoria num repositório da He4rt. Dandan (04/12): quem aprova a issue sugerida por
   membro de fora é a staff, na fila de Pedidos (aprova e a issue entra na lista, ou recusa com motivo; a pessoa é
   avisada no sino). Implementado: a página lista `entry_test_issues`, mostra "Sem issues no momento" com o link para propor e
   tem o formulário de sugestão (`suggestEntryTestIssue`); o webhook `issues.labeled` com "teste-de-entrada" só vale
   de quem é da staff ou capitão (`entryTestIssueLabeled`).

### Candidatura

1. O capitão define os lugares e os critérios de cada função. Perguntas abertas são opcionais: servem
   para o que os critérios não cobrem, como a disponibilidade sugerida pelo Hub, e não contam para aptidão.
   Todos os projetos novos têm funções. Dados antigos sem funções são compatibilidade, não um fluxo permitido para criar projeto ou realocar pessoa.
2. O membro com teste aprovado se candidata a uma função, com link e relato em cada critério que diz
   atender, e responde às perguntas, se houver. Uma candidatura `pending` por
   projeto; ele pode desistir enquanto estiver `pending`.
3. Na aba **Candidaturas**, o capitão vê as evidências por critério (ou as respostas, nos projetos
   antigos), perfil, trajetória, o PR do teste e o histórico de squads.
4. **Aceitar** exige lugar livre na função da candidatura, depois da lista de espera dessa função (03/12). O App adiciona a pessoa ao time do squad (e convida à organização
   se ela ainda não for membro). A candidatura fica `accepted`; quando o convite é aceito, vira
   participação ativa, o log ganha "Entrou no squad" e dispara `squad_joined`.
5. Toda decisão (aceitar, pôr na lista de espera, recusar) leva um **retorno único** escrito, com pelo
   menos 30 caracteres: o que a pessoa já atende, o que faltou e o que fortalecer. O membro lê o retorno
   em Minhas candidaturas e, se recusado, pode se candidatar de novo. Oferecer o lugar a quem está na
   lista não pede outro retorno. O Hub não cria conquista ligada a uma recusa, nem visível só para a
   pessoa (04/12); "Segunda tentativa" e "Voltei mais forte" não existem, e já saíram do código.
6. O retorno passa pela moderação automática antes de ser salvo, porque o membro lê.

### Entregas

1. O PR ligado à tarefa ("Fecha #N") recebe merge na `main`. A tarefa vai para "Feito" e nasce a
   entrega, com o crédito: autor do PR, `Co-authored-by` dos commits e quem aprovou. A parte de cada
   pessoa vem de "Quem fez o quê"; quem aprovou sem parte declarada recebe "Revisão do PR".
   A colaboração (individual, em dupla, em grupo) vem de quantas pessoas escreveram o PR (autor e
   co-autores); quem só revisou é creditado, mas não muda a colaboração.
2. **O merge do capitão é o aceite.** Se todos no crédito têm parte, a entrega já nasce aceita, com o
   capitão como quem aceitou. No PR do próprio capitão, quem aceita é a pessoa do time que aprovou.
3. Fica `pending` para o capitão no Hub quando falta a parte de alguém, quando o merge não foi do
   capitão ou quando o PR do capitão não teve aprovação. Ele completa o que falta e aceita ou
   devolve com motivo. A entrega só do capitão não é
   aceita no Hub: precisa da aprovação no PR.
4. A entrega aceita entra no log do squad e no histórico de cada creditado, chega privada ao perfil
   e dispara `delivery_accepted`.
5. O App abre um PR que atualiza a seção "Quem fez" do README. O mesmo dado alimenta a divulgação.
6. Entrega devolvida pode voltar a `pending` na sincronização do item; isso não cria uma entrega sem PR merged.
   `decisions` preserva cada aceite/devolução de forma cumulativa, mesmo depois de reenviar ou aceitar.
   A tabela é `squad_delivery_decisions`; `DeliveryHistory` mostra esse histórico aos participantes.
   O recorte externo entrega apenas as aceitas e limpa `context`, `returnedReason` e `decisions`.

### Indicação do capitão para validação (02/12, revista em 05/12; implementação parcial)

- O capitão indica alguém do squad para validação numa área (Front-end, Back-end, Mobile) e nos focos que
  a validação já usa, a partir de uma entrega aceita da pessoa. A indicação vai para a mesma fila do
  validador.
- **Convite com aceite (04/12).** O capitão pergunta à pessoa: "Quero te indicar para validação em
  Front-end. Topa?". Só vai ao validador se ela aceitar. Nada fica escondido da pessoa.
  Mudou em 04/12: antes a pessoa nunca sabia que foi indicada quando o resultado era "ainda não", e o
  retorno ficava só com o capitão. Há código parcial de indicação no checkout de 05/12; o fluxo completo
  com aceite ainda precisa ser verificado para o MVP.
- Pedir a própria validação continua possível. Se o capitão já indicou a pessoa na mesma área, o Hub
  mostra a indicação e não deixa duplicar (04/12, consenso). O bloqueio de duplicação precisa ser
  verificado junto da indicação no lote parcial do MVP.
- Uma validação por entrega e área. Para pedir de novo, precisa de entrega nova ou PR de melhoria.
  Há checagem `deliveryAreaUsed` e vínculo `improvement`, além do limite de um pedido aberto por projeto.
  A conferência de origem/evidência do PR ainda está pendente; o detalhe pertence a [`validation.md`](./validation.md).
- Validador que não pode pegar o pedido: o pedido passa para outro validador. A pessoa e o capitão veem
  "aguardando outro validador", e o motivo fica só com a staff (04/12, consenso). O código já faz isso na
  fila.
- O capitão não aceita nem recusa o resultado: ele o lê numa tela própria.
- Quem não pode validar um pedido: quem é ou foi do mesmo squad do membro (qualquer projeto, em qualquer época, capitão incluído) e quem trabalhou com ele em outro squad. Decidido pela Dandan em 04/12; o código já faz isso (`inConflict`, em `src/mocks/validation.ts`).
- A indicação para validação não é indicação de contratação.

### Encerrar projeto e squad inativo

1. O projeto só encerra quando os critérios de aceite foram cumpridos (04/12). O capitão pede o
   encerramento à staff, com um motivo (ao menos 10 caracteres) e a escolha do repositório. O log ganha
   "Capitão pediu o encerramento", e o pedido aparece em Decidir agora, no squad do admin e na lista de
   squads. Há um pedido por vez.
2. A staff confere os critérios. Aprova (o projeto termina) ou devolve, dizendo o que falta, e o capitão lê
   em Meu squad. Mudou em 04/12: antes a staff "recusava com motivo" e o capitão pedia de novo só 7 dias
   depois. Implementado: a regra `end_request_retry_days` saiu, o pedido grava os critérios marcados (`project_end_requests.criteria_met`) e a staff devolve com ao menos 10 caracteres do que falta.
3. O capitão não encerra por desistência. Se não quer seguir, pede para sair (ver "Saída e troca de
   capitão"). Implementado: `requestProjectEnd` recusa o pedido sem todos os critérios marcados, e o "descartado" não existe (Dandan, 04/12: o projeto só encerra quando concluído).
4. A staff e o super admin também devem conferir todos os critérios ao encerrar direto. O log ganha
   "Projeto encerrado". Não há exceção para encerrar por desistência nem descartar um projeto.
5. O repositório fica arquivado ou aberto a contribuições externas, à escolha de quem pediu ou encerrou.
6. Sem projeto ativo, o squad fica `inactive`. Squad nunca é apagado, porque guarda o histórico das
   pessoas; log e histórico ficam. O squad inativo sai do Explorar padrão e aparece no filtro "Inativos" ou
   por link direto (04/12, consenso). Implementado: o catálogo mostra os inativos só no filtro "Inativos" (`?filtro=inativos`); o link direto continua abrindo.
7. Projeto encerrado com candidatura em aberto: ver "Projeto encerrado" em "Candidatura por função".

### Quem segue para o projeto novo (03/12)

1. Encerrar o projeto fecha todas as participações, como antes. A escolha acontece ao criar o próximo.
2. Em Novo projeto, o capitão decide, pessoa por pessoa, quem do último projeto encerrado segue (quem
   está em outro squad agora não aparece). Sem decidir por todos, a ação recusa.
3. Quem segue ganha uma participação no projeto novo (`carried_from_id`), com a mesma função; o lugar
   conta na função. Abaixo de 8 pessoas, o projeto ainda abre ao menos 1 lugar.
4. Quem segue lê em Meu squad que continua, com "Não vou continuar" por 3 dias (`continue_until`); sem
   resposta, continua. O subcapitão tem o mesmo "Não vou continuar" de 3 dias (04/12; ver "Subcapitão e
   votação"). O código de continuidade inclui o subcapitão; a verificação integrada continua pendente.
5. Quem não é levada sai com o fim do projeto, sem recusa. Ela recebe um retorno curto e privado do
   capitão (ao menos 30 caracteres, com moderação), gravado na participação encerrada (`exit_feedback`, `next_project_id`), e lê em Explorar squads
   "O <projeto> terminou. Você pode se candidatar ao <próximo>." O histórico não muda.

### Ações do super admin

A saída voluntária tem regras próprias, em "Saída e troca de capitão". Trocar capitão, tirar membro e
realocar membro exigem motivo; a ação grava autor e motivo no log e ajusta o time no GitHub.
Alocar/trocar capitão cria convite em `squad_captain_invitations`; a pessoa aceita ou recusa no Hub.
`changeCaptain` exige motivo ao trocar e ao convidar capitão de outro squad, mas pode alocar numa vaga sem motivo.
No aceite, `captainTakeover` fecha a participação substituída e registra o novo capitão.
Se o convidado já conduz outro squad, `acceptCaptainInvitation` primeiro executa `captainExitState`
na origem: o subcapitão assume ali e o motivo fica no registro da saída acessível à staff.
Não há mais sucessor agendado para uma data de saída. Nada do histórico de contribuição é removido.

### Cenários (BDD)

```gherkin
# language: pt
Funcionalidade: Projeto de squad nasce no Hub

  Cenário: Admin cria um projeto e o GitHub é provisionado
    Dado que o squad "Loja Comunitária" não tem projeto ativo
    E que a staff "Marina" está no painel admin
    Quando ela cria o projeto "checkout" com objetivo, 3 critérios de aceite, 5 lugares e o capitão "Rafael"
    Então o projeto fica "provisioning"
    E o App cria "he4rt/loja-checkout" a partir de "he4rt/template-squad" com o objetivo e os critérios no README
    Quando o GitHub confirma o repositório e o board
    Então o projeto fica "active"
    E o log do squad registra "Projeto iniciado" por "Marina"

  Cenário: Projeto sem critério de aceite é recusado
    Quando a staff cria um projeto sem critério de aceite
    Então vê o erro "Inclua ao menos um critério de aceite"
    E nenhum repositório é criado

  Cenário: Squad com projeto ativo não recebe outro
    Dado que o squad "Loja Comunitária" tem o projeto "checkout" ativo
    Então o botão "Novo projeto" não aparece para o squad

Funcionalidade: Teste de entrada

  Cenário: PR aberto aguarda a staff
    Dado que "Ana" tem o GitHub vinculado e nenhum teste de entrada
    Quando ela abre um PR em "he4rt/primeiro-commit"
    Então a página Teste de entrada mostra "Esperando revisão da staff"
    E o PR aparece em Testes de entrada no admin
    E o evento "squad_test_submitted" é registrado

  Cenário: Merge da staff aprova o teste
    Dado que "Ana" tem um PR de teste aberto
    Quando qualquer pessoa da staff faz o merge no GitHub
    Então o teste de "Ana" fica aprovado
    E ela pode se candidatar a projetos

  Cenário: PR fechado sem merge
    Dado que "Ana" tem um PR de teste aberto
    Quando a staff fecha o PR sem merge
    Então a página Teste de entrada mostra o link para os comentários do PR
    E "Ana" pode abrir outro PR

Funcionalidade: Candidatura ao squad

  Cenário: Sem teste aprovado não há candidatura
    Dado que "Bruno" não tem teste de entrada aprovado
    Quando ele abre o detalhe do squad "Loja Comunitária"
    Então o botão "Candidatar-se" leva à página Teste de entrada

  Cenário: Capitão aceita e o acesso ao repositório é liberado
    Dado que "Ana" se candidatou ao projeto "checkout" e há lugar livre
    Quando o capitão "Rafael" aceita a candidatura
    Então o App adiciona "Ana" ao time "squad-loja-comunitaria"
    E a candidatura mostra "Convite do GitHub pendente"
    Quando "Ana" aceita o convite no GitHub
    Então ela aparece entre os membros do squad
    E o log do squad registra "Ana entrou no squad"

  Cenário: Recusa sem retorno não é enviada
    Dado que "Bruno" se candidatou ao projeto "checkout"
    Quando o capitão tenta decidir sem escrever o retorno
    Então os botões "Aceitar" e "Recusar" ficam desabilitados
    E nenhum retorno chega a "Bruno"

  Cenário: Recusa com retorno chega ao membro
    Quando o capitão recusa "Bruno" com o retorno
    Então "Bruno" lê o retorno em Minhas candidaturas
    E pode se candidatar de novo

  Cenário: Quem é aceito também recebe retorno
    Dado que o capitão aceitou "Ana" com o retorno
    Então "Ana", o capitão e a administração leem o retorno
    E nenhum outro membro do squad as vê

  Cenário: Projeto lotado
    Dado que o projeto "checkout" tem 5 lugares e 5 membros ativos
    Então o botão "Aceitar" fica desabilitado com "Sem lugares livres"

Funcionalidade: Entregas

  Cenário: O merge do capitão aceita a entrega
    Dado que o PR #34 de "Ana" fecha a issue #12 e declara "@ana-souza: cálculo e testes"
    Quando o capitão "Rafael" faz o merge na main
    Então a issue #12 vai para "Feito"
    E a entrega "Frete por CEP" já nasce aceita, com "Rafael" como quem aceitou

  Cenário: Falta a parte de alguém
    Dado que o PR #35 de "Ana", com "Co-authored-by: Júlia", não declara a parte de "Júlia"
    Quando o capitão faz o merge
    Então o capitão vê a entrega pendente com a parte de "Júlia" em branco

  Cenário: PR do capitão aprovado pelo time
    Dado que o PR #36 é do capitão "Rafael" e foi aprovado por "Ana"
    Quando "Rafael" faz o merge
    Então a entrega nasce aceita, com crédito para "Rafael" e "Ana" como quem aceitou

  Cenário: Capitão aceita registrando quem fez o quê
    Quando o capitão aceita a entrega com "Ana: cálculo e testes", "Rafael: pareamento"
    Então a entrega entra no log do squad e no histórico de "Ana" e de "Rafael"
    E o App abre um PR atualizando "Quem fez" no README
    E o evento "delivery_accepted" é registrado

  Cenário: Tarefa sem PR com merge
    Dado que uma tarefa foi para "Feito" sem PR com merge
    Então nenhuma entrega pendente é criada

  Cenário: Webhook perdido
    Dado que o GitHub não entregou o webhook do item que foi para "Feito"
    E que o item tem um PR com merge associado
    Quando a varredura periódica roda
    Então a entrega pendente é criada

Funcionalidade: Squad nunca é apagado

  Cenário: Encerrar o único projeto deixa o squad inativo
    Quando a staff aprova o pedido do capitão para encerrar o projeto "checkout"
    Então o squad "Loja Comunitária" fica inativo
    E o log e o histórico dos membros continuam visíveis

  Cenário: Super admin tira um membro
    Quando o super admin tira "Bruno" do squad com o motivo "inativo há 2 meses"
    Então o log registra a saída com autor e motivo
    E as entregas aceitas de "Bruno" continuam no log e no histórico dele
```

## Telas e rotas

### Páginas públicas (landing, sem login)

| Página | URL | Arquivo | Conteúdo |
| --- | --- | --- | --- |
| Squads | `/squads` | `landing/features/squads/squads/pages/index.tsx` | Ativos (filtro "abertas" na URL) e, no fim, os inativos; projeto atual, stack, capitão ou "vacancy", lugares abertos. Em 04/12: inativos só no filtro "Inativos" ou por link direto (`?filtro=inativos`) |
| Detalhe do squad | `/squads/:squad` | `.../squads/pages/show.tsx` | Objetivo e critérios de aceite do projeto atual, capitão, membros, log do squad, botão Candidatar-se |
| Projeto | `/squads/:squad/projects/:project` | `.../squads/projects/pages/show.tsx` | Objetivo, critérios de aceite, membros com o que cada um fez, entregas aceitas, link do repositório |

Se o perfil público mudar para dentro de `/app`, como no protótipo do perfil, estas páginas vão
junto. A URL do squad não muda depois de publicada.

### Membro (panel-app)

| Página | URL | Arquivo | Conteúdo e estados |
| --- | --- | --- | --- |
| Teste de entrada | `/app/squads/entry-test` | `panel-app/features/squads/entry-test/pages/show.tsx` | Instruções; estado: sem PR, PR aberto esperando a staff, aprovado, fechado sem merge (link para os comentários). Em 04/12: lista as issues marcadas, ou "Sem issues no momento" com a opção de propor uma melhoria; formulário para sugerir issue; a sugestão vai para Pedidos |
| Candidatura | `/app/squads/:squad/projects/:project/applications/create` | `.../squads/squads/applications/pages/create.tsx` | Perguntas do capitão; bloqueada sem teste aprovado, sem lugar ou com candidatura pendente |
| Minhas candidaturas | `/app/squads/applications` | `.../squads/applications/pages/index.tsx` | Estado de cada uma, retorno do capitão, convite do GitHub pendente |
| Meu squad | `/app/squads/:squad` | `.../squads/squads/pages/show.tsx` | Visão geral: pessoas, entregas do projeto, card do projeto (duração e "Termina em"), convite para capitão (quem só foi convidado, sem estar no squad, vê o convite como a página inteira: "Convite para capitão do <squad>", brasão, descrição, quem convidou e quando, motivo, Aceitar e Recusar), mensagem do capitão sobre atividade, subcapitão e votação, Pedir validação, Sair do squad |
| Board | `/app/squads/:squad/board` | `.../squads/squads/pages/board.tsx` | Board espelhado e minhas entregas |
| Histórico | `/app/squads/:squad/history` | `.../squads/squads/pages/history.tsx` | Projetos anteriores e log do squad (aba própria desde a rodada 3) |

### Capitão (seções de Meu squad, visíveis só a ele e ao super admin)

| Seção | URL | Arquivo | Conteúdo |
| --- | --- | --- | --- |
| Candidaturas | `/app/squads/:squad/applications` | `.../squads/squads/applications/pages/index.tsx` | Lista por projeto; painel com evidências, perfil, PR do teste; retorno único com Aceitar, Lista de espera e Recusar |
| Novo projeto | `/app/squads/:squad/projects/create` | `.../squads/squads/projects/pages/create.tsx` | Só sem projeto ativo: objetivo, critérios, lugares por função (até 8 pessoas), até 5 critérios por função, prazo das candidaturas e repositório. Em 04/12: cria um rascunho que a staff aprova, escolhe as funções do catálogo e marca cada critério como Essencial ou Desejável; define a definição de pronto e a Observação para a staff |
| Formulário de candidatura (antes "Perguntas e lugares") | `/app/squads/:squad/projects/:project/edit` | `.../squads/squads/projects/pages/edit.tsx` | Lugares por função (até 8 pessoas com o capitão; nenhuma função abaixo de quem já ocupa ou tem lugar reservado), perguntas opcionais, encerrar projeto |
| Entregas para aceitar | `/app/squads/:squad/deliveries` | `.../squads/squads/deliveries/pages/index.tsx` | Pendentes, com critério, crédito pré-preenchido e evidências; Aceitar e Devolver |
| ~~Membros~~ | `/app/squads/:squad/members` | (removida) | Aba removida em 03/12: repetia a lista Pessoas da Visão geral. A URL redireciona para `/app/squads/:squad`; o botão Formulário de candidatura foi para o card do projeto, na coluna da direita de Meu squad |

### Administração (panel-admin)

| Página | URL | Arquivo | Conteúdo |
| --- | --- | --- | --- |
| Squads | `/admin/squads` | `panel-admin/features/squads/squads/pages/index.tsx` | Todos os squads, estado, capitão, projeto atual ("N sem atividade" quando há casos de inatividade), pendências do capitão |
| Novo squad | `/admin/squads/create` | `.../squads/squads/pages/create.tsx` | Nome, descrição, capitão (convidado). Desde 04/12 o brasão é sorteado pelo Hub e a staff não o escolhe |
| Squad | `/admin/squads/:squad` | `.../squads/squads/pages/show.tsx` | Brasão; inativo numa linha ("Inativo, sem projeto." + Novo projeto, "Inativo, sem capitão." + Alocar capitão); convite de capitão com Cancelar; Escolher sucessor durante o aviso; subcapitão; lista "Pessoas" com a função sob o nome; "Acompanhamento" (quem está sem atividade, dias, estado da mensagem e quando o lugar pode ser liberado); log; ações de super admin com motivo |
| Novo projeto | `/admin/squads/:squad/projects/create` | `.../squads/squads/projects/pages/create.tsx` | Campos padronizados, criar ou vincular repositório |
| Testes de entrada | `/admin/squads/entry-tests` | `.../squads/entry-tests/pages/index.tsx` | PRs esperando revisão, mais antigos primeiro, com link para o GitHub |
| Pedidos | `/admin/squads/requests` | `.../squads/squads/requests/pages/index.tsx` | Fila única de decisões da staff: tipo, squad, projeto, quem pediu, prazo, estado e decisão; Decidir abre a decisão. Em 04/12: ganha o projeto novo do capitão, com checklist, e a sugestão de issue do teste de entrada; o pedido vencido fica em destaque, com alerta |
| Regras dos squads | `/admin/squads/rules` | `.../squads/rules/pages/index.tsx` | Os números dos squads, histórico de mudanças; Alterar só para o super admin |
| Áreas dos projetos (catálogo de funções) | `/admin/squads/areas` | `.../squads/areas/pages/index.tsx` | A staff ativa e desativa as áreas da validação que viram funções de projeto; o catálogo nunca fica vazio |
| Integração GitHub | `/admin/system/github` | `.../system/github/pages/show.tsx` | App instalado, último webhook, última varredura, divergências, Sincronizar agora |

### Avisos

O sino na barra lateral mostra as notificações não lidas, as mais recentes num painel lateral, e uma página lista
todas (já no código). É por ele que chegam a mensagem do capitão sobre inatividade e o lugar liberado. Ao
despausar um projeto, o Hub notificaria quem estava no squad; isso é só proposta (ver "Em aberto").

### Estados que toda tela cobre

Vazio, carregando (latência de 3000 ms), erro esperado (`MockError`) e muitos dados. Botões que
disparam ação ficam desabilitados enquanto ela roda e usam `<Button loading>`. Controles que a ação
recusaria ficam escondidos ou desabilitados lendo a mesma regra.

## Regras

### Permissões e condições de participação

- **Staff** é quem acessa o painel admin: os papéis `admin` e `super-admin` de `User.role`; o terceiro papel é `member`.
- O membro pode sair do squad sozinho (decidido em 04/12, maioria: Sther, Amanda e Dandan; o 7K pediu só um
  "Tem certeza?", sem prazo): ele clica em "Sair do squad", confirma em "Tem certeza?" e tem 24 horas para
  desfazer, sem aprovação da staff. Durante as 24 horas, continua no squad e com acesso ao repositório, e o
  capitão e o super admin veem o aviso. Depois, sai, e o lugar fica livre. Regra `member_exit_undo_hours`, ajustável em Regras dos squads. Tirar alguém do squad é só do super admin; o capitão
  não tira. Quem saiu não abre mais Meu squad nem o Board: lê a página pública do squad (03/12).
- A participação no squad aparece sempre no perfil público, porque é o maior feito da pessoa no Hub
  (decidido em 03/12). Em 04/12 o time decidiu que ela não sai do perfil: a participação em squad faz
  parte da trajetória. Quem não quer aparecer deixa o perfil não publicado e aparece como "Um membro".
  O interruptor foi removido. O campo legado `shownOnProfile` ainda existe no modelo para compatibilidade,
  mas não é uma escolha atual do membro nem condição para exibir a participação.
- O membro vê todo o histórico do squad: entradas, saídas, projetos, entregas, revisões creditadas e
  troca de capitão (decidido em 02/12).
- O teste de entrada vale para sempre e para qualquer squad, como o XP "uma vez" do
  `PRODUCT_METRICS.md` (confirmado em 04/12).
- O retorno de toda decisão de candidatura tem pelo menos 30 caracteres, para não virar "boa sorte".
- O PR do próprio capitão é aprovado no GitHub por outra pessoa do time, escolhida pelo rodízio de
  revisores do time do squad. Quem aprovou é quem aceita a entrega; o super admin não entra no fluxo.

### Contrato compartilhado com identidade

O `PRODUCT.md` traz staff e super admin entre os papéis, projeto com objetivo e critérios, entrada em duas camadas
e GitHub opcional no Hub. O detalhe da conta está em [`identidade-e-perfil.md`](./identidade-e-perfil.md):

- O GitHub é exigido para entrar em squad, se candidatar e pedir validação, não para entrar no Hub.
- O onboarding não pede o GitHub (decidido em 04/12). Quem não o vinculou entra no app e usa o Feed e o
  Mural; ao tentar se candidatar, confirmar um lugar oferecido ou pedir validação, a ação recusa com
  "Vincule o GitHub para participar de squads." (ou "...para pedir validação.") e a tela leva a
  Configurações › Contas vinculadas.
- A identidade é compartilhada com a Basement e o Job Finder, e quem cuida dela precisa saber da
  nova exigência.

### Papéis e permissões

| Ação | Membro | Capitão | Staff (admin) | Super admin |
| --- | --- | --- | --- | --- |
| Ver squads, projetos e log públicos | sim | sim | sim | sim |
| Fazer o teste de entrada | sim | | | |
| Revisar e fazer merge do PR do teste (no GitHub) | | | sim | sim |
| Candidatar-se a um projeto | com teste aprovado | | | |
| Definir perguntas e lugares do projeto | | do próprio squad | | sim |
| Anotar, aceitar e recusar candidaturas | | do próprio squad | | sim |
| Aceitar ou devolver entregas | | do próprio squad | | sim |
| Sair do squad | sim | sim, na hora (ver "Saída e troca de capitão") | | |
| Criar projeto | | do próprio squad, como rascunho | sim | sim |
| Aprovar o projeto do capitão (checklist) | | | sim | sim |
| Criar squad, alocar capitão | | | sim | sim |
| Pedir o encerramento do projeto | | do próprio squad | | |
| Encerrar projeto, conferir ou devolver o pedido | | | sim | sim |
| Marcar issues do teste de entrada | | sim | sim | sim |
| Sugerir issues do teste de entrada | sim | | | |
| Trocar capitão, tirar ou realocar membro | | | | sim |
| Sincronizar com o GitHub | | | sim | sim |

O capitão é um papel por squad (`Squad.captainId`), não um valor de `User.role`. Squad sem capitão é
uma **vacancy**.

As linhas "Aprovar o projeto do capitão", "Marcar issues" e "Sugerir issues" são regra de 04/12 e já estão no protótipo.

### Integração com o GitHub

#### Dono de cada informação

| Informação | Dono | O outro lado |
| --- | --- | --- |
| Objetivo e critérios de aceite | Hub | Vão para o README do repositório criado |
| Repositório, branches, commits, PRs, revisões | GitHub | O Hub guarda link e autoria como evidência |
| Board: issues, colunas, responsáveis | GitHub | O Hub mostra uma cópia de leitura com "Abrir no GitHub" |
| Time do squad e acesso ao repositório | O Hub decide, o GitHub aplica | Mudança feita à mão no GitHub aparece como divergência para a staff |
| Squad, capitão, candidaturas, membros | Hub | |
| Entrega aceita e quem fez o quê | Hub | Vira crédito no README por PR do App |
| Log do squad e histórico do membro | Hub | |

- O membro é ligado ao GitHub pelo id numérico da conta, nunca pelo login, que pode mudar.
- O Hub não move card nem cria issue: editar nos dois lados faz as cópias divergirem.
- Os webhooks de Projects estão em *public preview* no GitHub. O Hub também reconcilia por varredura
  periódica pela API, e o que já foi aceito no Hub não depende do GitHub estar no ar.

#### GitHub App da He4rt

- **Permissões:** Administration (criar repositório a partir do template), Contents e Pull requests
  (PR de créditos), Members (times e convites), Projects da organização (ler e escrever).
- **Webhooks:** `repository`, `pull_request`, `pull_request_review`, `issues`, `push`, `projects_v2`,
  `projects_v2_item`, `membership`, `organization`.
- **Endpoint:** `POST /api/github/webhook`, com assinatura `X-Hub-Signature-256` verificada. Cada
  entrega é gravada pelo `X-GitHub-Delivery` para ser idempotente e processada em fila.

| Evento do GitHub | O que o Hub faz |
| --- | --- |
| `repository.created` + `projects_v2.created` | Projeto passa de `provisioning` a `active`; log "Projeto iniciado" |
| `pull_request.opened` (repositório do teste, autor sem teste aprovado) | Teste de entrada fica `open`; evento `squad_test_submitted` |
| `pull_request.closed` com `merged: true` (mesmo PR) | Teste fica `approved`; o membro pode se candidatar |
| `pull_request.closed` sem merge (mesmo PR) | Teste fica `closed`; o membro vê os comentários no GitHub e pode abrir outro |
| `projects_v2_item.created` / `edited` | Atualiza a cópia do board |
| `pull_request.closed` com `merged: true` (repositório do squad) | A tarefa ligada ("Fecha #N") vai para "Feito" e nasce a entrega; o merge do capitão aceita (ver Entregas) |
| `pull_request_review.submitted` com `approved` | Quem aprovou entra no crédito com "Revisão do PR" |
| `projects_v2_item.edited` para Status "Feito" | Só atualiza a cópia do board; sem PR com merge, não há entrega |
| `organization.member_added` / `membership.added` | Convite aceito; candidatura passa a membro ativo, evento `squad_joined` |
| `membership.removed` sem ação no Hub | Divergência listada em Integração GitHub |

#### Template do repositório e board modelo

- `he4rt/template-squad`: README com objetivo, critérios e a seção "Quem fez", template de PR,
  `CONTRIBUTING`, licença, CI básico e a checagem "Quem fez o quê".
- O template de PR ([`docs/templates/pull_request_template.md`](templates/pull_request_template.md))
  tem a seção "Quem fez o quê", que o Hub lê: quem abre o PR declara a si e aos co-autores dos
  commits, com uma linha `- @usuario: o que fez`. Revisores não entram: o Hub credita quem aprovou com
  "Revisão do PR".
- Checagem "Quem fez o quê" ([`docs/templates/workflows/quem-fez-o-que.yml`](templates/workflows/quem-fez-o-que.yml)):
  uma GitHub Action que falha no PR quando falta a seção, quando ela não tem nenhuma linha
  `- @usuario: o que fez` ou quando falta a parte do autor ou de um co-autor dos commits. Ela avisa
  antes do merge, para a entrega não nascer pendente. O co-autor é reconhecido como o Hub reconhece:
  pelo e-mail do `Co-authored-by` ligado a uma conta do GitHub.
- Proteção da `main`: só o time de capitães faz merge, e todo PR precisa da aprovação de alguém que
  não é o autor. O App liga o rodízio de revisores no time do squad ao criá-lo, e o GitHub avisa a
  pessoa escolhida.
- Por enquanto só trabalho com PR vira entrega. Trabalho sem PR (Figma, facilitação, documentação fora
  do repositório) fica para uma etapa futura.
- Board modelo da organização, copiado com `copyProjectV2` e ligado com `linkProjectV2ToRepository`
  e `linkProjectV2ToTeam`:

| Campo | Valores | Uso no Hub |
| --- | --- | --- |
| Status | Backlog, Pronto, Em andamento, Em revisão, Feito | Espelho de leitura; mover para "Feito" não cria entrega sem PR merged ligado à tarefa |
| Tipo | Técnica, Não técnica | Só informativo por enquanto; toda entrega exige PR com merge |
| Critério | Critérios de aceite do projeto | Liga a entrega ao critério que ela cumpre |
| Responsáveis | assignees | Pré-preenche o crédito |

### Regras aprovadas das POCs

Regras desenhadas nas POCs de squads e aprovadas pela Dandan. As POCs foram removidas em 03/12. Na
rodada 3 (03/12), brasão, duração e extensões, convite de capitão, subcapitão e votação, atividade e
transferência ganharam ação, banco e tela; a oferta indicada pelo Hub e a contestação ainda não. Os
números são os de "Regras dos squads" e ficam num lugar só (ver Números).

#### Projeto e tamanho

- O squad tem no máximo 8 pessoas, contando o capitão.
- O capitão escolhe um tamanho ao criar o projeto: Dupla (2), Trio (3), Quinteto (5) ou Grande (7).
  O tamanho conta todo mundo e só preenche os lugares que faltam.
- Quem segue para o projeto novo (decidido em 03/12): ao criar o projeto, o capitão escolhe, pessoa
  por pessoa, quem do projeto anterior segue, com a mesma função e o mesmo lugar. Um time que funciona
  e entrega vale mais, mas levar sempre todo mundo parece panelinha e fecha lugares. Abaixo de 8
  pessoas, todo projeto novo abre pelo menos 1 lugar.
- Duração prevista em semanas: 4, 6, 8 ou 12, escolhida nos dois formulários de novo projeto
  (`projects.duration_weeks`). A data final conta a partir do início, que só acontece depois que todas
  as pessoas que se candidataram receberam retorno; Meu squad mostra "Termina em" (`projectEndsAt`).
- O capitão pode reaproveitar os critérios do último projeto encerrado do squad; nada vem preenchido
  sozinho (ver "Candidatura por função").
- O capitão estende o prazo duas vezes sozinho (regra "Extensões sem a staff"), de 1 a 4 semanas, com
  motivo. A terceira extensão é um pedido à staff em Pedidos, que aprova ou recusa com motivo, sem
  conversa no meio. Toda extensão aprovada entra no log. Tabela `project_extensions`; ações
  `panel-app.squads.projects.extensions.store` e `panel-admin.squads.projects.extensions.update`.
- Quem segue recebe o aviso de continuidade, com "Não vou continuar" por 3 dias; sem resposta, continua.
  O subcapitão segue no papel e tem o mesmo aviso e prazo, como os demais. A continuidade usa `continueUntil`.
- Quem não segue sai junto com o fim do projeto, sem recusa e sem motivo, e lê "O <projeto> terminou.
  Você pode se candidatar ao <próximo>." O histórico não muda.
- O projeto só encerra com os critérios de aceite cumpridos, conferidos pela staff (ver "Encerrar projeto
  e squad inativo"). O capitão não encerra por desistência.

#### Brasão

- Todo squad tem um brasão: forma, símbolo e cor. O Hub sorteia um ao criar o squad, evitando os que já
  estão em uso; o capitão o personaliza depois em Meu squad ("Mudar o brasão",
  `panel-app.squads.crest.update`); a staff não escolhe (04/12, consenso). Mudou em 04/12: antes a staff
  escolhia o brasão ao criar o squad. Implementado: a tela Novo squad do admin não tem mais o seletor, e `createSquad` sorteia com `drawCrest`, que evita os brasões em uso.
- Colunas `crest_shape`, `crest_symbol` e `crest_color` em `squads`; desenho em
  `src/components/squads/squad-crest.tsx`. Aparece no squad do admin e em Meu squad, e também na página
  pública do squad, na do projeto e no catálogo (`Squad.crest`).

#### Candidatura por função

- **Piso da staff:** teste de entrada aprovado, GitHub vinculado e código de conduta aceito. É o mesmo em
  todo squad, eliminatório e conferido pelo Hub. O capitão vê e nunca muda.
- **Critérios do capitão: Essencial e Desejável (04/12).** Até 5 critérios por função. O capitão marca
  cada um como "Essencial" ou "Desejável"; são até 2 essenciais por função, no mínimo 1. A pessoa é apta
  quando cumpre todos os essenciais e metade dos desejáveis, arredondando para cima. Pesos por critério
  ficam para depois do MVP. Mudou em 04/12: antes era "apta com metade dos critérios, nenhum obrigatório".
  Implementado: `project_role_criteria.essential`; a regra `role_essentials_max` (2) limita os essenciais e `meetsCriteria` decide a aptidão.
  Um critério descreve algo que dá para ver num PR ou repositório; não vale anos de experiência,
  formação, empresa ou traço pessoal. A tela de novo projeto mostra esse guia (decidido em 03/12). Cada
  critério leva um foco da validação da área da função (`src/lib/feedback-topics.ts`, os mesmos focos
  do pedido de validação), para o capitão e o validador falarem das mesmas competências (decidido em
  03/12). Critérios de antes disso ficam sem foco.
- Cada candidatura é a uma função só (decidido em 03/12, MVP). Quem quer outra função é recusado com o
  retorno, que pode sugerir a outra função, e pode se candidatar de novo; continua valendo uma
  candidatura aberta (`pending`) por projeto.
- Em cada critério que diz atender, a pessoa dá um link (PR, commit ou repositório) e conta o que fez. O
  capitão abre o link para conferir; sem link, a candidatura não é enviada (decidido em 03/12).
- **Funções (04/12).** As funções do projeto vêm do catálogo de áreas da validação. A staff ajusta esse
  catálogo numa tela parecida com a de Regras dos squads (`/admin/squads/rules`). Ao criar o projeto, o
  capitão escolhe as funções de que precisa; as demais ficam ocultas. A validação segue as funções
  configuradas no projeto. Função nova entra abrindo antes a área na validação. Hoje o catálogo tem
  Front-end, Back-end e Mobile. No MVP, manter as áreas existentes da validação; ampliar a lista exige
  abrir e definir a nova área nela antes, não apenas acrescentar uma função ao projeto.
  Mudou em 04/12: antes as funções eram três, fixas. Implementado: as áreas vêm de `project_areas`,
  a staff as ajusta em `/admin/squads/areas`, e o capitão escolhe as funções ao criar o projeto. Não há função Full-stack: quem faz as duas
  se candidata a uma e pode se candidatar de novo à outra (decidido em 03/12).
- A janela de candidaturas fecha sozinha com 3 candidaturas por lugar livre, até 15 por projeto.
- Reabrir (decidido em 02/12): com a janela fechada, o capitão abre outra, com nova data, só quando há
  lugar livre e ninguém na lista de espera. Primeiro se esvazia a lista; quem entra apta e sem lugar na
  nova janela vai para o fim da fila. Os limites valem para cada janela.
- O capitão confere critério por critério, com um clique em cada, e escreve um retorno único no fim.
  Todo mundo recebe retorno escrito, inclusive quem é escolhido.
  No protótipo (03/12): cada critério com evidência tem "Confere" e "Não confere"; sem evidência, não
  confere. Com os essenciais e metade dos desejáveis conferidos (arredondando para cima), a pessoa é
  apta: o capitão aceita ou põe na lista de espera. Abaixo disso, só recusa. Implementado: o capitão só aceita quem cumpre todos os
  essenciais (`aptness`). A conferência fica gravada na
  candidatura (`squad_application_evidence.confirmed`).
- Quem é apto e não cabe vai para a **lista de espera**: faltou lugar, não algo na pessoa.
- Quem não atende recebe "Ainda não atende", com o retorno. Contestar fica para depois do MVP.
- Fora de um squad, a pessoa pode ter várias candidaturas ao mesmo tempo. Confirmar uma encerra as
  outras, sem recusa.
- Os critérios ficam fixos durante o projeto (decidido em 03/12, MVP): cada pessoa se candidata com as
  habilidades que já respondeu, e a candidatura é conferida por eles. Versões do questionário (ideia do
  Renan e da Sther) vão para a validação do time; se entrarem, vale a versão que a pessoa respondeu.
- Projeto novo (decidido em 03/12): o capitão escreve critérios novos ou usa, em cada função, os do
  último projeto encerrado do mesmo squad, e pode editá-los. Antes de criar, marca "Conferi os
  critérios", com o aviso de que eles não mudam depois; sem a marca, a ação recusa. Cada projeto tem uma
  lista de critérios por função.
- Uma nova candidatura depois de "Ainda não atende" mostra "O que mudou" só nos critérios que faltaram; a
  anterior fica no histórico.
- Projeto encerrado com candidatura aberta: a candidatura, a lista de espera, o lugar oferecido e o
  convite pendente do GitHub não viram "Recusada", sem retorno do capitão. O nome na tela é "Projeto
  encerrado", com uma curta justificativa, e o teste de entrada continua valendo: a pessoa pode se
  candidatar ao próximo projeto (04/12). Mudou em 04/12: antes o estado se chamava "Encerrada", com o
  texto "O projeto acabou antes da decisão. Seu teste de entrada continua valendo." (03/12). Implementado: o estado `ended` aparece como "Projeto encerrado" no chip, na jornada e no sino.

#### Oferta de lugar e lista de espera

Estado no protótipo (02/12): a candidatura ganhou `waitlisted` (com `waitlistedAt`) e `offered` (com
`offeredAt`). Sem lugar livre, o capitão põe a candidatura na lista; quando um lugar abre, oferece à
primeira da fila, e a pessoa confirma em 3 dias ou volta ao fim da lista. O lugar oferecido conta como
reservado. Ainda falta a indicação automática do Hub com os 2 dias do capitão.

- Uma oferta por pessoa, pela função da candidatura.
- O lugar oferecido fica reservado por 3 dias. Quem perde o prazo volta ao fim da lista de espera.
- Quando um lugar abre, o Hub indica a primeira da lista e o capitão confere em 2 dias.
- Quem desiste de um lugar reservado libera o lugar para a próxima da lista, que tem 3 dias cheios.
- Vários lugares abertos ao mesmo tempo: as ofertas saem juntas, um lugar reservado para cada, para
  ninguém perder o lugar para alguém mais rápido.
- O capitão ajusta os lugares, nunca abaixo dos ocupados e reservados.
- Convite do GitHub (03/12): reserva o lugar por 7 dias, com um reenvio só, de mais 7 dias. Vencido, o
  capitão reenvia ou libera o lugar; vencido depois do reenvio, o lugar é liberado sozinho. A pessoa
  pode avisar "Não vou entrar", o que libera o lugar na hora.

#### Contestação

Adiada para depois do MVP (decidido em 03/12). No MVP, quem recebe "Ainda não atende" pode se candidatar
de novo. As regras abaixo ficam para quando ela entrar.

- A pessoa contesta "Ainda não atende" em 3 dias, apontando o critério. A staff revisa só o critério
  apontado, em 3 dias, e o projeto espera a decisão.
- Contestação aceita antes do início: a candidatura volta para o capitão.
- Contestação aceita com os lugares já preenchidos: abre um lugar a mais, só para ela.
- Contestação mantida: a pessoa pode se candidatar de novo.
- Só a staff vê o histórico de contestações e retornos de cada capitão, para achar critérios mal escritos.

#### Um squad por vez e transferência

- O membro está em um squad por vez. O capitão também, para não ficar sobrecarregado: lidera um
  squad só e não participa de outro.
- A staff pode alocar como capitão quem está em outro squad. A pessoa é avisada no Hub (card "Convite
  para capitão" em Meu squad do squad atual, ou no Meu squad do squad do convite) e precisa aceitar: ao
  aceitar, sai do squad em que estava; se recusar, o pedido volta para a staff em Pedidos ("Alocar
  capitão"), até ela convidar outra pessoa.
- Capitão de outro squad (04/12): a staff pode convidar quem é capitão de outro squad, e o capitão aceita ou
  recusa, mas **só vale se o squad de origem já tem subcapitão pronto**, para nenhum squad ficar sem comando
  (decidido pela Dandan em 04/12, depois da objeção do 7K de que o convite desfalca o squad; Amanda e Sther
  já tinham aceitado o convite). O capitão precisa aceitar, e a staff escreve o motivo da mudança de squad (obrigatório, no convite). Se aceita, sai do squad atual pela regra da "Saída do capitão". Há
  a trava (`captainElsewhereBlocker`, em `src/mocks/squads.ts`): criar squad, criar projeto e trocar capitão
  recusam o convite sem subcapitão no squad de origem; o motivo é obrigatório em "Alocar capitão", e criar squad ou projeto com capitão de outro squad manda a staff para lá.
  O aceite usa a saída imediata com motivo privado, aviso ao squad e posse do subcapitão na origem.
  A reposição de subcapitão tem votação e acompanhamento; isso não garante subcapitão já eleito em todo squad.
- O capitão não se candidata como membro de outro squad enquanto conduz o atual. Para trocar por vontade
  própria, sai da capitania e combina com a staff a alocação num squad sem capitão. Não existe espera por uma
  data de saída. O pedido específico de escolher uma vaga de capitão ainda não tem formulário próprio em Pedidos.
- Dentro de um squad, ele tem uma candidatura de transferência por vez. Confirmar o lugar no squad novo
  (convite do GitHub aceito, `inviteAccepted`) fecha a participação atual com "Transferência para
  <squad>"; o lugar livre aparece em Decidir agora para a próxima da lista de espera.

#### Atividade

- Não há pausa de membro: um lugar parado é um lugar que outra pessoa poderia ocupar.
- Decidido em 03/12: o Hub não fala com a pessoa nem libera o lugar sozinho. Ele avisa o capitão, e a
  conversa acontece no Hub, entre os dois.
- **Prazos (04/12).** Aos 7 dias sem atividade, só o capitão vê, em Decidir agora: "<Nome> está sem
  atividade há N dias.", com "Mandar mensagem". Ele pode liberar o lugar a partir de 14 dias sem
  atividade, contados da última atividade e não somados ao aviso. A pessoa tem 3 dias para responder à
  mensagem do capitão. Os números ficam ajustáveis na tela Regras dos squads (`inactivity_warning_days`,
  `inactivity_free_days`, `inactivity_answer_days`), com valores atuais 7, 14 e 3.
- O botão "Mandar mensagem" abre um formulário curto com um texto sugerido, que ele edita ("Oi, <primeiro
  nome>! Percebemos que você está sem atividade no <projeto> há alguns dias. Está tudo bem? Você pretende
  continuar no projeto?"), com ao menos 20 caracteres e moderação automática.
- A pessoa lê a mensagem em Meu squad, como vinda do capitão (nome, foto, texto e data), com duas
  respostas: "Vou continuar" (a contagem recomeça) ou "Quero sair" (começa o aviso de saída do membro,
  o mesmo de "Sair do squad", com 24 horas para desfazer). O capitão lê a resposta em Decidir agora por 7
  dias, e a saída entra no histórico do squad.
- Prazo mínimo depois da mensagem (decidido em 03/12): o capitão ganha "Liberar o lugar", com
  confirmação, só quando a pessoa tem 14 dias sem atividade (era 20) **e** passaram 3 dias da mensagem sem
  resposta (regra `inactivity_answer_days`, lida com `ruleAt` na data da mensagem). Antes disso, a
  linha dele em Decidir agora diz "Pode liberar o lugar a partir de <data>", a maior das duas datas
  (`inactivityFreeAt`). A participação fecha com "Lugar livre por inatividade", o lugar chama a lista
  de espera e a saída entra no histórico. A ação recusa antes dos 14 dias, antes dos 3 dias da
  mensagem, sem mensagem ou depois de uma resposta. Não é punição, e nada sai do histórico da pessoa.
  O capitão não entra na conta.
- **Segunda mensagem (04/12).** Depois de um "Vou continuar", a segunda mensagem tem os mesmos dois
  botões ("Vou continuar", "Quero sair") e os mesmos prazos da primeira. O texto sugerido, que o capitão
  edita: "Oi, Ana! Tudo certo? Você está sem atividade no Checkout há alguns dias. Me diz como prefere
  seguir." Liberar o lugar exige retorno escrito à pessoa. `suggestedInactivityMessage` já usa esse texto;
  os prazos e botões são iguais nos dois ciclos. A participação conta os "Vou continuar" em `inactivity_repeats`.
- Liberar o lugar exige um retorno do capitão para a pessoa (pelo menos 30 caracteres, moderado), guardado
  em `exit_feedback`. Só a pessoa lê: em Explorar squads ("Seu lugar no <squad> ficou livre…", com o
  retorno) e no sino de notificações. A mensagem do capitão também chega pelo sino.
- O super admin acompanha tudo: vê as mesmas linhas em Decidir agora (Meu squad de qualquer squad),
  manda a mensagem e libera o lugar com as mesmas checagens (`canManageSquad`). Na página do squad em
  `/admin`, o bloco "Acompanhamento" lista quem está sem atividade: nome, dias, estado da mensagem (sem
  mensagem, enviada em <data>, respondeu "Vou continuar" ou "Quero sair") e quando o lugar pode ser
  liberado (`inactivityCases`). A lista de squads marca "N sem atividade" (sem mensagem ou esperando
  resposta).
- A mensagem não entra no histórico do squad; "Quero sair" e o lugar liberado entram.
- **O que conta como atividade (04/12).** Commits da pessoa no projeto, com ou sem PR, em rascunho ou
  não; reviews; comentários dela em PR ou issue. Abrir um PR conta uma vez. Mexer em card do board não
  conta. `lastActivity` usa a maior data entre `memberships.last_active_at` (entrada ou "Vou continuar")
  e `project_activities` da pessoa/projeto, alimentada por commits, reviews, comentários e abertura de PR.
  O board e os créditos de entrega não são usados como substitutos dessa atividade.
- A mensagem fica na participação (`inactivity_message`, `inactivity_message_at`, `inactivity_message_by`,
  `inactivity_answer`, `inactivity_answered_at`, `inactivity_repeats`, no lugar do antigo
  `inactivity_notice_at`) e só a pessoa, o capitão, o super admin e a staff a leem. Ela vale para o
  trecho atual sem atividade: depois de uma atividade nova, o capitão é avisado de novo e uma mensagem
  nova apaga a resposta anterior. Regras em `needsInactivityMessage`, `awaitsInactivityAnswer` e
  `freeSeatBlocker`; nada roda sozinho.

#### Subcapitão e votação

- Quando um capitão assume, a votação para subcapitão abre sozinha 7 dias depois (maioria: Sther,
  Amanda e Dandan; o 7K pediu 1 a 2 dias). O capitão pode abrir antes.
- Aberta a votação, quem quer ser subcapitão se inscreve em 3 dias. Depois, o squad vota sim ou não em
  cada inscrito em 3 dias, sem placar. Sem ninguém inscrito, o capitão convida. Os prazos são ajustáveis.
- Quando o subcapitão deixa o papel ou vira capitão, abre outra votação sozinha (04/12).
- No projeto novo, quem era subcapitão segue no papel, com o mesmo "Não vou continuar" de 3 dias dos
  outros. `settleSubcaptainVotes` usa 7/3/3 e `subcaptainVacatedAt` para reabrir sem outra espera
  quando o subcapitão sai ou assume a capitania. A abertura automática também registra evento e aviso no sino.
- O subcapitão deixa o papel quando quiser, sem sair do squad nem do lugar.
- A votação é só para subcapitão. Não há votação para capitão.
- No protótipo (rodada 3): `squads.subcaptain_id`, `subcaptain_invitee_id` e `captain_since`; tabelas
  `squad_subcaptain_votes`, `squad_subcaptain_candidates` e `squad_subcaptain_ballots`. Cada membro só
  lê o próprio voto; o eleito é quem tem mais "sim" que "não" (empate: quem se inscreveu antes).
  `settleSubcaptainVotes` abre a votação no prazo e a apura.

#### Saída e troca de capitão (04/12)

Sair é direito do voluntário, e o squad não pode parar. Decidido por maioria; o registro das decisões
não diz quem divergiu.

- **O capitão sai na hora, sem período de transição.** Diz o motivo à staff: é obrigatório, e só a staff o
  lê. Todo o squad é avisado da saída e de quem assume, sem o motivo. A staff responde ao capitão,
  confirma a saída e agradece. A staff não aprova nem recusa a saída.
- **Quem assume, nesta ordem:** o subcapitão, na hora; sem subcapitão, alguém do squad convidado pelo
  capitão que sai, que aceita ou recusa; só em último caso, a staff aloca um capitão temporário. Cada passo
  tem prazo curto. Enquanto isso, o super admin cobre entregas e candidaturas, e as pessoas seguem
  trabalhando.
- O código atual usa `leaveCaptaincy`/`captainExitState`, `captain_exits`, convites com aceite e
  `replyCaptainExit`. A participação fecha na hora; o motivo fica na saída, não no log público.
  Enquanto não há sucessor, o acompanhamento mostra "Aguardando capitão"; a rotina cobre prazos e avisos.
- **Acompanhamento do capitão.** O motivo da saída fica só com a staff. Ao alocar um capitão, a staff vê o
  histórico dele: projetos que conduziu, quantos concluiu e de quantos saiu antes, diferenciando quem
  passou o bastão de quem saiu sem aviso. Não há bloqueio automático por qualquer saída; a exceção
  aprovada é o bloqueio de 14 dias do capitão que pausou, ajustável nas regras. Quem saiu antes de concluir
  duas vezes seguidas conversa com a staff antes de assumir de novo. Não é punição. A visão já existe em
  `captain-record.tsx`, calculada por `captainRecord`; falta conferir os cenários integrados.
- **Afastamento temporário.** O subcapitão assume como interino. Sem subcapitão, a staff convida um
  interino, que aceita ou recusa. Só se ninguém assumir, o projeto pausa. Há `captain_leaves`, convites de
  interino, `startCaptainLeave`, `returnFromCaptainLeave` e pausa/retomada. O retorno do capitão encerra o interino.
- **Projeto que não tem como seguir.** Dandan confirmou: não existe "descartado". O projeto fica
  **Pausado**, com motivo, e a staff recebe lembretes periódicos para reativá-lo. Só encerra quando
  concluído. O checkout contém rotina de pausa/retomada e acompanhamento, mas a entrega está parcial
  e pendente do MVP. A periodicidade dos lembretes precisa ser confirmada; 7 dias é valor de implementação,
  não decisão registrada do time.
- **Capitão que pausou.** Fica 14 dias sem conduzir outro projeto, com prazo ajustável em Regras dos
  squads (confirmado pela Dandan). Isso é diferente de punir automaticamente qualquer saída. O interino
  não pede encerramento por conclusão: espera o capitão voltar.
- Trocar o capitão pela staff continua como nas "Ações do super admin" (03/12): com motivo, em convite. A
  proposta de registrar no histórico só a troca e a data (em vez do motivo) está em "Em aberto".

#### Números (Regras dos squads)

Um valor para todos os squads, na tela **Regras dos squads** (`/admin/squads/rules`, 03/12), gravado nas
tabelas `squad_rules` (valor atual) e `squad_rule_changes` (histórico com autor, motivo e data). Só o
super admin muda (`panel-admin.squads.rules.update`, `updateSquadRule`), com motivo de ao menos 10
caracteres e um inteiro dentro do limite de cada regra. A mudança vale só para processos novos: cada
oferta, convite, janela ou pedido lê o valor em vigor quando começou (`ruleAt`). Os capitães veem a
mudança em Decidir agora por 14 dias. A staff só lê. As regras sem processo no Hub (conferência do
lugar pelo capitão e contestação) aparecem como "Sem efeito ainda"; extensões, inatividade e subcapitão
valem desde a rodada 3.

| Regra | Valor |
| --- | --- |
| Prazo para confirmar a oferta | 3 dias |
| Capitão confere o lugar que abriu | 2 dias |
| Candidaturas por lugar livre | 3 |
| Teto de candidaturas por janela | 15 |
| Critérios do capitão por função | 5 |
| Critérios essenciais por função | No mínimo 1, no máximo 2; `role_essentials_max` |
| Projeto sem capitão vai ao Acompanhamento | 14 dias; `captain_without_days` |
| Tamanho máximo, com o capitão | 8 pessoas |
| Prazo do convite do GitHub | 7 dias |
| Reenvios do convite do GitHub | 1 |
| Extensões sem a staff | 2 |
| Capitão é avisado da inatividade | 7 dias; `inactivity_warning_days` |
| Capitão pode liberar o lugar | 14 dias sem atividade e sem resposta à mensagem; `inactivity_free_days` |
| Prazo para responder ao capitão | 3 dias (o lugar só é liberado depois dele) |
| Novo aviso depois de 'Vou continuar' | Mesmos 7 dias de `inactivity_warning_days`; não há regra separada `inactivity_repeat_days` |
| Saída do capitão | Imediata; sem `captain_exit_notice_days` |
| Capitão abre a votação de subcapitão | 7 dias, depois abre sozinha; `subcaptain_vote_open_days` |
| Inscrição para subcapitão | 3 dias; `subcaptain_signup_days` |
| Votação de subcapitão | 3 dias; `subcaptain_vote_days` |
| Contestar e responder | 3 dias cada |
| Prazo para dizer "Não vou continuar" | 3 dias |
| Novo pedido de encerramento depois de devolução | Sem espera; não há `end_request_retry_days` |
| Prazo da staff para decidir um pedido | 3 dias (vale também para aprovar o projeto do capitão, 04/12) |
| Duração máxima da janela de candidaturas | 30 dias |
| Prazo para desfazer a saída do membro | 24 horas (era 3 dias de aviso) |
| Bloqueio do capitão que pausou | 14 dias, ajustável; `captain_pause_block_days` |
| Cada passo da sucessão | 2 dias no código; valor de implementação ainda sem confirmação do time |
| Afastamento e prorrogação | 30 dias cada no código, uma prorrogação; valores ainda sem confirmação do time |
| Lembrete à staff do projeto pausado | 7 dias no código; periodicidade ainda sem confirmação do time |

#### Pedidos da staff

- As decisões que esperam a staff (contestação, terceira extensão, encerramento, alocar capitão) ficam
  numa fila única, **Pedidos** (`/admin/squads/requests`, 03/12), cada uma com tipo, squad, projeto,
  quem pediu, prazo, estado e decisão, as pendentes e mais antigas primeiro. O menu mostra quantas
  esperam. Os cinco tipos atuais são revisão do projeto do capitão (`project-review`), sugestão de issue
  (`entry-test-issue`), encerramento (`project-end`), extensão (`project-extension`) e
  alocar capitão (`captain-allocation`, resolvido quando a staff convida outra pessoa);
  a fila é uma visão (`staffRequests`) sobre as tabelas de cada tipo, e a contestação entra nela quando
  tiver tela. O prazo conta da data do pedido pela
  regra "Prazo da staff para decidir um pedido".
- Devolver o pedido de encerramento: a staff devolve dizendo o que falta dos critérios de aceite (04/12).
  Mudou em 04/12: antes (03/12) a staff recusava com motivo e o capitão pedia de novo 7 dias depois.
  Implementado.
- Projeto novo do capitão (04/12): entra na fila com o checklist de aprovação. Pedido sem resposta em 3
  dias fica em destaque, com alerta, e nada é aprovado sozinho. Implementado (`project-review`), e a sugestão de issue do teste de entrada também entra na fila (`entry-test-issue`, Dandan, 04/12).

## Modelo de dados

Resumo dos campos de `src/mocks/db.ts`, espelhando as Data classes do Laravel. Datas em ISO 8601.
Os nomes `SquadProject` e `Delivery` abaixo são conceituais; no código os tipos são `Project` e
`SquadDelivery`. Campos auxiliares completos ficam na fonte, não são contratos paralelos.

Tabelas de 04/12 deste lote (veja `server/database/schema.sql`): `project_reviews` (revisão do rascunho: Observação,
quem continua, checklist), `project_definition_of_done`, `project_areas` (catálogo de funções),
`entry_test_issues` e `entry_test_issue_suggestions`; colunas `projects.audience`, `projects.scope`,
`project_role_criteria.essential`, `board_items.done_when` e `project_end_requests.criteria_met`.
O estado `draft` do projeto e o log `project-approved` são novos.

A sucessão e o afastamento usam `captain_exits`, `captain_leaves`, `squad_captain_invitations` e
campos de capitania em `squads`. Atividade usa `project_activities`. Decisões de entrega são
append-only em `squad_delivery_decisions`; o formulário `DeliveryHistory` lê `decisions`.
As duas participações (atual/anterior), continuidade, prazos, evidências e créditos não viram cópias
independentes no perfil; ele lê os mesmos registros pelo recorte da API.

```ts
type UserRole = 'member' | 'admin' | 'super-admin' // staff = admin | super-admin

type Squad = {
  id: string
  slug: string
  name: string
  description: string
  captainId: string | null // null = vacancy
  status: 'active' | 'inactive'
  createdAt: string
}

type SquadProject = {
  id: string
  squadId: string
  slug: string
  name: string
  goal: string
  audience: string
  scope: string
  acceptanceCriteria: { id: string; text: string }[]
  definitionOfDone: { id: string; text: string }[]
  evaluationCriteria: { id: string; competency: string; description: string }[] // deprecated (03/12): only old validation requests read it
  stack: string[]
  expectedLevel: StartingPoint[]
  seats: number
  roles: ProjectRole[] // role, seats, criteria with topic and essential
  applicationWindow: { opensAt: string; closesAt: string } | null
  applicationQuestions: { id: string; text: string; required: boolean }[]
  repository: { fullName: string; url: string } | null
  board: { number: number; url: string } | null
  status: 'draft' | 'provisioning' | 'active' | 'paused' | 'ended'
  startedAt: string | null
  endedAt: string | null
  pausedAt?: string | null
  pauseReason?: string | null
  pausedCaptainId?: string | null
  pausedRemindedAt?: string | null
}

type SquadMembership = {
  id: string
  squadId: string
  projectId: string
  userId: string
  roleId: RoleId | null // null for the captain or legacy participations
  shownOnProfile: boolean // legacy field; no longer controls visibility
  joinedAt: string
  leftAt: string | null
  leftReason: string | null
  leavesAt: string | null // member exit; effective after the undo window
  carriedFromId?: string | null // carried by the captain from the previous project's membership
  continueUntil?: string | null // until when the carried person can say "Não vou continuar"
  nextProjectId?: string | null // on an ended membership not carried: the next project
  exitFeedback?: string | null // the captain's private feedback to whoever was not carried
}

type ProjectEndRequest = {
  id: string
  projectId: string
  requestedBy: string
  reason: string
  criteriaMet: string[]
  archiveRepository: boolean
  status: 'pending' | 'approved' | 'refused'
  decidedBy: string | null
  decidedAt: string | null
  refusalReason: string | null
  createdAt: string
}

type EntryTest = {
  userId: string
  pullRequest: { repository: string; number: number; url: string; title: string }
  status: 'open' | 'approved' | 'closed'
  reviewer: string | null // GitHub login of the staff member who merged
  openedAt: string
  approvedAt: string | null
}

type SquadApplication = {
  id: string
  projectId: string
  userId: string
  answers: { questionId: string; answer: string }[]
  roleId: RoleId | null
  evidence: CriterionEvidence[]
  status: 'pending' | 'waitlisted' | 'offered' | 'accepted' | 'declined' | 'withdrawn' | 'invite-expired' | 'ended'
  decision: { feedback: string; decidedBy: string; decidedAt: string } | null
  githubInvite: 'not-needed' | 'pending' | 'accepted'
  createdAt: string
}

type BoardItem = {
  id: string
  projectId: string
  issue: { number: number; title: string; url: string }
  doneWhen?: string | null
  status: 'backlog' | 'ready' | 'in-progress' | 'in-review' | 'done'
  kind: 'technical' | 'non-technical'
  criterionId: string | null
  assigneeIds: string[]
  pullRequests: {
    number: number; url: string; merged: boolean
    authorId: string; coAuthorIds: string[]; reviewerIds: string[] // reviewers: approvals only
    declaredParts: { userId: string; part: string }[] // "Quem fez o quê"
  }[]
  updatedAt: string
}

type Delivery = {
  id: string
  projectId: string
  boardItemId: string
  title: string
  kind: 'technical' | 'non-technical'
  criterionId: string | null
  status: 'pending' | 'accepted' | 'returned'
  collaboration: 'individual' | 'pair' | 'group'
  credits: { userId: string; part: string }[]
  context: string // retained for old records; not requested by the delivery decision form
  evidence: { kind: 'commit' | 'pull-request' | 'review'; ref: string; url: string; authorId: string }[]
  returnedReason: string | null
  decidedBy: string | null
  decidedAt: string | null
  decisions?: { id: string; decision: 'accepted' | 'returned'; actorId: string; reason: string | null; at: string }[]
  createdAt: string
}

type SquadLogEntry = {
  id: string
  squadId: string
  projectId: string | null
  kind:
    | 'project-started'
    | 'project-ended'
    | 'member-joined'
    | 'member-left'
    | 'member-removed'
    | 'member-reassigned'
    | 'captain-changed'
    | 'delivery-accepted'
  actorId: string
  subjectId: string | null
  reason: string | null
  at: string
}

type GithubSync = {
  lastWebhookAt: string | null
  lastSweepAt: string | null
  divergences: { id: string; description: string; detectedAt: string }[]
}
```

## Ações e erros

O nome da ação mockada é o nome da rota no Laravel. A função exportada mantém o nome de negócio.
Os slugs `applications` e `entry-test` são reservados e não podem ser slug de squad, porque dividem
o prefixo `/app/squads/` com `{squad}`.

### Páginas (GET)

| Rota | Nome |
| --- | --- |
| `GET /squads` | `landing.squads.index` |
| `GET /squads/{squad}` | `landing.squads.show` |
| `GET /squads/{squad}/projects/{project}` | `landing.squads.projects.show` |
| `GET /app/squads/entry-test` | `panel-app.squads.entry-test.show` |
| `GET /app/squads/applications` | `panel-app.squads.applications.index` |
| `GET /app/squads/{squad}` | `panel-app.squads.show` |
| `GET /app/squads/{squad}/applications` | `panel-app.squads.project-applications.index` |
| `GET /app/squads/{squad}/projects/{project}/applications/create` | `panel-app.squads.projects.applications.create` |
| `GET /app/squads/{squad}/projects/{project}/edit` | `panel-app.squads.projects.edit` |
| `GET /app/squads/{squad}/deliveries` | `panel-app.squads.deliveries.index` |
| `GET /app/squads/{squad}/members` | Redireciona para `panel-app.squads.show` (aba Membros removida em 03/12) |
| `GET /admin/squads` | `panel-admin.squads.index` |
| `GET /admin/squads/create` | `panel-admin.squads.create` |
| `GET /admin/squads/{squad}` | `panel-admin.squads.show` |
| `GET /admin/squads/{squad}/projects/create` | `panel-admin.squads.projects.create` |
| `GET /admin/squads/entry-tests` | `panel-admin.squads.entry-tests.index` |
| `GET /admin/squads/rules` | `panel-admin.squads.rules.index` |
| `GET /admin/squads/requests` | `panel-admin.squads.requests.index` |
| `GET /admin/system/github` | `panel-admin.system.github.show` |

### Escritas

| Rota | Ação mockada | Função | Quem | Checagens (na ação) |
| --- | --- | --- | --- | --- |
| `POST /app/squads/{squad}/projects/{project}/applications` | `panel-app.squads.projects.applications.store` | `applyToProject` | Membro | Teste aprovado; projeto ativo com lugar; sem candidatura pendente nem participação ativa no projeto; perguntas obrigatórias respondidas |
| `DELETE /app/squads/applications/{application}` | `panel-app.squads.applications.destroy` | `withdrawApplication` | Autor | Candidatura `pending` |
| `PATCH /app/squads/{squad}/applications/{application}` | `panel-app.squads.applications.update` | `acceptApplication`, `declineApplication` | Capitão, super admin | Decisão com retorno único `feedback` de ao menos 30 caracteres, moderado; aceite exige lugar na função e conferência dos critérios |
| `PATCH /app/squads/{squad}/projects/{project}` | `panel-app.squads.projects.update` | `updateProjectSettings`, `endProject` | Capitão (lugares), staff (encerrar) | Lugares por função, até 8 pessoas, nenhuma função abaixo de quem ocupa ou tem lugar reservado; encerrar é da staff e exige projeto `active` |
| `POST /app/squads/{squad}/projects/{project}/end-requests` | `panel-app.squads.projects.end-requests.store` | `requestProjectEnd` | Capitão | Projeto `active`; motivo com ao menos 10 caracteres; nenhum pedido pendente; todos os critérios de aceite marcados como cumpridos; sem espera depois de uma devolução (a regra dos 7 dias saiu em 04/12) |
| `DELETE /app/squads/{squad}/projects/{project}/continuation` | `panel-app.squads.projects.continuation.destroy` | `declineContinuation` | Quem seguiu | Participação levada pelo capitão, ainda dentro dos 3 dias |
| `PATCH /admin/squads/{squad}/projects/{project}` | `panel-admin.squads.projects.update` | `closeProject` | Staff | Projeto `active`; aprova um pedido pendente |
| `PATCH /admin/squads/{squad}/end-requests/{request}` | `panel-admin.squads.projects.end-requests.update` | `decideProjectEnd` | Staff | Pedido `pending`; aprovar encerra; recusar exige motivo com ao menos 10 caracteres |
| `PATCH /app/squads/{squad}/deliveries/{delivery}` | `panel-app.squads.deliveries.update` | `acceptDelivery`, `returnDelivery` | Capitão, super admin | Entrega `pending`, projeto ativo; aceitar exige créditos válidos com `part` e PR com merge, sem pedir `context`; entrega só do capitão é aceita no GitHub pela aprovação de outra pessoa do time; devolver exige motivo com 10 caracteres. As decisões são preservadas |
| ~~`PATCH /app/squads/{squad}/members/{membership}`~~ | ~~`panel-app.squads.members.update`~~ | (removida) | | Removida em 03/12 com a aba Membros. A responsabilidade em texto livre saiu do modelo: a função diz o que a pessoa faz, e as entregas, o que ela fez. Os textos já gravados foram para o histórico, no "Entrou no squad" de cada pessoa |
| `POST /app/squads/{squad}/member-exit` | `panel-app.squads.member-exit.store` | `leaveSquad` | O próprio membro | Participação ativa, sem aviso dado; capitão usa saída imediata própria. Sai 24 horas depois, quando o lugar fica livre |
| `DELETE /app/squads/{squad}/member-exit` | `panel-app.squads.member-exit.destroy` | `cancelLeaveSquad` | O próprio membro | Aviso dado e ainda dentro das 24 horas |
| `POST /admin/squads` | `panel-admin.squads.store` | `createSquad` | Staff | Nome e slug únicos |
| `POST /admin/squads/{squad}/projects` | `panel-admin.squads.projects.store` | `createProject` | Staff | Squad sem projeto ativo; objetivo e ao menos um critério de aceite; capitão com GitHub vinculado; repositório inexistente (criar) ou da organização (vincular) |
| `POST /app/squads/{squad}/projects` | `panel-app.squads.projects.store` | `createSquadProject` | Capitão do squad | Os mesmos campos do admin; decisão sobre cada pessoa do projeto anterior, com retorno de ao menos 30 caracteres a quem não segue; ao menos um lugar, até 8 pessoas com o capitão; de 1 a 5 critérios por função aberta (de 1 a 2 essenciais, regra `role_essentials_max`); candidaturas fechando numa data futura; nome inédito no squad |
| `PATCH /admin/squads/{squad}/captain` | `panel-admin.squads.captain.update` | `changeCaptain` | Staff para alocar em vaga; super admin para trocar | Cria convite; motivo com 10 caracteres ao trocar ou trazer capitão de outro squad; origem com subcapitão pronto; um convite aberto; GitHub vinculado; lugar livre |
| `DELETE /admin/squads/captain-invitations/{invitation}` | `panel-admin.squads.captain-invitations.destroy` | `cancelCaptainInvitation` | Staff | Convite pendente ou agendado |
| `PATCH /app/squads/captain-invitations/{invitation}` | `panel-app.squads.captain-invitations.update` | `acceptCaptainInvitation`, `declineCaptainInvitation` | Convidado | Convite pendente dele; aceite assume imediatamente, com saída/sucessão na origem se já era capitão. Interino tem aceite próprio; recusa volta ao acompanhamento |
| `PATCH /app/squads/{squad}/crest` | `panel-app.squads.crest.update` | `updateSquadCrest` | Capitão, staff | Forma, símbolo e cor válidos |
| `POST /app/squads/{squad}/projects/{project}/extensions` | `panel-app.squads.projects.extensions.store` | `extendProject` | Capitão | Projeto ativo com duração; 1 a 4 semanas; motivo com ao menos 10 caracteres; nenhum pedido pendente; passadas as extensões sem a staff, vira pedido |
| `PATCH /admin/squads/extensions/{extension}` | `panel-admin.squads.projects.extensions.update` | `decideProjectExtension` | Staff | Pedido pendente; recusar exige motivo com ao menos 10 caracteres |
| `POST /app/squads/{squad}/subcaptain-votes` | `panel-app.squads.subcaptain-votes.store` | `openSubcaptainVote` | Capitão | Capitão e projeto ativo; sem subcapitão, votação ou convite aberto |
| `POST /app/squads/{squad}/subcaptain-votes/candidates` | `panel-app.squads.subcaptain-votes.candidates.store` | `signUpForSubcaptain` | Membro (não o capitão) | Inscrição aberta; uma vez |
| `POST /app/squads/{squad}/subcaptain-votes/ballots` | `panel-app.squads.subcaptain-votes.ballots.store` | `voteForSubcaptain` | Membro | Votação aberta; sim ou não; uma vez por candidato; não em si |
| `POST /app/squads/{squad}/subcaptain-invitations` | `panel-app.squads.subcaptain-invitations.store` | `inviteSubcaptain` | Capitão | Votação fechada sem eleito; convidado do squad |
| `PATCH /app/squads/{squad}/subcaptain-invitations` | `panel-app.squads.subcaptain-invitations.update` | `answerSubcaptainInvitation` | Convidado | Convite dele |
| `DELETE /app/squads/{squad}/subcaptain` | `panel-app.squads.subcaptain.destroy` | `leaveSubcaptainRole` | Subcapitão | É o subcapitão |
| `POST /app/squads/{squad}/members/{membership}/inactivity-messages` | `panel-app.squads.members.inactivity-messages.store` | `sendInactivityMessage` | Capitão ou super admin | 7 dias sem atividade e nenhuma mensagem esperando resposta; não para o capitão nem para quem avisou a saída; texto com ao menos 20 caracteres, moderado |
| `PATCH /app/squads/{squad}/members/inactivity-message` | `panel-app.squads.members.inactivity-messages.update` | `answerInactivityMessage` | O próprio membro | Mensagem do capitão sem resposta; "Vou continuar" recomeça a contagem e soma uma repetição, "Quero sair" começa o aviso de saída |
| `DELETE /app/squads/{squad}/members/{membership}` | `panel-app.squads.members.destroy` | `freeInactiveSeat` | Capitão ou super admin | 14 dias sem atividade; mensagem no trecho atual sem resposta há 3 dias; sem aviso de saída; retorno privado de ao menos 30 caracteres. Fecha com "Lugar livre por inatividade" |
| `DELETE /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.destroy` | `removeMember` | Super admin | Motivo obrigatório |
| `PATCH /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.update` | `reassignMember` | Super admin | Motivo; projeto ativo no destino; função escolhida explicitamente com lugar livre, aviso da mudança de função |
| `PATCH /admin/squads/projects/{project}/review` | `panel-admin.squads.projects.review.update` | `approveProjectDraft` | Staff | Projeto `draft` com revisão `pending`; os cinco itens do checklist marcados; o projeto vira `provisioning` |
| `PATCH /admin/squads/areas/{area}` | `panel-admin.squads.areas.update` | `updateProjectArea` | Staff | Área aberta na validação; valor diferente do atual; o catálogo mantém ao menos uma função ativa |
| `POST /app/squads/entry-test/issue-suggestions` | `panel-app.squads.entry-test.issue-suggestions.store` | `suggestEntryTestIssue` | Membro | Link de issue ou repositório da He4rt; título com ao menos 5 e texto de 20 a 280 caracteres; até 3 pendentes; sem duplicar a lista |
| `PATCH /admin/squads/entry-test/issue-suggestions/{suggestion}` | `panel-admin.squads.entry-test.issue-suggestions.update` | `decideEntryTestIssueSuggestion` | Staff | Sugestão `pending`; aprovar põe a issue na lista, recusar exige motivo com ao menos 10 caracteres; a pessoa é avisada no sino |
| `POST /webhooks/github` (`issues.labeled`) | `github.webhook.issues.labeled` | `entryTestIssueLabeled` | GitHub | Rótulo "teste-de-entrada" posto por quem é da staff ou capitão; tirar o rótulo tira a issue da lista |
| `PATCH /admin/squads/rules/{rule}` | `panel-admin.squads.rules.update` | `updateSquadRule` | Super admin | Regra com efeito no Hub; inteiro dentro do limite; valor diferente do atual; motivo com ao menos 10 caracteres |
| `POST /admin/system/github/sync` | `panel-admin.system.github.sync.store` | `syncGithub` | Staff | |
| `POST /api/github/webhook` | (sem ação mockada; simulado pelas ações de debug) | | GitHub | Assinatura válida; entrega idempotente |

Rotas desta tabela são o desenho de controllers para o port. No protótipo, as escritas de `mockAction`
passam por `POST /api/actions/<nome>`; não são endpoints REST já expostos separadamente.

| Ação mockada de capitania/pausa | Função | Checagens e erros |
| --- | --- | --- |
| `panel-app.squads.captain-exit.store` | `leaveCaptaincy` | Capitão atual; motivo privado; convite opcional a membro elegível se não há subcapitão; saída imediata |
| `panel-admin.squads.captain-exits.update` | `replyCaptainExit` | Staff; saída existente e ainda sem resposta; texto de ao menos 10 caracteres |
| `panel-app.squads.captain-leave.store`, `.destroy` | `startCaptainLeave`, `returnFromCaptainLeave` | Capitão atual; não sobrepor afastamentos; retorno encerra o interino |
| `panel-admin.squads.interim-invitations.store` | `inviteInterim` | Staff; afastamento aberto, sem interino nem convite; candidato elegível |
| `panel-admin.squads.captain-leaves.update` | `extendCaptainLeave`, `inviteInterimAsCaptain` | Staff; afastamento aberto; prorrogação única; convite definitivo só após o prazo e com interino |
| `panel-admin.squads.projects.pause.store`, `.destroy` | `pauseProject`, `resumeProject` | Staff; pausa exige projeto ativo sem capitão e motivo de 10 caracteres; retomar exige projeto pausado com capitão |

## Eventos

Já previstos no `PRODUCT_METRICS.md`: `squad_test_submitted` (PR do teste aberto), `squad_joined`
(convite aceito), `delivery_accepted`.

Novos, já no `PRODUCT_METRICS.md`:

| Evento | Quando dispara |
| --- | --- |
| `squad_test_approved` | PR do teste merged |
| `squad_application_submitted` | Candidatura enviada |
| `squad_application_decided` | Capitão aceita ou recusa (com `decision`) |
| `squad_project_created` | Projeto criado pela staff ou pelo capitão do próprio squad, com indicador `draft` |
| `delivery_returned` | Capitão devolve uma entrega |
| `squad_created`, `squad_application_withdrawn`, `squad_leave_announced`, `squad_left` | Squad criado; desistência; aviso e saída efetiva |
| `squad_project_end_requested`, `squad_project_end_approved`, `squad_project_end_refused`, `squad_project_closed` | Pedido de encerramento e decisão da staff; projeto encerrado |
| `squad_captain_changed`, `squad_member_removed`, `squad_member_reassigned` | Ações da staff sobre pessoas |
| `squad_project_members_carried`, `squad_continuation_declined` | Quem segue para o projeto novo; "Não vou continuar" |

Também há eventos de revisão de rascunho, catálogo de áreas, sugestões de issues, saída/resposta do
capitão, afastamento, pausa/retomada e inatividade. O catálogo com propriedades e origem é
[`metricas.md`](./metricas.md). Abertura automática da eleição registra `squad_subcaptain_vote_opened`
com `by: auto`. Esses registros são locais; não comprovam envio ao PostHog.

## Ações de debug

| Página | Ações |
| --- | --- |
| Teste de entrada | Abrir PR do teste; Staff faz merge; Fechar PR sem merge |
| Squads e Detalhe | Criar 20 squads; Deixar todos inativos; Tirar o capitão (vacancy) |
| Candidatura | Preencher respostas válidas; Lotar os lugares (erro esperado); Esquecer o teste (erro esperado) |
| Minhas candidaturas | Capitão aceita; Capitão recusa com retorno; Convite do GitHub aceito |
| Candidaturas (capitão) | Gerar 30 candidaturas; Recusar sem retorno (erro esperado) |
| Meu squad | Item vai para Feito; webhook fora de ordem; GitHub fora do ar; pedir/devolver encerramento; continuidade no projeto novo; 8 dias sem atividade (aviso aos 7); comentário num PR conta como atividade; mandar mensagem; "Vou continuar" e "Quero sair"; 15 dias sem atividade com mensagem de ontem (ainda bloqueado) ou de 3+ dias sem resposta (pode liberar); segunda mensagem com os mesmos prazos; liberar antes de 14 dias (erro esperado); convite de capitão; saída imediata; votação/inscrição/fim e abertura automática; extensões; vencer "Não vou continuar" |
| Histórico (Meu squad) | Entrar como Ana ou Rafael; Esvaziar o histórico deste squad |
| Novo projeto (capitão) | Todos seguem; Ninguém segue, com retorno; Não segue sem retorno (erro esperado) |
| Explorar squads | Não segui para o projeto novo (com retorno) |
| Entregas para aceitar | Gerar 10 entregas pendentes; Aceitar sem crédito (erro esperado) |
| Admin Squads | Criar projeto com repositório existente (erro esperado); Provisionamento falha |
| Admin Squad | Capitão pede encerramento; capitão sai sem subcapitão (aguardando capitão); 15 dias sem capitão; projeto pausado há 8 dias (lembrete); tirar subcapitão; convite recusado vai para Pedidos; entrar como Marina ou Daniel |
| Integração GitHub | Gerar divergência de acesso; Webhook atrasado 2 dias |
| Regras dos squads | Entrar como super admin ou staff; Mudar o prazo da oferta; Valor fora do limite (erro esperado); Sem motivo; Gerar 20 mudanças; Esvaziar o histórico |
| Pedidos | Pedido vencido; Pedidos em todos os projetos; Capitão pede a terceira extensão; Convidado recusa ser capitão do Bot do Discord; Recusa curta (erro esperado); Esvaziar |

## Estado na main

A conferência documental encontrou projeto com revisão, funções, histórico de decisões de entrega, saída imediata, sucessão/interino, pausa e atividade 7/14/3. Há telas, ações e modelo relacional. Isso não substitui a validação integrada pendente do MVP, registrada em [`pendencias-mvp.md`](./pendencias-mvp.md). As divergências verificadas estão abaixo. Nenhum código foi alterado nesta rodada.

## Em aberto

Nada aqui é regra. Cada item é proposta, ou o time ainda não decidiu. O que cada um respondeu em 04/12 está
junto.

**Teste de entrada**

- O que é "mudar a natureza do teste" (por exemplo, o teste por nível de complexidade depois do MVP) e quem
  decide.
- A staff aprova a sugestão de issue de membro de fora (decidido pela Dandan). A entrega ainda deve ser
  conferida no lote parcial; não é mais uma pergunta de produto.

**Projeto e funções**

- Áreas adicionais: o MVP segue as atuais da validação. Análise de Dados, Infraestrutura, QA, DevOps,
  Cybersecurity e PO foram sugestões do 7K, não novas habilitações aprovadas.
- O que acontece com a candidatura e a lista de espera quando o projeto é pausado. O 7K respondeu "Sim", sem
  dizer a quê.

**Saída, troca e afastamento do capitão**

- O prazo de cada passo da sucessão do capitão. A sugestão é 2 dias; o time só decidiu "prazo curto".
- Troca de capitão (proposta, em discussão): o motivo é obrigatório e fica só com a staff, e o histórico do
  squad registra só a troca e a data ("Júlia assumiu como capitã em 04/12"). Ninguém do time contestou.
- Afastamento temporário: faltam duração, eventual prorrogação e detalhamento de quem pode ser interino
  além do subcapitão. O prazo de 30 dias foi exemplo, não confirmação. Já está fechado que o interino
  mantém o trabalho e espera o capitão voltar para pedir a conclusão.
- Pausa e quem espera (Amanda, a única que respondeu): com o projeto pausado, as pessoas ficam livres para
  participar de outro projeto da mesma área e perdem a vaga reservada no pausado; quem não achar pode esperar
  a retomada; ao despausar, o Hub notifica quem estava no squad.

**Divergências do código**

- `closeProject` e `endProject` permitem à staff encerrar diretamente sem exigir critérios marcados.
  `requestProjectEnd` já exige todos, mas o caminho direto e `closeProjectState` não garantem a regra.
  É bug em aberto, não exceção autorizada nem correção feita nesta rodada.
- A rotina de pausa conserva candidaturas/lista e notifica na retomada. A política de espera e reserva
  ainda precisa de confirmação do time; código presente não promove a proposta da Amanda a decisão.

**Validação**

- "Retorno para crescer" substitui "ainda não" por confirmação da Dandan. Não voltar ao retorno
  escondido só do capitão; a indicação depende do aceite da pessoa.

**Perfil**

- "Aberta a oportunidades": o selo público fica para depois do MVP; o interruptor que só a staff vê
  continua, por confirmação da Dandan.

**Interface**

- Central de ajuda (escopo solicitado pela Dandan, implementação parcial e pendente do MVP): ícone ao lado do sino e uma página com perguntas por tópico
  (Squads, Candidatura, Inatividade, Validação, Perfil), com imagens e "Copiar como Markdown"; no fim,
  "Ainda com dúvida?" manda para a fila de Pedidos. Descrições curtas; a explicação longa vai para um FAQ com
  ícone de ajuda, só onde explica uma regra que a pessoa precisa entender para agir.
