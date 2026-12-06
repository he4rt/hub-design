# Product

| | |
|---|---|
| Status | Parcial na main |
| Último registro | 2026_12_06_205200_produto_spec_no_modelo |
| Conferido com a main | 2026-12-06, commit a89bf4f |
| Orb responsável | Documentação MVP (integração) |

## Platform

web

## Users

O Hub é para maiores de 18 anos, inclusive quando a conta vem da Basement ou do Job Finder. Não há base antiga de contas a migrar; nenhuma integração pode contornar esse requisito.

Pessoas em evolução profissional em tecnologia: entrantes, juniores, plenos e quem está migrando de carreira. Na v1 o foco é desenvolvimento; produto, design, QA e infraestrutura entram nas versões seguintes, dados depois delas, e marketing fica fora do escopo. Todos percorrem a mesma jornada, mudando apenas o ponto de partida; o que trava essa pessoa é visibilidade e preparo, não falta de conteúdo. Junto delas estão os membros que já chegaram e voltam para contribuir: validar trabalho, orientar e conduzir squads, com disponibilidade limitada e muitas vezes voluntária. Os dois lados dependem um do outro. A base que a comunidade já tem é suficiente para a v1: o Hub existe primeiro para valorizar quem já está, não para buscar volume. A conta vem de login social (Discord, GitHub, Google) ou de cadastro próprio, com redes vinculadas depois. O GitHub não é exigido para entrar no Hub nem para usar o Feed e o Mural; é exigido para entrar em squad, se candidatar e pedir validação, porque é o ambiente de trabalho dos squads e a fonte da evidência técnica. Visitantes leem o perfil público sem login, e nenhuma ação é possível sem ele.

## Product Purpose

O He4rt Hub é a referência da trajetória dos membros da comunidade He4rt Developers. Reúne o que cada pessoa aprendeu, praticou, entregou e teve validado, e deixa o membro escolher como apresentar isso. O Hub não é dono dos cursos nem das vagas: a aprendizagem acontece na Basement e a preparação para candidaturas externas no Job Finder, produtos da própria comunidade que compartilham o mesmo cadastro com o Hub. O que o Hub produz é reputação verificável, e nenhuma etapa dele gera receita direta. Sucesso é o membro evoluir de forma demonstrável, com trajetória documentada e trabalho validado, e sair mais preparado do que entrou; ser contratado é o melhor desfecho, não o único.

## Positioning

- **Trajetória, não placar.** O Hub organiza a evolução sem transformar atividade em competição.
- **Reputação validada por pessoas.** A comunidade é a única que observa como alguém aprende, entrega e colabora. Plataforma de curso emite certificado e mural de vagas lista perfil declarado; nenhuma das duas tem esse dado.
- **Currículo vivo.** O perfil enriquece conforme o membro usa a plataforma, e o link dele é compartilhável como currículo.
- **Prática antes de vaga.** Squads dão projeto colaborativo próximo de situação real de trabalho, e é desse trabalho que sai a evidência.
- **O Hub é onde a participação deixa rastro.** Redes sociais e Discord são porta de entrada, o WhatsApp é a comunidade oficial que distribui, e o Hub registra e devolve a pessoa à comunidade. Não disputa atenção com rede social e não é mural de vagas de terceiros.

## Operating Context

