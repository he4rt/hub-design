# Squads

Spec da etapa 2 do `PRODUCT.md` (Squads e validação), parte de squads. A validação está em
[`validation.md`](./validation.md). Este documento é o "documento complementar de squads" que o
`PRODUCT.md` cita: comportamento exato, limites e exceções.

Toda URL, ação e evento abaixo é proposta para o protótipo mockado e para o port no Laravel. Nada
aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fake e por ações de debug.

## Resumo

- O projeto nasce no Hub, com objetivo final e critérios de aceite. Um
  GitHub App da He4rt cria o repositório e o board na organização, e os webhooks trazem cada tarefa
  de volta.
- Cada informação tem um único dono. Código, PRs e board ficam no GitHub, e o Hub mostra o board só
  para leitura. Pessoas, capitão, candidaturas, entregas aceitas e log ficam no Hub.
- Para entrar num squad são duas camadas: o **teste de entrada** (um PR merged num repositório da
  He4rt, revisado por qualquer pessoa da staff) e a **candidatura**, que o capitão aceita ou recusa
  sempre com retorno.
- O capitão aceita entregas contra os critérios de aceite e registra quem fez o quê. O validador lê o PR
  e o pedido de validação do membro; o capitão não escreve um contexto à parte.
- O projeto é criado pela staff ou pelo capitão do próprio squad (decidido pela Dandan; a ADR-0003 citada antes não existe no repositório), e a staff aloca o capitão. O super admin pode tudo, e cada ação dele sobre pessoas
  entra no log do squad com autor e motivo.
- O log é público na página do squad: cada nome com perfil publicado leva ao perfil, e o visitante vê
  "um membro" no lugar de quem não publicou. O motivo de uma saída ou realocação fica com o squad e
  com quem ele cita.

## Decisões

| Tema | Decisão | Origem |
| --- | --- | --- |
| Onde o projeto nasce | No Hub, com campos padronizados: objetivo e critérios de aceite | Daniel, rodada 1 |
| Critérios de avaliação | Saem do projeto (03/12): o validador usa os focos da área. O campo fica só para ler pedidos de validação antigos | Dandan |
| Quem segue para o projeto novo | O capitão escolhe pessoa por pessoa ao criar o projeto; quem não segue recebe um retorno privado (03/12) | Dandan |
| Encerramento | O capitão pede, com motivo; a staff aprova ou recusa com motivo, e o capitão pede de novo só 7 dias depois (03/12) | Dandan |
| Troca de capitão | Sempre com motivo: "a troca precisa de motivo, não pode ser porque alguém da staff quer" (03/12) | Dandan |
| GitHub | Obrigatório para todo mundo na plataforma | Daniel, rodada 1 |
| Teste de entrada | Um PR merged num repositório da organização He4rt, revisado por uma pessoa, sem merge automático | Daniel, rodadas 1 e 2 |
| Quem revisa o teste | Qualquer pessoa da staff da He4rt | Daniel, rodada 3 |
| Seleção | O capitão decide 100%, pelos critérios de cada função; perguntas abertas são opcionais | Daniel, rodada 1; critérios por função, Dandan em 03/12 |
| Recusa | Sempre com motivo e retorno construtivo; um "não" sozinho não é enviado | Daniel, rodada 1 |
| Retorno do capitão | Um retorno escrito em toda decisão (aceite, lista de espera, recusa), visível ao membro, ao capitão e à administração; substituiu as anotações e os dois campos da recusa | Daniel, rodada 2; retorno único, Dandan em 02/12 |
| Acesso ao repositório | Dado quando o capitão aceita a candidatura | Daniel, rodada 1 |
| Admin e super admin | Admin aloca o capitão; super admin faz tudo | Daniel, rodada 1 |
| Quem cria o projeto | A staff ou o capitão, só no próprio squad, sem conferência da staff, os dois com lugares e critérios por função (03/12) | Dandan |
| Regras das POCs de squads | Aprovadas como estão em "Regras aprovadas das POCs" | Dandan |
| Grupo de código | `squads` (e `validation` para a validação) | Daniel, rodada 2 |

### Suposições que o Daniel pode vetar

- **Staff** é quem acessa o painel admin: os papéis `admin` e `super-admin`. Hoje `User.role` só tem
  `admin` e `member`; o papel `super-admin` é novo.
- ~~Um membro pode estar em mais de um squad ao mesmo tempo.~~ Substituída: o membro está em um squad por vez e troca por transferência (ver "Regras aprovadas das POCs").
- O membro pode sair do squad sozinho, com aviso (decidido em 02/12): ele avisa que quer sair e tem
  3 dias para repensar e cancelar. Durante o aviso, continua no squad e com acesso ao repositório.
  Depois dos 3 dias, sai, e o lugar fica livre. Tirar alguém do squad é só do super admin; o capitão
  não tira. Quem saiu não abre mais Meu squad nem o Board: lê a página pública do squad (03/12).
- A participação no squad aparece sempre no perfil público, porque é o maior feito da pessoa no Hub
  (decidido em 03/12). Em Configurações, aba Trajetória, a pessoa pode esconder um projeto; o histórico
  do squad não muda.
- O membro vê todo o histórico do squad: entradas, saídas, projetos, entregas, revisões creditadas e
  troca de capitão (decidido em 02/12).
- O teste de entrada vale para sempre e para qualquer squad, como o XP "uma vez" do
  `PRODUCT_METRICS.md`.
- O retorno de toda decisão de candidatura tem pelo menos 30 caracteres, para não virar "boa sorte".
- O PR do próprio capitão é aprovado no GitHub por outra pessoa do time, escolhida pelo rodízio de
  revisores do time do squad. Quem aprovou é quem aceita a entrega; o super admin não entra no fluxo.

### Mudanças no `PRODUCT.md`

