# Inventário da documentação antes da migração para registros

Retrato de `origin/main` no commit `a89bf4f` (2026-12-05 18:08:29, horário de Brasília), tirado em
2026-12-06 antes de qualquer conversão para o modelo de `docs/registros/README.md`. Gerado a partir do
git, sem edição manual. Serve para a conferência final: cada arquivo, seção, decisão, regra e evento
abaixo tem de continuar numa spec (estado atual) ou num registro (histórico).

O texto completo de cada arquivo neste estado fica recuperável com `git show a89bf4f:<caminho>`.

## Arquivos

| Arquivo | Linhas | Blob | Responsável na migração |
| --- | --- | --- | --- |
| `AGENTS.md` | 293 | `f81b405f83` | Não é spec; guia de agentes (Integração) |
| `PRODUCT.md` | 155 | `cdf0d84f22` | Documentação MVP (integração) |
| `PRODUCT_METRICS.md` | 188 | `8e2278cd0c` | Integração (parte geral) + cada orb nos próprios eventos |
| `README.md` | 88 | `02d131b5fc` | Documentação MVP (integração) |
| `docs/achievements/entities.md` | 127 | `db421f268d` | Documentação MVP (integração) |
| `docs/achievements/spec.md` | 269 | `398c241381` | Documentação MVP (integração) |
| `docs/achievements/validation.md` | 97 | `f4682e8446` | Documentação MVP (integração) |
| `docs/competencias.md` | 240 | `1f2ff88c76` | Matriz do Usuário |
| `docs/denuncias-e-pedidos.md` | 204 | `efd3f4fdbe` | Squads |
| `docs/design-system/README.md` | 82 | `7fc86a01f3` | Documentação MVP (integração) |
| `docs/design-system/components/Avatar.md` | 3 | `c0cb222531` | Documentação MVP (integração) |
| `docs/design-system/components/Avatar.preview.html` | 15 | `0eebd0c353` | Documentação MVP (integração) |
| `docs/design-system/components/Button.md` | 5 | `9b4b42301e` | Documentação MVP (integração) |
| `docs/design-system/components/Button.preview.html` | 15 | `14e393bae1` | Documentação MVP (integração) |
| `docs/design-system/components/Callout.md` | 5 | `fac29fe0d5` | Documentação MVP (integração) |
| `docs/design-system/components/Callout.preview.html` | 15 | `22d9295479` | Documentação MVP (integração) |
| `docs/design-system/components/Card.md` | 7 | `a307d0e5b1` | Documentação MVP (integração) |
| `docs/design-system/components/Card.preview.html` | 15 | `5eacc60357` | Documentação MVP (integração) |
| `docs/design-system/components/Cover.preview.html` | 45 | `59baecd8d6` | Documentação MVP (integração) |
| `docs/design-system/components/SidebarNav.md` | 9 | `6d2edb1fbf` | Documentação MVP (integração) |
| `docs/design-system/components/SidebarNav.preview.html` | 15 | `46cdaa8545` | Documentação MVP (integração) |
| `docs/design-system/components/StatusChip.md` | 5 | `a2513e176e` | Documentação MVP (integração) |
| `docs/design-system/components/StatusChip.preview.html` | 15 | `96cd512d3f` | Documentação MVP (integração) |
| `docs/design-system/components/Tabs.md` | 3 | `3bcaa936b5` | Documentação MVP (integração) |
| `docs/design-system/components/Tabs.preview.html` | 15 | `c6da3fec4e` | Documentação MVP (integração) |
| `docs/design-system/components/TextField.md` | 5 | `1adf1502a0` | Documentação MVP (integração) |
| `docs/design-system/components/TextField.preview.html` | 15 | `24dbda0b69` | Documentação MVP (integração) |
| `docs/design-system/components/TrailLog.md` | 5 | `a7feb7f5b5` | Documentação MVP (integração) |
| `docs/design-system/components/TrailLog.preview.html` | 15 | `3f22bb4c5c` | Documentação MVP (integração) |
| `docs/design-system/components/help-popover.md` | 9 | `b0cf8be607` | Documentação MVP (integração) |
| `docs/design-system/estados.md` | 70 | `88df66cc6b` | Documentação MVP (integração) |
| `docs/feed.md` | 333 | `fa0fb35d25` | Feed da comunidade |
| `docs/identidade-e-perfil.md` | 482 | `a53ab4e20f` | Squads |
| `docs/integracoes.md` | 304 | `4d02a65224` | Backend relacional com autenticação |
| `docs/landing.md` | 159 | `5a786feae3` | Documentação MVP (integração) |
| `docs/metricas.md` | 481 | `5a598264b3` | Integração (parte geral) + cada orb nos próprios eventos |
| `docs/mural.md` | 270 | `229ea8c1e4` | Mural de comunicados |
| `docs/notificacoes-e-ajuda.md` | 197 | `b7e1183c50` | 7K - Validadores |
| `docs/pendencias-mvp.md` | 97 | `a851dcd94a` | Documentação MVP (integração) |
| `docs/privacidade.md` | 264 | `e3da8d3c02` | Backend relacional com autenticação |
| `docs/proximos-passos.md` | 51 | `8c91ff047e` | Documentação MVP (integração) |
| `docs/showcase.md` | 369 | `f5fae3d2c0` | Showcase |
| `docs/squads.md` | 1207 | `43855b8fcc` | Squads |
| `docs/staff.md` | 348 | `6d0d22e5e8` | Squads |
| `docs/templates/pull_request_template.md` | 29 | `394c9f11b4` | Não é spec; template de repositório (Integração) |
| `docs/templates/workflows/quem-fez-o-que.yml` | 52 | `64770e5721` | Não é spec; template de repositório (Integração) |
| `docs/validation.md` | 774 | `c49ac1ba9b` | 7K - Validadores |

Fora da main, a branch `origin/docs/decisions` tem ADRs que nunca entraram na main
(`docs/decisions/0001` a `0004` e `README.md`). Não fazem parte deste inventário; ver o registro
`docs` de hoje sobre elas.

## `AGENTS.md`

Seções (itens de lista, linhas de tabela):

- He4rt Hub (protótipo mockado) (0 itens, 4 linhas)
  - Comandos
  - Backend (`server/`) (7 itens, 0 linhas)
  - Estrutura
    - Grupos e features (5 itens, 12 linhas)
    - Fronteiras (5 itens, 0 linhas)
  - Convenções de código (6 itens, 0 linhas)
    - Renderização (5 itens, 0 linhas)
  - Componentes (`src/components/ui`) (6 itens, 0 linhas)
  - Estilo (9 itens, 0 linhas)
  - Layout estável (8 itens, 0 linhas)
  - Mocks (5 itens, 0 linhas)
    - Ações mockadas = controllers (7 itens, 0 linhas)
  - Sidebar de debug
  - Antes de concluir (4 itens, 0 linhas)
  - Commits

## `PRODUCT.md`

Seções (itens de lista, linhas de tabela):

- Product
  - Platform
  - Users
  - Product Purpose
  - Positioning (5 itens, 0 linhas)
  - Operating Context (8 itens, 0 linhas)
  - Capabilities and Constraints (51 itens, 0 linhas)
  - Data and Trust (6 itens, 0 linhas)
  - Brand Commitments (4 itens, 0 linhas)
  - Evidence on Hand (6 itens, 0 linhas)
  - Product Principles (10 itens, 0 linhas)
  - Release Strategy (4 itens, 0 linhas)

Itens em "Capabilities and Constraints":