- Superfícies: a aplicação web do Hub, o painel administrativo e a medição de uso (PostHog para eventos, Clarity para mapa de calor e fluxo).
- Produtos da comunidade: Basement (cursos) e Job Finder (preparação para candidaturas) são produtos separados do Hub, mas usam o mesmo cadastro. A conta criada em qualquer um deles entra nos outros, com pequenas complementações quando necessário, e os dados ficam sincronizados nos três ao mesmo tempo. GitHub é o ambiente de trabalho dos squads e fonte de evidência técnica.
- Canais: WhatsApp é a comunidade oficial e o distribuidor; Discord, LinkedIn, X, Instagram e Dev.to são portas de entrada. O Discord mantém as calls diárias e deixa de ser o centro; a estratégia própria dele vive fora deste arquivo.
- O Hub fica linkado em todos os pontos de contato da comunidade: site, descrição e mensagem fixada do grupo de WhatsApp, Discord e redes. Não existe fluxo dedicado de migração; a pessoa chega ao Hub por qualquer um desses meios.
- Visitantes leem o perfil público. Participar de squad, validar, se candidatar e editar perfil exigem login.
- A identidade tem uma fonte oficial única, compartilhada por Hub, Basement e Job Finder, e nenhuma funcionalidade mantém cópia divergente dela. Integrações preservam origem, integridade e histórico dos dados, e a indisponibilidade de um parceiro não compromete registros já consolidados.
- Papéis: membro, capitão de squad, validador, staff (administração) e super admin. A staff qualificada pelo super admin habilita validadores por área, a partir de prova técnica. A staff revisa o teste de entrada, aprova o projeto que o capitão cria, confere o pedido de encerramento de projeto, cadastra vagas, cria squads e projetos, aloca o capitão e concede conquistas manuais. O super admin pode tudo, inclusive trocar o capitão e tirar ou realocar membros, sempre com motivo registrado no log do squad. O capitão responde apenas pelo próprio squad e cria os projetos dele como rascunho, que a staff aprova antes de abrir as candidaturas. Cada squad pode ter um subcapitão, eleito pelo próprio squad.
- Comportamento exato, limites e casos de exceção vivem nos documentos complementares em `docs/` (`squads.md`, `validation.md`, `metricas.md`, `competencias.md`, `privacidade.md`, `integracoes.md`, `identidade-e-perfil.md`, `feed.md`, `mural.md`, `showcase.md`, `staff.md`, `notificacoes-e-ajuda.md` e `denuncias-e-pedidos.md`) e no código; este arquivo registra apenas o que precisa continuar verdadeiro. Decisão fechada e ainda não implementada continua sendo regra do produto.

## Capabilities and Constraints

Este arquivo descreve o escopo decidido do MVP, as etapas 1 e 2 do Release Strategy, não uma declaração de implementação concluída. As telas, regras e integrações que ainda faltam ou estão parciais continuam pendentes **para o MVP**, em `docs/pendencias-mvp.md`. Só o que foi adiado explicitamente fica em `docs/proximos-passos.md`.

O que o produto deve oferecer, em quatro domínios:

**Identidade e trajetória**

- **Perfil:** dados pessoais, áreas, stacks, experiência, redes vinculadas, histórico e validações que o membro escolheu publicar.
- **Trajetória:** cinco tipos de registro: conhecimento declarado, aprendizagem registrada (inclusive cursos vindos da Basement), experiência registrada, competência demonstrada e competência validada.
- **Competências:** por área e nível de domínio, sem senioridade geral; estrutura comum, critérios próprios de cada competência. A Matriz de competências (autoavaliação privada) se liga às competências, e as áreas vêm da validação.

**Desenvolvimento**

- **Preparação para o squad:** antes de entrar em um squad o membro monta o perfil, registra a trajetória e tem acesso ao material que cobre o teste de entrada.
- **Squads:** times de projeto colaborativo em repositórios da organização He4rt no GitHub, conduzidos por um capitão. Cada projeto nasce no Hub com objetivo, critérios de aceite e as funções de que precisa, que o capitão escolhe do catálogo de áreas da validação, ajustável pela staff; função nova só entra depois que a área abre na validação. A staff cria projetos direto; o do capitão nasce como rascunho e a staff o aprova com um checklist em até 3 dias, e sem resposta no prazo o pedido fica em destaque e nada é aprovado sozinho. O Hub sorteia o brasão ao criar o squad, o capitão o personaliza e a staff não o escolhe. A entrada tem duas camadas: o teste de entrada, um pull request merged num repositório da He4rt e revisado por uma pessoa da staff, cujo conteúdo é publicado antes, e que vale para sempre e para qualquer squad; e a candidatura a uma função, que o capitão aceita ou recusa, sempre com retorno construtivo. O capitão marca cada critério da função como Essencial ou Desejável, e é apta a pessoa que cumpre todos os essenciais e metade dos desejáveis, arredondando para cima. Candidatura em aberto quando o projeto encerra aparece como "Projeto encerrado", não como recusa, e a pessoa pode se candidatar ao próximo.
- **Validação:** registro da avaliação do trabalho individual, feito por validador habilitado na área da competência e sem ligação com o membro (nunca alguém que é ou foi do mesmo squad, nem quem trabalhou com ele em outro squad), em geral alguém já no mercado. É um retorno técnico sobre o trabalho entregue num projeto, numa competência, que o membro usa no portfólio, com contexto, contribuição, pontos fortes, pontos de melhoria, avaliador identificado e conflito de interesse declarado.
- **Histórico de participação:** projetos, responsabilidades, entregas, contribuições técnicas e não técnicas e validações. A participação em squad aparece sempre no perfil.
- **Log do squad:** registro permanente do que cada squad fez, projeto a projeto, que serve de referência e de currículo para os membros.

