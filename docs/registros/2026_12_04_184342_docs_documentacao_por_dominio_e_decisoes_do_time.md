---
area: docs
tipo: Criação
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/proximos-passos.md]
commit_conferido: 11fab06
---

# Documentação por domínio e decisões do time de 04/12

## O que mudou

- `docs/proximos-passos.md` criado (+244 −0 linhas).

Seções novas ou renomeadas:

- Próximos passos
- Como ler
- O que o MVP não faz
- Squads e validação
- Comunidade e conteúdo
- Oportunidades e integrações
- Reconhecimento
- Conta, plataforma e medição
- O que ainda precisa ser decidido
- Squads
- Catálogo de áreas: o que está decidido e o que está em aberto
- Validação
- Perfil, Matriz e identidade
- Oportunidades e reconhecimento
- Decidido com discordância, e propostas
- Próximas etapas
- 1. Alinhar o código às decisões de 04/12
- 2. Fechar a medição
- 3. Conta e identidade
- 4. Squads: o que falta depois das decisões
- 5. Validação: o que falta depois das decisões
- 6. Comunidade
- 7. Etapa 3: Vagas exclusivas
- 8. Etapa 4: Reconhecimento
- Ideias sem escopo

## Por quê

Atualiza PRODUCT.md e PRODUCT_METRICS.md para o MVP, reescreve docs/squads.md e
docs/validation.md com as decisões fechadas, e cria os documentos de feed, mural,
landing, notificações e ajuda, denúncias e pedidos, identidade e perfil,
competências, privacidade, integrações, staff, métricas e próximos passos.

## Specs atualizadas

- docs/proximos-passos.md

## Diff original