O `PRODUCT.md` já traz estas decisões: GitHub obrigatório para todos, staff e super admin entre os
papéis, projeto com objetivo e critérios, e a entrada em duas camadas. Ficam fora desta spec:

- O onboarding exige vincular o GitHub na primeira pergunta; quem entrou pelo GitHub já a tem
  respondida, e uma conta antiga sem GitHub volta a essa pergunta ao entrar no app.
- A identidade é compartilhada com a Basement e o Job Finder, e quem cuida dela precisa saber da
  nova exigência.

## Papéis e permissões

| Ação | Membro | Capitão | Staff (admin) | Super admin |
| --- | --- | --- | --- | --- |
| Ver squads, projetos e log públicos | sim | sim | sim | sim |
| Fazer o teste de entrada | sim | | | |
| Revisar e fazer merge do PR do teste (no GitHub) | | | sim | sim |
| Candidatar-se a um projeto | com teste aprovado | | | |
| Definir perguntas e lugares do projeto | | do próprio squad | | sim |
| Anotar, aceitar e recusar candidaturas | | do próprio squad | | sim |
| Aceitar ou devolver entregas | | do próprio squad | | sim |
| Sair do squad | sim | trocando o capitão antes | | |
| Criar projeto | | do próprio squad | sim | sim |
| Criar squad, alocar capitão | | | sim | sim |
| Pedir o encerramento do projeto | | do próprio squad | | |
| Encerrar projeto, aprovar ou recusar o pedido | | | sim | sim |
| Trocar capitão, tirar ou realocar membro | | | | sim |
| Sincronizar com o GitHub | | | sim | sim |

O capitão é um papel por squad (`Squad.captainId`), não um valor de `User.role`. Squad sem capitão é
uma **vacancy**.

## Integração com o GitHub

### Dono de cada informação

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

### GitHub App da He4rt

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

### Template do repositório e board modelo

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
| Status | Backlog, Pronto, Em andamento, Em revisão, Feito | "Feito" cria entrega pendente |
| Tipo | Técnica, Não técnica | Só informativo por enquanto; toda entrega exige PR com merge |
| Critério | Critérios de aceite do projeto | Liga a entrega ao critério que ela cumpre |
| Responsáveis | assignees | Pré-preenche o crédito |

## Fluxos

### Criar projeto

1. A staff, no admin, ou o capitão, em Meu squad, abre **Novo projeto** e preenche: nome, objetivo
   final, critérios de aceite, stack, nível esperado, lugares e
   repositório (criar a partir do template ou vincular um existente da organização). Só a staff escolhe
   o capitão; o capitão cria projetos só no próprio squad e escolhe quem do projeto anterior segue
   para o novo (ver "Regras aprovadas das POCs").
2. O projeto nasce `provisioning`. O App cria ou vincula o repositório, copia o board, cria o time
   `squad-<slug>`, dá `maintain` ao capitão e escreve objetivo e critérios no README.
3. O webhook confirma, o projeto fica `active`, o squad fica `active` e o log ganha "Projeto
   iniciado".
4. Um squad tem no máximo um projeto `active` por vez.
5. O projeto criado pelo capitão não passa pela staff: as candidaturas abrem quando o GitHub cria o
   repositório (Dandan).
6. O nome do projeto é único no squad, contando os encerrados, porque cada um mantém o seu endereço.

### Teste de entrada

1. A página Teste de entrada explica o teste (a página Preparação, da Fundação, ainda não existe) e apontam
   `he4rt/primeiro-commit`. Qualquer outro repositório da organização também vale.
2. O membro faz fork, commit e abre um PR com a conta GitHub vinculada.
3. O Hub detecta o PR pelo webhook, sem o membro colar link.
4. Qualquer pessoa da staff revisa, conversa nos comentários do PR e faz o merge no GitHub. O merge
   aprova o teste. Não há merge automático.
5. O Hub lista em **Testes de entrada** (admin) os PRs esperando revisão, do mais antigo para o mais
   novo, para nenhum ficar esquecido.

### Candidatura

1. O capitão define os lugares e os critérios de cada função. Perguntas abertas são opcionais (decidido
   em 03/12): servem para o que os critérios não cobrem, como a disponibilidade, que o Hub já sugere ao
   criar o projeto, e não contam para a pessoa ser apta. Nos projetos antigos, sem funções, as perguntas
   são a candidatura inteira.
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
   lista não pede outro retorno.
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
6. Entrega devolvida volta a `pending` quando o item muda de novo no board. Nada é apagado.

### Indicação do capitão para validação (decidida em 02/12, sem tela)

- O capitão indica alguém do squad para validação numa competência: a área (Front-end, Back-end,
  Mobile) e os focos que a validação já usa. A indicação é um pedido feito pelo capitão, na mesma fila
  do validador, a partir de uma entrega aceita da pessoa.
- Na indicação, o validador marca o resultado: "confirma a competência" ou "ainda não".
  - Confirma: o retorno vai ao capitão, e a pessoa recebe o aviso da indicação junto com a validação.
  - Ainda não: o retorno fica só com o capitão, em particular, fora de qualquer perfil. A pessoa
    nunca sabe que foi indicada, e o capitão usa o retorno para orientá-la no squad.
- O capitão não aceita nem recusa: ele lê o retorno numa tela própria.
- O membro continua podendo pedir a própria validação, como hoje. É o pedido voluntário, sem
  resultado de "confirma".
- Falta ajustar o PRODUCT.md, que diz que a validação "não é indicação": lá o sentido é indicação
  de contratação.

### Encerrar projeto e squad inativo

1. O capitão pede o encerramento à staff, com um motivo (ao menos 10 caracteres) e a escolha do
   repositório. O log ganha "Capitão pediu o encerramento", e o pedido aparece em Decidir agora, no
   squad do admin e na lista de squads. Há um pedido por vez.
2. A staff aprova (o projeto termina) ou recusa com motivo (ao menos 10 caracteres), que o capitão lê
   em Meu squad. Depois de uma recusa, ele pede de novo só 7 dias depois.