**Oportunidades**

- **Vagas exclusivas (etapa 3, depois do MVP):** mural curado de vagas por tempo determinado, visível a membros que tenham participado de squad ou recebido validação. O selo público "Aberta a oportunidades" também fica fora do MVP.

**Comunidade**

- **Mural da He4rt (POC):** página oficial de novidades, comunicados, candidaturas de projetos e eventos, aberta também a visitantes. A staff publica como He4rt Developers; membros reagem, sem comentários nem ordenação por popularidade. Rascunhos e histórico editorial ficam com a staff; local e endereço de encontros presenciais exigem login. Notificações são simuladas nesta POC. Não é o mural de vagas exclusivas.
- **Feed:** publicações de aprendizado e divulgação de projetos pessoais. No diário, o membro registra o que aprendeu e como aplicou. Uma enquete mensal ("Como você está em relação ao seu objetivo?") substitui a pergunta obrigatória em cada publicação; a resposta é só da pessoa, e a staff vê apenas números agregados, sem nomes. Um projeto publicado no Showcase pode ser divulgado também no Feed, por escolha do autor ao publicar, com os retornos no Showcase. Um projeto pessoal da conta vinculada do GitHub ganha uma prévia curta com saída para o repositório. Só aparece no perfil público por escolha do autor; não equivale a entrega de squad nem a competência validada e não gera XP de diário.
- **Showcase:** apresentação de projetos para receber retornos da comunidade, com contribuição do autor identificada, regras de convivência, edição e exclusão pelo autor e canal de denúncia. Substitui o Fórum; rotas e textos antigos de discussão que restem no código não são escopo aprovado.
- **Reconhecimento:** a staff pode criar, conceder e controlar conquistas manuais no MVP, com tela própria e origem identificada. XP e a expansão da gamificação ficam para a etapa 4, depois do MVP.
- **Notificações:** sino na barra lateral, painel lateral com até três recentes e página com todas, filtros Todas/Não lidas/Validação. Inclui convites de capitão e avisos da validação, sem painel duplicado. Cada pessoa lê só as próprias.
- **Ajuda:** central por tópicos, com imagens e cópia em Markdown. Links de ajuda levam à pergunta relevante; "Ainda com dúvida?" envia uma mensagem à staff.
- **Administração:** moderação, canal de denúncias e pedidos, usuários, squads, validadores e conquistas manuais. Excluir uma conta exige aviso explícito de que a exclusão é permanente. Cadastro de vagas pertence à etapa 3.

Regras que toda funcionalidade precisa manter:

