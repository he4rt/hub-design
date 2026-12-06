# Perguntas para o time de produto

Levantadas na leitura de 06/12/2026. Nenhuma tem resposta presumida aqui. Este arquivo é a entrada de
uma sessão futura que vai montar o artefato para a conversa com o time de produto.

Cada pergunta traz:

- **Contexto:** o fato, com fonte.
- **Importa porque:** o que muda na construção.
- **Bloqueia:** o entregável (`docs/deliverables/`) que não fecha sem a resposta.
- **Hoje:** o que o protótipo faz, quando faz algo. Não é recomendação.

Prioridade: **P0** bloqueia o desenho do MVP; **P1** bloqueia um entregável do núcleo; **P2** bloqueia
um entregável de complemento ou só um detalhe.

## Índice por prioridade

| Prioridade | Perguntas |
| --- | --- |
| P0 | Q-MVP-01, Q-MVP-02, Q-MVP-03, Q-MVP-04, Q-MVP-05, Q-VAL-01 |
| P1 | Q-MVP-06, Q-ID-01, Q-ID-02, Q-ID-03, Q-SQ-01, Q-SQ-14, Q-SQ-16, Q-VAL-02, Q-VAL-03, Q-VAL-06, Q-VAL-09, Q-VAL-10, Q-COM-01, Q-MET-01, Q-PLAT-01 |
| P2 | as demais |

## Escopo do MVP

### Q-MVP-01 · P0 · O que conta como "MVP entregue"?
- **Contexto:** `PRODUCT.md:155` define o MVP como "as etapas 1 e 2", e diz que entregas incompletas
  "não passam automaticamente para depois do MVP". As duas etapas somam 20 entregáveis
  (`docs/deliverables/README.md`), e muitos itens de `docs/squads.md` são "regras aprovadas das POCs"
  que `PRODUCT.md` não cita.
- **Importa porque:** sem um critério de pronto, todo item parcial vira bloqueio de lançamento.
- **Bloqueia:** o plano inteiro.
- **Pergunta concreta:** o MVP é a lista completa das etapas 1 e 2, ou a menor fatia que mede o funil
  inteiro (conta → perfil ativado → prática em squad → trabalho validado) e a North Star? A proposta
  de núcleo está em `docs/deliverables/README.md` § Proposta de corte.

### Q-MVP-02 · P0 · As etapas 1 e 2 lançam juntas ou separadas?
- **Contexto:** `PRODUCT_METRICS.md` revisa as hipóteses "60 dias após o lançamento de cada etapa", o
  que sugere lançamentos separados. `PRODUCT.md:150` põe Feed, Showcase, Mural e ajuda na Etapa 1.
- **Importa porque:** define se Feed, Showcase e Mural precisam estar prontos antes de squads e
  validação, ou se a Etapa 1 pode sair enxuta.
- **Bloqueia:** ordem das ondas em `docs/deliverables/README.md`.

### Q-MVP-03 · P0 · As "regras aprovadas das POCs" de squads são obrigatórias no MVP?
- **Contexto:** `docs/squads.md` aprova, sem citação em `PRODUCT.md`: janela de candidatura (3 por
  lugar, máximo 15, 30 dias) e reabertura; lista de espera e ofertas; expiração e reenvio de convite
  GitHub; duração do projeto com extensões; versionamento de regras; fila de sugestões de issue.
- **Importa porque:** é a maior parte do volume de squads. Sem elas, o fluxo "candidatar → aceitar →
  entrar" funciona.
- **Bloqueia:** D09, D11, D15.

### Q-MVP-04 · P0 · Matriz e conquistas automáticas entram no MVP?
- **Contexto:** a Matriz está rotulada "teste" no menu (`panel-app/layouts/app-layout.tsx:117`), tem
  1.177 linhas de página e mostra XP. `PRODUCT.md:46` só pede que ela "se ligue às competências".
  `proximos-passos.md` põe "expansão das conquistas automáticas" depois do MVP; o protótipo calcula 84
  conquistas e a jornada de 5 estágios.