- **Perfil:** dados pessoais, áreas, stacks, experiência, redes vinculadas, histórico e validações que o membro escolheu publicar.
- **Trajetória:** cinco tipos de registro: conhecimento declarado, aprendizagem registrada (inclusive cursos vindos da Basement), experiência registrada, competên…
- **Competências:** por área e nível de domínio, sem senioridade geral; estrutura comum, critérios próprios de cada competência. A Matriz de competências (autoava…
- **Preparação para o squad:** antes de entrar em um squad o membro monta o perfil, registra a trajetória e tem acesso ao material que cobre o teste de entrada.
- **Squads:** times de projeto colaborativo em repositórios da organização He4rt no GitHub, conduzidos por um capitão. Cada projeto nasce no Hub com objetivo, cri…
- **Validação:** registro da avaliação do trabalho individual, feito por validador habilitado na área da competência e sem ligação com o membro (nunca alguém que …
- **Histórico de participação:** projetos, responsabilidades, entregas, contribuições técnicas e não técnicas e validações. A participação em squad aparece sempre…
- **Log do squad:** registro permanente do que cada squad fez, projeto a projeto, que serve de referência e de currículo para os membros.
- **Vagas exclusivas (etapa 3, depois do MVP):** mural curado de vagas por tempo determinado, visível a membros que tenham participado de squad ou recebido valida…
- **Mural da He4rt (POC):** página oficial de novidades, comunicados, candidaturas de projetos e eventos, aberta também a visitantes. A staff publica como He4rt D…
- **Feed:** publicações de aprendizado e divulgação de projetos pessoais. No diário, o membro registra o que aprendeu e como aplicou. Uma enquete mensal ("Como vo…
- **Showcase:** apresentação de projetos para receber retornos da comunidade, com contribuição do autor identificada, regras de convivência, edição e exclusão pel…
- **Reconhecimento:** a staff pode criar, conceder e controlar conquistas manuais no MVP, com tela própria e origem identificada. XP e a expansão da gamificação f…
- **Notificações:** sino na barra lateral, painel lateral com até três recentes e página com todas, filtros Todas/Não lidas/Validação. Inclui convites de capitão …
- **Ajuda:** central por tópicos, com imagens e cópia em Markdown. Links de ajuda levam à pergunta relevante; "Ainda com dúvida?" envia uma mensagem à staff.
- **Administração:** moderação, canal de denúncias e pedidos, usuários, squads, validadores e conquistas manuais. Excluir uma conta exige aviso explícito de que a…
- **Validação não é certificado.** Não é nota, aprovação ou selo: é registro de evidência, com avaliador identificado e conflito de interesse declarado, e só é re…
- **Evidência insuficiente não é o estágio "Validado".** O registro e o retorno são preservados, mas não contam como competência validada na jornada.
- **O capitão não valida o próprio squad.** Ele registra o contexto; quem valida nunca é do squad nem trabalhou com o membro.
- **A validação é da pessoa, não do squad.** Todo histórico distingue o que foi o membro do que foi o time.
- **Validação é privada por padrão.** Só aparece no perfil público quando o membro escolhe publicar, uma a uma e sempre inteira. Cargo, empresa e certificações do…
- **A validação tem escopo de projeto.** Ela fala do trabalho entregue naquele projeto, naquela competência. Não avalia a pessoa como profissional, não é indicaçã…
- **Quem valida não ganha com a contratação de quem validou.** Se houver retribuição ao validador, é pela validação feita, nunca pelo emprego de quem foi avaliado…
- **Validador é habilitado pela administração.** Quem quer validar declara sua especialização, uma área principal e uma secundária opcional, conta por que quer va…
- **O validador tem limite.** Cada validador tem uma janela de 3 validações abertas ao mesmo tempo. O que excede entra em uma fila única e é distribuído automatic…
- **Uma validação por entrega e área.** Para pedir de novo, é preciso uma entrega nova ou um PR que mostre a melhoria. A pessoa pode pedir a própria validação.
- **A indicação do capitão é um convite com aceite.** O capitão pergunta à pessoa ("Quero te indicar para validação em Front-end. Topa?") e o pedido só vai ao val…
- **Projeto de squad é da comunidade, o mérito é de quem fez.** Repositórios ficam sob a organização He4rt, e todos os membros que contribuíram são creditados no …
- **Conquista não nasce de recusa.** O Hub não cria conquista ligada a uma recusa, nem visível só para a pessoa.
- **Denúncia tem canal próprio.** Quem vê é um grupo pequeno designado da staff, de 2 ou 3 pessoas; o capitão nunca vê. A primeira resposta ("recebemos e estamos …
- **Acesso a vaga vem de evidência.** O piso é ter participado de squad ou ter validação registrada; XP, tempo de comunidade e conquistas nunca são requisito.
- **XP é reconhecimento, não competência.** Não libera acesso, não aparece em ranking e não é calculado por mensagem, voz ou presença.
- **Nada sai da comunidade sem consentimento.** Perfil, histórico e validações só vão para uma empresa com consentimento ativo do membro, revogável para tudo que …
- **Sair para o mercado é sucesso.** Nenhuma funcionalidade existe para reter o membro.
- **O que a plataforma apura, o membro não edita.** Métricas, progresso, validações e conquistas não se alteram à mão.
- **Nada contorna a moderação.** Conteúdo ofensivo é barrado, moderação automática apoia a manual, e não existe rota alternativa de publicação.
- **Remoção pela staff tem motivo.** A staff remove publicação ou comentário do Feed, no painel de administração, sempre com motivo. O autor vê a remoção e o moti…
- **O feed serve ao aprendizado.** Recursos de feed cuja finalidade é disputar atenção ou tempo de permanência não entram.
- **Squad não é encerrado.** Um squad fica inativo quando não há projeto encaminhado ou necessidade momentânea de desenvolvimento, mas nunca é apagado nem encerra…
- **Um projeto ativo por vez.** O squad tem um projeto ativo, sem exceção, e o projeto pausado continua sendo o projeto do squad. A pessoa pode fazer vários proje…
- **O projeto só encerra cumprido.** Só com os critérios de aceite cumpridos: o capitão pede, e a staff confere ou devolve dizendo o que falta. O capitão não ence…
- **Pausa não é descarte.** Sem condições de continuar, o projeto fica pausado com motivo. A staff recebe lembretes para reativá-lo. Não existe encerramento sem c…
- **Lugar pertence à função.** Todos os projetos têm funções. Aceitar alguém depende de lugar livre na função escolhida; alocar em outra função exige escolha expl…
- **Saída de membro tem confirmação.** O membro confirma que quer sair e tem 24 horas para desfazer. Isso não impõe espera à saída do capitão, que tem regra própr…
- **Quem segue no projeto novo é escolha do capitão.** Ele decide pessoa por pessoa. Quem é levada pode recusar em 3 dias ("Não vou continuar"), e sem resposta co…
- **Inatividade não é punição.** O capitão é avisado aos 7 dias sem atividade e pode liberar o lugar a partir de 14 dias, contados da última atividade. Contam com…
- **O capitão sai na hora.** Sair é direito do voluntário, e o squad não pode parar. Não há período de transição: o motivo vai só à staff, e o squad é avisado da …
- **Saída não gera punição automática.** Ao alocar um capitão, a staff vê o histórico dele: projetos que conduziu, quantos concluiu e de quantos saiu antes. A sta…
- **O subcapitão é eleito pelo squad.** A votação abre sozinha 7 dias depois que o capitão assume, com 3 dias de inscrição e 3 de votação, e abre outra quando o s…
- **Participação em squad faz parte da trajetória.** Ela não sai do perfil publicado. Quem não quer aparecer deixa o perfil não publicado e aparece como "Um membr…
- **Vagas exclusivas continuam restritas.** Vaga restrita nunca fica acessível a quem não é membro, e o mural de vagas não agrega vagas de outros sites nem compet…

Itens em "Product Principles":

- **O membro é o beneficiário.** Uma funcionalidade se justifica se empurra o membro no percurso de aprender, praticar, ser validado e sair mais preparado.
- **Trajetória antes de pontuação.** Registro e evidência valem mais que volume de atividade.
- **Reputação vem de evidência.** Declarações, cursos e métricas não equivalem a competência; a validação feita por pessoas é o diferencial que nenhuma outra plat…
- **Participação não é competência.** Atividade comunitária gera reconhecimento, nunca acesso.
- **Reconhecimento sem competição.** Nada estimula disputa por volume ou popularidade.
- **Sustentabilidade dos voluntários.** A plataforma cabe na disponibilidade de quem valida e conduz squads.
- **O membro controla a vitrine.** Ele decide o que é público e o que é compartilhado.
- **Monetização responsável.** Receita é da Basement e do Job Finder; parcerias e sponsors não compram progresso, privilégio ou acesso a dados.
- **Nem rede social, nem portal de recrutamento.** Nenhuma funcionalidade transforma o Hub em disputa de atenção nem o reduz a intermediário de contratação.
- **Medir antes de crescer.** Funcionalidade nova entra com evento de medição definido.

## `PRODUCT_METRICS.md`

Seções (itens de lista, linhas de tabela):

- Product Metrics
  - Purpose
  - North Star (3 itens, 0 linhas)
  - Funnel (0 itens, 6 linhas)
  - Engagement (5 itens, 0 linhas)
  - Validation Operations (6 itens, 0 linhas)
  - Opportunities (4 itens, 0 linhas)
  - XP and Achievements (2 itens, 7 linhas)
  - Usability (4 itens, 0 linhas)
  - Core Events (0 itens, 94 linhas)
  - Data Rules (7 itens, 0 linhas)

Itens em "Data Rules":

- Números que mudam nunca ficam fixos em copy ou interface.
- Cadastros da plataforma e membros do Discord nunca são somados.
- Métrica apurada pela plataforma não é editada à mão.
- A resposta da enquete do objetivo é só da pessoa: não entra em propriedade de evento, e a staff vê só números agregados.
- O Hub exige 18+. Tentativa de cadastro abaixo da idade não conserva data de nascimento nem outros dados pessoais no evento ou em gravação de sessão.
- Motivo de saída do capitão, texto de denúncia, provas, retorno privado de validação e texto de ajuda não entram nas propriedades de evento nem na gravação de se…
- Revisão das hipóteses v0: 60 dias após o lançamento de cada etapa do roadmap.

## `README.md`

Seções (itens de lista, linhas de tabela):

- He4rt Hub (protótipo mockado) (3 itens, 0 linhas)
  - Persistência e recuperação
  - GitHub: login e integração são configurações separadas (7 itens, 0 linhas)
  - Recuperação de senha e confirmação de e-mail
  - Verificação

## `docs/achievements/entities.md`

Seções (itens de lista, linhas de tabela):

- Conquistas: entidades do mock
  - Catálogo: `AchievementDefinition`
  - Conquista do membro: `MemberAchievement`
  - Estágio: derivado, sem tabela
  - Ações mockadas (0 itens, 4 linhas)
  - Eventos
  - Seed (0 itens, 3 linhas)

## `docs/achievements/spec.md`

Seções (itens de lista, linhas de tabela):

- Conquistas: spec
  - Princípios (6 itens, 0 linhas)
  - Estágios da jornada (2 itens, 6 linhas)
  - Catálogo (6 itens, 0 linhas)
    - 1. Chegada e identidade (`arrival`) (0 itens, 10 linhas)
    - 2. Trajetória (`trajectory`) (0 itens, 15 linhas)
    - 3. Diário (`diary`) (0 itens, 11 linhas)
    - 4. Preparação e teste de entrada (`entry-test`) (0 itens, 5 linhas)
    - 5. Squads (`squads`) (0 itens, 21 linhas)
    - 6. Validação recebida (`validation`) (0 itens, 9 linhas)
    - 7. Contribuição para a comunidade (`community`) (0 itens, 10 linhas)
    - 8. Tempo de casa (`tenure`) (0 itens, 6 linhas)
    - 9. Basement, Job Finder e mercado (`market`) (0 itens, 4 linhas)
    - 10. Concedidas pela administração (`manual`) (0 itens, 3 linhas)
    - O que nunca vira conquista (7 itens, 0 linhas)
  - Perfil
    - O que o visitante vê (4 itens, 0 linhas)
    - O que o dono vê, além disso (2 itens, 0 linhas)
    - Modelos em teste no protótipo (0 itens, 4 linhas)
  - Acesso à área de vagas
  - Medição
  - Perguntas em aberto (9 itens, 0 linhas)

Itens em "Perguntas em aberto":

- Critério do mural: A, B ou C.
- "Participou de squad" é entrar ou ter entrega aceita.
- Resolvido: evidência insuficiente não conta para o estágio "Validado".
- Qual modelo de perfil fica, ou se fica uma combinação.
- XP fica para depois do MVP; sua exibição será definida nessa etapa.
- Resolvido: só a staff cria e concede conquistas manuais, com tela de gestão. Limites adicionais não foram definidos.
- Resolvido: "He4rt antes do Hub" usa o histórico de contribuições antigas, sem depender da existência de contas antigas.
- As conquistas 49 (`returned-and-accepted`) e 71 (`feedback-worked`) são privadas e ligadas a uma
- A conquista 74 (`no-training-wheels`) depende da revisão das primeiras validações, que deixou de

## `docs/achievements/validation.md`

Seções (itens de lista, linhas de tabela):

- Conquistas: como são apuradas
  - Quem concede (0 itens, 4 linhas)
  - Regras gerais (6 itens, 0 linhas)
  - Visibilidade (0 itens, 6 linhas)
  - Erros esperados (`MockError`) (0 itens, 9 linhas)
  - Revogação (3 itens, 0 linhas)
  - Estágio da jornada (5 itens, 0 linhas)
  - Regras derivadas que pedem cuidado (0 itens, 8 linhas)
  - Ações de debug no protótipo (3 itens, 0 linhas)

Itens em "Regras gerais":

- **Idempotente.** Cada conquista existe no máximo uma vez por membro (`userId` + `key`). Reavaliar um
- **Sobre o registro, não sobre a contagem.** A regra lê os registros apurados (entregas, validações,
- **Fica para sempre.** Excluir a publicação de origem, despublicar uma validação ou sair do squad não
- **Data do fato.** `unlockedAt` é a data do evento que cumpriu a regra, não a data em que o job rodou.
- **Sem XP manual.** Conquista concedida pela administração nunca gera XP.
- **Sem acesso.** Nenhuma regra de acesso (mural, vagas) lê `MemberAchievement`. Ela lê os registros de

Itens em "Regras derivadas que pedem cuidado":

- Conquista | Armadilha
- `three-months-trajectory`, `six-months-diary`, `three-months-squad`, `six-months-practice` | Contar meses seguidos vira streak
- `thirty-days-squad` | Contar dias desde a entrada premia quem entrou e sumiu
- `one-year-evidence` | Usar a data de cadastro
- `one-month-hub`, `six-months-hub`, `one-year-hub` | `createdAt` inclui contas de outros produtos
- `code-review` | Revisão de fachada
- `returned-and-accepted` | Revelam uma recusa
- `seven-posts` | Publicações excluídas

## `docs/competencias.md`

Seções (itens de lista, linhas de tabela):

- Competências e Matriz
  - Resumo (5 itens, 0 linhas)
  - Decisões (0 itens, 12 linhas)
  - Competências declaradas (4 itens, 5 linhas)
  - Matriz
    - Áreas e níveis (0 itens, 11 linhas)
    - Fluxo (4 itens, 0 linhas)
    - Meta e prioridades (5 itens, 0 linhas)
    - Grau de força
    - Reavaliação e próximo nível (4 itens, 0 linhas)
  - Rotas e ações (0 itens, 8 linhas)
    - Eventos de medição (0 itens, 4 linhas)
  - Quem vê o quê (0 itens, 4 linhas)
  - Estados e erros esperados (7 itens, 0 linhas)
  - Ações de debug
  - Em aberto (11 itens, 0 linhas)
  - Ainda não implementado (5 itens, 0 linhas)

Itens em "Decisões":

- Tema | Decisão
- Autoavaliação, não validação | A Matriz declara onde o membro está. "A validação vem depois, com entregas reais"
- Privacidade da Matriz | Só o membro lê. Não aparece no perfil público
- Uma área por matriz | O membro escolhe a área em que trabalha ou estuda. Dá para trocar
- Escala | Nível de 1 a 10 por habilidade, com um texto de apoio para cada nível
- Meta em 6 meses | A meta fica entre o nível de hoje e 10. Nunca abaixo do nível de hoje
- Prioridades | Até 3 habilidades técnicas e até 3 interpessoais crescem; as outras mantêm o nível de hoje
- Reavaliação | O membro escolhe em quanto tempo avalia de novo. Sem escolha, 6 meses
- Grau de força de um grupo | Cinco graus, lidos da média das notas. Nenhum grau diz que o membro é ruim
- Competência declarada | Registro da trajetória, privado por padrão, com data e nível declarado
- Evidência e validação | Competência declarada não vira demonstrada nem validada sozinha
- Enquete mensal do objetivo | Substitui a pergunta obrigatória do diário. Card, histórico e modelo têm código parcial, pendente do MVP; não depende de decidir um…

Itens em "Em aberto":

- **Senioridade.** O `PRODUCT.md` diz "sem senioridade geral". A Matriz pede o nível na área (Júnior 1 a
- **Áreas.** A Matriz tem 4 áreas, o perfil tem 8 e a validação tem Front-end, Back-end e Mobile. Só
- **Áreas além do foco da v1.** O `PRODUCT.md` diz que na v1 o foco é desenvolvimento e que QA entra nas
- **Matriz e Competências.** Se a Matriz substitui as competências declaradas, se liga a elas ou fica
- **Baixar o nível na reavaliação.** A meta só pode ficar no nível de hoje ou acima, e é o que o código
- **Nomes dos graus de força.** Em formação, Em evolução, Bom, Forte e Muito forte. Falta a aprovação.
- **XP e conquistas da Matriz.** Hoje a Matriz não gera XP nem conquista. Falta dizer se vai gerar e se
- **Lembrete de reavaliação.** Hoje não há aviso quando a data chega. A ideia de usar o sino é só ideia.
- **Matriz para a staff.** A API manda todas as matrizes à sessão da staff, e nenhuma tela as mostra. O
- **Trabalho local da Matriz.** Em 04/12 o levantamento de lacunas perguntou se o trabalho local da Matriz
- **Evento `skill_matrix_completed`.** O `PRODUCT_METRICS.md` diz que ele leva o nível de hoje e a meta. O

## `docs/denuncias-e-pedidos.md`

Seções (itens de lista, linhas de tabela):

- Denúncias e pedidos (2 itens, 0 linhas)
  - Resumo (6 itens, 0 linhas)
  - Decisões (0 itens, 13 linhas)
  - Regras
    - Pedidos: a fila (11 itens, 4 linhas)
    - Canal de denúncias (Decidido em 04/12, ainda não implementado) (7 itens, 0 linhas)
  - Rotas e ações (0 itens, 10 linhas)
  - Quem vê o quê (0 itens, 7 linhas)
  - Estados e erros esperados (0 itens, 10 linhas)
  - Eventos de métrica (0 itens, 8 linhas)
  - Ações de debug (0 itens, 2 linhas)
  - Ainda não implementado (5 itens, 0 linhas)
  - Em aberto (12 itens, 0 linhas)

Itens em "Decisões":

- Tema | Decisão
- Fila única | As decisões que esperam a staff ficam numa fila, **Pedidos**, as mais antigas primeiro
- Prazo da staff | 3 dias, ajustável na tela de Regras dos squads (`staff_request_days`). Passado o prazo, a linha mostra "Venceu em"
- Prazo sem resposta | Nada é aprovado sozinho. O pedido fica em destaque na fila, com alerta
- Revisão do projeto do capitão | O capitão cria o projeto como rascunho. A staff aprova com um checklist antes de abrir as candidaturas. O projeto criado pela st…
- Encerrar o projeto | O capitão pede. A staff confere ou devolve dizendo o que falta. Sai a regra de "pedir de novo em 7 dias"
- Canal de denúncias | Grupo pequeno designado da staff (2 ou 3 pessoas)
- Quem não vê | O capitão nunca vê as denúncias
- Primeira resposta | "Recebemos e estamos olhando" em até 3 dias. A decisão final não tem prazo fixo
- Anonimato | Anônima para a pessoa denunciada. A staff sabe quem denunciou. A denúncia precisa de provas
- O que a pessoa denunciada recebe | A decisão, os fatos e a chance de recorrer, sem prova que identifique quem denunciou
- O que quem denunciou recebe | O status e se houve medida ou não, sem detalhe da medida
- Remoção no Feed | A staff remove publicação ou comentário sempre com motivo. Hoje isso não nasce de denúncia

Itens em "Canal de denúncias (Decidido em 04/12, ainda não implementado)":

- Quem vê: um grupo pequeno designado da staff, de duas ou três pessoas. O capitão nunca vê.
- A primeira resposta ("recebemos e estamos olhando") sai em até 3 dias. A decisão final não tem prazo
- A denúncia é anônima para a pessoa denunciada. A staff sabe quem denunciou. A denúncia precisa de
- A pessoa denunciada recebe a decisão, os fatos e a chance de recorrer. Não recebe prova que
- Quem denunciou recebe o status e se houve medida ou não, sem o detalhe da medida.
- Remoção manual pela staff de publicação e comentário do Feed, com motivo (`feed.md`). Parte da staff,
- O Showcase manda o que escapa do aviso "para denúncia ou para a staff", mas não tem botão nem fila

Itens em "Em aberto":

- **Quem entra no grupo designado**, como a pessoa é escolhida e se muda. O time disse "2 ou 3".
- **Onde a denúncia aparece.** Se numa aba de Pedidos ou numa tela à parte. O time decidiu quem vê,
- **Como se denuncia**: o motivo, o que conta como prova, o tamanho do texto e o que se denuncia
- **Recurso.** Falta dizer quem analisa o recurso da pessoa denunciada e em quanto tempo.
- **"Ainda com dúvida?".** Ideia da Dandan de 04/12, não é regra: a central de ajuda terminaria
- **Prazo de 3 dias das denúncias.** Se é a mesma regra "Prazo da staff" de Pedidos ou outra.
- **Sem resposta no prazo da revisão do projeto.** A regra diz que o pedido fica em destaque, e o
- **O projeto descartado.** O estado "descartado" contradiz "o projeto só encerra concluído". Falta a
- **Moderação além do Feed.** O código só tem remoção manual do Feed. Showcase e Fórum não têm.
- **A fila mistura só pedidos de squad.** O nome "Pedidos" fica no menu de Squads. Um tipo que não é
- **O prazo vencido não muda nada** além do aviso na linha.
- **Os eventos acima não estão no `PRODUCT_METRICS.md`.**

## `docs/design-system/README.md`

Seções (itens de lista, linhas de tabela):

- He4rt Hub
  - Princípios visuais (5 itens, 0 linhas)
  - Cor (9 itens, 0 linhas)
  - Tipografia (4 itens, 0 linhas)
  - Layout (3 itens, 0 linhas)
  - Sidebar (0 itens, 6 linhas)
  - O que o Hub não faz (anti-padrões) (9 itens, 0 linhas)
  - Forma e movimento (3 itens, 0 linhas)
  - Iconografia
  - Vocabulário na interface
  - Voz

## `docs/design-system/components/Avatar.md`

Seções (itens de lista, linhas de tabela):

- Avatar

## `docs/design-system/components/Button.md`

Seções (itens de lista, linhas de tabela):

- Button

## `docs/design-system/components/Callout.md`

Seções (itens de lista, linhas de tabela):

- Callout

## `docs/design-system/components/Card.md`

Seções (itens de lista, linhas de tabela):

- Card

## `docs/design-system/components/SidebarNav.md`

Seções (itens de lista, linhas de tabela):

- SidebarNav

## `docs/design-system/components/StatusChip.md`

Seções (itens de lista, linhas de tabela):

- StatusChip

## `docs/design-system/components/Tabs.md`

Seções (itens de lista, linhas de tabela):

- Tabs

## `docs/design-system/components/TextField.md`

Seções (itens de lista, linhas de tabela):

- TextField

## `docs/design-system/components/TrailLog.md`

Seções (itens de lista, linhas de tabela):

- TrailLog

## `docs/design-system/components/help-popover.md`

Seções (itens de lista, linhas de tabela):

- HelpPopover (5 itens, 0 linhas)

## `docs/design-system/estados.md`

Seções (itens de lista, linhas de tabela):

- Estados e chips (3 itens, 59 linhas)

## `docs/feed.md`

Seções (itens de lista, linhas de tabela):

- Feed
  - Resumo (7 itens, 0 linhas)
  - Decisões (0 itens, 13 linhas)
  - Regras
    - Publicação de aprendizado (6 itens, 6 linhas)
    - Projeto pessoal (11 itens, 0 linhas)
    - Onde a publicação aparece (2 itens, 4 linhas)
    - Edição e exclusão (4 itens, 0 linhas)
    - Reações (4 itens, 0 linhas)
    - Comentários (6 itens, 0 linhas)
    - Salvos (`/app/saved`) (4 itens, 0 linhas)
    - Trilhas (3 itens, 0 linhas)
    - Busca, filtro e paginação (3 itens, 0 linhas)
    - O que mais aparece no Feed (4 itens, 0 linhas)
    - Moderação (7 itens, 0 linhas)
  - Rotas e ações (0 itens, 27 linhas)
  - Quem vê o quê (0 itens, 10 linhas)
  - Estados e erros esperados (0 itens, 15 linhas)
  - Eventos de métrica (0 itens, 22 linhas)
  - Ações de debug (0 itens, 6 linhas)
  - Ainda não implementado (4 itens, 0 linhas)
  - Em aberto (9 itens, 0 linhas)

Itens em "Decisões":

- Tema | Decisão
- Finalidade | O Feed serve ao aprendizado. Recurso que disputa atenção ou tempo de permanência não entra
- Ordem | Mais novo primeiro, sem ordem por reação, ranking ou popularidade
- Resposta sobre o objetivo | É só do autor. Ninguém mais a vê
- Enquete mensal | Substitui a pergunta obrigatória "quanto isso aproximou você do objetivo". A resposta é só da pessoa e a staff vê só números agregados, sem nom…
- GitHub | Não é exigido para entrar no Hub nem usar o diário. Publicar prévia de repositório continua exigindo o vínculo da conta que é fonte dele
- Projeto pessoal | Vem da conta do GitHub vinculada. Não é entrega de squad nem competência validada e não gera XP de diário
- Perfil público | Só aparece lá o que o autor escolhe mostrar
- Contagem de reações | O autor escolhe se os outros veem. O padrão é ocultar. O autor sempre vê
- Salvos | Lista privada. O autor da publicação não é avisado
- Remoção pela staff | Sempre com motivo. O autor vê a remoção e o motivo no lugar do texto. Os outros só deixam de ver. Quem removeu fica só para a administração
- Moderação | Conteúdo ofensivo é barrado. Moderação automática apoia a manual. Não há rota alternativa de publicação
- Showcase no Feed | Caixa opcional ao publicar. O Feed mostra um card com link, sem reações nem comentários

Itens em "Em aberto":

- **Enquete mensal.** O time não definiu a escala (a sugestão é "Começando", "Avançando", "Perto",
- **A API entrega `objectiveProgress`.** A tela só mostra a resposta ao autor, mas o estado que a API
- **Publicação só no perfil público.** A lista de moderação só traz publicações compartilhadas no Feed.
- **Projeto pessoal sem GitHub no onboarding.** Com o GitHub opcional, falta dizer quando a pessoa o
- **Métrica do diário.** O `PRODUCT_METRICS.md` não diz se uma publicação privada conta como
- **Eventos fora do `PRODUCT_METRICS.md`.** Treze eventos do Feed existem no código e não estão no
- **Moderação além do Feed.** O código só tem remoção manual para o Feed.
- **Remanescentes do Fórum.** `/app/discussions` e links antigos continuam no código. O domínio
- **`learningId`.** O campo liga a publicação a um registro da trajetória, mas nenhuma tela o preenche.

## `docs/identidade-e-perfil.md`

Seções (itens de lista, linhas de tabela):

- Identidade e perfil (3 itens, 0 linhas)
  - Resumo (6 itens, 0 linhas)
  - Decisões (0 itens, 12 linhas)
  - Cadastro (6 itens, 8 linhas)
  - Login (7 itens, 4 linhas)
  - Onboarding (8 itens, 5 linhas)
  - Idade mínima (3 itens, 0 linhas)
  - Termos e aviso de coleta (5 itens, 0 linhas)
  - Perfil
    - Aba Perfil (7 itens, 6 linhas)
    - Aba Publicação (4 itens, 0 linhas)
  - Trajetória (9 itens, 6 linhas)
  - Perfil público (8 itens, 4 linhas)
  - Conquistas e jornada (5 itens, 0 linhas)
  - Rotas e ações
    - Telas (0 itens, 8 linhas)
    - Ações (0 itens, 24 linhas)
    - Eventos de medição
  - Quem vê o quê (0 itens, 8 linhas)
  - Estados e erros esperados (7 itens, 0 linhas)
  - Ações de debug
  - Em aberto (13 itens, 0 linhas)
  - Ainda não implementado (8 itens, 0 linhas)

Itens em "Decisões":

- Tema | Decisão
- Idade mínima | 18 anos, conferida no cadastro. Abaixo disso, não cria conta e não guarda nada
- Termos e aviso de coleta | Um só aceite no cadastro, com os dois textos linkados
- GitHub | Só é exigido para entrar em squad, se candidatar e pedir validação. Para entrar no Hub e usar Feed e Mural, não. Implementado: o onboarding não pede o …
- Perfil | Nasce privado. O membro publica
- Visibilidade dos registros | Três níveis por registro: privado, comunidade (membros logados) e público. O formulário começa em privado
- Projeto de squad no perfil | A participação em squad faz parte da trajetória e não sai do perfil. Sai a opção de esconder. Quem não quer aparecer deixa o perfil…
- "Aberta a oportunidades" | O selo público fica fora do MVP e será decidido depois. Hoje só a staff vê a opção, e ela não aparece no perfil
- Conquistas de recusa | "Segunda tentativa" e "Voltei mais forte" não existem. O Hub não cria conquista ligada a uma recusa. Já saíram do código
- Enquete mensal do objetivo | Substitui a pergunta obrigatória "quanto isso aproximou você do objetivo" no Feed. A resposta é só da pessoa e a staff vê só número…
- O que a plataforma apura | Métricas, progresso, validações e conquistas não se editam à mão
- Conquista e acesso | Conquista e XP são reconhecimento. Nada libera acesso

Itens em "Em aberto":

- **Limite por IP e troca de senha.** O limite aprovado é 5 senhas erradas e 15 minutos, implementado
- **Confirmação de e-mail sem tela.** A ação e a rota existem e nenhuma tela as chama. Falta decidir onde
- **Excluir conta: o que acontece com as validações.** O Hub já deixa o membro excluir a própria conta
- **Termos novos.** Os termos dizem que o membro precisa aceitar uma nova versão para continuar. O código
- **"Um membro".** A decisão de 04/12 diz que quem não quer aparecer deixa o perfil não publicado e
- **Completude e squad.** O cartão "Complete seu perfil" diz que Áreas, Linguagens, GitHub e Sobre são
- **Senioridade.** O onboarding pergunta o ponto de partida (Estou começando a Sênior) e a Matriz pede
- **Ponto de partida para o capitão.** O onboarding e o Perfil dizem que o capitão vê o ponto de partida ao
- **Usuário.** O código não permite trocar o usuário, que é o link do perfil. Sem decisão sobre troca.
- **Origem da conta.** O Hub guarda a origem como um campo. Sem decisão sobre quem é a fonte oficial
- **XP.** Depois do MVP. A tabela de `PRODUCT_METRICS.md` é hipótese para a etapa de gamificação, não
- **Participação em squad no perfil.** A decisão de 04/12 tira o interruptor. Falta dizer o que acontece
- **Modelo das conquistas no perfil.** A spec de conquistas guarda três modelos em teste; o perfil mostra a

## `docs/integracoes.md`

Seções (itens de lista, linhas de tabela):

- Integrações
  - Resumo (0 itens, 11 linhas)
  - Decisões (0 itens, 11 linhas)
  - GitHub
    - O que é real (11 itens, 0 linhas)
    - O que é simulado (4 itens, 0 linhas)
    - Onde o GitHub aparece para a pessoa (4 itens, 0 linhas)
  - Discord e Google (5 itens, 0 linhas)
  - LinkedIn (6 itens, 0 linhas)
  - Basement (5 itens, 0 linhas)
  - Job Finder (Vagalupa) (5 itens, 0 linhas)
  - E-mail (7 itens, 0 linhas)
  - Medição de uso (2 itens, 0 linhas)
  - Outras integrações (3 itens, 0 linhas)
  - Rotas e ações (0 itens, 14 linhas)
  - Quem vê o quê (0 itens, 6 linhas)
  - Estados e erros esperados (7 itens, 0 linhas)
  - Ações de debug
  - Em aberto (13 itens, 0 linhas)
  - Ainda não implementado (9 itens, 0 linhas)

Itens em "Decisões":

- Tema | Decisão
- Identidade única | Hub, Basement e Job Finder usam o mesmo cadastro; a conta criada em qualquer um entra nos outros; os dados ficam sincronizados nos três
- Indisponibilidade de parceiro | Não compromete registros já consolidados
- Produtos separados | Basement dá os cursos e o Job Finder prepara candidaturas; o Hub não é dono de nenhum dos dois
- GitHub | Obrigatório no `PRODUCT.md` para todos. Decidido em 04/12 (consenso): só para entrar em squad, se candidatar e pedir validação. Implementado: o onboard…
- Ambiente de trabalho dos squads | O GitHub App da He4rt cria o repositório e o board na organização; os webhooks trazem as tarefas de volta
- Falha no GitHub | Nunca desfaz uma ação do Hub: vira divergência na página de integração da staff
- Identidade do GitHub | A conta é reconhecida pelo id numérico. Um nome de usuário antigo nunca transfere evidência ao novo dono
- Login social | O provedor devolve a identidade; só o e-mail confirmado pelo provedor vincula sozinho
- E-mail | Link com validade de 60 minutos e uso único; o provedor aceitar a mensagem não prova a entrega
- Medição | PostHog e Clarity desde o primeiro dia, com dados pessoais mascarados

Itens em "Em aberto":

- **Fonte oficial única da identidade.** O `PRODUCT.md` diz que há uma fonte oficial compartilhada, sem
- **Aplicação do 18+ a contas externas.** A regra foi confirmada: também vale para Basement e Job Finder.
- **Complemento da conta.** O `PRODUCT.md` fala em "pequenas complementações quando necessário". Hoje o
- **Basement e Job Finder: contrato.** Sem API, evento, fila ou formato de dados definidos. Falta decidir o
- **Job Finder (Vagalupa).** Dandan confirmou que Job Finder é o nome fantasia do Vagalupa. Não é mais
- **LinkedIn do validador.** O `PRODUCT.md` o exige como prova técnica. O vínculo é declarado e qualquer
- **Discord e Google.** O OAuth está escrito e falta criar o app em cada provedor, cadastrar a URL de retorno e
- **GitHub opcional.** A entrada no Hub já não exige vínculo. A prévia de repositório no Feed continua
- **Canal oficial.** O `PRODUCT.md` diz que o WhatsApp é a comunidade oficial. A landing mostra o botão
- **PostHog e Clarity.** Integração já aprovada para o MVP. Faltam configuração, mascaramento e teste;
- **Envio de e-mail.** Sem Resend configurado, nenhuma mensagem sai; o desenvolvimento lê a caixa local.
- **Notificações do Mural.** Gravam a preferência e não enviam nada. Falta decidir o canal (sino, e-mail).
- **Sugestão do GitHub.** É fixa. Falta decidir como ler repositórios de verdade, com o consentimento da

## `docs/landing.md`

Seções (itens de lista, linhas de tabela):

- Landing
  - Resumo (5 itens, 0 linhas)
  - Decisões (0 itens, 9 linhas)
  - Regras
    - Blocos da página, em ordem (0 itens, 10 linhas)
    - CTA (0 itens, 3 linhas)
    - Squads (5 itens, 0 linhas)
    - Mural na landing (6 itens, 0 linhas)
    - Na comunidade (2 itens, 0 linhas)
    - Rodapé (2 itens, 0 linhas)
  - Rotas e ações (0 itens, 5 linhas)
  - Quem vê o quê (0 itens, 6 linhas)
  - Estados e erros esperados (0 itens, 5 linhas)
  - Eventos de métrica (2 itens, 0 linhas)
  - Ações de debug (0 itens, 2 linhas)
  - Ainda não implementado (1 itens, 0 linhas)
  - Em aberto (5 itens, 0 linhas)

Itens em "Decisões":

- Tema | Decisão
- Acesso | Visitantes leem a landing e o perfil público sem login. Participar, validar, se candidatar e editar perfil exigem login
- Números | Número que muda nunca fica fixo em copy ou interface
- Vocabulário | "Membro", "squad", "capitão", "validação". A validação nunca é chamada de certificado, aprovação ou nota
- Lema | "Da comunidade para a comunidade" fica no rodapé
- Squad inativo | Não aparece na landing, porque não diz nada a quem chega
- Capitão | O nome só aparece se o perfil dele estiver publicado
- Mural na landing | Três posts publicados, sem eventos. Qualquer pessoa pode ler
- GitHub | Só é exigido para entrar em squad, se candidatar e pedir validação. Entrar no Hub não exige

Itens em "Em aberto":

- **Prévia do Instagram.** Anotação da Dandan de 04/12, não é regra: começar com a seleção manual de 3
- **Canal oficial.** O `PRODUCT.md` diz que o WhatsApp é a comunidade oficial. A landing mostra só o
- **Agenda da landing.** Ela usa a lista de exemplo, e não os eventos do Mural. Falta decidir de onde
- **Medição.** O `PRODUCT.md` pede evento definido para toda funcionalidade nova, e a landing não tem
- **Squads vazios.** A seção de squads não tem mensagem para o caso de nenhum squad ativo.

## `docs/metricas.md`

Seções (itens de lista, linhas de tabela):

- Eventos de medição
  - Revisão de 05/12: pendências do MVP (6 itens, 0 linhas)
  - Estado atual (7 itens, 0 linhas)
  - Como ler as tabelas (3 itens, 0 linhas)
  - Identidade (0 itens, 28 linhas)
  - Comunidade (0 itens, 42 linhas)
  - Squads (0 itens, 35 linhas)
  - Validação (0 itens, 18 linhas)
  - Oportunidades (0 itens, 3 linhas)
  - Eventos que disparam e não estão no PRODUCT_METRICS (6 itens, 0 linhas)
  - Eventos do PRODUCT_METRICS que nunca disparam (0 itens, 4 linhas)
  - Eventos declarados que nunca disparam (0 itens, 4 linhas)
  - Integração do PostHog e do Clarity: mapa para a engenharia (2 itens, 0 linhas)
    - 1. Onde o evento nasce (6 itens, 0 linhas)
    - 2. Eventos e propriedades (3 itens, 0 linhas)
    - 3. Dados que precisam de cuidado (0 itens, 14 linhas)
    - 4. O que o aviso de coleta e os termos prometem (0 itens, 9 linhas)
    - 5. Identidade: ligar o evento à pessoa sem expor dado (11 itens, 0 linhas)
    - 6. Eventos fora do PRODUCT_METRICS e eventos que nunca disparam (5 itens, 0 linhas)
    - 7. A tabela local de eventos (5 itens, 0 linhas)
    - 8. O que muda ao trocar a tabela pelo PostHog (0 itens, 12 linhas)
    - 9. Clarity: o que fica por conta da engenharia (5 itens, 0 linhas)
    - 10. Decisões a tomar (não decididas) (11 itens, 0 linhas)
    - 11. Ordem sugerida para a engenharia (6 itens, 0 linhas)

Itens em "Revisão de 05/12: pendências do MVP":

- PostHog e Clarity estão aprovados e ainda não integrados. Não é mais uma escolha entre integrar ou
- Lotes parciais acrescentaram eventos de revisão de projeto, catálogo, issues de entrada, sucessão,
- Administração, conquistas manuais e preferências já têm eventos no código. O contrato central está em
- `discussion_*` pertence aos restos do Fórum; não é escopo aprovado. `job_*` pertence ao pós-MVP.
- **Bloqueio de privacidade encontrado:** `answerObjectiveCheckIn`, em
- Inventário de entrega e verificações restantes: [`pendencias-mvp.md`](./pendencias-mvp.md).

Itens em "10. Decisões a tomar (não decididas)":

- Identificador do PostHog (`users.id`) e do visitante anônimo.
- Quais dos 48 eventos fora do `PRODUCT_METRICS.md` vão ao PostHog, e quais entram no documento.
- O que fazer com `validation_request_expired`, `email_verified`, `profile_about_saved` e
- O motivo da recusa de oferta (`validation_offer_declined.reason`) e a Matriz (`seniority`) saem do Hub?
- Aviso e aceite para o visitante, e onde o aceite do aviso fica gravado.
- Telas fora da gravação do Clarity.
- Envio só depois da transação, falha de envio e destino da tabela local.
- Exclusão a pedido nos dois serviços.
- Evento de acesso e de página para membro ativo e retenção.
- Ambientes que enviam (produção só, ou também homologação).
- Quem tem acesso aos painéis do PostHog e do Clarity. Pela decisão de 04/12, a staff vê só números

## `docs/mural.md`

Seções (itens de lista, linhas de tabela):

- Mural da He4rt
  - Resumo (8 itens, 0 linhas)
  - Decisões (0 itens, 10 linhas)
  - Regras
    - Tipos de post (7 itens, 5 linhas)
    - Publicar, agendar e despublicar (7 itens, 0 linhas)
    - Estados que seguem as datas (3 itens, 3 linhas)
    - Fixar (3 itens, 0 linhas)
    - Leitura (6 itens, 0 linhas)
    - Reações (4 itens, 0 linhas)
    - Agenda (2 itens, 0 linhas)
    - Ponto de post novo (2 itens, 0 linhas)
    - Notificações do Mural (4 itens, 0 linhas)
    - Convite do WhatsApp (2 itens, 0 linhas)
  - Rotas e ações (0 itens, 15 linhas)
  - Quem vê o quê (0 itens, 12 linhas)
  - Estados e erros esperados (0 itens, 16 linhas)
  - Eventos de métrica (0 itens, 8 linhas)
  - Ações de debug (0 itens, 2 linhas)
  - Ainda não implementado (2 itens, 0 linhas)
  - Em aberto (8 itens, 0 linhas)

Itens em "Decisões":

- Tema | Decisão
- Autoria | A staff publica sempre como He4rt Developers
- Quem publica | Qualquer pessoa da staff (papel diferente de membro), pelo próprio `/app/mural`
- Leitura | Aberta a visitantes. Rascunhos e histórico editorial são da staff
- Participação | Membros reagem. Sem comentários. Sem ordem por popularidade
- Local de encontro presencial | O local e o endereço exigem login
- Notificações | Simuladas nesta POC
- Vagas exclusivas | Não fazem parte do Mural
- Convite do WhatsApp | A tela só o mostra a quem está logado
- GitHub | Não é exigido para usar o Mural

Itens em "Em aberto":

- **Anúncio ao reabrir candidaturas.** Rascunho automático, revisado e publicado pela staff, com uma
- **Convite do WhatsApp só para quem está logado.** A tela já esconde o convite do visitante, mas
- **Prévia do Instagram na landing.** Ver [`landing.md`](./landing.md).
- **O convite chega ao visitante na API.** A tela o esconde, mas a API o inclui no estado, porque trata
- **Os eventos da landing não vêm do Mural.** Ver [`landing.md`](./landing.md).
- **Post de candidatura e janela do projeto.** Os dois têm datas separadas e nenhum liga o outro.
- **Painel da staff.** O Mural é publicado dentro de `/app/mural`. O `/admin` não tem tela para ele.
- **Agendamento.** `mural_post_published` dispara quando a staff agenda, e não quando o post entra no

## `docs/notificacoes-e-ajuda.md`

Seções (itens de lista, linhas de tabela):

- Notificações e ajuda
  - Resumo (7 itens, 0 linhas)
  - Decisões (0 itens, 9 linhas)
  - Regras
    - Sino (6 itens, 0 linhas)
    - Página `/app/notifications` (6 itens, 0 linhas)
    - Tipos de aviso (3 itens, 12 linhas)
    - Preferências de aviso (Configurações › Notificações) (6 itens, 0 linhas)
    - Avisos da validação, sem painel duplicado (4 itens, 0 linhas)
    - Ajuda nas telas (5 itens, 0 linhas)
  - Rotas e ações (0 itens, 8 linhas)
  - Quem vê o quê (0 itens, 5 linhas)
  - Estados e erros esperados (0 itens, 7 linhas)
  - Eventos de métrica
  - Ações de debug (0 itens, 3 linhas)
  - Ainda não implementado (3 itens, 0 linhas)
  - Em aberto (5 itens, 0 linhas)

Itens em "Decisões":

- Tema | Decisão
- Sino | Fica na barra lateral, com as não lidas. As mais recentes aparecem num painel lateral e há uma página com todas
- Quem lê | Cada pessoa lê só as próprias
- Abrir marca como lida | Abrir uma notificação a marca como lida. Ler um aviso de validação não aceita nem conclui nada
- Aviso que perdeu o assunto | A notificação fica, esmaecida e fora da contagem, com "Não está mais disponível."
- Aviso de validação | Enviado uma vez por evento e destinatário
- Notificações do Mural | Simuladas. Nenhuma mensagem é enviada
- Ajuda no ponto da regra | Ícone de interrogação, só onde explica uma regra que a pessoa precisa entender para agir. Não serve para regra que se vê antes de agir…
- Central de ajuda | Página por tópicos, com imagens, cópia Markdown e envio de dúvida à staff; código parcial, pendente do MVP

Itens em "Em aberto":

- **Avisos opcionais adicionais.** Reação e comentário do Feed não têm envio definido. Os avisos
- **Notificação por e-mail ou outro canal.** O código só tem o canal do banco, como o Laravel.
- **Medição.** O `PRODUCT.md` pede evento definido para toda funcionalidade nova. O sino não tem; só as preferências têm.
- **Sino na administração.** O `/admin` não tem sino, e uma pessoa da staff só lê os avisos no `/app`.
- **Quando um aviso expira.** Só o tipo `validation` marca o aviso que perdeu o assunto.

## `docs/pendencias-mvp.md`

Seções (itens de lista, linhas de tabela):

- Pendências do MVP
  - Como ler o estado (4 itens, 0 linhas)
  - Verificação da integração
  - Código presente antes da interrupção (0 itens, 9 linhas)
  - Lotes parciais — continuam pendentes do MVP (0 itens, 16 linhas)
  - Sem entrega completa — pendentes do MVP (0 itens, 9 linhas)
  - Pontos que ainda precisam de resposta (6 itens, 0 linhas)
  - Encerramento da rodada

Itens em "Lotes parciais — continuam pendentes do MVP":

- Domínio | Entrega que falta concluir e validar
- Projeto de squad | Rascunho do capitão, checklist da staff, prazo de 3 dias e destaque sem aprovação automática
- Funções e áreas | Catálogo compartilhado com validação, funções do projeto e critérios Essencial/Desejável
- Entrada | Lista de issues do teste, sugestão de membro, aprovação pela staff e aviso no sino
- Ciclo do projeto | Encerrar só com critérios cumpridos, sem espera de 7 dias para novo pedido; candidatura mostra "Projeto encerrado"; squad inativo preserva hi…
- Lugares por função | Aceite respeita a função; realocação permite outro lugar livre, com aviso e escolha explícita da função de destino; nenhum projeto sem funç…
- Atividade | Aviso aos 7 dias, liberação a partir de 14 e resposta em 3; commits, abertura de PR, reviews e comentários contam; board não conta; liberação exige …
- Capitão | Saída imediata, motivo privado, sucessão, aceite dos convites, resposta da staff e avisos ao squad/sino
- Continuidade | Eleição automática 7/3/3, reposição de subcapitão e proteção do squad de origem na transferência
- Afastamento e pausa | Interino mantém trabalho, mas não pede conclusão; só pausar em último caso, com motivo, lembrete à staff e bloqueio de 14 dias ajustável p…
- Validação | Uma validação por entrega e área, novo pedido com melhoria, indicação com aceite e sem duplicação, "Retorno para crescer" e "aguardando outro valida…
- Avisos de validação | Só no sino; filtro "Validação" em todas as notificações, sem painel duplicado
- Perfil | Participação em squad sempre na trajetória do perfil publicado, sem controle individual de ocultar
- Objetivo | Enquete mensal no lugar da pergunta obrigatória do diário; histórico só da pessoa e agregado sem nomes para a staff
- Denúncias e pedidos | Canal restrito a 2 ou 3 designados, provas, primeira resposta em 3 dias, decisão e recurso sem expor denunciante
- Ajuda | Página por tópicos, imagens, cópia Markdown, links à pergunta certa e envio de dúvida à staff

Itens em "Sem entrega completa — pendentes do MVP":

- Item | O que falta
- Regras da validação | Tela configurável semelhante à de squads e integração das áreas compartilhadas. As rotas atuais têm validadores, fila, registros e contest…
- Competências e Matriz | Unificar as informações que tratam do mesmo assunto, seguindo as áreas da validação. Discussões sobre senioridade e redução da meta fica…
- Medição | Integrar PostHog e Clarity, configurar mascaramento e testar coleta. Evento local não comprova envio externo; mapa em `metricas.md`
- Contas e idade | Aplicar a regra 18+ também à entrada de contas da Basement/Job Finder. Não há base antiga a migrar; o contrato de integração não deve permitir …
- Login em produção | Configurar apps, callbacks e credenciais dos provedores; testar login, vínculo, cancelamento e conta existente. Não esconder Discord/Google
- E-mail | Completar o fluxo de confirmação na interface e configurar envio externo. A rota da API e a caixa local não bastam para entrega ao membro
- Remanescentes do Fórum | O domínio vigente é Showcase. Revisar rotas, links, eventos e cópia de Fórum ainda no código; não documentar esses restos como funciona…
- Comunicado fixado | Manter no Feed. Não destacar o fixado na landing; conferir a seleção da prévia pública

## `docs/privacidade.md`

Seções (itens de lista, linhas de tabela):

- Privacidade
  - Resumo (6 itens, 0 linhas)
  - Decisões (0 itens, 14 linhas)
  - Alcances (0 itens, 8 linhas)
  - Quem vê o quê (3 itens, 31 linhas)
  - Consentimento (6 itens, 0 linhas)
  - Dados sensíveis (8 itens, 0 linhas)
  - Moderação (5 itens, 0 linhas)
  - O que nunca aparece (13 itens, 0 linhas)
  - Rotas e ações (0 itens, 6 linhas)
  - Estados e erros esperados (6 itens, 0 linhas)
  - Em aberto (12 itens, 0 linhas)
  - Ainda não implementado (7 itens, 0 linhas)

Itens em "Decisões":

- Tema | Decisão
- Perfil | Nasce privado. O membro publica
- Registros da trajetória | Privado, comunidade ou público, por registro
- Validação | Privada por padrão. Publicada uma a uma, sempre inteira
- Cargo, empresa e certificações do validador | Sempre aparecem, com consentimento dado ao pedir a habilitação
- Conquistas | Seguem a origem. Aparecem quando o registro de origem é visível
- Projeto de squad no perfil | Faz parte da trajetória. Sai a opção de esconder. Quem não quer aparecer deixa o perfil não publicado ("Um membro"). Decidido em 04…
- "Aberta a oportunidades" | O selo público fica fora do MVP. Hoje só a staff vê a opção
- Resposta do diário sobre o objetivo | Só do autor. A enquete mensal a substitui, com a resposta só da pessoa e números agregados para a staff. Decidido em 04/12…
- Idade | 18 anos ou mais no cadastro
- Moderação | Automática apoia a manual. Remoção manual pela staff com motivo
- Canal de denúncias | Grupo pequeno da staff vê. O capitão nunca vê. Primeira resposta em até 3 dias. A pessoa denunciada não vê quem denunciou; a staff sabe. De…
- Envio a empresas | Só com consentimento ativo, revogável para o que ainda não foi enviado
- Medição de uso | Dados pessoais mascarados, campos de texto ocultos na gravação e aviso de coleta

Itens em "Em aberto":

- **Nome, usuário e foto de quem não publicou.** A API manda esses campos de qualquer conta a quem abre o
- **Resposta do objetivo no diário.** O `PRODUCT.md` diz que ninguém mais a vê. A tela a mostra só ao autor,
- **Ponto de partida do capitão.** O texto da tela promete que o capitão o vê. A API o zera para outras
- **Matriz para a staff.** A API manda todas as matrizes à sessão da staff; o texto diz que só o membro as
- **Idade no login.** O cadastro confere os 18 anos; o login de conta antiga, inclusive da Basement e do Job
- **PostHog e Clarity.** O aviso de coleta e os termos dizem que a coleta é ativa, com dados mascarados. O
- **Excluir conta.** O membro exclui a própria conta em Configurações (anonimiza; o pedido por e-mail em até
- **Moderação além do Feed.** A remoção manual só cobre o Feed. Ficam de fora o Showcase, os retornos e a
- **Advertência e suspensão de membro.** Os termos as descrevem. O código não tem ação para elas.
- **Participação em squad que o membro já escondeu.** A decisão de 04/12 tira o interruptor. Falta dizer o
- **Notificações do Mural.** O membro grava a preferência e o sistema não envia nada (levantamento de
- **Revisão jurídica.** O texto dos termos diz que ainda precisa dela antes de ir ao ar.

## `docs/proximos-passos.md`

Seções (itens de lista, linhas de tabela):

- Próximos passos
  - Depois do MVP (0 itens, 12 linhas)
  - Anotações para retomar, sem escopo fechado (5 itens, 0 linhas)
  - Decisões já fechadas que não devem ser reabertas por falta de tela (11 itens, 0 linhas)

Itens em "Decisões já fechadas que não devem ser reabertas por falta de tela":

- GitHub opcional para entrar no Hub; exigido em squads, candidaturas e validação.
- Enquete mensal substitui a pergunta obrigatória do diário, por consenso do time.
- Áreas atuais da validação orientam funções e competências nas outras telas; o catálogo é configurável.
- Projeto só encerra concluído. Sem como seguir, fica pausado com motivo e lembrete à staff; não existe "descartado".
- Capitão pode sair. A sucessão prioriza subcapitão, depois convite feito pelo capitão que sai e staff em último caso.
- Convite a capitão de outro squad exige subcapitão pronto na origem, aceite e motivo; o convite também aparece no sino.
- Bloqueio de 14 dias para o capitão que pausou, ajustável nas regras. Isso não é uma penalidade automática por qualquer saída.
- Avisos de validação ficam no sino, com filtro na página completa; sem painel duplicado.
- Login com Discord e Google deve existir. Falta de credenciais não é decisão de esconder os botões.
- Evidência insuficiente não coloca o membro no estágio "Validado".
- Exclusão de usuário no admin precisa de aviso de permanência. A staff pode criar e conceder conquistas manuais.

## `docs/showcase.md`

Seções (itens de lista, linhas de tabela):

- Showcase: publicação e convivência
  - Resumo (5 itens, 0 linhas)
  - Princípios (5 itens, 0 linhas)
  - Decisões (0 itens, 11 linhas)
    - Suposições que o Daniel pode vetar (3 itens, 0 linhas)
  - Regras de publicação
    - P1. Frequência
    - P2. Projeto duplicado
    - P3. Autoria
    - P4. Link principal
    - P5. Links comerciais (5 itens, 0 linhas)
    - P6. Chamada comercial no texto
    - P7. Aprovação
    - P8. Aceite das diretrizes
    - P9. Projetos comerciais
  - Editar e excluir o projeto publicado (4 itens, 0 linhas)
  - Regras para retornos
    - R1. Links nos retornos
    - R2. Finalidade dos retornos
    - R3. Orientação na interface
  - Regras de visibilidade (0 itens, 5 linhas)
  - Denúncias e moderação
    - M1. Denúncias (5 itens, 0 linhas)
    - M2. Ações de moderação (4 itens, 6 linhas)
    - M3. Registro
  - Comportamento esperado na interface (0 itens, 14 linhas)
  - Responsabilidades
  - Modelo de dados (5 itens, 4 linhas)
  - Ações (0 itens, 8 linhas)
  - Eventos de medição (0 itens, 6 linhas)
  - Ações de debug (0 itens, 4 linhas)
  - Decisões operacionais pendentes (6 itens, 0 linhas)
  - Ordem de implementação (7 itens, 0 linhas)
  - Princípio para casos novos

Itens em "Decisões":

- Tema | Decisão
- Avisos na publicação | Só orientam; nenhum bloqueia. O que passar vai para denúncia ou para a staff
- Projeto comercial | Marcação opcional, declarada por quem publica; aparece no card e na página do projeto
- Contestação | Formulário curto que cai no admin
- Retorno apagado pelo autor | Some, sem deixar nada no lugar
- Respostas aos retornos | Só quem publicou responde; os outros entram na conversa com um retorno novo
- Aprovação prévia | Não há, nem na primeira publicação
- Autoria | Autodeclarada a cada publicação; sem verificação pelo GitHub
- Diretrizes | Aceite uma vez, antes da primeira publicação
- Restrição de publicar | Duração escolhida pela staff caso a caso, sem prazo fixo de 30 ou 90 dias
- Divulgar no Feed | Caixa opcional, desmarcada, na revisão antes de publicar. Marcada, o Feed mostra um card com link para o projeto, sem reações nem comentários…

Itens em "Regras de visibilidade":

- Regra | O que diz
- V1. Ordenação | A galeria oferece Mais recentes, A–Z e o filtro "Ainda sem retorno". Não há "Mais discutidos" nem ordem por popularidade
- V2. Métricas públicas | Sem contador de visualizações, seguidores, ranking de pessoas ou de projetos
- V3. Edição | Editar não muda a posição na galeria; a ordem segue a data de publicação
- V4. "Útil" | A contagem é pública e não ordena projetos nem retornos

Itens em "Decisões operacionais pendentes":

- **Marcação comercial:** em que situações ela passa a ser obrigatória.
- **Duplicidade:** como reconhecer o mesmo projeto com URLs, repositórios ou materiais diferentes.
- **Prazo de análise:** o prazo esperado para a staff avaliar denúncias.
- **Contestação:** o prazo e quem analisa. O canal já está decidido: um formulário curto no admin.
- **Notificações:** os canais e os eventos que avisam quem denunciou e quem sofreu uma intervenção.
- **Restrições:** como o sistema registra e aplica a duração escolhida pela staff.

## `docs/squads.md`

Seções (itens de lista, linhas de tabela):

- Squads (4 itens, 0 linhas)
  - Resumo (7 itens, 0 linhas)
  - Decisões (0 itens, 25 linhas)
    - Suposições que o Daniel pode vetar (8 itens, 0 linhas)
    - Mudanças no `PRODUCT.md` (3 itens, 0 linhas)
  - Papéis e permissões (0 itens, 18 linhas)
  - Integração com o GitHub
    - Dono de cada informação (3 itens, 8 linhas)
    - GitHub App da He4rt (3 itens, 11 linhas)
    - Template do repositório e board modelo (6 itens, 5 linhas)
  - Fluxos
    - Criar projeto (8 itens, 0 linhas)
    - Teste de entrada (8 itens, 0 linhas)
    - Candidatura (6 itens, 0 linhas)
    - Entregas (6 itens, 0 linhas)
    - Indicação do capitão para validação (02/12, revista em 05/12; implementação parcial) (8 itens, 0 linhas)
    - Encerrar projeto e squad inativo (7 itens, 0 linhas)
    - Quem segue para o projeto novo (03/12) (5 itens, 0 linhas)
    - Ações do super admin
  - Regras aprovadas das POCs
    - Projeto e tamanho (9 itens, 0 linhas)
    - Brasão (2 itens, 0 linhas)
    - Candidatura por função (15 itens, 0 linhas)
    - Oferta de lugar e lista de espera (7 itens, 0 linhas)
    - Contestação (5 itens, 0 linhas)
    - Um squad por vez e transferência (5 itens, 0 linhas)
    - Atividade (12 itens, 0 linhas)
    - Subcapitão e votação (8 itens, 0 linhas)
    - Saída e troca de capitão (04/12) (9 itens, 0 linhas)
    - Números (Regras dos squads) (0 itens, 26 linhas)
    - Pedidos da staff (3 itens, 0 linhas)
  - Modelo de dados
  - Telas
    - Páginas públicas (landing, sem login) (0 itens, 4 linhas)
    - Membro (panel-app) (0 itens, 7 linhas)
    - Capitão (seções de Meu squad, visíveis só a ele e ao super admin) (0 itens, 6 linhas)
    - Administração (panel-admin) (0 itens, 10 linhas)
    - Avisos
    - Estados que toda tela cobre
  - Endpoints e ações
    - Páginas (GET) (0 itens, 20 linhas)
    - Escritas (0 itens, 42 linhas)
  - Eventos de medição (0 itens, 10 linhas)
  - Ações de debug (0 itens, 16 linhas)
  - Cenários (BDD)
  - Em aberto (12 itens, 0 linhas)

Itens em "Decisões":

- Tema | Decisão
- Onde o projeto nasce | No Hub, com campos padronizados: objetivo e critérios de aceite
- Critérios de avaliação | Saem do projeto (03/12): o validador usa os focos da área. O campo fica só para ler pedidos de validação antigos
- Quem segue para o projeto novo | O capitão escolhe pessoa por pessoa ao criar o projeto; quem é levada pode recusar com "Não vou continuar" em 3 dias; quem não …
- Encerramento | O projeto só encerra com os critérios de aceite cumpridos. O capitão pede; a staff confere ou devolve dizendo o que falta. O capitão não encerra …
- Troca de capitão | Sempre com motivo: "a troca precisa de motivo, não pode ser porque alguém da staff quer" (03/12)
- GitHub | Exigido só para entrar em squad, se candidatar e pedir validação. Para entrar no Hub e usar Feed e Mural, não é exigido (04/12, consenso). Mudou em 04/…
- Teste de entrada | Um PR merged num repositório da organização He4rt, revisado por uma pessoa, sem merge automático. Vale para sempre e para qualquer squad, com…
- Quem revisa o teste | Qualquer pessoa da staff da He4rt
- Seleção | O capitão decide 100%, pelos critérios de cada função; perguntas abertas são opcionais. Cada critério é "Essencial" ou "Desejável": apta é quem cumpre…
- Recusa | Sempre com motivo e retorno construtivo; um "não" sozinho não é enviado
- Retorno do capitão | Um retorno escrito em toda decisão (aceite, lista de espera, recusa), visível ao membro, ao capitão e à administração; substituiu as anotaç…
- Acesso ao repositório | Dado quando o capitão aceita a candidatura
- Admin e super admin | Admin aloca o capitão; super admin faz tudo
- Quem cria o projeto | A staff ou o capitão, só no próprio squad, os dois com lugares e critérios por função (03/12). O capitão cria como rascunho e a staff apro…
- Regras das POCs de squads | Aprovadas como estão em "Regras aprovadas das POCs"
- Grupo de código | `squads` (e `validation` para a validação)
- Funções do projeto | Um catálogo de áreas de desenvolvimento, definido pela staff numa tela (como Regras dos squads) e ligado às áreas da validação. Hoje: Front…
- Um projeto por vez | O squad tem um projeto ativo por vez, sem exceção. O projeto pausado continua sendo o projeto do squad. A pessoa pode fazer vários projetos…
- Squad inativo | Nunca é apagado, porque guarda o histórico das pessoas. Sem projeto ativo, sai do Explorar padrão e aparece no filtro "Inativos" ou por link dir…
- Brasão | O Hub sorteia um brasão ao criar o squad, evitando os que estão em uso; o capitão personaliza; a staff não escolhe (04/12, consenso). Mudou em 04/12: a…
- Inatividade | O capitão é avisado aos 7 dias sem atividade e pode liberar o lugar a partir de 14 dias sem atividade, contados da última atividade e não somados …
- Saída do capitão | Sai na hora, sem período de transição; diz o motivo à staff, que é a única que o lê; o squad é avisado da saída e de quem assume, sem o motiv…
- Subcapitão | A votação abre sozinha 7 dias depois que o capitão assume, com 3 dias de inscrição e 3 de votação (04/12, maioria). Mudou em 04/12: antes eram 14, …
- Perfil | A participação em squad faz parte da trajetória e não sai do perfil; quem não quer aparecer deixa o perfil não publicado (04/12). Mudou em 04/12: antes…

Itens em "Números (Regras dos squads)":

- Regra | Valor
- Prazo para confirmar a oferta | 3 dias
- Capitão confere o lugar que abriu | 2 dias
- Candidaturas por lugar livre | 3
- Teto de candidaturas por janela | 15
- Critérios do capitão por função | 5
- Critérios essenciais por função | No mínimo 1, no máximo 2 (04/12). Ainda não implementado
- Projeto sem capitão vai ao Acompanhamento | 14 dias (04/12, maioria). Ainda não implementado
- Tamanho máximo, com o capitão | 8 pessoas
- Prazo do convite do GitHub | 7 dias
- Reenvios do convite do GitHub | 1
- Extensões sem a staff | 2
- Capitão é avisado da inatividade | 7 dias (04/12). Ainda não implementado: o código usa 10
- Capitão pode liberar o lugar | 14 dias sem atividade, sem resposta à mensagem (04/12). Ainda não implementado: o código usa 20
- Prazo para responder ao capitão | 3 dias (o lugar só é liberado depois dele)
- Novo aviso depois de 'Vou continuar' | 7 dias hoje. Em 04/12 o aviso passou a ser aos 7 dias para todos e a segunda mensagem a ter os mesmos prazos; a regra per…
- Aviso recomendado de saída do capitão | Sai em 04/12: o capitão sai na hora. Ainda não implementado: o código mantém a regra de 7 dias
- Capitão abre a votação de subcapitão | 7 dias, depois a votação abre sozinha (04/12). Ainda não implementado: o código usa 14
- Inscrição para subcapitão | 3 dias (04/12). Ainda não implementado: o código usa 7
- Votação de subcapitão | 3 dias (04/12). Ainda não implementado: o código usa 7
- Contestar e responder | 3 dias cada
- Prazo para dizer "Não vou continuar" | 3 dias
- Novo pedido de encerramento depois de uma recusa | Sai em 04/12. Ainda não implementado: o código mantém a regra de 7 dias
- Prazo da staff para decidir um pedido | 3 dias (vale também para aprovar o projeto do capitão, 04/12)
- Duração máxima da janela de candidaturas | 30 dias
- Prazo para desfazer a saída do membro | 24 horas (era 3 dias de aviso)

Itens em "Em aberto":

- O que é "mudar a natureza do teste" (por exemplo, o teste por nível de complexidade depois do MVP) e quem
- A staff aprova a sugestão de issue de membro de fora (decidido pela Dandan). A entrega ainda deve ser
- Áreas adicionais: o MVP segue as atuais da validação. Análise de Dados, Infraestrutura, QA, DevOps,
- O que acontece com a candidatura e a lista de espera quando o projeto é pausado. O 7K respondeu "Sim", sem
- O prazo de cada passo da sucessão do capitão. A sugestão é 2 dias; o time só decidiu "prazo curto".
- Troca de capitão (proposta, em discussão): o motivo é obrigatório e fica só com a staff, e o histórico do
- Afastamento temporário: faltam duração, eventual prorrogação e detalhamento de quem pode ser interino
- Pausa e quem espera (Amanda, a única que respondeu): com o projeto pausado, as pessoas ficam livres para
- A regra "Novo aviso depois de 'Vou continuar'" (7 dias): com o aviso em 7 dias para todos e a segunda
- "Retorno para crescer" substitui "ainda não" por confirmação da Dandan. Não voltar ao retorno
- "Aberta a oportunidades": o selo público fica para depois do MVP; o interruptor que só a staff vê
- Central de ajuda (escopo solicitado pela Dandan, implementação parcial e pendente do MVP): ícone ao lado do sino e uma página com perguntas por tópico

## `docs/staff.md`

Seções (itens de lista, linhas de tabela):

- Staff e painel de administração
  - Resumo (7 itens, 0 linhas)
  - Decisões (0 itens, 16 linhas)
  - Papéis (0 itens, 7 linhas)
    - O que cada papel faz (0 itens, 26 linhas)
  - Telas (0 itens, 20 linhas)
    - Usuários (7 itens, 0 linhas)
    - Moderação do Feed: desfazer (2 itens, 0 linhas)
    - Conquistas manuais (4 itens, 0 linhas)
    - Squads, validação e comunidade (6 itens, 0 linhas)
    - Integração GitHub (3 itens, 0 linhas)
    - Configurações (2 itens, 0 linhas)
  - Rotas e ações (0 itens, 31 linhas)
    - Eventos de medição
  - Quem vê o quê (4 itens, 0 linhas)
  - Estados e erros esperados (9 itens, 0 linhas)
  - Ações de debug
  - Em aberto (11 itens, 0 linhas)
  - Ainda não implementado (9 itens, 0 linhas)

Itens em "Decisões":

- Tema | Decisão
- Entrada separada | Guard `admin` com sessão e cookie próprios. A sessão fica 14 dias sem uso
- Quem entra | Só staff e super admin: "Esta entrada é só da administração. Membros entram pelo Hub."
- Quem aprova validadores | O super admin e a staff que ele qualificou. Ser staff não basta
- O super admin pode tudo | Inclusive trocar o capitão e tirar ou realocar membros, sempre com motivo no log do squad
- Revisão do teste de entrada | Qualquer pessoa da staff. Vale para sempre e para qualquer squad
- Revisão do projeto do capitão | A staff aprova com um checklist antes de abrir as candidaturas, em 3 dias. Decidido em 04/12, ainda não implementado (ver [`squa…
- Prazo da staff para decidir um pedido | 3 dias, ajustável em Regras dos squads. Sem resposta, o pedido fica em destaque, e nada é aprovado sozinho
- Motivo da saída do capitão | Fica só com a staff
- Canal de denúncias | Grupo pequeno designado da staff (2 ou 3 pessoas). O capitão nunca vê. Decidido em 04/12, sem tela (ver [`denuncias-e-pedidos.md`](./denunc…
- Remoção de publicação | Sempre com motivo. O autor vê o motivo; quem removeu fica só para a staff. A staff pode desfazer a remoção, e o autor é avisado no sino
- Conquistas manuais | Só a staff cria e concede, e só as que ela mesma controla, com motivo. O membro não pede e a plataforma não desbloqueia
- Exclusão de conta pela staff | Com motivo e permanente. As contribuições nos squads ficam no log; as validações dadas ou recebidas ficam sem o nome do titular (…
- Suspensão de membro | Com motivo, que a pessoa lê ao tentar entrar. A staff reativa. Entra no log de atividade
- Promover à staff | Só o super admin promove, tira o papel e qualifica quem aprova validadores
- Vagas | A staff cadastra as vagas exclusivas. Ainda não implementado

Itens em "Em aberto":

- **Como o pedido de exclusão por e-mail chega à staff.** A exclusão pela staff funciona e segue os Termos.
- **"Novo usuário".** Cria uma conta de teste com e-mail confirmado. É atalho de desenvolvimento, mas está na
- **Quem promove à staff.** O código deixa só o super admin promover e tirar o papel, e qualificar quem aprova
- **Limite da concessão de conquista manual.** Hoje qualquer pessoa da staff cria e concede, com motivo. A pergunta 6
- **Grupo da staff do canal de denúncias.** O time decidiu 2 ou 3 pessoas designadas. Há código parcial
- **Personificar um usuário.** `PRODUCT.md` e o levantamento de lacunas tratam como ideia. Existe só como
- **Moderação além do Feed.** Hoje cobre só o Feed. Ficam de fora o Showcase, os retornos e a publicação
- **Advertência de membro.** Os termos descrevem advertência, suspensão e exclusão por conduta. A suspensão e a
- **Sugestão de issue de membro de fora.** Aprovação pela staff já confirmada; conferir o lote parcial
- **Staff vê tudo pela API.** A sessão `admin` recebe o estado inteiro, incluindo a data de nascimento e as
- **Confirmação do prazo de 3 dias.** O número existe em Regras dos squads (`staff_request_days`), mas a

## `docs/templates/pull_request_template.md`

Seções (itens de lista, linhas de tabela):

  - Tarefa
  - O que muda
  - Como testar
  - Quem fez o quê (1 itens, 0 linhas)

## `docs/validation.md`

Seções (itens de lista, linhas de tabela):

- Validação
  - Resumo (7 itens, 0 linhas)
  - Aviso de escopo
  - Decisões (0 itens, 25 linhas)
    - Suposições que o Daniel pode vetar (3 itens, 0 linhas)
  - Regras do `PRODUCT.md` que esta spec mantém (10 itens, 0 linhas)
  - Fluxos
    - Habilitação de validador (10 itens, 0 linhas)
      - Roteiro de aprovação (4 itens, 0 linhas)
    - Pedido de validação (4 itens, 0 linhas)
    - Indicação do capitão para validação (6 itens, 0 linhas)
    - Catálogo de áreas (6 itens, 0 linhas)
    - Distribuição (funil) (9 itens, 0 linhas)
      - Motivos de recusa
    - Conflito declarado (3 itens, 0 linhas)
    - Registro (5 itens, 0 linhas)
    - Publicação (4 itens, 0 linhas)
    - Contestação (5 itens, 0 linhas)
  - Modelo de dados
    - Bancos de antes de Validadores (3 itens, 0 linhas)
  - Telas
    - Membro e validador (panel-app) (0 itens, 7 linhas)
    - Administração (panel-admin) (0 itens, 6 linhas)
    - Perfil público
  - Endpoints e ações
    - Páginas (GET) (0 itens, 12 linhas)
    - Escritas (0 itens, 29 linhas)
  - Eventos de medição (0 itens, 7 linhas)
  - Ações de debug (0 itens, 8 linhas)
  - Cenários (BDD)
  - Perfil, conquistas, enquete e notificações (decisões de 04/12) (4 itens, 0 linhas)
  - Estado do protótipo (11 itens, 0 linhas)
    - Decidido em 04/12, entrega ainda pendente do MVP (6 itens, 0 linhas)
  - Em aberto
    - Outros (6 itens, 0 linhas)

Itens em "Decisões":

- Tema | Decisão
- Quem valida | Pessoa com domínio técnico na área, em geral já no mercado
- Especialidade | O validador declara uma área principal e uma secundária opcional; a staff aprova cada uma; ele só recebe pedidos delas, primeiro da principal. S…
- Área do feedback | O membro escolhe a especialidade e os focos do pedido, separados da contribuição e dos critérios de aceite da entrega
- Consentimento | A adesão pede consentimento explícito para cargo, empresa e certificações aparecerem (LGPD)
- Escopo | Retorno técnico sobre o projeto e a competência; nunca indicação ou atalho para contratação
- Cargo, empresa e certificações | Sempre visíveis; sem vínculo aparece como "autônomo" ou "sem vínculo atual"
- Redes | LinkedIn e GitHub vinculados são obrigatórios para validar; perfil público ligado
- Dados da adesão | Vêm do perfil; o que falta é preenchido na adesão e gravado no perfil
- Prova técnica | Só links na v1; currículo entra como link
- Quem aprova | Staff com a qualificação dada pelo super admin, por um roteiro único
- Retribuição | Voluntário na v1
- Squads e validadores | Independentes: abrir um squad não depende de validadores habilitados
- Pausa | O validador pede com justificativa; a staff aprova; os pedidos dele voltam para a fila
- Revisão das primeiras validações | Não existe; toda validação fica visível para a staff no admin
- Funil | Oferta com 3 dias para aceitar; 7 dias corridos para registrar depois de aceitar
- Pedidos do membro | Um pedido aberto por projeto; uma contestação em andamento conta como o pedido aberto do projeto. Uma validação por entrega e área: para ped…
- Recusa da oferta | Ocupa a vaga enquanto oferecida; recusar exige um motivo pré-configurado
- Ex-membros de squads | Não validam o squad em que estão ou estiveram, nem quem trabalhou com o membro em outro squad. **Mudou em 04/12:** antes só o mesmo proje…
- Pedir a própria validação | O membro pode pedir. Se o capitão já indicou a pessoa na mesma área, o Hub mostra a indicação e não deixa duplicar. Decidido em 04/1…
- Indicação do capitão | Convite com aceite: só vai ao validador se a pessoa aceitar, e nada fica escondido dela. **Mudou em 04/12:** a indicação de 02/12 (`squad…
- Validador que não pode pegar o pedido | O pedido passa para outro validador. A pessoa e o capitão veem "aguardando outro validador"; o motivo fica só com a staf…
- Publicação | O membro escolhe quais validações mostrar, depois de ler; cada uma sempre inteira
- Contestação | Duas rodadas: o membro escolhe o mesmo validador ou outro; na segunda, a staff decide
- Grupo de código | `validation`

Itens em "Regras do `PRODUCT.md` que esta spec mantém":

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

Itens em "Perfil, conquistas, enquete e notificações (decisões de 04/12)":

- **Projeto do squad no perfil.** Decidido (7K, Amanda e Dandan). A participação em squad faz parte da
- **Conquistas de recusa.** Decidido, por maioria (a divergência não está registrada no arquivo de
- **Enquete mensal do objetivo.** Decidido (consenso). A enquete mensal ("Como você está em relação ao seu
- **Notificações.** Sino com as não lidas, as mais recentes num painel lateral e uma página com todas. Já está no

Itens em "Decidido em 04/12, entrega ainda pendente do MVP":

- Uma validação por entrega e área, novo pedido com melhoria, indicação com aceite e sem duplicação:
- "Aguardando outro validador", motivo só para a staff e avisos apenas no sino: código parcial;
- Catálogo e regras da validação: catálogo parcial em `/admin/squads/areas`; tela própria de regras ausente.
- Participação no perfil e enquete mensal: código parcial nos domínios de perfil e Feed.
- Evidência insuficiente fora do estágio "Validado": confirmar regra em todas as leituras da jornada.
- Os fluxos acima continuam no MVP. Detalhes em [`pendencias-mvp.md`](./pendencias-mvp.md).

## Eventos

Nomes de evento na primeira coluna das tabelas de `docs/metricas.md` e de "Core Events" do
`PRODUCT_METRICS.md`.

| Evento | Onde aparece |
| --- | --- |
| `account_created` | PRODUCT_METRICS.md, docs/metricas.md |
| `account_deleted` | PRODUCT_METRICS.md, docs/metricas.md |
| `account_linked` | docs/metricas.md |
| `achievement_granted` | PRODUCT_METRICS.md, docs/metricas.md |
| `achievement_revoked` | PRODUCT_METRICS.md, docs/metricas.md |
| `data_exported` | PRODUCT_METRICS.md, docs/metricas.md |
| `delivery_accepted` | PRODUCT_METRICS.md, docs/metricas.md |
| `delivery_returned` | PRODUCT_METRICS.md, docs/metricas.md |
| `discussion_created` | docs/metricas.md |
| `discussion_replied` | docs/metricas.md |
| `discussion_solution_changed` | docs/metricas.md |
| `email_verified` | docs/metricas.md |
| `entry_test_issue_labeled` | docs/metricas.md |
| `entry_test_issue_suggested` | PRODUCT_METRICS.md, docs/metricas.md |
| `entry_test_issue_suggestion_decided` | PRODUCT_METRICS.md, docs/metricas.md |
| `entry_test_issue_unlabeled` | docs/metricas.md |
| `feed_collection_created` | docs/metricas.md |
| `feed_comment_blocked` | docs/metricas.md |
| `feed_comment_created` | docs/metricas.md |
| `feed_comment_deleted` | docs/metricas.md |
| `feed_comment_edited` | docs/metricas.md |
| `feed_comment_removed` | docs/metricas.md |
| `feed_comment_restored` | docs/metricas.md |
| `feed_post_blocked` | docs/metricas.md |
| `feed_post_collected` | docs/metricas.md |
| `feed_post_created` | PRODUCT_METRICS.md, docs/metricas.md |
| `feed_post_deleted` | docs/metricas.md |
| `feed_post_edited` | docs/metricas.md |
| `feed_post_reacted` | docs/metricas.md |
| `feed_post_removed` | docs/metricas.md |
| `feed_post_restored` | docs/metricas.md |
| `feed_post_saved` | docs/metricas.md |
| `feed_post_visibility_changed` | docs/metricas.md |
| `feed_project_published` | PRODUCT_METRICS.md, docs/metricas.md |
| `feed_project_read_failed` | PRODUCT_METRICS.md, docs/metricas.md |
| `feed_project_updated` | PRODUCT_METRICS.md, docs/metricas.md |
| `github_required_refused` | docs/metricas.md |
| `job_applied` | PRODUCT_METRICS.md, docs/metricas.md |
| `job_viewed` | PRODUCT_METRICS.md, docs/metricas.md |
| `login_locked` | PRODUCT_METRICS.md, docs/metricas.md |
| `member_reinstated` | docs/metricas.md |
| `member_suspended` | docs/metricas.md |
| `mural_event_added_to_calendar` | PRODUCT_METRICS.md, docs/metricas.md |
| `mural_post_pinned` | PRODUCT_METRICS.md, docs/metricas.md |
| `mural_post_published` | PRODUCT_METRICS.md, docs/metricas.md |
| `mural_post_unpublished` | PRODUCT_METRICS.md, docs/metricas.md |
| `mural_post_updated` | PRODUCT_METRICS.md, docs/metricas.md |
| `mural_reaction_toggled` | PRODUCT_METRICS.md, docs/metricas.md |
| `mural_viewed` | PRODUCT_METRICS.md, docs/metricas.md |
| `notification_preferences_updated` | PRODUCT_METRICS.md, docs/metricas.md |
| `objective_check_in_answered` | PRODUCT_METRICS.md |
| `onboarding_completed` | docs/metricas.md |
| `onboarding_skipped` | docs/metricas.md |
| `onboarding_started` | docs/metricas.md |
| `onboarding_step_completed` | docs/metricas.md |
| `password_changed` | docs/metricas.md |
| `password_created` | docs/metricas.md |
| `profile_about_saved` | docs/metricas.md |
| `profile_completed` | PRODUCT_METRICS.md, docs/metricas.md |
| `profile_cover_updated` | docs/metricas.md |
| `profile_published` | docs/metricas.md |
| `profile_unpublished` | docs/metricas.md |
| `report_acknowledged` | PRODUCT_METRICS.md |
| `report_appealed` | PRODUCT_METRICS.md |
| `report_created` | PRODUCT_METRICS.md |
| `report_decided` | PRODUCT_METRICS.md |
| `showcase_draft_started` | PRODUCT_METRICS.md, docs/metricas.md |
| `showcase_feedback_deleted` | PRODUCT_METRICS.md, docs/metricas.md |
| `showcase_feedback_published` | PRODUCT_METRICS.md, docs/metricas.md |
| `showcase_feedback_replied` | PRODUCT_METRICS.md, docs/metricas.md |
| `showcase_guidelines_accepted` | docs/metricas.md |
| `showcase_project_deleted` | docs/metricas.md |
| `showcase_project_published` | PRODUCT_METRICS.md, docs/metricas.md |
| `showcase_project_updated` | docs/metricas.md |
| `signup_blocked_underage` | docs/metricas.md |
| `skill_matrix_completed` | PRODUCT_METRICS.md, docs/metricas.md |
| `skill_matrix_plan_updated` | PRODUCT_METRICS.md, docs/metricas.md |
| `skill_matrix_updated` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_application_decided` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_application_submitted` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_application_withdrawn` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_captain_changed` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_captain_exit_replied` | PRODUCT_METRICS.md |
| `squad_captain_exited` | PRODUCT_METRICS.md |
| `squad_captain_invitation_answered` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_captain_invited` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_captain_leave_ended` | PRODUCT_METRICS.md |
| `squad_captain_leave_started` | PRODUCT_METRICS.md |
| `squad_continuation_declined` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_created` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_joined` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_leave_announced` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_left` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_member_reassigned` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_member_removed` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_project_area_updated` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_project_closed` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_project_created` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_project_end_approved` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_project_end_refused` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_project_end_requested` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_project_extended` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_project_extension_decided` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_project_members_carried` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_project_paused` | PRODUCT_METRICS.md |
| `squad_project_resumed` | PRODUCT_METRICS.md |
| `squad_project_review_approved` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_project_review_requested` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_rule_updated` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_subcaptain_vote_opened` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_test_approved` | PRODUCT_METRICS.md, docs/metricas.md |
| `squad_test_submitted` | PRODUCT_METRICS.md, docs/metricas.md |
| `staff_achievement_created` | PRODUCT_METRICS.md, docs/metricas.md |
| `staff_request_created` | PRODUCT_METRICS.md |
| `trajectory_record_added` | PRODUCT_METRICS.md, docs/metricas.md |
| `trajectory_record_deleted` | docs/metricas.md |
| `trajectory_record_updated` | docs/metricas.md |
| `user_role_changed` | docs/metricas.md |
| `validation_assigned` | PRODUCT_METRICS.md, docs/metricas.md |
| `validation_conflict_declared` | PRODUCT_METRICS.md, docs/metricas.md |
| `validation_contestation_decided` | docs/metricas.md |
| `validation_contested` | PRODUCT_METRICS.md, docs/metricas.md |
| `validation_nomination_answered` | PRODUCT_METRICS.md |
| `validation_nomination_created` | PRODUCT_METRICS.md |
| `validation_offer_accepted` | PRODUCT_METRICS.md, docs/metricas.md |
| `validation_offer_declined` | PRODUCT_METRICS.md, docs/metricas.md |
| `validation_published` | PRODUCT_METRICS.md, docs/metricas.md |
| `validation_recorded` | PRODUCT_METRICS.md, docs/metricas.md |
| `validation_request_expired` | PRODUCT_METRICS.md, docs/metricas.md |
| `validation_request_improvement_sent` | PRODUCT_METRICS.md |
| `validation_request_released` | docs/metricas.md |
| `validation_requested` | PRODUCT_METRICS.md, docs/metricas.md |
| `validation_review_decided` | docs/metricas.md |
| `validation_unpublished` | PRODUCT_METRICS.md, docs/metricas.md |
| `validator_application_decided` | PRODUCT_METRICS.md, docs/metricas.md |
| `validator_application_submitted` | PRODUCT_METRICS.md, docs/metricas.md |
| `validator_approver_updated` | docs/metricas.md |
| `validator_area_change_requested` | PRODUCT_METRICS.md, docs/metricas.md |
| `validator_exit_requested` | PRODUCT_METRICS.md, docs/metricas.md |
| `validator_pause_requested` | PRODUCT_METRICS.md, docs/metricas.md |

Total: 140 eventos.
## Como conferir

Na conferência final, cada frase dos arquivos acima (no commit `a89bf4f`) é procurada, com espaços e
quebras de linha normalizados, nas specs atuais e nos registros. A frase que não aparece em lugar nenhum
foi reescrita ou perdida; a conferência lê cada uma e registra o resultado num registro do tipo
Conferência.
