# Notificações e ajuda

Regras do sino de notificações (`/app/notifications`) e da ajuda dentro das telas. O código está em
`src/modules/panel-app/components/notification-bell.tsx`, `notification-item.tsx`, `notices-panel.tsx`,
em `src/modules/panel-app/features/account/notifications`, em `src/mocks/notifications.ts` e em
`src/components/ui/help-popover.tsx`.

A **central de ajuda** (página de perguntas por tópico) não existe no código. O que o time só decidiu ou
sugeriu, sem tela, está marcado como **Decidido em 04/12, ainda não implementado** ou fica em "Em
aberto". As notificações do Mural são simuladas e têm regras próprias: ver [`mural.md`](./mural.md).

## Resumo

- O sino fica no rodapé da barra lateral (no topo, no celular). Mostra quantas notificações não lidas
  a pessoa tem.
- O painel lateral do sino lista as três mais recentes. A página `/app/notifications` tem todas.
- Cada notificação é uma frase curta e um link para a tela de que ela fala. Abrir a notificação marca
  como lida e leva à tela.
- Uma notificação é só de quem a recebe. Nem a staff lê a de outra pessoa.
- Os avisos da validação são notificações do mesmo sino. Têm uma linha de detalhe e um painel lateral
  na fila do validador.
- A ajuda hoje é o botão de interrogação (`HelpPopover`) ao lado do título de uma tela, só onde há uma
  regra para entender.
- Nem o sino nem a ajuda disparam evento de métrica; só salvar as preferências de aviso dispara um.

## Decisões

| Tema | Decisão | Origem |
| --- | --- | --- |
| Sino | Fica na barra lateral, com as não lidas. As mais recentes aparecem num painel lateral e há uma página com todas | Decidido em 04/12; já no código |
| Quem lê | Cada pessoa lê só as próprias | Código (`server/actions.ts`) |
| Abrir marca como lida | Abrir uma notificação a marca como lida. Ler um aviso de validação não aceita nem conclui nada | Código |
| Aviso que perdeu o assunto | A notificação fica, esmaecida e fora da contagem, com "Não está mais disponível." | Código |
| Aviso de validação | Enviado uma vez por evento e destinatário | Código (`notifyOnce`) |
| Notificações do Mural | Simuladas. Nenhuma mensagem é enviada | PRODUCT.md; código |
| Ajuda no ponto da regra | Ícone de interrogação, só onde explica uma regra que a pessoa precisa entender para agir. Não serve para regra que se vê antes de agir (`Callout`) nem para erro (`FormMessage`) | Código; `docs/design-system/components/help-popover.md` |
| Central de ajuda | Ideia da Dandan, sem tela. Ver "Em aberto" | Dandan, 04/12 (não é regra) |

## Regras

### Sino

- O ícone mostra o número de não lidas, com "99+" acima de 99. O rótulo de acessibilidade diz "Notificações,
  N não lidas".
- Conta como não lida a que não foi aberta e ainda fala de algo que existe (`isPending`).
- O painel lateral mostra as três mais recentes (`BELL_SIZE`), "Marcar todas como lidas" e "Ver todas".
- Abrir um item fecha o painel, marca como lida e vai à tela do item.
- Sem notificação: "Nada novo por aqui. Quando um capitão, um validador ou a staff responder algo seu,
  aparece aqui."