- **Validação não é certificado.** Não é nota, aprovação ou selo: é registro de evidência, com avaliador identificado e conflito de interesse declarado, e só é registrada com pontos fortes e pontos de melhoria. Prevê o caso de evidência insuficiente. É imutável, e correção ou contestação acontece por novo registro que não oculta o anterior.
- **Evidência insuficiente não é o estágio "Validado".** O registro e o retorno são preservados, mas não contam como competência validada na jornada.
- **O capitão não valida o próprio squad.** Ele registra o contexto; quem valida nunca é do squad nem trabalhou com o membro.
- **A validação é da pessoa, não do squad.** Todo histórico distingue o que foi o membro do que foi o time.
- **Validação é privada por padrão.** Só aparece no perfil público quando o membro escolhe publicar, uma a uma e sempre inteira. Cargo, empresa e certificações do validador sempre aparecem; quem não tem vínculo aparece como autônomo ou sem vínculo atual.
- **A validação tem escopo de projeto.** Ela fala do trabalho entregue naquele projeto, naquela competência. Não avalia a pessoa como profissional, não é indicação nem recomendação de contratação, nem garantia de vaga, e o validador fala por si, não pela empresa em que trabalha. A interface diz isso na adesão, no pedido e em toda validação. A indicação do capitão para validação, abaixo, é outra coisa.
- **Quem valida não ganha com a contratação de quem validou.** Se houver retribuição ao validador, é pela validação feita, nunca pelo emprego de quem foi avaliado.
- **Validador é habilitado pela administração.** Quem quer validar declara sua especialização, uma área principal e uma secundária opcional, conta por que quer validar e apresenta prova técnica de capacidade: currículo, certificações, perfis e contribuições, dentro e fora da comunidade, com LinkedIn e GitHub vinculados e perfil público ligado. A staff qualificada pelo super admin aprova cada área por um roteiro de critérios único, que quem pede também vê, e o validador só recebe pedidos das áreas aprovadas, primeiro da principal. Sem bagagem técnica suficiente o pedido não é aprovado, mas a recusa não é permanente: vem com motivo, justificativa e como melhorar, e a pessoa pode pedir de novo 30 dias depois.
- **O validador tem limite.** Cada validador tem uma janela de 3 validações abertas ao mesmo tempo. O que excede entra em uma fila única e é distribuído automaticamente para o validador que liberar espaço. Um pedido oferecido ocupa uma vaga até o validador aceitar ou recusar; sem resposta ou sem registro no prazo, ele volta para a fila. O validador pode pedir pausa, com justificativa aprovada pela staff. Quando um validador não pode pegar um pedido, ele passa para outro: a pessoa e o capitão veem "aguardando outro validador", e o motivo fica só com a staff. A plataforma não promete prazo de atendimento que os validadores não conseguem cumprir.
- **Uma validação por entrega e área.** Para pedir de novo, é preciso uma entrega nova ou um PR que mostre a melhoria. A pessoa pode pedir a própria validação.
- **A indicação do capitão é um convite com aceite.** O capitão pergunta à pessoa ("Quero te indicar para validação em Front-end. Topa?") e o pedido só vai ao validador se ela aceitar. Nada fica escondido dela, e se o capitão já indicou na mesma área o Hub mostra e não deixa duplicar.
- **Projeto de squad é da comunidade, o mérito é de quem fez.** Repositórios ficam sob a organização He4rt, e todos os membros que contribuíram são creditados no README, nos arquivos que assinaram e em toda divulgação do projeto, inclusive nas redes sociais.
- **Conquista não nasce de recusa.** O Hub não cria conquista ligada a uma recusa, nem visível só para a pessoa.
- **Denúncia tem canal próprio.** Quem vê é um grupo pequeno designado da staff, de 2 ou 3 pessoas; o capitão nunca vê. A primeira resposta ("recebemos e estamos olhando") sai em até 3 dias, e a decisão final não tem prazo fixo. A denúncia precisa de provas e é anônima para a pessoa denunciada, mas a staff sabe quem denunciou. A pessoa denunciada recebe a decisão, os fatos e a chance de recorrer, sem prova que identifique quem denunciou. Quem denunciou recebe o status e se houve medida, sem o detalhe dela.
- **Acesso a vaga vem de evidência.** O piso é ter participado de squad ou ter validação registrada; XP, tempo de comunidade e conquistas nunca são requisito.
- **XP é reconhecimento, não competência.** Não libera acesso, não aparece em ranking e não é calculado por mensagem, voz ou presença.
- **Nada sai da comunidade sem consentimento.** Perfil, histórico e validações só vão para uma empresa com consentimento ativo do membro, revogável para tudo que ainda não foi enviado.
- **Sair para o mercado é sucesso.** Nenhuma funcionalidade existe para reter o membro.
- **O que a plataforma apura, o membro não edita.** Métricas, progresso, validações e conquistas não se alteram à mão.
- **Nada contorna a moderação.** Conteúdo ofensivo é barrado, moderação automática apoia a manual, e não existe rota alternativa de publicação.
- **Remoção pela staff tem motivo.** A staff remove publicação ou comentário do Feed, no painel de administração, sempre com motivo. O autor vê a remoção e o motivo no lugar do texto; os outros membros só deixam de ver. Quem removeu fica registrado para a administração, não no Feed.
- **O feed serve ao aprendizado.** Recursos de feed cuja finalidade é disputar atenção ou tempo de permanência não entram.
- **Squad não é encerrado.** Um squad fica inativo quando não há projeto encaminhado ou necessidade momentânea de desenvolvimento, mas nunca é apagado nem encerrado, e o log e o histórico dos membros são preservados. Sem projeto ativo, ele sai do Explorar padrão e aparece no filtro "Inativos" ou por link direto.
- **Um projeto ativo por vez.** O squad tem um projeto ativo, sem exceção, e o projeto pausado continua sendo o projeto do squad. A pessoa pode fazer vários projetos no mesmo squad, um depois do outro.
- **O projeto só encerra cumprido.** Só com os critérios de aceite cumpridos: o capitão pede, e a staff confere ou devolve dizendo o que falta. O capitão não encerra por desistência; se não quer seguir, pede para sair.
- **Pausa não é descarte.** Sem condições de continuar, o projeto fica pausado com motivo. A staff recebe lembretes para reativá-lo. Não existe encerramento sem conclusão nem estado "descartado". O interino mantém o trabalho, mas o pedido de conclusão espera o capitão voltar.
- **Lugar pertence à função.** Todos os projetos têm funções. Aceitar alguém depende de lugar livre na função escolhida; alocar em outra função exige escolha explícita e aviso, nunca uso silencioso de um lugar de outra área.
- **Saída de membro tem confirmação.** O membro confirma que quer sair e tem 24 horas para desfazer. Isso não impõe espera à saída do capitão, que tem regra própria.
- **Quem segue no projeto novo é escolha do capitão.** Ele decide pessoa por pessoa. Quem é levada pode recusar em 3 dias ("Não vou continuar"), e sem resposta continua. Quem não é levada sai com o fim do projeto, sem recusa, recebe um retorno curto e privado do capitão e pode se candidatar ao próximo.
- **Inatividade não é punição.** O capitão é avisado aos 7 dias sem atividade e pode liberar o lugar a partir de 14 dias, contados da última atividade. Contam commits da pessoa no projeto, reviews e comentários dela em PR ou issue; mexer em card do board não conta. A pessoa tem 3 dias para responder à mensagem do capitão, e liberar o lugar exige retorno escrito a ela. A staff ajusta esses números.
- **O capitão sai na hora.** Sair é direito do voluntário, e o squad não pode parar. Não há período de transição: o motivo vai só à staff, e o squad é avisado da saída e de quem assume, sem o motivo. A staff não aprova nem recusa a saída. Assume o subcapitão; sem ele, alguém do squad convidado pelo capitão que sai, que aceita ou recusa; só em último caso a staff aloca um capitão temporário. Num afastamento temporário, o subcapitão assume como interino; sem ele, a staff convida um interino; só se ninguém assumir o projeto pausa.
- **Saída não gera punição automática.** Ao alocar um capitão, a staff vê o histórico dele: projetos que conduziu, quantos concluiu e de quantos saiu antes. A staff pode convidar o capitão de outro squad, que aceita ou recusa; a mudança exige motivo e subcapitão pronto no squad de origem. Separadamente, o capitão que pausou um projeto fica 14 dias sem conduzir outro, prazo ajustável em Regras dos squads.
- **O subcapitão é eleito pelo squad.** A votação abre sozinha 7 dias depois que o capitão assume, com 3 dias de inscrição e 3 de votação, e abre outra quando o subcapitão deixa o papel ou vira capitão. No projeto novo, quem era subcapitão segue no papel, com o mesmo "Não vou continuar" de 3 dias.
- **Participação em squad faz parte da trajetória.** Ela não sai do perfil publicado. Quem não quer aparecer deixa o perfil não publicado e aparece como "Um membro".
- **Vagas exclusivas continuam restritas.** Vaga restrita nunca fica acessível a quem não é membro, e o mural de vagas não agrega vagas de outros sites nem compete por volume. Essa regra não restringe a leitura do Mural da He4rt, a página oficial da comunidade.