3. A staff e o super admin também encerram direto. O log ganha "Projeto encerrado".
4. O repositório fica arquivado ou aberto a contribuições externas, à escolha de quem pediu ou encerrou.
5. Sem projeto ativo, o squad fica `inactive`. Squad nunca é apagado; log e histórico ficam.

### Quem segue para o projeto novo (03/12)

1. Encerrar o projeto fecha todas as participações, como antes. A escolha acontece ao criar o próximo.
2. Em Novo projeto, o capitão decide, pessoa por pessoa, quem do último projeto encerrado segue (quem
   está em outro squad agora não aparece). Sem decidir por todos, a ação recusa.
3. Quem segue ganha uma participação no projeto novo (`carried_from_id`), com a mesma função; o lugar
   conta na função. Abaixo de 8 pessoas, o projeto ainda abre ao menos 1 lugar.
4. Quem segue lê em Meu squad que continua, com "Não vou continuar" por 3 dias (`continue_until`); sem
   resposta, continua.
5. Quem não segue recebe um retorno privado do capitão (ao menos 30 caracteres, com moderação),
   gravado na participação encerrada (`exit_feedback`, `next_project_id`), e lê em Explorar squads
   "O <projeto> terminou. Você pode se candidatar ao <próximo>." O histórico não muda.

### Ações do super admin

Trocar capitão, tirar membro e realocar membro para outro squad exigem motivo. Cada uma grava uma
entrada no log do squad com autor e motivo, e ajusta o time no GitHub. Desde a rodada 3, trocar ou
alocar capitão é um convite (`squad_captain_invitations`): a pessoa aceita ou recusa no Hub. Ao aceitar,
a participação do capitão anterior fecha com o motivo como `leftReason`, e o log grava a saída dele e o
novo capitão. Alocar capitão numa vaga, ou escolher o sucessor durante o aviso de saída, não pede
motivo. Nada do que a pessoa fez é removido do log nem do histórico dela.

## Regras aprovadas das POCs

Regras desenhadas nas POCs de squads e aprovadas pela Dandan. As POCs foram removidas em 03/12. Na
rodada 3 (03/12), brasão, duração e extensões, convite de capitão, subcapitão e votação, atividade e
transferência ganharam ação, banco e tela; a oferta indicada pelo Hub e a contestação ainda não. Os
números são os de "Regras dos squads" e ficam num lugar só (ver Números).

### Projeto e tamanho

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
- Quem segue recebe o aviso de que continua no projeto novo, com "Não vou continuar" por 3 dias; sem
  resposta, continua. O subcapitão segue no papel sem confirmar, e o aviso lembra que ele pode deixar
  o papel quando quiser.
- Quem não segue sai junto com o fim do projeto, sem recusa e sem motivo, e lê "O <projeto> terminou.
  Você pode se candidatar ao <próximo>." O histórico não muda.
- O capitão só encerra o projeto com aprovação da staff.

### Brasão

- Todo squad tem um brasão: forma, símbolo e cor, escolhidos pela staff ao criar o squad, que o
  capitão pode trocar depois em Meu squad ("Mudar o brasão", `panel-app.squads.crest.update`). Colunas
  `crest_shape`, `crest_symbol` e `crest_color` em `squads`; desenho em
  `src/components/squads/squad-crest.tsx`. Aparece no squad do admin e em Meu squad; o catálogo e a
  página pública do squad recebem `Squad.crest` e ainda não o mostram.

### Candidatura por função

- **Piso da staff:** teste de entrada aprovado, GitHub vinculado e código de conduta aceito. É o mesmo em
  todo squad, eliminatório e conferido pelo Hub. O capitão vê e nunca muda.
- **Critérios do capitão:** até 5 por função. A pessoa é apta com metade deles; nenhum é obrigatório.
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
- As funções são Front-end, Back-end e Mobile, as mesmas áreas da validação. Não há função Full-stack:
  quem faz as duas se candidata a uma e pode se candidatar de novo à outra (decidido em 03/12).
- A janela de candidaturas fecha sozinha com 3 candidaturas por lugar livre, até 15 por projeto.
- Reabrir (decidido em 02/12): com a janela fechada, o capitão abre outra, com nova data, só quando há
  lugar livre e ninguém na lista de espera. Primeiro se esvazia a lista; quem entra apta e sem lugar na
  nova janela vai para o fim da fila. Os limites valem para cada janela.
- O capitão confere critério por critério, com um clique em cada, e escreve um retorno único no fim.
  Todo mundo recebe retorno escrito, inclusive quem é escolhido.
  No protótipo (03/12): cada critério com evidência tem "Confere" e "Não confere"; sem evidência, não
  confere. Com metade dos critérios da função conferidos, a pessoa é apta:
  o capitão aceita ou põe na lista de espera. Abaixo disso, só recusa. A conferência fica gravada na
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
  convite pendente ficam "Encerrada", sem recusa e sem retorno do capitão. A pessoa lê "O projeto acabou
  antes da decisão. Seu teste de entrada continua valendo." e pode se candidatar ao próximo (03/12).

### Oferta de lugar e lista de espera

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

### Contestação

Adiada para depois do MVP (decidido em 03/12). No MVP, quem recebe "Ainda não atende" pode se candidatar
de novo. As regras abaixo ficam para quando ela entrar.

- A pessoa contesta "Ainda não atende" em 3 dias, apontando o critério. A staff revisa só o critério
  apontado, em 3 dias, e o projeto espera a decisão.
- Contestação aceita antes do início: a candidatura volta para o capitão.
- Contestação aceita com os lugares já preenchidos: abre um lugar a mais, só para ela.
- Contestação mantida: a pessoa pode se candidatar de novo.
- Só a staff vê o histórico de contestações e retornos de cada capitão, para achar critérios mal escritos.

### Um squad por vez e transferência

