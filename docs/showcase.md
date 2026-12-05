# Showcase: publicação e convivência

**Estado em 05/12:** edição e exclusão pelo autor já têm implementação registrada. Denúncia,
encaminhamento à staff e permissões têm alterações parciais e continuam **pendentes do MVP**;
ver [`pendencias-mvp.md`](./pendencias-mvp.md). Showcase é o domínio vigente; restos do Fórum no código
não voltam a ser regra por aparecerem em uma rota antiga.

Regras de publicação, retornos, visibilidade e moderação do Showcase (`/app/showcase`), a área onde
membros, em squad ou não, apresentam projetos de qualquer área para receber retorno da comunidade.
Este documento traz a política [Showcase — Publicação e convivência](https://ampcode.com/artifacts/showcase-publicacao-e-convivencia-25accbb0-bfd3-41df-bd8b-57bf33920c6c),
consolidada em 28/11/2026, para o repositório, junto com as decisões do Daniel de 30/11/2026. Como
cada regra aparece nas telas está no [plano visual da política](https://ampcode.com/artifacts/showcase-plano-visual-da-politica-599bf47c-77ac-40f7-99d0-438a6b2bf4d7).

Toda URL, ação e evento abaixo é proposta para o protótipo mockado e para o port no Laravel.

## Resumo

- O Showcase é para apresentar projetos, compartilhar conhecimento e receber contribuições. As regras
  impedem que ele vire canal de autopromoção, publicidade ou captação comercial, sem criar barreira
  para quem quer participar.
- Não há limite de publicações nem aprovação prévia: o projeto aparece na hora. A moderação age
  quando há denúncia ou quando a staff identifica um problema.
- Projeto comercial pode, com a marcação "Projeto comercial". Link de venda e chamada de venda, não.
- **Por enquanto, as regras só orientam na interface.** Nenhum aviso bloqueia a publicação; o que
  passar errado vai para denúncia ou para a staff. As exceções são o aceite das diretrizes e a
  confirmação de autoria, que são a própria regra.
- Nada de popularidade: sem ranking, visualizações, seguidores ou ordenação por engajamento.

## Princípios

1. **Liberdade de participação:** não há limite fixo de projetos por pessoa.
2. **Foco no projeto:** a publicação apresenta o trabalho e abre espaço para aprendizado, troca ou
   retorno.
3. **Responsabilidade de quem publica:** a pessoa tem participação legítima no projeto e autorização
   para apresentá-lo.
4. **Intervenção proporcional:** a moderação age diante de conteúdo ou comportamento inadequado, em
   vez de aprovar toda publicação antes.
5. **Sem competição por popularidade:** a galeria não premia volume de publicações, visualizações ou
   engajamento.

## Decisões

| Tema | Decisão | Origem |
| --- | --- | --- |
| Avisos na publicação | Só orientam; nenhum bloqueia. O que passar vai para denúncia ou para a staff | Daniel, 30/11 |
| Projeto comercial | Marcação opcional, declarada por quem publica; aparece no card e na página do projeto | Daniel, 30/11 |
| Contestação | Formulário curto que cai no admin | Daniel, 30/11 |
| Retorno apagado pelo autor | Some, sem deixar nada no lugar | Daniel, 30/11 |
| Respostas aos retornos | Só quem publicou responde; os outros entram na conversa com um retorno novo | Daniel, thread do Showcase |
| Aprovação prévia | Não há, nem na primeira publicação | Política, P7 |
| Autoria | Autodeclarada a cada publicação; sem verificação pelo GitHub | Política, P3 |
| Diretrizes | Aceite uma vez, antes da primeira publicação | Política, P8 |
| Restrição de publicar | Duração escolhida pela staff caso a caso, sem prazo fixo de 30 ou 90 dias | Política, M2 |
| Divulgar no Feed | Caixa opcional, desmarcada, na revisão antes de publicar. Marcada, o Feed mostra um card com link para o projeto, sem reações nem comentários; os retornos ficam no Showcase | Dandan, 02/12 |

### Suposições que o Daniel pode vetar

- A marcação aparece como "Comercial" no card, para caber ao lado da área, e como "Projeto comercial"
  no topo da página.
- Um projeto duplicado de outra pessoa só informa, sem pedir edição, porque ela pode ser colaboradora.
- A leitura de link e de texto (perfil, afiliado, anúncio) usa listas fixas de domínios e expressões,
  mantidas no código.

## Regras de publicação

### P1. Frequência

Não há limite de publicações por pessoa nem intervalo entre projetos. Publicar vários projetos
diferentes é permitido; a quantidade sozinha não caracteriza autopromoção. Uso abusivo do espaço para
ganhar visibilidade pode ser denunciado e avaliado pela staff.

**Na interface:** nada.

### P2. Projeto duplicado

O mesmo projeto não é republicado para ganhar visibilidade. Para mostrar uma versão nova, a pessoa
edita a publicação que já existe, e a edição não leva o projeto de volta ao topo (V3).

**Na interface (pendente):** ao colar o link ou escolher o repositório, o campo compara com os
projetos publicados pelo link normalizado e pelo `owner/nome`. Se for da mesma pessoa: "Este projeto
já está no Showcase: [Nome]. Atualize a publicação original.", com o link **Editar a publicação**
(a edição já existe; o aviso ainda não). Se for de outra pessoa, só informa.

### P3. Autoria

Não há verificação automática pelo GitHub. Antes de publicar, a pessoa confirma:

> Confirmo que sou autor(a) ou colaborador(a) deste projeto e tenho autorização para apresentá-lo no
> Showcase.

Publicação com autoria indevida pode ser denunciada.

**Na interface:** a caixa fica no Revisar, logo acima de **Publicar no Showcase**, e vale para cada
publicação. A checklist mostra "Autoria confirmada", e o botão só habilita com ela marcada.

### P4. Link principal

O link principal leva ao projeto ou ao material apresentado: repositório, site ou aplicação,
demonstração ou protótipo, artigo, notebook, documento público. Perfil pessoal, portfólio ou rede
social não substituem o link do projeto.

**Na interface:** um perfil (GitHub ou GitLab sem repositório, LinkedIn `/in`, Linktree, Instagram,
X, raiz do Behance ou do Dribbble) mostra o aviso amarelo "Isso parece um perfil. Use o link do
projeto que você está apresentando."

### P5. Links comerciais

O link do próprio produto é aceito, mesmo com preços, planos ou botão de assinatura. Não são aceitos
links que levam a comunidade a divulgação ou conversão externa:

- links de afiliado;
- cupons promocionais;
- links de pagamento ou checkout apresentados como chamada de venda;
- encurtadores que escondem o destino;
- inscrições pagas ou páginas de venda de cursos e serviços.

**Na interface:** encurtador, plataforma de venda (Hotmart, Kiwify, Eduzz), caminho `/checkout` ou
parâmetro de afiliado ou cupom (`ref`, `aff`, `coupon`, `cupom`) mostram o aviso amarelo "Links de
afiliado, cupom, checkout ou encurtador não combinam com o Showcase. Use o link do projeto."

### P6. Chamada comercial no texto

A apresentação não é anúncio. Pode explicar o problema, as funcionalidades, as decisões, os
aprendizados e como testar ou acessar o produto. Não pode pedir que a comunidade compre, contrate,
use cupom, assine, se inscreva num curso ou entre em contato para contratar. A diferença é entre
apresentar o projeto e fazer publicidade dele.

**Na interface:** na frase e no "Sobre o projeto", expressões como "assine", "use o cupom",
"contrate" ou "inscreva-se" mostram o aviso amarelo "Isso soa como anúncio. Conte o que o projeto faz
e o que você aprendeu."

### P7. Aprovação

A publicação aparece na hora, sem aprovação prévia, inclusive a primeira. A moderação age por
denúncia ou quando a staff identifica um problema.

### P8. Aceite das diretrizes

Na primeira publicação, a pessoa vê as diretrizes e confirma que leu e aceita. O aceite é pedido uma
vez só. As regras específicas também aparecem no momento da ação a que se referem.

**Na interface:** antes da primeira publicação, "Antes de apresentar" aparece no lugar da etapa Área.
São cinco regras curtas, o link para as diretrizes completas, a caixa "Li e aceito as diretrizes do
Showcase." e o botão **Continuar**, que só habilita com a caixa marcada. Depois disso, a pessoa vai
direto para a escolha da área.

### P9. Projetos comerciais

Produto próprio, SaaS, produto monetizado, projeto feito para empresa e projeto com clientes ou em
produção são permitidos. A publicação serve para apresentar, compartilhar conhecimento ou receber
retorno, não para vender. A marcação "Projeto comercial" dá transparência; não é punição e não
impede nada.

**Na interface:** o switch "É um projeto comercial" fica na etapa Projeto. Ligado, o card mostra o
chip neutro "Comercial" ao lado da área, e o topo da página mostra "Projeto comercial".

## Editar e excluir o projeto publicado

Regra mais simples possível, **proposta**: o time não decidiu o que acontece com o projeto excluído. O código segue
esta proposta até a decisão.

- **Editar** (`/app/showcase/:slug/edit`, botão "Editar projeto" só para o autor): nome, frase, link, "Sobre o
  projeto", ferramentas e a marca de projeto comercial. Valem os mesmos limites do formulário de publicação. A área,
  as imagens e as perguntas ficam como foram apresentadas. A edição **não muda a posição** na galeria: a ordem segue a
  data de publicação (V3). A ação é `updateShowcaseProject`.
- **Excluir** (`deleteShowcaseProject`, com confirmação que diz que não dá para desfazer): o projeto some do Showcase,
  do perfil do autor e do Feed (o card de divulgação), para todos. Os **retornos ficam arquivados** com o projeto, e
  ninguém os vê; só a staff os lê. Os salvos de quem guardou o projeto também somem da lista. Para mostrar de novo, a
  pessoa publica outra vez.
- Só o autor edita ou exclui. Outra pessoa recebe "Só quem publicou o projeto muda ou exclui a publicação."
- Em aberto: se o autor pode excluir um projeto que já recebeu retornos, se a pessoa que deu o retorno é avisada e por
  quanto tempo o arquivo fica guardado.

## Regras para retornos

### R1. Links nos retornos

Links podem ser compartilhados quando contribuem para a discussão: documentação, artigos e
referências técnicas, exemplos relevantes e projetos próprios que ajudam a responder ou demonstram
uma solução. Não há revisão automática de links próprios; quem compartilha um projeto próprio explica
a relação dele com o assunto.

### R2. Finalidade dos retornos

Retorno contribui para o projeto apresentado. Não são permitidos comentários feitos só para divulgar
projetos sem relação, perfis ou canais, cursos, produtos ou serviços, ou oportunidades comerciais. A
denúncia considera relevância e contexto; um link próprio sozinho não é autopromoção.

### R3. Orientação na interface

> Indique referências e compartilhe exemplos que ajudem na discussão, não use os retornos para fazer
> autopromoção.

**Na interface:** a frase é o último item dos "Combinados da comunidade", na aba Contribuir.

## Regras de visibilidade

| Regra | O que diz | Na interface |
| --- | --- | --- |
| V1. Ordenação | A galeria oferece Mais recentes, A–Z e o filtro "Ainda sem retorno". Não há "Mais discutidos" nem ordem por popularidade | Feito |
| V2. Métricas públicas | Sem contador de visualizações, seguidores, ranking de pessoas ou de projetos | Feito |
| V3. Edição | Editar não muda a posição na galeria; a ordem segue a data de publicação | Feito (`/app/showcase/:slug/edit`) |
| V4. "Útil" | A contagem é pública e não ordena projetos nem retornos | Feito |

## Denúncias e moderação

### M1. Denúncias

Projetos e retornos têm a opção **Denunciar**, com estes motivos:

- autopromoção ou conteúdo comercial inadequado;
- autoria indevida;
- desrespeito;
- spam;
- outro.

A denúncia vai para a staff. Quem denunciou recebe o resultado, sem informação privada nem detalhe de
punição de outra pessoa.

**Na interface (pendente):** o menu "•••" passa a aparecer para todos. No que é seu, ele tem
**Apagar**; no dos outros, **Denunciar**. O dialog traz os cinco motivos em radio e um campo de
detalhes, opcional e obrigatório em "Outro". Depois de enviar, a mensagem é "Recebemos sua denúncia. A
equipe vai analisar e te avisar do resultado.", e o item vira "Denúncia enviada". Uma denúncia por
pessoa por item; ninguém denuncia o próprio conteúdo.

### M2. Ações de moderação

A staff pode:

1. **Solicitar ajuste**, quando uma correção resolve.
2. **Ocultar**, para tirar de vista enquanto avalia, inclusive de forma preventiva.
3. **Remover**, quando a publicação ou o retorno viola as diretrizes.
4. **Restringir novas publicações**, em reincidência ou infração grave, pelo tempo que a staff
   escolher.

Denúncia não remove nada sozinha. Toda intervenção diz à pessoa afetada o motivo e como contestar.

**Na interface (pendente):**

| Estado | Quem publicou vê | Os outros veem |
| --- | --- | --- |
| Ajuste solicitado | Faixa no topo com o motivo e **Editar projeto** | O projeto normalmente |
| Ocultado | Faixa com o motivo e **Contestar** | "Este projeto não está disponível"; some da galeria |
| Removido | Faixa com o motivo e **Contestar** | Igual a ocultado |
| Retorno removido | O retorno com o motivo, como no Feed | Nada |
| Publicação restrita | Em `/app/showcase/new`, o motivo, até quando vale e **Contestar** | Nada |

A contestação é um formulário curto que cai no admin.

### M3. Registro

Toda ação de moderação registra quem agiu, quando, o motivo, a ação e o conteúdo afetado, com a
alteração aplicada. Só a staff vê o registro.

**Na interface (pendente):** a página Moderação (`/admin/community/moderation`), que já existe para o
Feed, ganha a fila de denúncias do Showcase e o histórico.

## Comportamento esperado na interface

| Situação | Comportamento | Estado |
| --- | --- | --- |
| Primeira publicação | Mostra as diretrizes e pede o aceite antes de continuar | Feito |
| Publicações seguintes | Não pede o aceite de novo | Feito |
| Link para perfil ou portfólio | Orienta a usar o link do projeto | Feito |
| Link do próprio produto, com preços | Aceita | Feito |
| Link de afiliado, cupom, checkout ou encurtador | Explica por que não combina e orienta a usar o link do projeto | Feito, sem bloquear |
| Texto com chamada de venda | Orienta a tirar a chamada | Feito, sem bloquear |
| Projeto duplicado | Diz que o projeto já está no Showcase e leva à edição da publicação original | Pendente (a edição existe) |
| Editar projeto publicado | O autor muda nome, frase, link, sobre, ferramentas e a marca comercial, sem mudar a posição | Feito |
| Excluir projeto publicado | Pede confirmação; some do Showcase, do perfil e do Feed; retornos arquivados | Feito, regra proposta |
| Link próprio num retorno | Não bloqueia; o contexto é avaliado se houver denúncia | Feito |
| Denúncia enviada | Confirma o recebimento e encaminha à staff | Pendente |
| Denúncia analisada | Avisa quem denunciou do resultado, sem expor informação privada | Pendente |
| Conteúdo moderado | Diz à pessoa afetada o motivo e como contestar | Pendente |

## Responsabilidades

**Quem publica ou contribui:** respeita as diretrizes, apresenta projetos dos quais participa e tem
autorização para mostrar, não usa publicações e retornos como publicidade, contribui com relevância e
respeito, e denuncia possíveis violações.

**Staff:** avalia denúncias considerando o contexto, aplica medidas proporcionais, comunica decisões e
motivos às pessoas afetadas, permite contestação e mantém o registro das ações.

## Modelo de dados

Feito:

| Tabela | Coluna | Tipo no `db.ts` | Para quê |
| --- | --- | --- | --- |
| `users` | `showcase_guidelines_accepted_at` | `User.showcaseGuidelinesAcceptedAt: string \| null` | P8: o aceite único |
| `showcase_projects` | `commercial` | `ShowcaseProject.commercial: boolean` | P9: a marcação |
| `showcase_projects` | `deleted_at` | `ShowcaseProject.deletedAt: string \| null` | Excluído pelo autor: some da galeria, do perfil e do Feed; os retornos ficam arquivados |

A confirmação de autoria (P3) fica só no formulário, por enquanto, e não é gravada.

Proposto:

- `showcase_projects.moderation_state` (`visible`, `adjustment_requested`, `hidden`, `removed`), com
  o motivo;
- `showcase_projects.authorship_confirmed_at`;
- `showcase_reports`: quem denunciou, o alvo (projeto ou retorno), o motivo, os detalhes, a data e o
  resultado;
- `showcase_moderation_logs` (M3) e `showcase_restrictions` (usuário, até quando, motivo, quem
  aplicou);
- `showcase_contestations`: a ação contestada, o texto, a data e a decisão.

## Ações

| Ação mockada | Função | Quem | Checagens (na ação) | Estado |
| --- | --- | --- | --- | --- |
| `panel-app.showcase.guidelines.acceptance.store` | `acceptShowcaseGuidelines` | Membro | Logado como ele; aceitar de novo mantém a primeira data | Feito |
| `panel-app.showcase.update` | `updateShowcaseDraft` | Autor do rascunho | Grava `commercial` junto com o rascunho | Feito |
| `panel-app.showcase.projects.update` | `updateShowcaseProject` | Autor | Projeto dele e publicado; limites do formulário; mantém a posição | Feito |
| `panel-app.showcase.projects.destroy` | `deleteShowcaseProject` | Autor | Projeto dele e publicado; retornos ficam arquivados | Feito, regra proposta |
| `panel-app.showcase.reports.store` | `reportShowcaseContent` | Membro | Não é o próprio conteúdo; uma denúncia por item; motivo da lista; detalhes em "Outro" | Proposta |
| `panel-admin.showcase.reports.update` | `resolveShowcaseReport` | Staff | Motivo para quem foi afetado | Proposta |
| `panel-app.showcase.contestations.store` | `contestShowcaseModeration` | Pessoa afetada | Uma contestação aberta por ação; texto preenchido | Proposta |

As leituras que orientam a tela ficam em
`src/modules/panel-app/features/community/showcase/lib/showcase.ts`: `linkConcern` para P4 e P5, e
`soundsLikeAd` para P6.

## Eventos de medição

| Evento | Quando dispara | Estado |
| --- | --- | --- |
| `showcase_guidelines_accepted` | Membro aceita as diretrizes, uma vez | Feito; falta entrar no `PRODUCT_METRICS.md` |
| `showcase_report_created` | Denúncia enviada, com o motivo e o tipo de alvo | Proposto |
| `showcase_moderation_applied` | Staff aplica uma ação de moderação, com a ação | Proposto |
| `showcase_project_updated` | Autor salva a edição de um projeto publicado, com `area` | Feito |
| `showcase_project_deleted` | Autor exclui o projeto, com `area` e quantos retornos ficam arquivados | Feito |

## Ações de debug

| Página | Ações |
| --- | --- |
| Apresentar um projeto | Ver o aceite das diretrizes de novo (limpa o aceite e o rascunho) |
| Showcase | Gerar projetos: um em cada quatro sai marcado como comercial |
| Editar projeto | Nome acima de 50 caracteres e nome vazio (erros esperados); abrir a exclusão |

## Decisões operacionais pendentes

1. **Marcação comercial:** em que situações ela passa a ser obrigatória.
2. **Duplicidade:** como reconhecer o mesmo projeto com URLs, repositórios ou materiais diferentes.
3. **Prazo de análise:** o prazo esperado para a staff avaliar denúncias.
4. **Contestação:** o prazo e quem analisa. O canal já está decidido: um formulário curto no admin.
5. **Notificações:** os canais e os eventos que avisam quem denunciou e quem sofreu uma intervenção.
6. **Restrições:** como o sistema registra e aplica a duração escolhida pela staff.

## Ordem de implementação

1. ~~Aceite único, autoria e R3.~~
2. ~~Avisos de link e de texto comercial.~~
3. ~~Projeto comercial.~~
4. ~~Editar projeto (V3).~~ O aviso de duplicado (P2), que dependia dele, segue pendente.
5. Denunciar, com a fila no admin.
6. Estados de moderação na página, restrição e histórico.
7. Contestação e notificações, quando as pendências 4 e 5 forem decididas.

## Princípio para casos novos

Quando aparecer uma situação que este documento não cobre, a pergunta é:

> Isso ajuda alguém a aprender, compartilhar conhecimento ou contribuir com um projeto, ou está
> usando o Showcase principalmente para ganhar visibilidade e promover algo?

A resposta considera o contexto e o comportamento, não só a presença de um link, a natureza comercial
do projeto ou a quantidade de publicações.