Reconstruído de `git show 11fab06`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/proximos-passos.md b/docs/proximos-passos.md
new file mode 100644
index 0000000..d4ac692
--- /dev/null
+++ b/docs/proximos-passos.md
@@ -0,0 +1,244 @@
+# Próximos passos
+
+O que vem depois do MVP. O `PRODUCT.md` atual descreve o MVP. Este documento diz o que fica para as
+próximas etapas e o que ainda precisa ser decidido.
+
+Conferido no código e nos docs em 04/12/2026. Fontes:
+
+- `PRODUCT.md` (Release Strategy) e `PRODUCT_METRICS.md`;
+- `docs/squads.md`, `docs/validation.md`, `docs/showcase.md`, `docs/achievements/spec.md` e `docs/metricas.md`;
+- as decisões do time de 04/12 (conversa do WhatsApp e o documento de decisões de squads e perfil).
+
+## Como ler
+
+- **Decidido:** o time respondeu. "Maioria" quer dizer que alguém discorda.
+- **Em aberto:** sem decisão. Não é regra.
+- **Ideia:** anotação ou sugestão, sem escopo.
+- Este documento não inventa regra nem data. Onde a fonte não diz, escreve "sem registro".
+
+Suposição: o MVP são as etapas 1 e 2 do Release Strategy (Fundação; Squads e validação). As etapas 3
+(Vagas exclusivas) e 4 (Reconhecimento: XP e conquistas) vêm depois. O `PRODUCT.md` ainda descreve as
+quatro. O código já tem Matriz, Showcase e Mural, que o `PRODUCT.md` não cita na etapa 1.
+
+## O que o MVP não faz
+
+### Squads e validação
+
+| Item | Estado | Hoje no código | Fonte |
+| --- | --- | --- | --- |
+| Contestação de "Ainda não atende" | Decidido: depois do MVP (03/12) | Quem recebe "Ainda não atende" pode se candidatar de novo. Sem ação, banco nem tela. As regras desenhadas estão em `docs/squads.md` | `docs/squads.md`, seção "Contestação" |
+| Segunda opção de função e Full-stack | Decidido (03/12) | Cada candidatura é a uma função. As funções são Front-end, Back-end e Mobile. Não há Full-stack | `docs/squads.md`, "Candidatura por função" |
+| Mudança de critérios com candidatura aberta | Decidido (03/12) | Os critérios ficam fixos durante o projeto. Versões do questionário são ideia do Renan e da Sther e vão para a validação do time | `docs/squads.md` |
+| Teste de entrada por nível (issues iniciante, intermediário, avançado) | Decidido (04/12) | Um teste só: um PR com merge num repositório da He4rt. O nível do projeto fica nos critérios por função | Decisões de 04/12 |
+| Pesos por critério | Decidido (04/12) | Hoje: metade dos critérios, nenhum obrigatório. Para o MVP o time decidiu "Essencial" e "Desejável", ainda fora do código | Decisões de 04/12 |
+| Tela de configuração do catálogo de áreas | Decidido (04/12): a staff configura, numa tela parecida com a de Regras dos squads. **Ainda não existe** | Não há tela. As funções são fixas no código (`RoleId`: Front-end, Back-end, Mobile). A staff só ajusta números em `/admin/squads/rules` | Decisões de 04/12 |
+| Trabalho sem PR (Figma, facilitação, documentação fora do repositório) | Decidido: etapa futura | Só trabalho com PR vira entrega | `docs/squads.md` |
+
+### Comunidade e conteúdo
+
+| Item | Estado | Hoje no código | Fonte |
+| --- | --- | --- | --- |
+| Enquete mensal do objetivo | Decidido (consenso, 04/12). Depende de Feed e Matriz | Não existe. O Feed ainda tem a pergunta "quanto isso aproximou você do objetivo" | Decisões de 04/12 |
+| Notificações do Mural | Fica para depois | São simuladas: o evento grava `notificationMode: 'simulation'` e não envia nada | `PRODUCT.md`, `docs/metricas.md` |
+| Denúncia e edição no Showcase | Pendente no doc | Não há botão de denunciar nem "Editar projeto" | `docs/showcase.md`, "Ordem de implementação" |
+| Moderação manual além do Feed | Fica para depois | A moderação do admin só cobre o Feed (publicações e comentários) | `src/modules/panel-admin/routes.tsx` |
+| Canal de denúncias e pedidos à staff | Decidido (04/12), sem tela | Não existe | Decisões de 04/12 |
+
+### Oportunidades e integrações
+
+| Item | Estado | Hoje no código | Fonte |
+| --- | --- | --- | --- |
+| Vagas exclusivas e consentimento | Roadmap: etapa 3 | Nenhuma rota, tela ou ação. `job_viewed` e `job_applied` nunca disparam | `PRODUCT.md` |
+| Selo público "Aberta a oportunidades" | Decidido: fora do MVP (7K) | Existe só um interruptor no perfil que a administração vê. Ele não aparece no perfil público | Decisões de 04/12 |
+| Contato de recrutadores, com consentimento | Roadmap: etapa 3 | Não existe | `PRODUCT.md`: "Nada sai da comunidade sem consentimento" |
+| Integrações com Basement e Job Finder (Vagalupa) e identidade única | Planejado no `PRODUCT.md` | Só o campo `origin` da conta (`hub`, `basement`, `job-finder`). Sem integração | `PRODUCT.md`, "Operating Context" |
+
+### Reconhecimento
+
+| Item | Estado | Hoje no código | Fonte |
+| --- | --- | --- | --- |
+| XP | Roadmap: etapa 4 | Não existe. Os valores da tabela do `PRODUCT_METRICS.md` são hipótese v0 | `PRODUCT_METRICS.md` |
+| Conquistas sem regra | Fica para depois | 37 das 84 conquistas do catálogo têm regra no código (as 86 numeradas, menos 2 removidas). As outras 47 não têm. A nota de 04/12 conta 46 de 86 | `src/mocks/achievements.ts` |
+| Concessão manual de conquistas | Fica para depois | Não há tela no admin | `src/modules/panel-admin/routes.tsx` |
+
+### Conta, plataforma e medição
+
+| Item | Estado | Hoje no código | Fonte |
+| --- | --- | --- | --- |
+| PostHog e Clarity | Decidido em 04/12: integrar. Ainda não implementado | Os eventos só gravam numa tabela local. O aviso de coleta diz que as duas ferramentas estão ativas. O mapa para a engenharia está em `docs/metricas.md` | `docs/metricas.md` |
+| Login com Discord e Google | Fica para depois | Os botões aparecem e falham fora do modo debug | Levantamento de lacunas, 04/12 |
+| Excluir a própria conta | Fica para depois. Daniel decidiu (02/12) o que acontece com as validações: somem para o membro, inclusive no perfil, e ficam no histórico de quem registrou | O Hub não tem a opção. Excluir usuário no admin falha em quem tem registros | `docs/validation.md`, levantamento de lacunas |
+| Personificação pela staff | Fica para depois | Só existe como atalho do painel de debug | Levantamento de lacunas, 04/12 |
+| Banners da home | Fica para depois | Há modelo e seed (`homeBanners`), sem tela | `src/mocks/db.ts` |
+| Docs complementares inexistentes | Pendente | O `PRODUCT.md` cita squads, validação, métricas, competências, privacidade e integrações. Existem squads, validação e métricas (`docs/metricas.md`). Faltam competências, privacidade e integrações | `PRODUCT.md`, `docs/` |
+
+Sem decisão escrita em doc (login, excluir conta, personificação, banners, moderação, conquistas sem
+regra): neste documento ficam para depois do MVP. Confirmar com o time.
+
+## O que ainda precisa ser decidido
+
+Todos os itens abaixo estão **em aberto**.
+
+"Quem decide": as fontes não dão um dono para cada decisão. A coluna cita quem a fonte aponta. Onde ela
+não aponta, escreve "Time". Daniel e Renan não responderam às decisões de 04/12. Responderam 7K,
+Amanda e Sther, além da Dandan.
+
+### Squads
+
+| # | Pergunta | Quem decide | O que bloqueia | O que já se sabe |
+| --- | --- | --- | --- | --- |
+| 1 | O que é "mudar a natureza" do teste de entrada, e quem decide? | Time | A regra "vale para sempre e para qualquer squad": sem isso não se sabe quando refazer o teste | O teste é um PR com merge, revisado por qualquer pessoa da staff. Vale para sempre |
+| 2 | Quem aprova uma issue sugerida por membro de fora? | Time | A lista de issues na página do teste de entrada, quando a sugestão vem de fora | A staff e os capitães marcam issues com um rótulo. Membros de fora podem sugerir (7K). Sem issues: "Sem issues no momento" e a opção de propor uma melhoria |
+| 3 | Quais áreas entram na lista do MVP, e como a validação trata PO e QA? A tela do catálogo já está decidida (ver abaixo) | Time | A lista inicial do catálogo e a ordem de abrir cada área na validação. Função nova só entra depois de abrir a área na validação | Hoje: Front-end, Back-end e Mobile. O 7K sugeriu Análise de Dados, Infraestrutura, QA, DevOps, Cybersecurity e PO (se o capitão não for o PO). Na v1 a validação é só de desenvolvimento; Dados e QA são focos dentro das áreas (`docs/validation.md`) |
+| 4 | Estado "descartado" do projeto ou "só encerra concluído"? | Dandan confirma | O fluxo do projeto que não tem como seguir | A decisão de 04/12 diz que o projeto só encerra com os critérios de aceite cumpridos. A proposta de projeto "descartado" (7K e Dandan) a contradiz. As entregas aceitas e validadas ficariam na trajetória |
+| 5 | Prazo e prorrogação do afastamento temporário do capitão. Quem pode ser interino? | Time | A regra do afastamento temporário | Decidido: o subcapitão assume; sem subcapitão, a staff convida um interino; só se ninguém assumir o projeto pausa. Proposta da Dandan, sem confirmação: prazo de 30 dias com uma prorrogação pela staff; interino pode ser subcapitão, alguém do squad ou alguém sem squad; capitão ou membro de outro squad não pode |
+| 6 | O que acontece com candidatura e lista de espera quando o projeto é pausado? | Time | A pausa do projeto | O 7K respondeu "Sim", sem dizer a quê. A Amanda: com o projeto pausado, as pessoas ficam livres para outro projeto da mesma área e perdem a vaga reservada |
+| 7 | A staff pode convidar o capitão de outro squad ativo? | Time | O convite de capitão vindo de outro squad | Maioria: sim, o capitão aceita ou recusa e sai do squad atual pela regra da saída. Amanda e Sther aceitaram. O 7K discorda: desfalca o squad |
+| 8 | O capitão que pausou fica bloqueado de conduzir outro projeto? | Time | O acompanhamento do capitão | Só a Amanda respondeu: fica bloqueado, salvo justificativa plausível. Já está decidido que o Hub não bloqueia ninguém sozinho |
+
+#### Catálogo de áreas: o que está decidido e o que está em aberto
+
+| Ponto | Estado | Detalhe |
+| --- | --- | --- |
+| Existe um catálogo de áreas de desenvolvimento, definido e configurado pela staff | **Decidido** (04/12) | A staff mexe numa tela parecida com a de Regras dos squads. As áreas se ligam às áreas da validação |
+| A tela de configuração | **Decidido, ainda não existe** | Não há rota nem ação. Hoje as funções são fixas no código (Front-end, Back-end e Mobile) |
+| O capitão escolhe as funções do projeto | **Decidido** (04/12) | Ao criar o projeto, ele marca as funções de que precisa. As demais ficam ocultas. A validação segue as funções do projeto |
+| Área nova no catálogo | **Decidido** (04/12) | Entra depois de abrir a área na validação |
+| Quais áreas entram no MVP | **Em aberto** | O 7K sugeriu Análise de Dados, Infraestrutura, QA, DevOps, Cybersecurity e PO. Nada foi aprovado. Sem registro de quem decide |
+| Como a validação trata PO e QA | **Em aberto** | A validação da v1 é só de desenvolvimento |
+
+### Validação
+
+| # | Pergunta | Quem decide | O que bloqueia | O que já se sabe |
+| --- | --- | --- | --- | --- |
+| 9 | Quem não pode validar: ninguém do squad, ou só quem é do mesmo projeto? | Time. As regras de validação em `docs/validation.md` vêm do Daniel | Alinhar o doc ao código | `docs/validation.md` e o `PRODUCT.md` dizem "de fora do squad". O código tira só quem é do mesmo projeto. A pergunta do 7K está sem decisão |
+| 10 | Trocar "ainda não" por "Retorno para crescer"? | Time | O texto do resultado da indicação do capitão | Ninguém respondeu |
+| 11 | Mínimo de anos de atuação para ser validador? | Time | O roteiro de aprovação | `docs/validation.md`: a sugestão é não fixar na v1 e calibrar na prática |
+| 12 | Como fica a validação aberta (P19)? | Time | Não dá para dizer: o repositório não descreve a P19 | Vem do levantamento de Validadores. Descrever antes de decidir |
+| 13 | Os Avisos da validação passam para o sino, e o painel Avisos sai? | Time | A tela da fila do validador | Hoje os avisos estão no sino e num painel lateral aberto pela fila |
+
+### Perfil, Matriz e identidade
+
+| # | Pergunta | Quem decide | O que bloqueia | O que já se sabe |
+| --- | --- | --- | --- | --- |
+| 14 | O interruptor "Aberta a oportunidades", que só a staff vê, continua? | Time | Sem registro | O selo público fica fora do MVP (7K). Sugestão: o interruptor continua como está |
+| 15 | Matriz: o membro pode baixar a meta? | Time | A regra da meta da Matriz | Hoje a meta só pode ficar no nível de hoje ou acima. Preferência da Dandan: poder refazer a autoavaliação e baixar o nível. O time não respondeu |
+| 16 | Senioridade e áreas da Matriz | Time | A Matriz como parte do perfil | O `PRODUCT.md` diz "sem senioridade geral". A Matriz pede de Júnior 1 a Sênior. A Matriz tem 4 áreas (Front-end, Back-end, Cybersegurança e QA), o perfil tem 8 e a validação tem 3 |
+| 17 | 18+ vale para contas que vêm da Basement e do Job Finder? | Time | A integração e a identidade única | O Hub exige 18 anos no cadastro. O `PRODUCT.md` também fala em proteção para menores de idade (LGPD) |
+
+### Oportunidades e reconhecimento
+
+| # | Pergunta | Quem decide | O que bloqueia | O que já se sabe |
+| --- | --- | --- | --- | --- |
+| 18 | Critério de acesso ao mural de vagas | Time | A etapa 3 inteira e a checklist de acesso | `docs/achievements/spec.md`: opção A (piso literal do roadmap), B (piso com tempo de evidência, recomendada) ou C (tempo de casa e publicações, que muda o `PRODUCT.md`). Regra de hoje: ter participado de squad ou ter validação registrada |
+| 19 | "Participou de squad" é entrar ou ter entrega aceita? | Time | O piso de acesso à vaga e as conquistas de squad | Pergunta 2 da spec de conquistas |
+| 20 | Evidência insuficiente conta para "Validado"? | Time | O estágio "Validado" da jornada | Pergunta 3 da spec de conquistas. A validação com evidência insuficiente é uma validação registrada |
+| 21 | O XP aparece no perfil sem comparação com outros membros? | Time | O perfil público na etapa 4 | Pergunta 5 da spec. O `PRODUCT.md` já diz que XP não aparece em ranking |
+| 22 | Qual é a fonte para "He4rt antes do Hub"? | Time | A conquista 80, que é manual | Pergunta 7 da spec. Opções citadas: cargo do Discord, cadastro antigo |
+
+Quem concede conquista manual, e com que limite, também está em aberto (pergunta 6 da spec).
+
+### Decidido com discordância, e propostas
+
+| Tema | Estado em 04/12 | Posições |
+| --- | --- | --- |
+| Saída do capitão | Decidido, maioria | Sai na hora, com o motivo só para a staff. Assume o subcapitão, depois alguém indicado pelo capitão que sai, e só então a staff aloca um capitão temporário |
+| Troca de capitão | Proposta | Motivo obrigatório, só para a staff. O histórico registra a troca e a data. Ninguém contestou |
+| Projeto sem como seguir | Maioria (7K e Dandan), sem decisão final | Depois de 14 dias sem capitão, aparece em Acompanhamento. O projeto "descartado" depende do item 4 |
+| Votação de subcapitão | Decidido, maioria | Abre 7 dias depois que o capitão assume, com 3 dias de inscrição e 3 de votação. O 7K pediu 1 a 2 dias |
+
+## Próximas etapas
+
+Em ordem de dependência. Sem datas. Cada passo diz o que precisa estar pronto antes.
+
+### 1. Alinhar o código às decisões de 04/12
+
+Depende de: nada além das decisões já fechadas. Não inclui o que está só como proposta (troca de capitão) nem o que ainda não tem decisão final (capitão de outro squad, projeto sem como seguir).
+
+- GitHub exigido só para entrar em squad, se candidatar e pedir validação. Hoje o onboarding só termina com o GitHub vinculado.
+- Critérios "Essencial" e "Desejável" (até 2 essenciais por função, de 1 a 5 critérios; apta com todos os essenciais e metade dos desejáveis).
+- Atividade para inatividade: commits, reviews e comentários em PR ou issue. Hoje o código não conta review nem comentário.
+- Prazos de 7 e 14 dias de inatividade e 3 dias de resposta, ajustáveis na tela de Regras dos squads.
+- Revisão do projeto do capitão pela staff, com checklist e prazo de 3 dias.
+- Tela do catálogo de áreas, para a staff configurar (decidida em 04/12, ainda não existe). A lista de áreas do MVP depende do item 3.
+- Encerramento só com critérios cumpridos, e "Projeto encerrado" no lugar de "Encerrada" na candidatura.
+- Saída do capitão com sucessão, e o histórico do capitão para a staff.
+- Participação em squad sempre no perfil, sem o interruptor de esconder.
+- Votação de subcapitão com os prazos de 04/12.
+- Quem segue no projeto novo, e uma validação por entrega e área.
+
+### 2. Fechar a medição
+
+Depende de: decidir quais dos 48 eventos fora do `PRODUCT_METRICS.md` entram (`docs/metricas.md`).
+
+- Integrar PostHog e Clarity, ou corrigir o aviso de coleta.
+- Definir os eventos que faltam: `validation_request_expired` não existe; `job_*` dependem da etapa 3.
+- Sem isso as hipóteses v0 não têm dado para a revisão de 60 dias.
+
+### 3. Conta e identidade
+
+Depende de: item 17 (18+), para o que cruza com Basement e Job Finder.
+
+- Login real com Discord e Google, ou tirar os botões.
+- Excluir a própria conta, com a regra das validações que o Daniel decidiu em 02/12.
+- Docs de competências, privacidade e integrações, antes da integração.
+- Integração com Basement e Job Finder e identidade única, com origem, integridade e histórico preservados.
+
+### 4. Squads: o que falta depois das decisões
+
+Depende de: itens 1 a 8 decididos e do passo 1.
+
+- Contestação de "Ainda não atende" (regras em `docs/squads.md`).
+- Pesos por critério, depois de "Essencial" e "Desejável" estarem no ar.
+- Teste de entrada por nível, depois do teste único e dos critérios por função.
+- Segunda opção de função e Full-stack, junto com o catálogo de funções (item 3).
+- Mudança de critérios com candidatura aberta, junto com a decisão sobre versões do questionário.
+- Trabalho sem PR.
+- Afastamento temporário, pausa e capitão de outro squad, conforme as respostas.
+
+### 5. Validação: o que falta depois das decisões
+
+Depende de: itens 9 a 13 decididos.
+
+- Alinhar quem não pode validar no doc e no código.
+- Indicação do capitão para a validação, com o texto do item 10.
+- Áreas novas da validação, quando o catálogo de funções crescer (item 3).
+
+### 6. Comunidade
+
+Depende de: passos 1 e 2, e da Matriz.
+
+- Enquete mensal do objetivo. Depende de Feed e Matriz.
+- Moderação manual além do Feed, denúncia e "Editar projeto" no Showcase, e o canal de denúncias (sem prazo fixo para a decisão final; primeira resposta em até 3 dias).
+- Notificações do Mural pelo sino.
+
+### 7. Etapa 3: Vagas exclusivas
+
+Depende de: itens 18 a 20 decididos, de consentimento por candidatura e do passo 3.
+
+- Mural de vagas curado, só para quem tem evidência. Nunca agrega vagas de outros sites.
+- Consentimento ativo e revogável para tudo o que ainda não foi enviado.
+- Eventos `job_viewed` e `job_applied`.
+- Depois: selo público "Aberta a oportunidades" e contato de recrutadores, com consentimento.
+
+### 8. Etapa 4: Reconhecimento
+
+Depende de: itens 21 e 22, da regra das conquistas e, para "Curso concluído na Basement", da integração do passo 3.
+
+- XP apurado pela plataforma (nunca por mensagem, voz ou presença).
+- Regras para as conquistas que não têm.
+- Concessão manual, depois de decidir quem concede e com que limite.
+
+## Ideias sem escopo
+
+Sem decisão e sem dono. Nada aqui é regra.
+
+| Ideia | Origem | O que existe hoje |
+| --- | --- | --- |
+| Central de ajuda: ícone ao lado do sino, perguntas por tópico (Squads, Candidatura, Inatividade, Validação, Perfil), com imagens e "Copiar como Markdown"; no fim, "Ainda com dúvida?" leva à fila de Pedidos | Dandan, 04/12 | Sem tela |
+| Prévia do Instagram na landing, com seleção manual de 3 a 6 posts pela staff | Dandan, 04/12 | A landing não tem Instagram |
+| Mural "Para publicar": rascunho automático quando as candidaturas reabrem, revisado e publicado pela staff | Dandan, 04/12 | O Mural tem rascunho e agendamento feitos à mão pela staff |
+| Convite do WhatsApp só para quem está logado | Dandan, 04/12 | Sem registro |
+| Banners da home | Sem registro | Modelo e seed, sem tela |
+| Versões do questionário de critérios | Renan e Sther | Os critérios são fixos durante o projeto |
+| Escala da enquete: Começando, Avançando, Perto, Cheguei | Sugestão, 04/12 | A enquete não existe |
````