- O sino só existe no `/app`. O `/admin` não tem sino. Um aviso que a staff recebe (por exemplo "Novo
  pedido para validar") chega ao sino do `/app` dela e leva ao `/admin`.

### Página `/app/notifications`

- Título "Notificações", com a descrição "Respostas a candidaturas, entregas e pedidos seus."
- Abas "Todas (N)" e "Não lidas (N)", na URL como `?filtro=nao-lidas`.
- A mais recente primeiro, vinte por vez, com "Carregar mais" (`?limit=`).
- "Marcar todas como lidas" fica desabilitado sem não lidas.
- Uma não lida tem um ponto e o texto mais forte. Nada de borda colorida.
- Vazia: "Nenhuma notificação ainda. Quando um capitão ou a staff responder algo seu, aparece aqui." e o
  botão "Explorar squads". Em "Não lidas" sem nenhuma: "Você leu todas as notificações." e "Ver todas".

### Tipos de aviso

Cada notificação tem um tipo (`NotificationType`, a classe da notificação no Laravel), um texto e a
URL que abre.

| Tipo | Quando é enviada | Quem recebe | Abre |
| --- | --- | --- | --- |
| `captain-invited` | A staff convida alguém para ser capitão, ou para assumir numa data | A pessoa convidada | Página do squad |
| `application-decided` | A candidatura vai para a lista de espera, é aceita, é recusada ou é encerrada porque o projeto acabou | Quem se candidatou | Minhas candidaturas |
| `seat-offered` | O capitão oferece o lugar que abriu | Quem se candidatou | Minhas candidaturas |
| `project-continued` | O capitão leva a pessoa para o projeto novo | A pessoa levada | Página do squad |
| `delivery-decided` | Uma entrega é aceita ou devolvida | Quem foi creditado, menos quem decidiu | Meu squad |
| `request-decided` | A staff aprova ou recusa o encerramento do projeto ou uma extensão de prazo | O capitão que pediu | Página do squad |
| `inactivity-message` | O capitão manda a mensagem de inatividade ou libera o lugar | A pessoa sem atividade | Página do squad ou Explorar squads |
| `member-reassigned` | A staff muda a pessoa de squad ou de função | A pessoa mudada | Página do squad novo |
| `moderation-restored` | A staff desfaz a remoção de uma publicação ou de um comentário do Feed | O autor | O Feed |
| `role-changed` | O super admin promove a pessoa à staff ou tira o papel | A pessoa | `/admin` ou o Hub |
| `validation` | Oferta, lembrete, devolução à fila, pedido de validador, decisão, suspensão, especialização, validação registrada e contestação | Validador, membro ou staff aprovadora, conforme o aviso | Tela do assunto |

- Os textos citam o nome do projeto ou do squad e terminam apontando o que ler: "Leia o retorno do
  capitão." ou "Leia o motivo."
- Os avisos da validação ficam em `docs/validation.md`. O Hub os envia uma só vez por evento
  (`notifyOnce`), então repetir uma ação não notifica de novo.
- Uma oferta que foi para outra pessoa continua na lista, esmaecida, com "Não está mais disponível.".
  O tipo `validation` marca isso com `expiredAt`.
### Preferências de aviso (Configurações › Notificações)

- Em Configurações do perfil, aba Notificações, a pessoa liga ou desliga o aviso do sino **por tipo**. Tudo começa
  ligado. A ação é `updateNotificationPreferences` (`panel-app.settings.notification-preferences.update`).
- Dá para desligar: convite para ser capitão (`captain-invited`), candidaturas (`application-decided`,
  `seat-offered`, `project-continued`), inatividade (`inactivity-message`), entregas (`delivery-decided`) e pedidos à
  staff (`request-decided`). O Mural tem as próprias preferências (eventos e candidaturas), no mesmo lugar.
- **Não desligam**: decisão da staff sobre a pessoa (mudança de squad, papel, remoção ou devolução do que ela
  publicou), os avisos da validação e a segurança da conta. A tela lista esses três grupos abaixo dos interruptores, sem
  interruptor. A ação recusa um tipo obrigatório: "Este aviso é obrigatório e não pode ser desligado."
- Desligado, o aviso **não é criado** (`notify` confere a preferência na hora de enviar). Não chegam depois, se a
  pessoa religar. Os que já estão no sino ficam.
- As preferências ficam na tabela `notification_opt_outs` (só as desligadas; padrão ligado) e só a própria pessoa as
  lê. Excluir a conta apaga as linhas.
- O código só envia o que está na tabela. Não há aviso de reação ou comentário do Feed, nem de
  resposta no Fórum.

### Painel "Avisos da validação"

- Abre pela fila do validador (`/app/validation/queue`), em painel lateral.
- Lista só as notificações de tipo `validation`, a mais nova primeiro. Cada uma traz o título, uma linha
  de detalhe, a data e o link para onde o trabalho está.
- "Marcar todos como lidos" marca só as de validação.
- Vazio: "Nenhum aviso por enquanto. Pedidos, prazos e decisões aparecem aqui e no sino."

### Ajuda nas telas

- O `HelpPopover` é um botão de interrogação de 16px ao lado do título da página ou da seção. Abre um
  Radix Popover com até 360px, com perguntas e respostas.
- O botão tem `aria-label` com o assunto, como "Dúvidas sobre a trajetória".
- Hoje há ajuda em: Regras dos squads (admin), criar projeto, página do squad, candidatar-se a um
  projeto, teste de entrada, Minhas candidaturas e a aba Trajetória das configurações.
- Descrição curta na tela. A explicação longa vai para a ajuda, só onde explica uma regra necessária
  para agir. Isso vem do documento do componente, não de uma decisão do time.
- Não há FAQ separado por tópico, nem imagens, nem "Copiar como Markdown", nem busca.

## Rotas e ações

| Rota | Tela | Arquivo |
| --- | --- | --- |
| Barra lateral | Sino e painel lateral | `panel-app/components/notification-bell.tsx` |
| `/app/notifications` | Todas as notificações | `panel-app/features/account/notifications/pages/index.tsx` |
| `/app/validation/queue` | Painel "Avisos da validação" | `panel-app/components/notices-panel.tsx` |

| Ação mockada | Função | Quem | Checagens (na ação) |
| --- | --- | --- | --- |
| `panel-app.notifications.update` | `readNotification` | Dono da notificação | Existe e é dele: "Notificação não encontrada." Já lida não muda |
| `panel-app.notifications.read-all.store` | `readAllNotifications` | O próprio membro | Marca as não lidas dele, ou só as de um tipo |
| `panel-app.settings.notification-preferences.update` | `updateNotificationPreferences` | O próprio membro | Só tipos da lista que dá para desligar; obrigatório é recusado |

Enviar uma notificação (`notify`, `notifyOnce`) não é ação: roda dentro da ação que muda algo, na mesma
gravação. A API confere que o primeiro parâmetro (`userId`) é o usuário logado e entrega a cada um só as
próprias notificações.

## Quem vê o quê

| | Visitante | Membro | Staff |
| --- | --- | --- | --- |
| Sino e página de notificações | Não (vai ao login) | As dele | As dele, no `/app` |
| Notificação de outra pessoa | Não | Não | Não |
| Painel de avisos da validação | Não | Só quem é validador, na fila | Idem |
| Botão de ajuda nas telas | Não | Sim | Sim |

## Estados e erros esperados

| Situação | O que acontece |
| --- | --- |
| Sem notificação | A mensagem de vazio do sino ou da página |
| Tudo lido | "Nenhuma não lida" na aba, com "Ver todas" |
| Assunto que deixou de existir | A notificação esmaece, sai da contagem e diz "Não está mais disponível." |
| Marcar a de outra pessoa | "Notificação não encontrada." |
| Marcar todas falha | A mensagem do erro, abaixo da lista |
| Lista longa | Vinte por vez, com "Carregar mais" |

Um botão que dispara ação fica desabilitado enquanto ela roda.

## Eventos de métrica

Um só: `notification_preferences_updated` (com os tipos desligados), quando a pessoa salva as preferências em
`src/mocks/analytics.ts`. Ele não está no `PRODUCT_METRICS.md`. Nem o sino, nem a página, nem o painel, nem a ajuda
gravam evento. Os eventos do Mural (`mural_viewed` e os outros) estão em
[`mural.md`](./mural.md).

## Ações de debug

| Página | Ações |
| --- | --- |
| Preferências de notificação (Configurações) | Desligar todos os avisos opcionais; ligar todos; desligar um aviso obrigatório (erro esperado) |
| Notificações | Criar 1 notificação não lida; criar 30 notificações (lista longa); esvaziar minhas notificações; marcar todas como lidas; marcar a de outra pessoa (erro esperado) |

## Ainda não implementado

- **Central de ajuda.** Não há ícone ao lado do sino nem página de perguntas. É ideia da Dandan de
  04/12, sem tela e sem decisão do time.
- **Envio das notificações do Mural.** São simuladas. Ver [`mural.md`](./mural.md).

## Em aberto

Ideia da Dandan de 04/12, **não é regra**:

- **Ícone de ajuda ao lado do sino**, abrindo uma página com perguntas por tópico: Squads, Candidatura,
  Inatividade, Validação e Perfil.
- **Imagens e "Copiar como Markdown"** em cada resposta.
- **"Ainda com dúvida?"** no fim da página, mandando para a fila de Pedidos. Hoje a fila de Pedidos só
  recebe decisões de squads, e o membro não tem como enviar uma pergunta a ela. Ver
  [`denuncias-e-pedidos.md`](./denuncias-e-pedidos.md).
- **Descrições curtas nas telas e FAQ com ícone** só onde explica uma regra necessária. Já é o jeito
  do `HelpPopover`, mas o time não confirmou como regra.

Do código:

- **Quais avisos ainda faltam.** Squads e validação enviam. Reação e comentário do Feed, resposta do
  Fórum, e o resultado de uma denúncia não enviam. O time não definiu se devem.
- **Notificação por e-mail ou outro canal.** O código só tem o canal do banco, como o Laravel.
- **Medição.** O `PRODUCT.md` pede evento definido para toda funcionalidade nova. O sino não tem; só as preferências têm.
- **Sino na administração.** O `/admin` não tem sino, e uma pessoa da staff só lê os avisos no `/app`.
- **Quando um aviso expira.** Só o tipo `validation` marca o aviso que perdeu o assunto.