- **Importa porque:** a jornada aparece no perfil público; se fica, precisa das correções R-01 e X-06
  (`contradictions.md`).
- **Bloqueia:** D04, D20.

### Q-MVP-05 · P0 · A identidade compartilhada com Basement e Job Finder é MVP?
- **Contexto:** `PRODUCT.md:28, 32` descreve um cadastro único e sincronizado nos três produtos.
  `proximos-passos.md` põe "Identidade única com Basement e Job Finder" depois do MVP.
  `pendencias-mvp.md` pede 18+ para contas vindas deles **no** MVP.
- **Importa porque:** muda o modelo de usuário, o login e o onboarding.
- **Bloqueia:** D03.

### Q-MVP-06 · P1 · Quem aceita cada entregável?
- **Contexto:** os documentos citam decisões de Dandan, Amanda, Daniel e Felipe, e alertam que
  "ausência de objeção não vira decisão" (`proximos-passos.md`).
- **Importa porque:** cada entregável tem critérios de aceite; alguém precisa assiná-los.
- **Bloqueia:** fluxo de trabalho.

## Identidade e conta

### Q-ID-01 · P1 · Qual é a fonte oficial da identidade?
- **Contexto:** `PRODUCT.md:32` exige fonte única; `integracoes.md` § Em aberto não diz qual.
- **Pergunta concreta:** o Hub é a fonte, ou há um serviço de identidade comum? Qual é o contrato de
  dados com Basement e Job Finder?
- **Bloqueia:** D03.

### Q-ID-02 · P1 · Onde se aplica o 18+ para contas externas?
- **Contexto:** `PRODUCT.md:9`. O protótipo só checa no cadastro próprio (`contradictions.md` R-02).
- **Pergunta concreta:** no vínculo, no primeiro login no Hub ou na origem? O que acontece com uma
  conta externa sem data de nascimento?
- **Bloqueia:** D03.

### Q-ID-03 · P1 · Como confirmar que o LinkedIn é da pessoa?
- **Contexto:** o LinkedIn vinculado é prova para habilitar validador (`PRODUCT.md:79`); o protótipo
  grava qualquer handle (`contradictions.md` X-07).
- **Bloqueia:** D04, D12.

### Q-ID-04 · P2 · "Um membro" vale também para quem está logado?
- **Contexto:** `PRODUCT.md:105`: quem não publica o perfil aparece como "Um membro". Não diz se a
  regra vale só para visitantes.
- **Bloqueia:** D04, D07.

### Q-ID-05 · P2 · O capitão vê o ponto de partida do candidato?
- **Contexto:** o texto da tela diz que sim (`auth/pages/onboarding.tsx:43`); a API não envia
  (`server/actions.ts:246-257`).
- **Bloqueia:** D09.