- O membro está em um squad por vez. O capitão também, para não ficar sobrecarregado: lidera um
  squad só e não participa de outro.
- A staff pode alocar como capitão quem está em outro squad. A pessoa é avisada no Hub (card "Convite
  para capitão" em Meu squad do squad atual, ou no Meu squad do squad do convite) e precisa aceitar: ao
  aceitar, sai do squad em que estava; se recusar, o pedido volta para a staff em Pedidos ("Alocar
  capitão"), até ela convidar outra pessoa.
- O capitão não se candidata a outro squad que já tem capitão. Para trocar, ele avisa a saída e pede à
  staff um squad sem capitão, onde entra como capitão depois da data que informou. Até o pedido ter tela
  (Pedidos), a candidatura dele é recusada.
- Dentro de um squad, ele tem uma candidatura de transferência por vez. Confirmar o lugar no squad novo
  (convite do GitHub aceito, `inviteAccepted`) fecha a participação atual com "Transferência para
  <squad>"; o lugar livre aparece em Decidir agora para a próxima da lista de espera.

### Atividade

- Não há pausa: um lugar parado é um lugar que outra pessoa poderia ocupar.
- Decidido em 03/12: o Hub não fala com a pessoa nem libera o lugar sozinho. Ele avisa o capitão, e a
  conversa acontece no Hub, entre os dois.
- Aos 10 dias sem atividade no GitHub, só o capitão vê, em Decidir agora: "<Nome> está sem atividade há N
  dias.", com "Mandar mensagem". O botão abre um formulário curto com um texto sugerido, que ele edita
  ("Oi, <primeiro nome>! Percebemos que você está sem atividade no <projeto> há alguns dias. Está tudo
  bem? Você pretende continuar no projeto?"), com ao menos 20 caracteres e moderação automática.
- A pessoa lê a mensagem em Meu squad, como vinda do capitão (nome, foto, texto e data), com duas
  respostas: "Vou continuar" (a contagem recomeça) ou "Quero sair" (começa o aviso de saída do membro,
  o mesmo de "Sair do squad", com 3 dias para repensar). O capitão lê a resposta em Decidir agora por 7
  dias, e a saída entra no histórico do squad.
- Prazo mínimo depois da mensagem (decidido em 03/12): o capitão ganha "Liberar o lugar", com
  confirmação, só quando a pessoa tem 20 dias sem atividade **e** passaram 3 dias da mensagem sem
  resposta (regra `inactivity_answer_days`, lida com `ruleAt` na data da mensagem). Antes disso, a
  linha dele em Decidir agora diz "Pode liberar o lugar a partir de <data>", a maior das duas datas
  (`inactivityFreeAt`). A participação fecha com "Lugar livre por inatividade", o lugar chama a lista
  de espera e a saída entra no histórico. A ação recusa antes dos 20 dias, antes dos 3 dias da
  mensagem, sem mensagem ou depois de uma resposta. Não é punição, e nada sai do histórico da pessoa.
  O capitão não entra na conta.
- Ciclo de repetição: depois de um "Vou continuar", o próximo aviso vem com 7 dias sem atividade (regra
  `inactivity_repeat_days`), não 10. A participação conta as respostas "Vou continuar"
  (`inactivity_repeats`). Na repetição, a linha do capitão diz "<Nome> disse que ia continuar, mas está
  sem atividade de novo há N dias.", e o texto sugerido só acolhe, sem prazo nem ameaça ("Oi, <nome>!
  Sentimos sua falta no <projeto> de novo. Se a rotina apertou, tudo bem, acontece. Me conta como você
  está e se quer seguir com a gente?"). A pessoa vê só a mensagem e os dois botões, sem prazo: sem
  resposta, o capitão decide o que fazer. Os prazos ficam na linha do capitão.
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
- Atividade (protótipo): a maior data entre `memberships.last_active_at` (entrada ou "Vou continuar"),
  os itens do board e PRs da pessoa no projeto e as entregas com crédito dela (`lastActivity`). A
  mensagem fica na participação (`inactivity_message`, `inactivity_message_at`, `inactivity_message_by`,
  `inactivity_answer`, `inactivity_answered_at`, `inactivity_repeats`, no lugar do antigo
  `inactivity_notice_at`) e só a pessoa, o capitão, o super admin e a staff a leem. Ela vale para o
  trecho atual sem atividade: depois de uma atividade nova, o capitão é avisado de novo (aos 10 dias, ou
  aos 7 depois de um "Vou continuar") e uma mensagem nova apaga a resposta anterior.
  Regras em `needsInactivityMessage`, `awaitsInactivityAnswer` e `freeSeatBlocker`; nada roda sozinho.

### Subcapitão e sucessão

- Quando um capitão assume, o Hub avisa que ele abre a votação para subcapitão em até 14 dias. Ele
  pode abrir antes; se não abrir até a data, a votação abre sozinha.
- Aberta a votação, quem quer ser subcapitão se inscreve em 7 dias. Depois, o squad vota sim ou não em
  cada inscrito em 7 dias, sem placar. Sem ninguém inscrito, o capitão convida.
- O subcapitão deixa o papel quando quiser, sem sair do squad nem do lugar.
- A votação é só para subcapitão. Não há votação para capitão.
- Ninguém segura o capitão. Ele avisa a saída e informa a data em que sai, a partir do dia seguinte. A
  tela sugere o aviso recomendado (7 dias), sem bloquear uma data mais próxima, e pede confirmação. O
  aviso é definitivo: a data não muda e não há desistência. Se mudar de ideia, ele fala com a staff, que
  pode alocá-lo de novo como capitão na data. O aviso entra no log, e o squad inteiro vê um card com a
  data.
- Até a data, ele continua capitão e ninguém é alocado no lugar dele, nem pela staff: o prazo é dele.
- Na data, o capitão sai do squad. Durante o aviso, a staff pode escolher o sucessor ("Escolher
  sucessor"); ele aceita e assume na data. Sem sucessor, o subcapitão assume e o squad elege um
  subcapitão novo. Sem os dois, a staff aloca o capitão a partir desse dia; até ele assumir, o squad
  fica `inactive` e o projeto fica parado, sem candidaturas e sem aceitar entregas. Nada é encerrado.
- No protótipo (rodada 3): `squads.subcaptain_id`, `subcaptain_invitee_id` e `captain_since`; tabelas
  `squad_subcaptain_votes`, `squad_subcaptain_candidates` e `squad_subcaptain_ballots`. Cada membro só
  lê o próprio voto; o eleito é quem tem mais "sim" que "não" (empate: quem se inscreveu antes).
  `settleSubcaptainVotes` abre a votação no prazo e a apura. O subcapitão levado ao projeto novo segue
  no papel.

### Números (Regras dos squads)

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
| Tamanho máximo, com o capitão | 8 pessoas |
| Prazo do convite do GitHub | 7 dias |
| Reenvios do convite do GitHub | 1 |
| Extensões sem a staff | 2 |
| Capitão é avisado da inatividade | 10 dias |
| Capitão pode liberar o lugar | 20 dias (sem resposta à mensagem) |
| Prazo para responder ao capitão | 3 dias (o lugar só é liberado depois dele) |
| Novo aviso depois de 'Vou continuar' | 7 dias |
| Aviso recomendado de saída do capitão | 7 dias |
| Capitão abre a votação de subcapitão | 14 dias |
| Inscrição para subcapitão | 7 dias |
| Votação de subcapitão | 7 dias |
| Contestar e responder | 3 dias cada |
| Prazo para dizer "Não vou continuar" | 3 dias |
| Novo pedido de encerramento depois de uma recusa | 7 dias |
| Prazo da staff para decidir um pedido | 3 dias |
| Duração máxima da janela de candidaturas | 30 dias |
| Aviso de saída do membro | 3 dias |

### Pedidos da staff

- As decisões que esperam a staff (contestação, terceira extensão, encerramento, alocar capitão) ficam
  numa fila única, **Pedidos** (`/admin/squads/requests`, 03/12), cada uma com tipo, squad, projeto,
  quem pediu, prazo, estado e decisão, as pendentes e mais antigas primeiro. O menu mostra quantas
  esperam. Hoje os tipos são o pedido de encerramento, a terceira extensão (`project_extensions`) e o
  convite para capitão recusado ("Alocar capitão", que se resolve quando a staff convida outra pessoa);
  a fila é uma visão (`staffRequests`) sobre as tabelas de cada tipo, e a contestação entra nela quando
  tiver tela. O prazo conta da data do pedido pela
  regra "Prazo da staff para decidir um pedido".
- Recusar o pedido de encerramento (03/12): a staff recusa com motivo, e o capitão pede de novo 7 dias depois.

## Modelo de dados

Tipos do `src/mocks/db.ts`, espelhando as Data classes do Laravel. Datas em ISO 8601. O protótipo
do perfil público (thread "Conceito do perfil público", não commitado) já tem `Squad`,
`SquadProject`, `Delivery`, `ProjectParticipant` e `ProjectEvidence`; os tipos abaixo os estendem.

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
  acceptanceCriteria: { id: string; text: string }[]
  evaluationCriteria: { id: string; competency: string; description: string }[] // deprecated (03/12): only old validation requests read it
  stack: string[]
  expectedLevel: StartingPoint[]
  seats: number
  applicationQuestions: { id: string; text: string; required: boolean }[]
  repository: { githubId: number; fullName: string; url: string } | null
  board: { number: number; url: string } | null
  status: 'provisioning' | 'active' | 'ended'
  startedAt: string | null
  endedAt: string | null
}

type SquadMembership = {
  id: string
  squadId: string
  projectId: string
  userId: string
  responsibilities: string
  shownOnProfile: boolean
  joinedAt: string
  leftAt: string | null
  leftReason: string | null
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
  status: 'pending' | 'accepted' | 'declined' | 'withdrawn'
  notes: { strengths: string; improvements: string; authorId: string; updatedAt: string } | null
  decision: { reason: string; nextSteps: string; decidedBy: string; decidedAt: string } | null
  githubInvite: 'not-needed' | 'pending' | 'accepted'
  createdAt: string
}

type BoardItem = {
  id: string
  projectId: string
  issue: { number: number; title: string; url: string } | null // null for draft items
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
  context: string // captain's note, read by the validator
  evidence: { kind: 'commit' | 'pull-request' | 'review'; ref: string; url: string; authorId: string }[]
  returnedReason: string | null
  decidedBy: string | null
  decidedAt: string | null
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

## Telas

### Páginas públicas (landing, sem login)

| Página | URL | Arquivo | Conteúdo |
| --- | --- | --- | --- |
| Squads | `/squads` | `landing/features/squads/squads/pages/index.tsx` | Ativos e inativos (filtro na URL), projeto atual, stack, capitão ou "vacancy", lugares abertos |
| Detalhe do squad | `/squads/:squad` | `.../squads/pages/show.tsx` | Objetivo e critérios de aceite do projeto atual, capitão, membros, log do squad, botão Candidatar-se |
| Projeto | `/squads/:squad/projects/:project` | `.../squads/projects/pages/show.tsx` | Objetivo, critérios de aceite, membros com o que cada um fez, entregas aceitas, link do repositório |

Se o perfil público mudar para dentro de `/app`, como no protótipo do perfil, estas páginas vão
junto. A URL do squad não muda depois de publicada.

### Membro (panel-app)

| Página | URL | Arquivo | Conteúdo e estados |
| --- | --- | --- | --- |
| Teste de entrada | `/app/squads/entry-test` | `panel-app/features/squads/entry-test/pages/show.tsx` | Instruções; estado: sem PR, PR aberto esperando a staff, aprovado, fechado sem merge (link para os comentários) |
| Candidatura | `/app/squads/:squad/projects/:project/applications/create` | `.../squads/squads/applications/pages/create.tsx` | Perguntas do capitão; bloqueada sem teste aprovado, sem lugar ou com candidatura pendente |
| Minhas candidaturas | `/app/squads/applications` | `.../squads/applications/pages/index.tsx` | Estado de cada uma, retorno do capitão, convite do GitHub pendente |
| Meu squad | `/app/squads/:squad` | `.../squads/squads/pages/show.tsx` | Visão geral: pessoas, entregas do projeto, card do projeto (duração e "Termina em"), convite para capitão (quem só foi convidado, sem estar no squad, vê o convite como a página inteira: "Convite para capitão do <squad>", brasão, descrição, quem convidou e quando, motivo, Aceitar e Recusar), mensagem do capitão sobre atividade, subcapitão e votação, Pedir validação, Sair do squad |
| Board | `/app/squads/:squad/board` | `.../squads/squads/pages/board.tsx` | Board espelhado e minhas entregas |
| Histórico | `/app/squads/:squad/history` | `.../squads/squads/pages/history.tsx` | Projetos anteriores e log do squad (aba própria desde a rodada 3) |

### Capitão (seções de Meu squad, visíveis só a ele e ao super admin)

| Seção | URL | Arquivo | Conteúdo |
| --- | --- | --- | --- |
| Candidaturas | `/app/squads/:squad/applications` | `.../squads/squads/applications/pages/index.tsx` | Lista por projeto; painel com evidências, perfil, PR do teste; retorno único com Aceitar, Lista de espera e Recusar |
| Novo projeto | `/app/squads/:squad/projects/create` | `.../squads/squads/projects/pages/create.tsx` | Só sem projeto ativo: objetivo, critérios, lugares por função (até 8 pessoas), até 5 critérios por função, prazo das candidaturas e repositório |
| Formulário de candidatura (antes "Perguntas e lugares") | `/app/squads/:squad/projects/:project/edit` | `.../squads/squads/projects/pages/edit.tsx` | Lugares por função (até 8 pessoas com o capitão; nenhuma função abaixo de quem já ocupa ou tem lugar reservado), perguntas opcionais, encerrar projeto |
| Entregas para aceitar | `/app/squads/:squad/deliveries` | `.../squads/squads/deliveries/pages/index.tsx` | Pendentes, com critério, crédito pré-preenchido e evidências; Aceitar e Devolver |
| ~~Membros~~ | `/app/squads/:squad/members` | (removida) | Aba removida em 03/12: repetia a lista Pessoas da Visão geral. A URL redireciona para `/app/squads/:squad`; o botão Formulário de candidatura foi para o card do projeto, na coluna da direita de Meu squad |

### Administração (panel-admin)

| Página | URL | Arquivo | Conteúdo |
| --- | --- | --- | --- |
| Squads | `/admin/squads` | `panel-admin/features/squads/squads/pages/index.tsx` | Todos os squads, estado, capitão, projeto atual ("N sem atividade" quando há casos de inatividade), pendências do capitão |
| Novo squad | `/admin/squads/create` | `.../squads/squads/pages/create.tsx` | Nome, descrição, brasão, capitão (convidado) |
| Squad | `/admin/squads/:squad` | `.../squads/squads/pages/show.tsx` | Brasão; inativo numa linha ("Inativo, sem projeto." + Novo projeto, "Inativo, sem capitão." + Alocar capitão); convite de capitão com Cancelar; Escolher sucessor durante o aviso; subcapitão; lista "Pessoas" com a função sob o nome; "Acompanhamento" (quem está sem atividade, dias, estado da mensagem e quando o lugar pode ser liberado); log; ações de super admin com motivo |
| Novo projeto | `/admin/squads/:squad/projects/create` | `.../squads/squads/projects/pages/create.tsx` | Campos padronizados, criar ou vincular repositório |
| Testes de entrada | `/admin/squads/entry-tests` | `.../squads/entry-tests/pages/index.tsx` | PRs esperando revisão, mais antigos primeiro, com link para o GitHub |
| Pedidos | `/admin/squads/requests` | `.../squads/squads/requests/pages/index.tsx` | Fila única de decisões da staff: tipo, squad, projeto, quem pediu, prazo, estado e decisão; Decidir abre a decisão |
| Regras dos squads | `/admin/squads/rules` | `.../squads/rules/pages/index.tsx` | Os números dos squads, histórico de mudanças; Alterar só para o super admin |
| Integração GitHub | `/admin/system/github` | `.../system/github/pages/show.tsx` | App instalado, último webhook, última varredura, divergências, Sincronizar agora |

### Estados que toda tela cobre

Vazio, carregando (latência de 3000 ms), erro esperado (`MockError`) e muitos dados. Botões que
disparam ação ficam desabilitados enquanto ela roda e usam `<Button loading>`. Controles que a ação
recusaria ficam escondidos ou desabilitados lendo a mesma regra.

## Endpoints e ações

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
| `PUT /app/squads/{squad}/applications/{application}/notes` | `panel-app.squads.applications.notes.update` | `saveApplicationNotes` | Capitão, super admin | Candidatura do squad; moderação aprova o texto |
| `PATCH /app/squads/{squad}/applications/{application}` | `panel-app.squads.applications.update` | `acceptApplication`, `declineApplication` | Capitão, super admin | `pending`; aceitar exige lugar livre; recusar exige `reason` e `nextSteps` com pelo menos 30 caracteres cada e aprovados pela moderação |
| `PATCH /app/squads/{squad}/projects/{project}` | `panel-app.squads.projects.update` | `updateProjectSettings`, `endProject` | Capitão (lugares), staff (encerrar) | Lugares por função, até 8 pessoas, nenhuma função abaixo de quem ocupa ou tem lugar reservado; encerrar é da staff e exige projeto `active` |
| `POST /app/squads/{squad}/projects/{project}/end-requests` | `panel-app.squads.projects.end-requests.store` | `requestProjectEnd` | Capitão | Projeto `active`; motivo com ao menos 10 caracteres; nenhum pedido pendente; 7 dias depois da última recusa |
| `DELETE /app/squads/{squad}/projects/{project}/continuation` | `panel-app.squads.projects.continuation.destroy` | `declineContinuation` | Quem seguiu | Participação levada pelo capitão, ainda dentro dos 3 dias |
| `PATCH /admin/squads/{squad}/projects/{project}` | `panel-admin.squads.projects.update` | `closeProject` | Staff | Projeto `active`; aprova um pedido pendente |
| `PATCH /admin/squads/{squad}/end-requests/{request}` | `panel-admin.squads.projects.end-requests.update` | `decideProjectEnd` | Staff | Pedido `pending`; aprovar encerra; recusar exige motivo com ao menos 10 caracteres |
| `PATCH /app/squads/{squad}/deliveries/{delivery}` | `panel-app.squads.deliveries.update` | `acceptDelivery`, `returnDelivery` | Capitão, super admin | `pending` (o que o merge do capitão não aceitou sozinho); aceitar exige ao menos um crédito com `part` preenchido, `context` e PR com merge; a entrega só do capitão é recusada (aceita no GitHub, pela aprovação de outra pessoa do time) |
| ~~`PATCH /app/squads/{squad}/members/{membership}`~~ | ~~`panel-app.squads.members.update`~~ | (removida) | | Removida em 03/12 com a aba Membros. A responsabilidade em texto livre saiu do modelo: a função diz o que a pessoa faz, e as entregas, o que ela fez. Os textos já gravados foram para o histórico, no "Entrou no squad" de cada pessoa |
| `POST /app/squads/{squad}/member-exit` | `panel-app.squads.member-exit.store` | `leaveSquad` | O próprio membro | Participação ativa, sem aviso dado; o capitão usa o aviso dele. Sai 3 dias depois, quando o lugar fica livre |
| `DELETE /app/squads/{squad}/member-exit` | `panel-app.squads.member-exit.destroy` | `cancelLeaveSquad` | O próprio membro | Aviso dado e ainda dentro dos 3 dias |
| `POST /admin/squads` | `panel-admin.squads.store` | `createSquad` | Staff | Nome e slug únicos |
| `POST /admin/squads/{squad}/projects` | `panel-admin.squads.projects.store` | `createProject` | Staff | Squad sem projeto ativo; objetivo e ao menos um critério de aceite; capitão com GitHub vinculado; repositório inexistente (criar) ou da organização (vincular) |
| `POST /app/squads/{squad}/projects` | `panel-app.squads.projects.store` | `createSquadProject` | Capitão do squad | Os mesmos campos do admin; decisão sobre cada pessoa do projeto anterior, com retorno de ao menos 30 caracteres a quem não segue; ao menos um lugar, até 8 pessoas com o capitão; de 1 a 5 critérios por função aberta; candidaturas fechando numa data futura; nome inédito no squad |
| `PATCH /admin/squads/{squad}/captain` | `panel-admin.squads.captain.update` | `changeCaptain` | Staff para alocar em vaga ou escolher sucessor no aviso; super admin para trocar | Cria um convite; motivo obrigatório ao trocar (ao menos 10 caracteres); um convite aberto por squad; novo capitão com GitHub vinculado; lugar livre no projeto |
| `DELETE /admin/squads/captain-invitations/{invitation}` | `panel-admin.squads.captain-invitations.destroy` | `cancelCaptainInvitation` | Staff | Convite pendente ou agendado |
| `PATCH /app/squads/captain-invitations/{invitation}` | `panel-app.squads.captain-invitations.update` | `acceptCaptainInvitation`, `declineCaptainInvitation` | Convidado | Convite pendente dele; aceitar fecha a participação atual e assume (ou agenda para a data de saída); recusar volta a Pedidos |
| `PATCH /app/squads/{squad}/crest` | `panel-app.squads.crest.update` | `updateSquadCrest` | Capitão, staff | Forma, símbolo e cor válidos |
| `POST /app/squads/{squad}/projects/{project}/extensions` | `panel-app.squads.projects.extensions.store` | `extendProject` | Capitão | Projeto ativo com duração; 1 a 4 semanas; motivo com ao menos 10 caracteres; nenhum pedido pendente; passadas as extensões sem a staff, vira pedido |
| `PATCH /admin/squads/extensions/{extension}` | `panel-admin.squads.projects.extensions.update` | `decideProjectExtension` | Staff | Pedido pendente; recusar exige motivo com ao menos 10 caracteres |
| `POST /app/squads/{squad}/subcaptain-votes` | `panel-app.squads.subcaptain-votes.store` | `openSubcaptainVote` | Capitão | Capitão e projeto ativo; sem subcapitão, votação ou convite aberto |
| `POST /app/squads/{squad}/subcaptain-votes/candidates` | `panel-app.squads.subcaptain-votes.candidates.store` | `signUpForSubcaptain` | Membro (não o capitão) | Inscrição aberta; uma vez |
| `POST /app/squads/{squad}/subcaptain-votes/ballots` | `panel-app.squads.subcaptain-votes.ballots.store` | `voteForSubcaptain` | Membro | Votação aberta; sim ou não; uma vez por candidato; não em si |
| `POST /app/squads/{squad}/subcaptain-invitations` | `panel-app.squads.subcaptain-invitations.store` | `inviteSubcaptain` | Capitão | Votação fechada sem eleito; convidado do squad |
| `PATCH /app/squads/{squad}/subcaptain-invitations` | `panel-app.squads.subcaptain-invitations.update` | `answerSubcaptainInvitation` | Convidado | Convite dele |
| `DELETE /app/squads/{squad}/subcaptain` | `panel-app.squads.subcaptain.destroy` | `leaveSubcaptainRole` | Subcapitão | É o subcapitão |
| `POST /app/squads/{squad}/members/{membership}/inactivity-messages` | `panel-app.squads.members.inactivity-messages.store` | `sendInactivityMessage` | Capitão ou super admin | 10 dias sem atividade (7 depois de um "Vou continuar") e nenhuma mensagem esperando resposta; não para o capitão nem para quem avisou a saída; texto com ao menos 20 caracteres aprovado pela moderação |
| `PATCH /app/squads/{squad}/members/inactivity-message` | `panel-app.squads.members.inactivity-messages.update` | `answerInactivityMessage` | O próprio membro | Mensagem do capitão sem resposta; "Vou continuar" recomeça a contagem e soma uma repetição, "Quero sair" começa o aviso de saída |
| `DELETE /app/squads/{squad}/members/{membership}` | `panel-app.squads.members.destroy` | `freeInactiveSeat` | Capitão ou super admin | 20 dias sem atividade; mensagem mandada no trecho atual e sem resposta há 3 dias; sem aviso de saída. Fecha com "Lugar livre por inatividade" |
| `DELETE /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.destroy` | `removeMember` | Super admin | Motivo obrigatório |
| `PATCH /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.update` | `reassignMember` | Super admin | Motivo; squad de destino com projeto ativo |
| `PATCH /admin/squads/rules/{rule}` | `panel-admin.squads.rules.update` | `updateSquadRule` | Super admin | Regra com efeito no Hub; inteiro dentro do limite; valor diferente do atual; motivo com ao menos 10 caracteres |
| `POST /admin/system/github/sync` | `panel-admin.system.github.sync.store` | `syncGithub` | Staff | |
| `POST /api/github/webhook` | (sem ação mockada; simulado pelas ações de debug) | | GitHub | Assinatura válida; entrega idempotente |

## Eventos de medição

Já previstos no `PRODUCT_METRICS.md`: `squad_test_submitted` (PR do teste aberto), `squad_joined`
(convite aceito), `delivery_accepted`.

Novos, já no `PRODUCT_METRICS.md`:

| Evento | Quando dispara |
| --- | --- |
| `squad_test_approved` | PR do teste merged |
| `squad_application_submitted` | Candidatura enviada |
| `squad_application_decided` | Capitão aceita ou recusa (com `decision`) |
| `squad_project_created` | Projeto criado pelo admin |
| `delivery_returned` | Capitão devolve uma entrega |
| `squad_created`, `squad_application_withdrawn`, `squad_leave_announced`, `squad_left` | Squad criado; desistência; aviso e saída efetiva |
| `squad_project_end_requested`, `squad_project_end_approved`, `squad_project_end_refused`, `squad_project_closed` | Pedido de encerramento e decisão da staff; projeto encerrado |
| `squad_captain_changed`, `squad_member_removed`, `squad_member_reassigned` | Ações da staff sobre pessoas |
| `squad_project_members_carried`, `squad_continuation_declined` | Quem segue para o projeto novo; "Não vou continuar" |

## Ações de debug

| Página | Ações |
| --- | --- |
| Teste de entrada | Abrir PR do teste; Staff faz merge; Fechar PR sem merge |
| Squads e Detalhe | Criar 20 squads; Deixar todos inativos; Tirar o capitão (vacancy) |
| Candidatura | Preencher respostas válidas; Lotar os lugares (erro esperado); Esquecer o teste (erro esperado) |
| Minhas candidaturas | Capitão aceita; Capitão recusa com retorno; Convite do GitHub aceito |
| Candidaturas (capitão) | Gerar 30 candidaturas; Recusar sem retorno (erro esperado) |
| Meu squad | Item vai para Feito; Chegar webhook fora de ordem; GitHub fora do ar; Capitão pede o encerramento; Staff recusa o pedido; Segui no projeto novo; 11 dias sem atividade de Ana; Capitão manda a mensagem a Ana; Ana responde "Vou continuar"; Ana responde "Quero sair"; 21 dias sem atividade, mensagem de ontem (ainda não pode liberar); 21 dias sem atividade, mensagem de 3+ dias sem resposta; Ana disse "Vou continuar" e parou de novo (novo aviso aos 7 dias); Liberar o lugar de Ana antes de 20 dias (erro esperado); Staff convida você para capitão de outro squad; Capitão abre a votação de subcapitão; Ana se inscreve e as inscrições acabam; Acabar a votação; Passar o prazo de abrir a votação; Ana vira subcapitã; Capitão usa as extensões sem a staff; Acabar o prazo do "Não vou continuar" |
| Histórico (Meu squad) | Entrar como Ana ou Rafael; Esvaziar o histórico deste squad |
| Novo projeto (capitão) | Todos seguem; Ninguém segue, com retorno; Não segue sem retorno (erro esperado) |
| Explorar squads | Não segui para o projeto novo (com retorno) |
| Entregas para aceitar | Gerar 10 entregas pendentes; Aceitar sem crédito (erro esperado) |
| Admin Squads | Criar projeto com repositório existente (erro esperado); Provisionamento falha |
| Admin Squad | Capitão pede o encerramento; Capitão avisa a saída para daqui a 3 dias; Convidado recusa o convite (vai para Pedidos); Entrar como Marina ou Daniel |
| Integração GitHub | Gerar divergência de acesso; Webhook atrasado 2 dias |
| Regras dos squads | Entrar como super admin ou staff; Mudar o prazo da oferta; Valor fora do limite (erro esperado); Sem motivo; Gerar 20 mudanças; Esvaziar o histórico |
| Pedidos | Pedido vencido; Pedidos em todos os projetos; Capitão pede a terceira extensão; Convidado recusa ser capitão do Bot do Discord; Recusa curta (erro esperado); Esvaziar |

## Cenários (BDD)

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