Excluído de propósito: ser rede social, ser portal de recrutamento, agregar vagas externas, ter chat próprio ou caixa de entrada unificada de redes, ter streaming próprio ou player de transmissão na v1, emitir certificado ou declaração, ranking de XP, vender curso dentro do Hub, e dar a empresas acesso a perfis e validações sem consentimento.

## Data and Trust

- Todo registro tem origem identificável, e correções preservam o histórico.
- Validações identificam avaliador, competência, evidências e contexto.
- Telas que tratam do mesmo assunto mostram as mesmas informações: competências no registro de validação, na Matriz e no perfil, por exemplo. As áreas vêm da validação, e as demais telas as seguem.
- Informação privada nunca é publicada automaticamente.
- A medição de uso (PostHog e Clarity) existe desde o primeiro dia, com dados pessoais mascarados, campos de texto ocultos na gravação de sessão e aviso de coleta ao membro. O time decidiu integrar as duas ferramentas; o mapa para a engenharia vive em `docs/metricas.md`.
- O tratamento de dados segue a LGPD. O acesso ao Hub é 18+; uma tentativa de cadastro abaixo da idade não cria conta nem conserva os dados informados.

## Brand Commitments

- Nome: **He4rt**, sempre com o número 4. O produto é o **He4rt Hub**; os produtos integrados são a **Basement** e o **Job Finder**.
- Voz: direta, honesta e de comunidade, jovem e profissional ao mesmo tempo, para um público entre 15 e 30 anos preocupado com o próprio futuro. Fala com o membro como colega, não como cliente.
- O lema "da comunidade para a comunidade" é a âncora.
- Vocabulário, na interface e no código: a pessoa é **membro**, o time de projeto é um **squad**, quem o conduz é o **capitão**, o registro de avaliação é uma **validação**, quem a registra é o **validador**, a publicação do feed é uma **publicação**, a insígnia é uma **conquista**, o registro de evolução é a **trajetória** e o que sustenta uma validação é a **evidência**. **Vacancy** designa squad sem capitão, nunca vaga de emprego. Sem sinônimos para esses termos; o membro nunca é chamado de talento, o Hub nunca é chamado de job board e a validação nunca é chamada de certificado, aprovação ou nota. Os nomes Ferramenta de IA e Jobs Academy não são usados.