### Q-ID-06 · P2 · O que acontece com as validações quando a conta é excluída?
- **Contexto:** `pendencias-mvp.md` § Pontos: alinhar os Termos e a decisão de 02/12 ("o histórico do
  validador permanece").
- **Bloqueia:** D04.

### Q-ID-07 · P2 · Termos: versão e reaceite.
- **Contexto:** o schema grava só a data do aceite (`schema.sql:28-29`), sem versão.
- **Pergunta concreta:** há versionamento de termos? Mudança exige reaceite? Há revisão jurídica antes
  do lançamento?
- **Bloqueia:** D03.

### Q-ID-08 · P2 · Confirmação de e-mail: onde aparece e o que muda?
- **Contexto:** ação e rota de API existem, sem tela (`pendencias-mvp.md` § E-mail).
- **Bloqueia:** D03.

### Q-ID-09 · P2 · Qual provedor de e-mail em produção, e quem recebe as falhas?
- **Contexto:** o protótipo tem caixa local e Resend opcional (`README.md`).
- **Bloqueia:** D01.

### Q-ID-10 · P2 · O texto "Necessário para entrar em squad" da completude fica?
- **Contexto:** os requisitos são "exemplo" no código (`src/mocks/profile-completeness.ts:26`) e
  nenhuma ação os exige; um deles fala de vagas (Etapa 3).
- **Bloqueia:** D04.

### Q-ID-11 · P2 · De onde vem a agenda de eventos da landing?
- **Contexto:** hoje são eventos gerados (`contradictions.md` R-03). `proximos-passos.md` pede revisão
  de quem cadastra e publica eventos. Também não está decidido se a landing mostra o convite do
  WhatsApp (canal oficial) ou o do Discord.
- **Bloqueia:** D16.

## Squads

### Q-SQ-01 · P1 · Como a staff recusa ou devolve o rascunho de projeto do capitão?
- **Contexto:** `PRODUCT.md:51` prevê checklist e prazo de 3 dias, mas o protótipo só aprova; o
  capitão também não edita o rascunho. Um rascunho ruim trava o squad.
- **Bloqueia:** D11.

### Q-SQ-02 · P2 · Prazo de cada passo da sucessão do capitão.
- **Contexto:** 2 dias no código; `squads.md:1176` diz que só se decidiu "prazo curto".
- **Bloqueia:** D15.

### Q-SQ-03 · P2 · Duração e prorrogação do afastamento do capitão.
- **Contexto:** 30 + 30 no código; "30 dias foi exemplo" (`squads.md:1180`).
- **Bloqueia:** D15.

### Q-SQ-04 · P2 · Periodicidade do lembrete de projeto pausado.
- **Contexto:** 7 dias no código, "valor de implementação" (`pendencias-mvp.md`).
- **Bloqueia:** D15.

### Q-SQ-05 · P2 · O que acontece com candidaturas, ofertas, lista de espera e convites durante a pausa?
- **Contexto:** o código congela a janela, mantém a lista e deixa as ofertas expirarem; a proposta de
  Amanda (`squads.md:1182-1184`) é o contrário.
- **Bloqueia:** D15.

### Q-SQ-06 · P2 · Quem ajusta as regras dos squads: staff ou só o super admin?
- **Contexto:** contradição K-01.
- **Bloqueia:** D15.

### Q-SQ-07 · P2 · Quem pode pausar um projeto, e quem é "o capitão que pausou"?
- **Contexto:** contradição K-02. `PRODUCT.md:97` fala em pausar "sem condições de continuar"; o
  código só deixa a staff pausar projeto sem capitão.
- **Bloqueia:** D15.

### Q-SQ-08 · P2 · Ao encerrar direto, a staff também confere os critérios?
- **Contexto:** `squads.md:339` diz que sim; o código não confere (`contradictions.md` R-12).
- **Bloqueia:** D11.

### Q-SQ-09 · P2 · O super admin aceita entregas enquanto o squad está sem capitão?
- **Contexto:** contradição K-04.
- **Bloqueia:** D10.

### Q-SQ-10 · P2 · A troca de capitão aparece no histórico público com data, e o motivo só para a staff?
- **Contexto:** proposta levada ao time, sem resposta registrada (`pendencias-mvp.md` § Pontos).
- **Bloqueia:** D15.

### Q-SQ-11 · P2 · Todo squad precisa ter subcapitão?
- **Contexto:** `squads.md:519`; o código só gera aviso de acompanhamento.
- **Bloqueia:** D15.

### Q-SQ-12 · P2 · A staff pode editar o brasão?
- **Contexto:** contradição K-03.
- **Bloqueia:** D07.

### Q-SQ-13 · P2 · A data final do projeto conta do provisionamento ou depois que todos receberam retorno?
- **Contexto:** `squads.md:389-390` diz "depois do retorno"; o código conta do provisionamento
  (`src/mocks/github.ts:306`).
- **Bloqueia:** D11.

### Q-SQ-14 · P1 · Qualquer PR merged pela staff em qualquer repositório da organização aprova o teste de entrada?
- **Contexto:** é o que o código faz (`server/github-sync.ts:223-237`). `PRODUCT.md:51` diz "um pull
  request merged num repositório da He4rt e revisado por uma pessoa da staff".
- **Importa porque:** define o webhook e evita aprovação por PR de manutenção da própria staff.
- **Bloqueia:** D08.

### Q-SQ-15 · P2 · A indicação automática do próximo da fila, com 2 dias para o capitão conferir, é MVP?
- **Contexto:** `offer_check_days` existe e está inativo (`src/mocks/squads.ts:54`; `squads.md:479-483`).
- **Bloqueia:** D09.

### Q-SQ-16 · P1 · O que tem na página de preparação para o squad, e quem escreve?
- **Contexto:** `PRODUCT.md:50, 150` põe "preparação para o squad" na Etapa 1, com "acesso ao material
  que cobre o teste de entrada". A página não existe (`squads.md:246`).
- **Bloqueia:** D08.

### Q-SQ-17 · P2 · O novo aviso depois de "Vou continuar" fica como regra?
- **Contexto:** o código removeu (`squads.md:1188`).
- **Bloqueia:** D15.

## Validação, áreas e competências

### Q-VAL-01 · P0 · Uma validação com evidência insuficiente conta para a North Star e para o funil?
- **Contexto:** `PRODUCT.md:73` separa "existir o registro" de "estar Validado". A North Star conta
  "membros que receberam pelo menos uma validação" e o funil conta "pelo menos uma validação
  registrada" (`PRODUCT_METRICS.md`), sem dizer se a insuficiente entra. `validation.md:307-308` diz
  que ela conta para o piso de vagas.
- **Importa porque:** muda a métrica principal do produto.
- **Bloqueia:** D02, D13.

### Q-VAL-02 · P1 · O que o capitão vê do resultado de uma indicação?
- **Contexto:** contradição K-13; achado X-05.
- **Pergunta concreta:** só o status, o resultado resumido ou o registro inteiro?
- **Bloqueia:** D14.

### Q-VAL-03 · P1 · O veredito "Confirma a competência / Retorno para crescer" existe?
- **Contexto:** nenhum documento o define (`contradictions.md` R-06). Ele pode coexistir com
  evidência insuficiente, porque nada impede a combinação.
- **Bloqueia:** D13, D14.

### Q-VAL-04 · P2 · Na pausa aprovada do validador, os pedidos aceitos ficam com ele ou voltam?
- **Contexto:** contradição K-05.
- **Bloqueia:** D14.

### Q-VAL-05 · P2 · Quem decide a rodada 2 da contestação, e quem é avisado?
- **Contexto:** contradição K-06. Hoje o aviso vai para a staff qualificada, que não pode decidir.
- **Bloqueia:** D14.

### Q-VAL-06 · P1 · O roteiro de critérios da habilitação é gravado por área?
- **Contexto:** `PRODUCT.md:79` exige "um roteiro de critérios único, que quem pede também vê". O
  documento lista dois conjuntos de chaves diferentes (`validation.md:170-176` e `:363`); o código
  não grava nenhum.
- **Bloqueia:** D12.

### Q-VAL-07 · P2 · As certificações do validador ficam congeladas na validação?
- **Contexto:** `validation.md:142-143` diz que sim; o código lê as atuais.
- **Bloqueia:** D13.

### Q-VAL-08 · P2 · Uma terceira área aprovada (nem principal nem secundária) recebe pedidos?
- **Contexto:** `validation.md:57` diz que só principal e secundária; o código usa todas as aprovadas.
- **Bloqueia:** D13.

### Q-VAL-09 · P1 · Quais números da validação a staff pode ajustar?
- **Contexto:** janela de 3, prazos de 3 e 7 dias, 30 dias para novo pedido, lembrete de 24 h,
  "parado" aos 21 dias. Todos fixos no código. `pendencias-mvp.md` pede uma tela de regras parecida
  com a de squads.
- **Bloqueia:** D20.

### Q-VAL-10 · P1 · Qual é a lista única de áreas?
- **Contexto:** há cinco listas diferentes (`domains/validation.md` § Áreas). `pendencias-mvp.md`
  manda manter front-end, back-end e mobile. A Matriz tem QA e Cybersec e não tem mobile.
- **Bloqueia:** D06, D07, D12.

### Q-VAL-11 · P2 · O que é uma "competência" como entidade?
- **Contexto:** `PRODUCT.md:46, 114` pede as mesmas competências na validação, na Matriz e no
  perfil; hoje são texto livre em dois lugares e chave fixa no terceiro.
- **Bloqueia:** D20.

### Q-VAL-12 · P2 · Matriz: senioridade, XP e limite de meta.
- **Contexto:** `contradictions.md` R-04. O limite de meta de 3 pontos acima do nível atual existe só
  no código. `proximos-passos.md` deixa senioridade com Amanda.
- **Bloqueia:** D20.

### Q-VAL-13 · P2 · A indicação do capitão fica limitada às funções do projeto, como o pedido?
- **Contexto:** o pedido limita (`requests/actions.ts:33`); a indicação não (`nominations/actions.ts:44`).
- **Bloqueia:** D14.

### Q-VAL-14 · P2 · "Trabalhou com ele em outro squad": basta ter sido do mesmo squad, ou precisa ter sobreposição no tempo?
- **Contexto:** o código usa "já foi do mesmo squad, em qualquer época".
- **Bloqueia:** D13.

### Q-VAL-15 · P2 · O aviso de escopo aparece na adesão do validador?
- **Contexto:** contradição K-07.
- **Bloqueia:** D12.

### Q-VAL-16 · P2 · Como verificar o PR de melhoria num novo pedido?
- **Contexto:** o código só exige um link https (`src/mocks/validation-nominations.ts:51-74`).
- **Bloqueia:** D14.

### Q-VAL-17 · P2 · O membro vê o estado "Oferecido a um validador"?
- **Contexto:** `validation.md:263` prevê só "Na fila" e "Com um validador".
- **Bloqueia:** D13.

### Q-VAL-18 · P2 · O campo "contribuição à comunidade" (mínimo de 80 caracteres) na habilitação foi aprovado?
- **Contexto:** existe só no código (`validator-application/actions.ts:16-17`).
- **Bloqueia:** D12.

## Comunidade e staff

### Q-COM-01 · P1 · O que fazer com o Fórum?
- **Contexto:** `PRODUCT.md:64` diz que o Showcase o substitui. Os restos estão em
  `contradictions.md` § 5.
- **Pergunta concreta:** apagar tudo, inclusive dados? O que substitui "Tirar dúvida no Fórum" no
  menu do post?
- **Bloqueia:** D17, D18.

### Q-COM-02 · P2 · Enquete do objetivo: escala, data e onde a staff vê o agregado.
- **Contexto:** `feed.md:317-319`; não há tela de agregado.
- **Bloqueia:** D17.

### Q-COM-03 · P2 · Uma publicação privada conta como "publicou no diário"?
- **Contexto:** `feed.md:326`. Afeta a métrica de Feed.
- **Bloqueia:** D17.

### Q-COM-04 · P2 · Editar comentário guarda revisão? Apagar retorno do Showcase guarda histórico?
- **Contexto:** `contradictions.md` R-10.
- **Bloqueia:** D17, D18.

### Q-COM-05 · P2 · Que parte da moderação do Showcase é MVP?
- **Contexto:** `showcase.md:297-318, 344-349` propõe estados, pedido de ajuste, restrição de
  publicação e contestação, todos como "proposta".
- **Bloqueia:** D18.

### Q-COM-06 · P2 · O autor pode excluir um projeto do Showcase que já tem retornos? Quem deu retorno é avisado?
- **Contexto:** `showcase.md:171`.
- **Bloqueia:** D18.

### Q-COM-07 · P2 · Motivos de denúncia, o que conta como prova, e se dá para denunciar pessoa.
- **Contexto:** o Showcase propõe 5 motivos e o código tem 4 (`src/mocks/reports.ts:12-17`);
  `denuncias-e-pedidos.md:186`.
- **Bloqueia:** D19.

### Q-COM-08 · P2 · Quem decide o recurso da denúncia, e em quanto tempo?
- **Contexto:** `denuncias-e-pedidos.md:188`; não há ação de decisão.
- **Bloqueia:** D19.

### Q-COM-09 · P2 · O denunciado recebe algo quando a decisão é "sem medida"?
- **Contexto:** `contradictions.md` R-09.
- **Bloqueia:** D19.

### Q-COM-10 · P2 · A "medida" da denúncia é uma ação concreta (remover, restringir, suspender)?
- **Contexto:** hoje é texto livre, sem efeito.
- **Bloqueia:** D19.

### Q-COM-11 · P2 · Denúncias, pedidos à staff e dúvidas da ajuda ficam numa fila só?
- **Contexto:** contradição K-14; o menu do admin chama duas telas diferentes de "Pedidos".
- **Bloqueia:** D19.

### Q-COM-12 · P2 · Notificações: que tipos novos e que canais?
- **Contexto:** `notificacoes-e-ajuda.md:191`: reações, comentários, retornos do Showcase, menções.
  Também não está decidido se há e-mail e se o `/admin` tem sino próprio.
- **Bloqueia:** D01.

### Q-COM-13 · P2 · A ajuda cobre Feed, Showcase e Mural? Quem escreve o conteúdo?
- **Contexto:** hoje só há 5 tópicos (`panel-app/lib/help-content.ts:11-117`).
- **Bloqueia:** D19.

### Q-COM-14 · P2 · Há advertência antes da suspensão? A suspensão tem duração e contestação?
- **Contexto:** `staff.md:311-312, 325-327`.
- **Bloqueia:** D05.

### Q-COM-15 · P2 · O Mural é da Etapa 1 ou uma POC à parte? Ele ganha tela própria no admin?
- **Contexto:** contradição K-09; a staff publica pelo `/app/mural`.
- **Bloqueia:** D16.

### Q-COM-16 · P2 · Conquista manual: motivo mínimo de 10 ou 20 caracteres? A staff pode conceder a si mesma?
- **Contexto:** contradição K-10; nada bloqueia a autoconcessão.
- **Bloqueia:** D05.

## Medição e plataforma

### Q-MET-01 · P1 · Configuração do PostHog e do Clarity.
- **Contexto:** `docs/metricas.md` § 10 lista 11 decisões abertas: `distinct_id`, aviso ao visitante,
  telas excluídas da gravação, quais eventos fora do contrato enviar, momento do envio (depois da
  transação), apagamento nas duas ferramentas, ambientes.
- **Bloqueia:** D02.

### Q-MET-02 · P2 · Eventos que disparam no protótipo e não estão em Core Events entram no contrato ou saem do código?
- **Contexto:** `PRODUCT_METRICS.md` § Usability exige uma das duas coisas; `metricas.md` conta 48 ou
  66 eventos nessa situação.
- **Bloqueia:** D02.

### Q-PLAT-01 · P1 · Quem opera o GitHub App e a organização dos squads?
- **Contexto:** o provisionamento cria repositório, time e board e precisa de `he4rt/template-squad` e
  de um board modelo (`README.md` § GitHub). Faltam também proteção de branch e rodízio de revisores
  (`squads.md:196-198`).
- **Pergunta concreta:** qual organização (produção e teste), quem instala o App, quem mantém o
  repositório modelo?
- **Bloqueia:** D07, D08, D10.
