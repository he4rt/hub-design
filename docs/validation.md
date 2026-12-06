# Validação

| | |
|---|---|
| Status | Parcial na main |
| Último registro | 2026_12_06_204730_validacao_contestacao_respondida |
| Conferido com a main | 2026-12-06, commit a89bf4f |
| Orb responsável | 7K - Validadores |


Spec da etapa 2 do `PRODUCT.md` (Squads e validação), parte de validação. Squads, entregas e a
integração com o GitHub estão em [`squads.md`](./squads.md). Este é o "documento complementar de
validação" que o `PRODUCT.md` cita.

As decisões do time de produto de 04/12/2026 estão incorporadas abaixo. Onde o código ainda não faz o
que o time decidiu, o texto diz "Decidido em 04/12, ainda não implementado". O que o time não fechou
fica em [Em aberto](#em-aberto), no fim, e não vale como regra.

**Estado em 05/12:** indicação com aceite, melhoria, catálogo e novos avisos têm código parcial no
checkout, mas continuam **pendentes do MVP**. Não usar a presença dos arquivos como aceite da entrega.
O inventário e o resultado das verificações estão em [`pendencias-mvp.md`](./pendencias-mvp.md).

**Confirmações posteriores da Dandan:** "Retorno para crescer" substitui "ainda não"; não há mínimo
de anos de atuação, mas é necessário ter 18 anos ou mais e cumprir a prova técnica; evidência
insuficiente não leva ao estágio "Validado". A opção "Aberta a oportunidades" continua só para a staff.

## Resumo

- O validador é alguém com domínio técnico numa área de desenvolvimento (hoje front-end, back-end e
  mobile; as áreas passam a vir de um catálogo que a staff configura, ver "Catálogo de áreas"), em geral
  já no mercado, habilitado área a área pela staff qualificada pelo super admin, a partir de prova técnica
  e de um roteiro de critérios único.
- A validação é um retorno técnico sobre o trabalho entregue num projeto, numa competência. O membro
  usa no portfólio. Não avalia a pessoa como profissional, não é indicação, recomendação de
  contratação nem garantia de vaga.
- O membro escolhe uma entrega aceita, descreve sua contribuição e pede feedback numa área e em focos
  específicos, com um pedido aberto por projeto e uma validação por entrega e área. O pedido entra numa
  fila única e é oferecido a um validador da área, de fora do squad e sem ligação com o membro (decidido pela Dandan em 04/12), com até 3 pedidos abertos por validador. O validador aceita ou
  recusa em até 3 dias e registra em até 7 dias depois de aceitar; senão o pedido volta para a fila.
- A validação traz contexto, contribuição, pontos fortes e pontos de melhoria, cada um citando a
  evidência, e conflito de interesse declarado. Pode registrar evidência insuficiente. É imutável.
- Cargo, empresa e certificações do validador sempre aparecem.
- Chega privada. O membro lê e escolhe quais validações publicar, uma a uma, e cada uma é publicada
  inteira.
- Contestação em duas rodadas: na primeira, o membro escolhe se o mesmo validador olha de novo ou se
  outro avalia; na segunda, a staff decide.

### Aviso de escopo

Texto fixo, igual no pedido do membro e em toda validação, inclusive no perfil público. Não aparece na
adesão do validador, porque fala com quem recebe a validação (Daniel, rodada 8):

> Esta validação é um retorno técnico sobre o trabalho entregue neste projeto, nesta competência. Ela
> não avalia a pessoa como profissional. Não é indicação, nem recomendação de contratação, nem garantia
> de vaga. O validador fala por si, não pela empresa em que trabalha.

Ter uma validação registrada continua sendo um dos pisos de acesso às vagas exclusivas
(`PRODUCT.md`): o mural é acesso a vagas curadas, não contratação, e o aviso continua verdadeiro.

## Decisões

| Tema | Decisão | Origem |
| --- | --- | --- |
| Quem valida | Pessoa com domínio técnico na área, em geral já no mercado | Daniel, rodada 1 |
| Especialidade | O validador declara uma área principal e uma secundária opcional; a staff aprova cada uma; ele só recebe pedidos delas, primeiro da principal. Só áreas de desenvolvimento, vindas do catálogo de áreas (hoje Front-end, Back-end e Mobile) | Daniel, rodadas 4, 7 e 8; catálogo: time, 04/12 |
| Área do feedback | O membro escolhe a especialidade e os focos do pedido, separados da contribuição e dos critérios de aceite da entrega | Daniel, reformulação do pedido |
| Consentimento | A adesão pede consentimento explícito para cargo, empresa e certificações aparecerem (LGPD) | Rodada 7 |
| Escopo | Retorno técnico sobre o projeto e a competência; nunca indicação ou atalho para contratação | Daniel, rodadas 4 e 5 |
| Cargo, empresa e certificações | Sempre visíveis; sem vínculo aparece como "autônomo" ou "sem vínculo atual" | Daniel, rodada 5 (substitui a rodada 2) |
| Redes | LinkedIn e GitHub vinculados são obrigatórios para validar; perfil público ligado | Daniel, rodada 4 |
| Dados da adesão | Vêm do perfil; o que falta é preenchido na adesão e gravado no perfil | Daniel, rodada 4 |
| Prova técnica | Só links na v1; currículo entra como link | Daniel, rodada 4 |
| Quem aprova | Staff com a qualificação dada pelo super admin, por um roteiro único | Daniel, rodada 4 |
| Retribuição | Voluntário na v1 | Daniel, rodada 4 |
| Squads e validadores | Independentes: abrir um squad não depende de validadores habilitados | Daniel, rodada 4 |
| Pausa | O validador pede com justificativa; a staff aprova; os pedidos dele voltam para a fila | Daniel, rodada 4 |
| Revisão das primeiras validações | Não existe; toda validação fica visível para a staff no admin | Daniel, rodada 4 |
| Funil | Oferta com 3 dias para aceitar; 7 dias corridos para registrar depois de aceitar | Daniel, rodada 4 |
| Pedidos do membro | Um pedido aberto por projeto; uma contestação em andamento conta como o pedido aberto do projeto. Uma validação por entrega e área: para pedir de novo, só com uma entrega nova ou um PR que mostre a melhoria. **Mudou em 04/12:** antes, depois de concluído, o membro pedia de novo no mesmo projeto sem exigir nada. Decidido em 04/12, ainda não implementado | Daniel, rodadas 5 a 7; mudança: time, 04/12 |
| Recusa da oferta | Ocupa a vaga enquanto oferecida; recusar exige um motivo pré-configurado | Daniel, rodada 5 |
| Ex-membros de squads | Não validam o squad em que estão ou estiveram, nem quem trabalhou com o membro em outro squad. **Mudou em 04/12:** antes só o mesmo projeto ficava de fora | Dandan, 04/12 |
| Pedir a própria validação | O membro pode pedir. Se o capitão já indicou a pessoa na mesma área, o Hub mostra a indicação e não deixa duplicar. Decidido em 04/12, ainda não implementado | Time, 04/12 (consenso) |
| Indicação do capitão | Convite com aceite: só vai ao validador se a pessoa aceitar, e nada fica escondido dela. **Mudou em 04/12:** a indicação de 02/12 (`squads.md`) não avisava a pessoa. Decidido em 04/12, ainda não implementado | 7K; Sther e Amanda queriam a pessoa sabendo de tudo; time, 04/12 |
| Validador que não pode pegar o pedido | O pedido passa para outro validador. A pessoa e o capitão veem "aguardando outro validador"; o motivo fica só com a staff | Time, 04/12 (consenso) |
| Publicação | O membro escolhe quais validações mostrar, depois de ler; cada uma sempre inteira | Daniel, rodada 3 e thread do perfil público |
| Contestação | Duas rodadas: o membro escolhe o mesmo validador ou outro; na segunda, a staff decide | Daniel, rodada 6 |
| Grupo de código | `validation` | Daniel, rodada 2 |

### Suposições que o Daniel pode vetar

- Na segunda contestação, a staff mantém o último registro ou manda para um terceiro validador, escolhido
  por ela. A decisão é final, e a staff nunca escreve validação.
- A staff pode abrir uma contestação por conta própria (por exemplo, o que a moderação deixou passar), e
  ela vai direto para a decisão da staff.
- O roteiro de aprovação não fixa um mínimo de anos na v1; ele é calibrado na prática.

### Perfil, conquistas, enquete e notificações (decisões de 04/12)

O que o time decidiu em 04/12 e toca a validação. Squads e o Feed estão em outros documentos.

- **Projeto do squad no perfil.** Decidido (7K, Amanda e Dandan). A participação em squad faz parte da
  trajetória e não sai do perfil. Sai a opção de esconder em Configurações › Trajetória. Quem não quer
  aparecer deixa o perfil não publicado, e aparece como "Um membro". **Mudou em 04/12:** antes, cada
  participação tinha um interruptor, desligado por padrão (`shownOnProfile`). Decidido em 04/12, ainda
  não implementado: o código ainda tem o interruptor (`trajectory-settings.tsx`). O "Um membro" para
  perfil não publicado já existe na página pública do projeto.
- **Conquistas de recusa.** Decidido, por maioria (a divergência não está registrada no arquivo de
  decisões). "Segunda tentativa" e "Voltei mais forte" não existem. O Hub não cria conquista ligada a uma
  recusa, nem visível só para a pessoa. Já saíram do código. As conquistas 49 e 71 estão em aberto.
- **Enquete mensal do objetivo.** Decidido (consenso). A enquete mensal ("Como você está em relação ao seu
  objetivo?") substitui a pergunta obrigatória "quanto isso aproximou você do objetivo" no Feed. A resposta
  é só da pessoa. A staff vê só números agregados, sem nomes. A escala está em aberto. **Mudou em 04/12:**
  antes, a pergunta era obrigatória em cada publicação. Há implementação parcial da enquete no checkout
  de 05/12, ainda pendente do MVP. O `PRODUCT.md` já registra a substituição. Antes de entregar, corrigir
  o envio de objetivo e progresso nas propriedades de analytics (ver `pendencias-mvp.md`).
- **Notificações.** Sino com as não lidas, as mais recentes num painel lateral e uma página com todas. Já está no
  código (`NotificationBell`, `/app/notifications`). Os avisos da validação usam o mesmo sino.

## Fluxos

### Habilitação de validador

1. Em **Quero validar**, o membro vê o roteiro de aprovação e envia:
   - a especialização: uma área principal e, opcionalmente, uma secundária diferente dela;
   - "Sua experiência em orientar": como orienta outras pessoas quando vê o que melhorar no trabalho
     delas, de preferência com um exemplo real. Texto livre, de 200 a 1200 caracteres, não vem do perfil.
     Um medidor em três faixas mostra a resposta como fraca (abaixo de 200, não envia), boa ou excelente
     (a partir de 300; a barra enche em 400, e o limite de 1200 não é a meta) (Daniel, rodada 8);
   - links de referência além das redes (portfólio, contribuições, currículo).
2. LinkedIn, GitHub, cargo, empresa e certificações vêm do perfil:
   - preenchido: aparece só para leitura, com "Editar no perfil";
   - faltando: vira campo na própria tela, gravado no perfil ao enviar ("também fica no seu perfil");
   - GitHub e LinkedIn são contas vinculadas: o que falta vira "Vincular".
   - Enviar exige LinkedIn e GitHub vinculados, cargo e empresa (ou "sem vínculo atual"), perfil
     público ligado e o consentimento: "Entendo que meu cargo, minha empresa e minhas certificações
     aparecem em toda validação que eu registrar."
   Antes do formulário, "Quero validar" abre a apresentação do programa: o que é, por que participar
   e como funciona (candidatura, análise da staff, resultado), com "Quero me candidatar", que abre o
   formulário em `?etapa=pedido`. "Voltar" no formulário e o voltar do navegador levam de volta à
   apresentação; "Pedir de novo" depois de uma recusa vai direto ao formulário (Daniel, rodada 13).
3. O pedido guarda um retrato do que foi enviado, para a staff analisar exatamente isso.
   Ao enviar, um modal confirma "Pedido enviado" e leva, em "Acompanhar pedido", ao status na mesma
   página: as etapas (enviado, análise da staff, decisão) e o que foi enviado. Pedidos já decididos
   ficam em "Pedidos anteriores" (Daniel, rodada 8).
4. Uma pessoa da staff com a qualificação de aprovar validadores analisa em **Validadores** e, área a
   área, marca cada critério do roteiro como atende ou não atende. Aprova as áreas que atendem ou recusa
   com retorno em três partes: o motivo principal (um por critério do roteiro), a justificativa e como
   pode melhorar.
5. Recusado pode pedir de novo depois de 30 dias da decisão, tempo para trabalhar no retorno. Até lá, o
   status mostra a decisão, o retorno da staff e um contador em tempo real (dias, horas e minutos, sem
   segundos) num bloco próprio, com o botão "Pedir de novo" logo abaixo, bloqueado durante a contagem.
   O que foi enviado fica recolhido em "Ver detalhes". As etapas concluídas ficam em azul (progresso) e
   a decisão recusada em vermelho. Quando o prazo termina, o botão libera; o formulário recomeça do
   perfil atualizado, e o pedido recusado vai para "Pedidos anteriores" (Daniel, rodada 10).
6. Aprovado vira validador nas áreas aprovadas e entra na distribuição. O status mostra a decisão
   aprovada (etapas em azul, a decisão em verde) e, ao lado, as boas-vindas: a especialização, a janela
   de 3 validações e "Continuar", que leva à fila (Daniel, rodada 11). Cargo, empresa e especialização não
   se editam nesta página: vêm do perfil e da aprovação, e a validação lê o cargo e a empresa atuais do
   perfil no momento do registro (Daniel, rodada 12). Cada validação guarda cargo,
   empresa e certificações do momento do registro.
7. Em Configurações (`/app/validation/queue/settings`, botão no topo da fila), o validador escolhe a área
   principal e a secundária só entre as áreas da aprovação. Em "Adicionar especialização", solicita uma
   área ainda não aprovada e apresenta sua experiência (ao menos 20 caracteres). A aprovação soma a área
   às existentes, sem mudar as preferências; se ainda não havia principal, a nova área passa a ser a principal.
   O validador pode alternar suas preferências sem perder as demais habilitações. Um card abaixo das áreas
   acompanha o último pedido: em análise, aprovado ou recusado. Enquanto aguarda, pode retirar o pedido.
   Na recusa, um modal mostra motivo, justificativa e como melhorar, preenchidos pela staff (ao menos 10
   caracteres em cada campo). A decisão fica visível até um novo pedido; não há prazo adicional para
   tentar outra vez. Os critérios ficam acessíveis no formulário e no retorno da recusa.
8. Pausa: ele desliga "Receber novos pedidos" e justifica. Pedida, já não recebe ofertas; a staff aprova,
   e as ofertas voltam para a frente da fila, enquanto os aceitos ficam com ele. Ele retoma quando quiser,
   e pode retirar o pedido antes da decisão.
9. Saída do time: pedido com motivo; pedida, já não recebe ofertas e vê "Saída em análise". A staff
   aprova, e tudo o que não foi registrado volta para a fila. Para voltar, novo pedido de habilitação.
   Antes de enviar, um modal confirma as consequências imediatas e as que dependem da aprovação.
   A decisão permanece acessível nas configurações e ao abrir a antiga fila, em uma devolutiva neutra:
   pedidos devolvidos, acesso à fila e identificação de validador encerrados, validações registradas
   preservadas com autoria. A página do programa reforça o status e permite nova candidatura;
   só uma nova aprovação devolve a atuação. A conta e a participação na comunidade não são removidas.
10. O super admin pode suspender um validador com motivo, com o mesmo efeito na fila.

#### Roteiro de aprovação

Por área, cada item é "atende" ou "não atende". A tela de adesão mostra os mesmos quatro itens em
"Como funciona a análise" (Daniel, rodada 9):

1. **Informações da candidatura:** especialização coerente com o contexto atual, e "Sua experiência em
   orientar" objetiva, concreta e sem linguagem ofensiva.
2. **Redes e referências:** LinkedIn, GitHub, portfólio, certificações e outros links conferíveis.
3. **Qualidade técnica:** evidências de atuação e domínio na área pedida: cargo atual ou recente, trabalho
   real e experiência com o trabalho de outras pessoas (code review, mentoria, liderança técnica, ensino).
4. **Contribuições com a comunidade:** o que o membro já fez pela He4rt (squads, discussões, revisões,
   ajuda a outros membros). Separa quem já ajuda e quer dar um passo a mais de quem só tem o cargo.

### Pedido de validação

1. O pedido tem três perguntas:
   - **O que você fez?** Uma entrega aceita em que o membro tem crédito, cartões de participação
     (interface, lógica e integrações, dados, testes, planejamento ou outra) e sua contribuição em texto.
   - **Em qual área quer feedback?** Uma das áreas do catálogo (ver "Catálogo de áreas"), hoje Front-end,
     Back-end ou Mobile. Dados e testes são focos dentro delas, não habilitações independentes de Dados ou
     QA. Como a validação trata QA e PO está em aberto.
   - **Onde o validador deve olhar?** De um a três focos da área, a dúvida concreta e, opcionalmente,
     um arquivo, componente, tela ou link. As evidências e os créditos da entrega acompanham o pedido.
   A contribuição usa 20–600 caracteres; a dúvida, 30–1000. Trocar de área limpa os focos incompatíveis.
   Essas respostas aparecem para o membro, na oferta antes de aceitar/recusar e ao registrar a validação.
   O registro identifica a área e os focos. Pedidos antigos mantêm o critério original, sem inventar respostas.
   Para pedidos com dúvida, o validador registra uma resposta própria (ao menos 20 caracteres), além
   do contexto analisado, da contribuição observada e dos pontos fortes e de melhoria com evidências.
   Em Recebidas, o membro vê a dúvida e a prévia da resposta; a leitura completa mantém seu pedido
   separado das observações do validador. Publicar mostra o retorno inteiro, não o pedido privado.
   Registros anteriores sem resposta específica continuam mostrando apenas o que foi registrado.
2. O membro tem no máximo um pedido aberto por projeto (uma contestação em andamento conta como ele).
   Há uma validação por entrega e área: para pedir de novo, precisa de uma entrega nova ou de um PR que
   mostre a melhoria. **Mudou em 04/12:** antes, concluído o pedido, o membro pedia de novo no mesmo
   projeto, supondo que leu o retorno e melhorou, sem exigir nada. Decidido em 04/12, ainda não
   implementado: hoje o código só recusa um pedido ou uma contestação aberta no mesmo projeto.
   O membro pode pedir a própria validação. Se o capitão já o indicou na mesma área (ver "Indicação do
   capitão"), o Hub mostra a indicação e não deixa duplicar. O checkout de 05/12 contém implementação
   parcial de indicação; integração e bloqueio de duplicação seguem pendentes de verificação no MVP.
3. O pedido entra na fila com estado `queued` e dispara `validation_requested`.
4. O membro pode cancelar enquanto o pedido estiver `queued`.

### Indicação do capitão para validação

Decidido em 04/12. Implementação parcial em `/app/validation/nominations`, nas ações e em
`src/mocks/validation-nominations.ts`; falta concluir a integração e a verificação do MVP.
O desenho anterior de 02/12 foi substituído pela regra de aceite abaixo.

- O capitão indica alguém do squad para validação numa área, a partir de uma entrega aceita da pessoa.
- A indicação é um convite com aceite. O capitão pergunta, por exemplo: "Quero te indicar para
  validação em Front-end. Topa?"
- Só vai ao validador se a pessoa aceitar. Nada fica escondido dela.
- **Mudou em 04/12:** em 02/12 a pessoa nunca sabia da indicação. Agora ela sabe e decide (7K; Sther e
  Amanda queriam a pessoa sabendo de tudo).
- A pessoa pode pedir a própria validação a qualquer momento. Se o capitão já indicou na mesma área, o
  Hub mostra a indicação e não deixa duplicar.
- O nome é "Retorno para crescer", confirmado pela Dandan. A indicação não autoriza esconder
  retorno da pessoa nem enviar pedido ao validador sem seu aceite.

### Catálogo de áreas

Decidido em 04/12. O catálogo tem implementação parcial e continua pendente do MVP.

- Existe um catálogo de áreas de desenvolvimento, definido e configurado pela staff numa tela (como a de
  Regras dos squads). Ele liga as funções dos projetos às áreas da validação. Hoje: Front-end, Back-end e
  Mobile.
- O capitão escolhe, ao criar o projeto, as funções de que precisa. As demais ficam ocultas.
- A validação segue as funções configuradas no projeto.
- Uma função nova entra abrindo antes a área na validação.
- Estado encontrado em 05/12: `/admin/squads/areas` ativa/desativa áreas já abertas na validação.
  Isso não substitui a tela de regras da validação pedida pela Dandan; não há rota própria dela.
- No MVP, manter Front-end, Back-end e Mobile, seguindo as áreas existentes da validação. Abrir
  habilitações independentes de PO, QA ou outras áreas exige definição posterior, não só uma função nova.

### Distribuição (funil)

O pedido mais antigo da fila é oferecido ao primeiro validador elegível. Elegível é quem:

- está habilitado na área da competência, não suspenso e não pausado. Quem tem a área como principal
  recebe a oferta antes; só sem nenhum elegível na principal ela vai a quem tem a área como secundária;
- tem menos de 3 pedidos abertos (`offered` ou `assigned`);
- não é o membro que pediu;
- não é nem foi do squad do membro (capitão incluído, qualquer projeto, em qualquer época) e não trabalhou com
  o membro em outro squad (decidido pela Dandan em 04/12);
- não declarou conflito com esse membro antes;
- não recusou nem deixou expirar esse pedido antes, e não foi excluído por uma contestação.

Entre os elegíveis, recebe quem está há mais tempo sem receber um pedido. Então:

1. **Oferta** (`offered`): o validador tem 3 dias para aceitar ou recusar. A oferta ocupa uma vaga.
   Recusar exige um motivo do seletor. Sem resposta em 3 dias, a oferta expira e o pedido volta para a
   frente da fila.
2. **Aceito** (`assigned`): o validador tem 7 dias corridos para registrar. Sem registro, o pedido volta
   para a frente da fila e o rascunho é descartado.
3. A distribuição roda quando um pedido entra, quando uma vaga se libera, quando um validador é
   habilitado ou volta da pausa, e quando uma oferta expira ou é recusada. Ela dispara
   `validation_assigned`.

O membro vê "Na fila" ou "Com um validador", sem prazo prometido.

Quando o validador não pode pegar o pedido (recusa, prazo vencido, conflito, pausa ou saída), o pedido
passa para outro validador e o motivo fica só com a staff. Isso já funciona assim na fila. Decidido em
04/12, ainda não implementado: a pessoa e o capitão veem "aguardando outro validador". Hoje o membro vê
"Na fila", e o capitão não vê o pedido.

#### Motivos de recusa

"Fora da minha especialidade", "Sem disponibilidade agora", "Conheço o membro" (abre a declaração de
conflito), "Evidência insuficiente para começar" e "Outro" (com texto). Só a staff vê o motivo.

### Conflito declarado

1. O validador vê o pedido e declara conflito com uma descrição (privada, só a staff vê).
2. O pedido volta para a frente da fila e não vai mais para esse validador.
3. Conflito declarado depois de começar a escrever descarta o rascunho.

### Registro

1. O validador vê o objetivo e os critérios do projeto, as entregas com os PRs, o crédito e o
   contexto do capitão.
2. Preenche: contexto, contribuição observada, pontos fortes, pontos de melhoria (cada um com a
   evidência que cita e uma sugestão do que fazer) e a declaração de conflito de interesse ("não
   tenho conflito" ou a descrição do conflito que não impede a validação).
3. Pode marcar **evidência insuficiente**. Mesmo assim registra o que viu e o que faltou como ponto
   de melhoria.
4. A moderação automática sinaliza linguagem pessoal ou ofensiva e devolve ao validador.
5. Registrada, fica imutável, chega privada ao membro, aparece para a staff no admin e dispara
   `validation_recorded`.

### Publicação

1. Em Minhas validações, cada validação recebida mostra só o estado: Nova (ainda não aberta), Privada ou
   Publicada no perfil. A linha abre a validação; abrir marca como lida (`readAt`).
2. Publicar e tirar do perfil ficam na página da validação, depois do texto inteiro, nunca na lista: o
   membro decide o que mostrar depois de ler. A ação recusa publicar uma validação não lida.
3. Publicada aparece inteira no perfil público, com o aviso de escopo: competência, projeto, contexto,
   contribuição, pontos fortes, pontos de melhoria, nome do validador (com link para o perfil dele),
   cargo, empresa e certificações.
4. Publicar só tem efeito com o perfil público ligado. Dispara `validation_published`.

### Contestação

Contestar corrige o registro (crédito errado, evidência mal lida), não a vitrine: uma validação
privada continua contando na trajetória e no piso das vagas.

1. **Primeira rodada.** O membro abre a contestação com motivo, cita os pontos da validação de que
   discorda e escolhe:
   - **o mesmo validador olha de novo**, ou
   - **outro validador avalia** (o anterior fica de fora deste pedido).
2. O pedido volta ao funil (oferta de 3 dias, 7 para registrar), com o motivo e a validação anterior
   à vista de quem avalia.
3. O resultado é uma nova validação que aponta para a anterior (`supersedesId`). O perfil mostra a mais
   recente com "ver registro anterior".
4. **Segunda rodada.** Se o membro contestar a nova validação, a staff decide (suposição: manter ou
   mandar para um terceiro validador, com decisão final). Não há terceira rodada com validador.
5. Enquanto aberta, uma validação publicada mostra "revisão em andamento", e o membro pode
   despublicar.

## Telas e rotas

### Membro e validador (panel-app)

| Página | URL | Arquivo | Conteúdo e estados |
| --- | --- | --- | --- |
| Pedir validação | `/app/validation/requests/create?squad=:squad` | `panel-app/features/validation/requests/pages/create.tsx` | Entrega aceita, participação, área, focos, dúvida e trecho; créditos e evidências ao lado; bloqueado com pedido ou contestação aberta no projeto ou sem entrega aceita |
| Minhas validações | `/app/validation` | `.../validation/validations/pages/index.tsx` | Abas Minhas validações e Quero validar; Recebidas (Nova, Privada, Publicada no perfil) e Pedidos, recolhíveis |
| Validação | `/app/validation/:validation` | `.../validation/validations/pages/show.tsx` | A validação inteira com o aviso, Publicar no perfil ou Tirar do perfil, registros anteriores, Contestar (rodada e escolha de quem avalia) |
| Quero validar | `/app/validation/validator-application` | `.../validation/validator-application/pages/show.tsx` | Primeiro a apresentação do programa (`components/program-intro.tsx`: por que participar, as três etapas e "Quero me candidatar", que abre o formulário em `?etapa=pedido`). No formulário: especialização principal e secundária; experiência em orientar (texto livre com medidor); contribuições com a comunidade ("Como você já contribuiu com a comunidade?", 80–800 caracteres, com o mesmo medidor); perfil profissional (redes, cargo, empresa e certificações do perfil, só leitura ou a preencher); outras referências; roteiro de aprovação ao lado; modal de pedido enviado; status do pedido em etapas com o que foi enviado; pedidos anteriores com o retorno da recusa; pedir de novo |
| Fila do validador | `/app/validation/queue` | `.../validation/queue/pages/index.tsx` | Janela (X de 3 abertas) e "Como funciona" ao lado de duas listas: "Pedidos na fila" (ofertas a decidir) e "Aceitos para validar" (com "Registre até"). Uma oferta abre o painel lateral do pedido (`?pedido=<id>`: membro, o que validar, projeto, nível, prazo de resposta, repositório e PRs); só ali se aceita ou recusa, para ler antes de decidir. Recusar troca o painel pelo seletor de motivos. Aceitos levam ao registro (prazo de 7 dias). A página tem duas abas: "Fila do validador" e "Validações enviadas" (`?aba=historico`, o histórico do que ele registrou). O botão "Configurações" no topo leva às configurações do validador. Validador suspenso: no lugar da fila, "Validador suspenso", com o motivo da suspensão e "Como se preparar para voltar" (`components/validator-suspension.tsx`). Saída aprovada: "Sua participação como validador foi encerrada", com pedidos devolvidos à fila, atuação encerrada e contribuições preservadas (`components/validator-exit-summary.tsx`) |
| Configurações do validador | `/app/validation/queue/settings` | `.../validation/queue/settings/pages/index.tsx` | "Áreas de especialidade": área principal e secundária entre as aprovadas, "Adicionar especialização" com o card de status do pedido (em análise, aprovado, recusado) e o modal "Solicitação recusada". "Recebimento de novos pedidos": pedir pausa com motivo, status da pausa e retomada (bloqueada sem os requisitos do perfil). "Saída do time de validadores": pedir saída com motivo e confirmação, e "Saída em análise". Com a saída aprovada, a página vira "Saída do time de validadores", ligada ao Programa de validadores |
| Registrar validação | `/app/validation/queue/:request` | `.../validation/queue/pages/show.tsx` | Evidências e critérios ao lado do formulário; em contestação, o motivo e a validação anterior; estado rascunho |

### Administração (panel-admin)

| Página | URL | Arquivo | Conteúdo |
| --- | --- | --- | --- |
| Validadores | `/admin/validation/validators` | `panel-admin/features/validation/validators/pages/index.tsx` | Habilitados por área, ocupação (abertas/3), pedidos de pausa, suspender |
| Pedidos de habilitação | `/admin/validation/validator-applications` | `.../validation/validators/pages/applications.tsx` | Prova técnica, roteiro por área, Aprovar áreas, Recusar com retorno (só staff qualificada) |
| Fila de validação | `/admin/validation/queue` | `.../validation/queue/pages/index.tsx` | Fila, ofertas e aceitos com prazo, recusas e motivos, expirações |
| Validações registradas | `/admin/validation/records` | `.../validation/records/pages/index.tsx` | Todas as validações registradas, para leitura da staff |
| Contestações | `/admin/validation/contestations` | `.../validation/contestations/pages/index.tsx` | Primeira rodada (acompanhamento) e segunda rodada (Manter, Mandar para outro validador) |

### Perfil público

O perfil público ganha o bloco "Validações", só com as publicadas, sem espaço vazio quando não há
nenhuma. Cada uma aparece inteira, com o aviso de escopo.

### Páginas (GET)

| Rota | Nome |
| --- | --- |
| `GET /app/validation` | `panel-app.validations.index` |
| `GET /app/validation/{validation}` | `panel-app.validations.show` |
| `GET /app/validation/requests/create` | `panel-app.validation-requests.create` |
| `GET /app/validation/validator-application` | `panel-app.validator-application.show` |
| `GET /app/validation/queue` | `panel-app.validation-queue.index` |
| `GET /app/validation/queue/{request}` | `panel-app.validation-queue.show` |
| `GET /admin/validation/validators` | `panel-admin.validators.index` |
| `GET /admin/validation/validator-applications` | `panel-admin.validator-applications.index` |
| `GET /admin/validation/queue` | `panel-admin.validation-requests.index` |
| `GET /admin/validation/records` | `panel-admin.validations.index` |
| `GET /admin/validation/contestations` | `panel-admin.contestations.index` |

## Regras

### Regras do `PRODUCT.md` que esta spec mantém

- Validação não é certificado, nota, aprovação nem selo. A interface nunca usa essas palavras.
- A validação tem escopo de projeto (aviso acima).
- O capitão não valida o próprio squad; o contexto dele vem das entregas aceitas.
- A validação é da pessoa, não do squad.
- Privada por padrão; só aparece no perfil público quando o membro publica.
- Quem valida não ganha com a contratação de quem validou.
- Validador habilitado pela administração, por área; a recusa não é permanente.
- Janela de 3 pedidos abertos por validador e fila única com distribuição automática.
- Imutável; correção ou contestação por novo registro que não oculta o anterior.
- O que a plataforma apura, o membro não edita.

### Cenários (BDD)

```gherkin
# language: pt
Funcionalidade: Habilitação de validador

  Cenário: Recusa com retorno e novo pedido
    Dado que "Carla" enviou o pedido de habilitação em back-end
    Quando a staff qualificada recusa com o retorno "Mostre contribuições em revisão de código"
    Então "Carla" vê o retorno em Quero validar
    E pode enviar um novo pedido

  Cenário: Dados do perfil não são digitados de novo
    Dado que "Carla" tem LinkedIn, GitHub e experiência atual no perfil
    Quando ela abre Quero validar
    Então vê LinkedIn, GitHub, cargo e empresa só para leitura, com "Editar no perfil"

  Cenário: O que falta vai para o perfil
    Dado que "Bruno" não tem LinkedIn vinculado
    Quando ele vincula o LinkedIn em Quero validar e envia o pedido
    Então o LinkedIn fica no perfil de "Bruno"

  Cenário: Staff sem qualificação não aprova
    Dado que "Paula" é staff sem a qualificação de aprovar validadores
    Então ela não vê Aprovar nem Recusar nos pedidos de habilitação

  Cenário: Cargo e empresa sempre aparecem
    Dado que o validador "Diego" é engenheiro na empresa X
    Quando ele registra uma validação para "Ana" e ela publica
    Então o perfil público mostra "Diego", engenheiro na empresa X, e o aviso de escopo

Funcionalidade: Funil

  Cenário: Só validadores da área recebem
    Dado que "Diego" valida front-end e "Carla" valida back-end
    Quando "Ana" pede validação de uma competência de back-end
    Então o pedido é oferecido a "Carla"

  Cenário: Oferta sem resposta volta para a fila
    Dado que o pedido de "Ana" foi oferecido a "Carla"
    Quando passam 3 dias sem resposta
    Então o pedido volta para a frente da fila
    E não é oferecido de novo a "Carla"

  Cenário: Recusa exige motivo
    Quando "Carla" recusa a oferta sem escolher motivo
    Então vê o erro "Escolha o motivo da recusa"

  Cenário: Aceito e não registrado em 7 dias
    Dado que "Carla" aceitou o pedido de "Ana"
    Quando passam 7 dias sem registro
    Então o pedido volta para a fila e o rascunho é descartado

  Cenário: Um pedido aberto por projeto
    Dado que "Ana" tem um pedido aberto no projeto Checkout
    Quando ela tenta pedir outra competência do mesmo projeto
    Então vê o erro "Você já tem um pedido aberto neste projeto"

  Cenário: Pedir de novo exige entrega nova (decidido em 04/12, ainda não implementado)
    Dado que "Ana" já tem uma validação em front-end para a entrega "Carrinho"
    Quando ela pede outra validação em front-end para a mesma entrega, sem entrega nova nem PR da melhoria
    Então o pedido é recusado

  Cenário: Validador que não pode pegar o pedido (decidido em 04/12; o rótulo ainda não existe)
    Dado que o pedido de "Ana" foi oferecido a "Carla"
    Quando "Carla" recusa com o motivo "Conheço o membro"
    Então o pedido passa para outro validador
    E "Ana" vê "aguardando outro validador"
    E só a staff lê o motivo

  Cenário: Validador do mesmo squad nunca recebe o pedido
    Dado que "Rafael" é validador e capitão do squad "Loja Comunitária"
    Quando "Ana", membro desse squad, pede validação
    Então o pedido não vai para "Rafael"

  Cenário: Pausa devolve os pedidos
    Dado que "Carla" tem dois pedidos aceitos
    Quando a staff aprova a pausa que ela pediu
    Então os dois pedidos voltam para a frente da fila

Funcionalidade: Indicação do capitão (decidido em 04/12, ainda não implementado)

  Cenário: Só vai ao validador se a pessoa aceitar
    Dado que o capitão pergunta a "Ana": "Quero te indicar para validação em Front-end. Topa?"
    Quando "Ana" aceita
    Então a indicação vai ao validador
    Mas se "Ana" não aceitar, nada vai ao validador

  Cenário: Não duplicar
    Dado que o capitão indicou "Ana" em front-end
    Quando ela tenta pedir a própria validação em front-end
    Então o Hub mostra a indicação e não cria outro pedido

Funcionalidade: Registro da validação

  Cenário: Ponto de melhoria sem evidência é recusado
    Quando "Diego" registra um ponto de melhoria sem citar evidência
    Então vê o erro "Cite a evidência deste ponto"
    E a validação não é registrada

  Cenário: Evidência insuficiente
    Quando "Diego" marca evidência insuficiente e descreve o que faltou
    Então a validação é registrada como evidência insuficiente
    E chega privada a "Ana"

  Cenário: Validação registrada não muda
    Dado que a validação de "Ana" foi registrada
    Então ninguém consegue editá-la, nem "Diego" nem a staff

Funcionalidade: Publicação

  Cenário: Publicar só depois de ler
    Dado que "Ana" recebeu uma validação que ainda não abriu
    Então a lista mostra "Nova", sem controle de publicação
    Quando ela abre a validação
    Então pode publicar no perfil

  Cenário: Perfil público desligado
    Dado que o perfil público de "Ana" está desligado
    Então o botão "Publicar no perfil" fica desabilitado com "Ligue o perfil público para publicar"

Funcionalidade: Contestação

  Cenário: Primeira contestação com outro validador
    Dado que "Ana" contesta a validação de "Diego" citando um ponto de melhoria
    Quando ela escolhe que outro validador avalie
    Então o pedido volta ao funil sem "Diego"
    E a nova validação aponta para a anterior, que continua visível

  Cenário: Segunda contestação vai para a staff
    Dado que "Ana" já contestou uma vez e recebeu uma nova validação
    Quando ela contesta a nova validação
    Então a contestação vai para a staff
    E não há opção de escolher validador
```

## Modelo de dados

### Bancos de antes de Validadores

A API atualiza um banco existente ao abrir (`server/database/connection.ts`) sem inventar decisões:

- Pedido de habilitação antigo: o texto (`summary`) vira `mentoring`. Especialização e consentimento ficam
  `null`, porque o membro nunca os deu; o antigo "mostrar empregador" não cobre certificações nem os termos
  atuais. A staff não consegue aprovar esse pedido e vê o motivo; o membro precisa fazer um novo pedido.
- Validador habilitado antes da especialização: fica sem área aprovada e não recebe ofertas até a staff
  aprovar uma área. Ele pede a área em Configurações ("Solicitar área"), pelo mesmo pedido de especialização.
- Uma coluna removida do schema só sai do banco se estiver declarada em `DROPPED`, com o destino dos dados;
  senão a migração para e não altera nada.

```ts
// v1: development only; other areas arrive with their squads.
type ValidationArea = 'front-end' | 'back-end' | 'mobile'

// On SquadProject.evaluationCriteria: the captain picks the area of each criterion.
type EvaluationCriterion = { id: string; competency: string; description: string; area: ValidationArea }

// On User (profile, the source of truth): certifications.
type Certification = { id: string; name: string; issuer: string; year: number; url: string | null }

// On a staff User, granted by a super admin.
type StaffQualification = { approvesValidators: boolean }

type ValidatorApplication = {
  id: string
  userId: string
  primaryArea: ValidationArea | null // null: request from before the specialty
  secondaryArea: ValidationArea | null
  mentoring: string
  links: string[]
  // snapshot of the profile at submission
  snapshot: { linkedin: string; github: string; jobTitle: string; company: string | null; certifications: Certification[] }
  employerConsentAt: string | null // null: never given; the staff cannot approve it
  status: 'pending' | 'approved' | 'declined'
  decision: {
    approvedAreas: ValidationArea[]
    checklist: Record<ValidationArea, { role: boolean; evidence: boolean; mentoring: boolean; writing: boolean }>
    reason: string
    decidedBy: string
    decidedAt: string
  } | null
  createdAt: string
}

type Validator = {
  userId: string
  /** Areas the staff approved; primary and secondary are picked among them. */
  approvedAreas: ValidationArea[] // empty: no area decided by the staff; gets no offers
  primaryArea: ValidationArea | null
  secondaryArea: ValidationArea | null
  approvedAt: string
  pause: { reason: string; requestedAt: string; decidedBy: string | null; decidedAt: string | null } | null
  exit: { reason: string; requestedAt: string; decidedBy: string | null; decidedAt: string | null } | null
  suspension: { reason: string; by: string; at: string } | null
  lastAssignedAt: string | null
}

type ValidationRequest = {
  id: string
  memberId: string
  projectId: string
  deliveryIds: string[]
  criterionId: string | null // legacy requests keep their project evaluation criterion
  brief?: {
    contributionKinds: string[]
    contribution: string
    area: ValidationArea
    topics: string[]
    question: string
    reference: string
  } | null
  status: 'queued' | 'offered' | 'assigned' | 'recorded' | 'cancelled'
  validatorId: string | null
  offeredAt: string | null // 3 days to accept
  assignedAt: string | null // 7 days to record
  declines: { validatorId: string; reason: DeclineReason; note: string; at: string }[]
  expirations: { validatorId: string; stage: 'offer' | 'record'; at: string }[]
  conflicts: { validatorId: string; description: string; at: string }[]
  excludedValidatorIds: string[] // from a contestation that asked for someone else
  contestationId: string | null // set when the request reopens a contested validation
  supersedesId: string | null
  createdAt: string
}

type DeclineReason = 'out-of-area' | 'no-time' | 'knows-member' | 'insufficient-evidence' | 'other'

type Validation = {
  id: string
  requestId: string
  memberId: string
  validatorId: string
  validator: { name: string; jobTitle: string; company: string | null; certifications: Certification[] } // snapshot at record time
  competency: string
  context: string
  contribution: string
  strengths: { text: string; evidenceRef: string }[]
  improvements: { text: string; evidenceRef: string; suggestion: string }[]
  conflictOfInterest: { declared: boolean; description: string }
  insufficientEvidence: boolean
  status: 'draft' | 'recorded'
  recordedAt: string | null
  readAt: string | null // first time the member opened it
  published: boolean
  publishedAt: string | null
  supersedesId: string | null
}

type Contestation = {
  id: string
  validationId: string
  openedBy: string
  round: 1 | 2 // 2 goes to the staff
  reason: string
  disputedPoints: string[] // quoted points of the contested validation
  reviewer: 'same-validator' | 'another-validator' | 'staff'
  status: 'open' | 'answered' | 'upheld' | 'corrected' // answered: a validator recorded the new validation (round 1)
  decision: { by: string; note: string; at: string } | null
  correctionId: string | null
  createdAt: string
}
```

## Ações e erros

### Escritas

| Rota | Ação mockada | Função | Quem | Checagens (na ação) |
| --- | --- | --- | --- | --- |
| `POST /app/validation/requests` | `panel-app.validation-requests.store` | `requestValidation` | Membro | Uma entrega aceita com crédito do membro; pedido válido (área, focos, contribuição, dúvida); sem pedido nem contestação aberta no projeto. Decidido em 04/12, ainda não implementado: uma validação por entrega e área (a checagem "competência ainda não registrada no projeto", que esta tabela já listava, não existe no código) |
| `DELETE /app/validation/requests/{request}` | `panel-app.validation-requests.destroy` | `cancelValidationRequest` | Autor | Pedido `queued` |
| `POST /app/validation/queue/{request}/acceptance` | `panel-app.validation-requests.acceptance.store` | `acceptValidationRequest` | Validador com a oferta | Pedido `offered` a ele, dentro de 3 dias |
| `DELETE /app/validation/queue/{request}/offer` | `panel-app.validation-requests.offer.destroy` | `declineValidationRequest` | Validador com a oferta | Pedido `offered` a ele; motivo do seletor; texto em "Outro" |
| `POST /app/validation/queue/{request}/conflicts` | `panel-app.validation-requests.conflicts.store` | `declareConflict` | Validador da oferta ou atribuído | Pedido `offered` ou `assigned` a ele; descrição preenchida |
| `PUT /app/validation/queue/{request}/validation` | `panel-app.validation-requests.validation.update` | `saveValidationDraft` | Validador atribuído | Pedido `assigned` a ele |
| `POST /app/validation/queue/{request}/validation` | `panel-app.validation-requests.validation.store` | `recordValidation` | Validador atribuído | Dentro de 7 dias; contexto, contribuição, ao menos um ponto forte e um de melhoria com evidência, conflito declarado; moderação aprova |
| `POST /app/validation/{validation}/reading` | `panel-app.validations.reading.store` | `markValidationRead` | Membro dono | Validação `recorded`; só grava a primeira leitura |
| `POST /app/validation/{validation}/publication` | `panel-app.validations.publication.store` | `publishValidation` | Membro dono | Validação `recorded` e lida; perfil público ligado |
| `DELETE /app/validation/{validation}/publication` | `panel-app.validations.publication.destroy` | `unpublishValidation` | Membro dono | Publicada |
| `POST /app/validation/{validation}/contestations` | `panel-app.validations.contestations.store` | `contestValidation` | Membro dono | `recorded`; sem contestação aberta; motivo e pontos citados; escolha de quem avalia na rodada 1; rodada 2 vai para a staff; não há rodada 3 |
| `POST /app/validation/validator-application` | `panel-app.validator-applications.store` | `applyAsValidator` | Membro | Sem pedido `pending`; área principal e secundária diferente dela; experiência em orientar com ao menos 200 caracteres; LinkedIn e GitHub vinculados; cargo e empresa (ou sem vínculo); perfil público ligado; grava no perfil o que foi preenchido |
| `PATCH /app/validation/queue/settings/specialty` | `panel-app.validators.specialty.update` | `updateSpecialty` | Validador | Áreas entre as aprovadas; secundária diferente da principal |
| `POST /app/validation/queue/settings/pause` | `panel-app.validators.pause.store` | `requestPause` | Validador | Sem pausa nem saída pedida; motivo com ao menos 20 caracteres |
| `DELETE /app/validation/queue/settings/pause` | `panel-app.validators.pause.destroy` | `resumeOffers` | Validador com pausa | Retira o pedido ou volta da pausa |
| `POST /app/validation/queue/settings/exit` | `panel-app.validators.exit.store` | `requestExit` | Validador | Sem saída pedida; motivo com ao menos 20 caracteres |
| `POST /app/validation/queue/settings/area-change` | `panel-app.validators.area-change.store` | `requestAreaChange` | Validador | Sem pedido em análise; uma área ainda não aprovada; justificativa com ao menos 20 caracteres |
| `DELETE /app/validation/queue/settings/area-change` | `panel-app.validators.area-change.destroy` | `cancelAreaChange` | Validador com pedido em análise | Retira o pedido |
| `PATCH /admin/validation/validators/{validator}/area-change` | `panel-admin.validators.area-change.update` | `decideAreaChange` | Staff | Pedido em análise; aprovação acrescenta áreas; recusa exige motivo, justificativa e orientação com ao menos 10 caracteres cada |
| `DELETE /app/validation/queue/settings/exit` | `panel-app.validators.exit.destroy` | `cancelExit` | Validador com saída em análise | Retira o pedido |
| `PATCH /admin/validation/validator-applications/{application}` | `panel-admin.validator-applications.update` | `approveValidator`, `declineValidator` | Staff qualificada | `pending`; roteiro preenchido por área; recusa exige retorno |
| `PATCH /admin/validation/queue/{request}` | `panel-admin.validation-requests.update` | `reassignValidationRequest` | Staff | Pedido `assigned`; quem recebe é elegível (janela, conflito); o rascunho de quem tinha é descartado |
| `PATCH /admin/validation/validators/{validator}/pause` | `panel-admin.validators.pause.update` | `approveValidatorStepBack` | Staff | Pausa pendente; devolve as ofertas à fila |
| `PATCH /admin/validation/validators/{validator}/exit` | `panel-admin.validators.exit.update` | `approveValidatorStepBack` | Staff | Saída pendente; devolve tudo o que não foi registrado |
| `PATCH /admin/validation/validators/{validator}` | `panel-admin.validators.update` | `suspendValidator`, `reinstateValidator` | Super admin | Motivo ao suspender |
| `PATCH /admin/users/{user}/qualifications` | `panel-admin.users.qualifications.update` | `setValidatorApprover` | Super admin | Usuário é staff |
| `POST /admin/validation/contestations` | `panel-admin.contestations.store` | `openContestation` | Staff | Validação `recorded`; sem contestação aberta; vai direto à decisão da staff |
| `PATCH /admin/validation/contestations/{contestation}` | `panel-admin.contestations.update` | `upholdValidation`, `reassignContestation` | Super admin | Rodada 2 ou aberta pela staff; quem decide é um super admin de fora do caso (o código não deixa a staff comum decidir) |

## Eventos

Já previstos no `PRODUCT_METRICS.md`: `validation_requested`, `validation_assigned`,
`validation_recorded`, `validation_published`, `validator_application_submitted`,
`validator_application_decided`, `validation_conflict_declared`, `validation_unpublished`,
`validation_contested`.

Novos, já no `PRODUCT_METRICS.md`:

| Evento | Quando dispara |
| --- | --- |
| `validation_offer_accepted` | Validador aceita uma oferta |
| `validation_offer_declined` | Validador recusa, com o motivo |
| `validation_request_expired` | Oferta ou prazo de registro expira (com a etapa) |
| `validator_pause_requested` | Validador pede pausa |
| `validator_exit_requested` | Validador pede para sair do time |
| `validator_area_change_requested` | Validador solicita uma especialização adicional |

`validation_review_decided` deixa de existir com a revisão das primeiras validações.

## Ações de debug

| Página | Ações |
| --- | --- |
| Pedir validação | Preencher pedido válido; Dúvida curta (não envia); Entrar como Ana; Entrar como Gustavo (sem entregas) |
| Minhas validações | Receber validação; Receber validação com evidência insuficiente; Gerar 20 validações; Entrar como Ana; Pedido numa área sem validador |
| Validação | Desligar perfil público |
| Quero validar | Perfil completo; Perfil sem LinkedIn; Perfil vazio; Preencher prova técnica; Staff aprova; Staff recusa com retorno |
| Fila do validador | Membros pedem 4 validações; Abrir a primeira oferta; Gerar avisos da validação; Histórico vazio; Gerar 20 validações no histórico; Entrar como Diego; Entrar como Ana; Simular suspensão de Diego; Reativar Diego (staff) |
| Registrar validação | Preencher válida; Ponto de melhoria sem evidência (erro esperado); Texto ofensivo (moderação) |
| Admin Fila | Gerar 50 pedidos; Oferta vencida (4 dias); Registro vencido (8 dias); Rodar a varredura de prazos; Pedido parado há 30 dias |

## Estado na main

Conferido em 04/12/2026 contra `src/mocks/validation.ts` e as features de validação. O código segue esta
spec, com as diferenças das seções de decisões de 04/12 (marcadas "ainda não implementado").

- Oferta com prazo de 3 dias e registro com prazo de 7. Lembrete 24 h antes de cada prazo, uma vez. O
  pedido vencido volta para a frente da fila, o rascunho é descartado e ele não volta para quem deixou
  expirar (conta como recusa, com o motivo "Prazo vencido"). Também volta quando o validador passa a
  participar do projeto depois de aceitar.
- Pausa ou saída aprovada pela staff devolve na hora o que o validador segurava, mesmo com rascunho.
- Contestação em duas rodadas. A decisão da segunda só cabe a um super admin de fora do caso; a spec fala
  em "staff".
- Aprovação por área só pela staff qualificada; suspensão só pelo super admin. A staff pode reatribuir um
  pedido aceito a outro validador elegível.
- Aviso ao membro quando nenhum validador disponível cobre a área: o pedido fica na fila, na mesma posição.
- Requisitos do perfil (público, GitHub, LinkedIn) travados enquanto a pessoa valida, até a pausa ou a
  saída ser aprovada.
- Avisos da validação só no sino de notificações. O painel lateral próprio da fila do validador saiu em
  `5122d2b`; a página `/app/notifications` lista todos pelo filtro "Validação" (`?filtro=validacao`).
- Um pedido aceito há mais de 21 dias aparece como parado para a staff. Nenhum prazo é prometido ao membro.
- Não há revisão das primeiras validações: a staff lê tudo em Validações registradas. Restos: o tipo de
  eventos de `src/mocks/analytics.ts` ainda lista `validation_review_decided`, e a conquista 74 segue no
  catálogo, sem regra.
- O código declara três eventos que o `PRODUCT_METRICS.md` não lista: `validation_request_released`,
  `validation_contestation_decided` e `validator_approver_updated`.
- A exclusão da própria conta já tem tela e ação. O alinhamento do histórico das validações com os
  Termos está em `identidade-e-perfil.md`; não é uma ausência de tela.

### Decidido em 04/12, entrega ainda pendente do MVP

- Uma validação por entrega e área, novo pedido com melhoria, indicação com aceite e sem duplicação:
  código parcial; conferir tipos, schema e recorte da API.
- "Aguardando outro validador" e motivo só para a staff: código parcial. Os avisos apenas no sino já estão
  no código (filtro "Validação" em `/app/notifications`, painel da fila removido em `5122d2b`); falta a
  verificação integrada do fluxo pelo sino.
- Catálogo e regras da validação: catálogo parcial em `/admin/squads/areas`; tela própria de regras ausente.
- Participação no perfil e enquete mensal: código parcial nos domínios de perfil e Feed.
- Evidência insuficiente fora do estágio "Validado": confirmar regra em todas as leituras da jornada.
- Os fluxos acima continuam no MVP. Detalhes em [`pendencias-mvp.md`](./pendencias-mvp.md).

## Em aberto

Nada aqui vale como regra. Cada item espera o time.

### Outros

- **Pedir de novo.** A decisão exige "uma entrega nova ou um PR que mostre a melhoria". Falta definir como
  o Hub confere o PR.
- **Áreas adicionais.** PO, QA e outras habilitações independentes ainda precisam de definição. O MVP
  mantém as áreas existentes da validação, conforme confirmado pela Dandan.
- **Conquistas 49 e 71.** `returned-and-accepted` (entrega devolvida) e `feedback-worked` (candidato recusado
  que voltou) seguem no catálogo e no código, privadas. A decisão de 04/12 diz que nenhuma conquista liga-se
  a uma recusa nem é visível só para a pessoa. O time não disse se elas saem.
- **Conquista 74.** `no-training-wheels` depende da revisão das primeiras validações, que deixou de existir.
  Sem decisão se sai ou muda.
- **Escala da enquete.** Sugestão, sem confirmação: Começando, Avançando, Perto, Cheguei.
- **P19.** "Validação aberta" fica para próximos passos. Felipe precisa explicar a ideia antes de
  qualquer modelagem ou implementação; não há definição suficiente no material recebido.