## Evidence on Hand

- Dados reais podem ser citados sempre com a fonte junto: a comunidade existe desde 2018, o Discord tinha 26.161 membros em agosto de 2026 pelo media kit, e a plataforma tem cerca de 49 mil cadastrados. Os dois números medem bases diferentes e nunca são somados nem usados um pelo outro.
- O funil do Hub é medido em três etapas: conta criada, prática em squad e trabalho validado.
- Membro ativo é quem acessa o Hub diariamente ou passa a usar a plataforma com frequência.
- Dados de pesquisa externa só com a fonte citada.
- Números que mudam (membros, cadastros, vagas) nunca ficam fixos em copy, interface ou documentação.
- Nunca inventar contratação, depoimento, vaga, empresa parceira ou validação. Dado semeado existe só para desenvolvimento.

## Product Principles

1. **O membro é o beneficiário.** Uma funcionalidade se justifica se empurra o membro no percurso de aprender, praticar, ser validado e sair mais preparado.
2. **Trajetória antes de pontuação.** Registro e evidência valem mais que volume de atividade.
3. **Reputação vem de evidência.** Declarações, cursos e métricas não equivalem a competência; a validação feita por pessoas é o diferencial que nenhuma outra plataforma consegue oferecer.
4. **Participação não é competência.** Atividade comunitária gera reconhecimento, nunca acesso.
5. **Reconhecimento sem competição.** Nada estimula disputa por volume ou popularidade.
6. **Sustentabilidade dos voluntários.** A plataforma cabe na disponibilidade de quem valida e conduz squads.
7. **O membro controla a vitrine.** Ele decide o que é público e o que é compartilhado.
8. **Monetização responsável.** Receita é da Basement e do Job Finder; parcerias e sponsors não compram progresso, privilégio ou acesso a dados.
9. **Nem rede social, nem portal de recrutamento.** Nenhuma funcionalidade transforma o Hub em disputa de atenção nem o reduz a intermediário de contratação.
10. **Medir antes de crescer.** Funcionalidade nova entra com evento de medição definido.

## Release Strategy

1. Fundação: identidade, perfil público, trajetória, Feed como diário de aprendizado, Showcase, Mural da He4rt, ajuda, preparação para o squad e medição de uso.
2. Squads e validação.
3. Vagas exclusivas.
4. Reconhecimento: XP e expansão da gamificação. Conquistas manuais da staff já fazem parte do MVP.

O MVP são as etapas 1 e 2. Entregas incompletas dessas etapas estão em `docs/pendencias-mvp.md`; não passam automaticamente para depois do MVP. As etapas futuras estão em `docs/proximos-passos.md`.
