---
area: docs
tipo: Criação
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/pendencias-mvp.md, docs/proximos-passos.md]
commit_conferido: 3f904e3
---

# Consolidar decisões e trabalho parcial do MVP

## O que mudou

- `docs/pendencias-mvp.md` criado (+95 −0 linhas).
- `docs/proximos-passos.md` alterado (+45 −249 linhas).

Seções novas ou renomeadas:

- Pendências do MVP
- Como ler o estado
- Bloqueio técnico atual
- Código presente antes da interrupção
- Lotes parciais — continuam pendentes do MVP
- Sem entrega completa — pendentes do MVP
- Pontos que ainda precisam de resposta
- Encerramento da rodada
- Depois do MVP
- Anotações para retomar, sem escopo fechado
- Decisões já fechadas que não devem ser reabertas por falta de tela

Seções retiradas ou renomeadas:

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
- Decidido pela Dandan em 04/12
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

Atualiza PRODUCT, métricas e documentação por domínio, separando pendências
do MVP das próximas etapas. Preserva os lotes parciais de implementação,
modelagem, telas e testes para continuidade na branch de trabalho.

Verificação: build bloqueado por nominationId e improvement duplicados
em src/mocks/db.ts. Lint termina com dois avisos. Não representa MVP pronto.

## Specs atualizadas

- docs/pendencias-mvp.md
- docs/proximos-passos.md

## Diff original

Reconstruído de `git show 3f904e3`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/pendencias-mvp.md b/docs/pendencias-mvp.md
new file mode 100644
index 0000000..6b5eb99
--- /dev/null
+++ b/docs/pendencias-mvp.md
@@ -0,0 +1,95 @@
+# Pendências do MVP
+
+Revisão de 05/12/2026. O escopo decidido está no `PRODUCT.md` e nos documentos de cada domínio.
+Esta lista separa **trabalho que falta para o MVP** de **próximas etapas**, em
+[`proximos-passos.md`](./proximos-passos.md). Não terminar uma tela não a retira do MVP.
+
+Por orientação da Dandan, esta rodada atualiza somente documentação. Nenhuma implementação adicional
+é autorizada por esta lista. As alterações parciais deixadas pelos subagentes foram preservadas.
+
+## Como ler o estado
+
+- **Código presente:** há implementação identificável. Não significa publicação nem teste em produção.
+- **Parcial — pendente do MVP:** há arquivos, ações ou modelo, mas a integração e a verificação não terminaram.
+- **Sem implementação — pendente do MVP:** falta a capacidade necessária ao escopo.
+- **Decisão pendente:** não transformar sugestão ou número de exemplo em regra sem confirmação.
+
+## Bloqueio técnico atual
+
+Em 05/12, `bun run build` falhou com `TS2300` em `src/mocks/db.ts`: `nominationId` e `improvement`
+estão declarados duas vezes. `bun run lint` terminou com avisos em `users-table.tsx` (export para
+Fast Refresh) e `captain-succession.tsx` (`Date.now()` durante o render).
+
+Antes de tratar os lotes parciais como entregues, falta integrar os tipos, schema, leitura e escrita;
+executar build, lint e testes; e conferir as telas nos tamanhos e temas exigidos pelo `AGENTS.md`.
+Nesta rodada não houve correção de código nem nova verificação visual.
+
+**Bloqueio de privacidade:** o handler `answerObjectiveCheckIn` ainda envia `objective` e `progress`
+nas propriedades de `objective_check_in_answered`. A resposta deve ficar fora dos eventos, só com a
+pessoa; a staff recebe agregados sem nomes. Corrigir antes da coleta externa. Evidência e caminho em
+[`metricas.md`](./metricas.md).
+
+## Código presente antes da interrupção
+
+Estes fluxos têm implementação registrada em commits locais. A verificação conjunta do checkout
+continua bloqueada pelo problema acima.
+
+| Domínio | O que já tem código | Onde conferir |
+| --- | --- | --- |
+| Conta | GitHub opcional no onboarding; criar/trocar senha; limite de 5 tentativas e espera de 15 minutos; exportar dados e excluir a própria conta | `identidade-e-perfil.md`; autenticação e configurações de conta |
+| Login social | Rotas OAuth de Discord e Google, além do GitHub; botões mantidos | `integracoes.md`; `server/social-oauth.ts`. Faltam credenciais e teste com os provedores |
+| Squads | Saída de membro com confirmação e 24 horas para desfazer; restrição ao convite de capitão de outro squad sem subcapitão no de origem | `squads.md`; ações de membros e de administração de squads |
+| Validação | Conflito considera histórico de squad e de trabalho conjunto, não só o projeto atual | `validation.md`; `src/mocks/validation.ts` |
+| Notificações | Sino em painel lateral, até três recentes e página completa; preferências por tipo | `notificacoes-e-ajuda.md` |
+| Administração | Lista, suspensão, papéis e exclusão permanente de usuários; log de atividade | `staff.md`; `/admin/users` e `/admin/system/activity` |
+| Feed e Showcase | Desfazer remoção no Feed, editar comentário próprio; autor editar e excluir projeto no Showcase | `feed.md`; `showcase.md` |
+| Conquistas manuais | Staff criar, conceder e revogar; origem indicada no perfil | `staff.md`; `/admin/community/achievements`. XP continua fora do MVP |
+
+## Lotes parciais — continuam pendentes do MVP
+
+| Domínio | Entrega que falta concluir e validar | Base encontrada no checkout |
+| --- | --- | --- |
+| Projeto de squad | Rascunho do capitão, checklist da staff, prazo de 3 dias e destaque sem aprovação automática | Formulários de projeto, `project-review-decision.tsx`, Pedidos e teste `squad-project-review.test.ts` |
+| Funções e áreas | Catálogo compartilhado com validação, funções do projeto e critérios Essencial/Desejável | `/admin/squads/areas`, `criterion-kind.tsx`, tipos e schema. A página encontrada só ativa/desativa as áreas já abertas na validação; não é uma tela completa de regras da validação |
+| Entrada | Lista de issues do teste, sugestão de membro, aprovação pela staff e aviso no sino | Página do teste, ações de sugestões, integração GitHub e tabelas. Conferir fluxo real, não só simulado |
+| Ciclo do projeto | Encerrar só com critérios cumpridos, sem espera de 7 dias para novo pedido; candidatura mostra "Projeto encerrado"; squad inativo preserva histórico | Ações, componentes de encerramento e catálogo de squads alterados |
+| Lugares por função | Aceite respeita a função; realocação permite outro lugar livre, com aviso e escolha explícita da função de destino; nenhum projeto sem funções | Ações de candidatura/realocação e formulários. Falta comprovar os casos de função lotada e troca de função |
+| Atividade | Aviso aos 7 dias, liberação a partir de 14 e resposta em 3; commits, abertura de PR, reviews e comentários contam; board não conta; liberação exige retorno | `src/mocks/squads.ts`, webhooks, ações de membros e regras. Conferir atividade real e os dois ciclos de mensagem |
+| Capitão | Saída imediata, motivo privado, sucessão, aceite dos convites, resposta da staff e avisos ao squad/sino | `captain-leave-card.tsx`, `captain-succession.tsx`, ações e modelo. Não confundir com a saída de membro em 24 horas |
+| Continuidade | Eleição automática 7/3/3, reposição de subcapitão e proteção do squad de origem na transferência | Regras e rotina de acompanhamento alteradas. Conferir a ausência de subcapitão durante eleição, sem inventar nomeação automática |
+| Afastamento e pausa | Interino mantém trabalho, mas não pede conclusão; só pausar em último caso, com motivo, lembrete à staff e bloqueio de 14 dias ajustável para o capitão que pausou | Funções de afastamento/pausa/retomada e componentes de acompanhamento. Prazos não confirmados do afastamento continuam para decisão |
+| Validação | Uma validação por entrega e área, novo pedido com melhoria, indicação com aceite e sem duplicação, "Retorno para crescer" e "aguardando outro validador" | `validation-nominations.ts`, `/app/validation/nominations`, ações e modelo. O link de melhoria ainda precisa de conferência de origem/evidência |
+| Avisos de validação | Só no sino; filtro "Validação" em todas as notificações, sem painel duplicado | Filtro presente em `/app/notifications`; `notices-panel` removido. Falta validação integrada |
+| Perfil | Participação em squad sempre na trajetória do perfil publicado, sem controle individual de ocultar | Configurações de trajetória, grafo e páginas públicas alterados |
+| Objetivo | Enquete mensal no lugar da pergunta obrigatória do diário; histórico só da pessoa e agregado sem nomes para a staff | `objective-check-ins.ts`, card, histórico, ações e schema. Conferir recorte da API e dados antigos |
+| Denúncias e pedidos | Canal restrito a 2 ou 3 designados, provas, primeira resposta em 3 dias, decisão e recurso sem expor denunciante | `/app/staff`, `/admin/community/reports`, ações, `reports.ts` e modelo. Conferir autorização e anonimato de ponta a ponta |
+| Ajuda | Página por tópicos, imagens, cópia Markdown, links à pergunta certa e envio de dúvida à staff | `/app/help`, conteúdo e componentes. Falta revisão de conteúdo, renderização e fluxo de envio |
+
+## Sem entrega completa — pendentes do MVP
+
+| Item | O que falta |
+| --- | --- |
+| Regras da validação | Tela configurável semelhante à de squads e integração das áreas compartilhadas. As rotas atuais têm validadores, fila, registros e contestações; não há rota própria de regras |
+| Competências e Matriz | Unificar as informações que tratam do mesmo assunto, seguindo as áreas da validação. Discussões sobre senioridade e redução da meta ficam com Amanda nos próximos passos |
+| Medição | Integrar PostHog e Clarity, configurar mascaramento e testar coleta. Evento local não comprova envio externo; mapa em `metricas.md` |
+| Contas e idade | Aplicar a regra 18+ também à entrada de contas da Basement/Job Finder. Não há base antiga a migrar; o contrato de integração não deve permitir contornar a regra |
+| Login em produção | Configurar apps, callbacks e credenciais dos provedores; testar login, vínculo, cancelamento e conta existente. Não esconder Discord/Google |
+| E-mail | Completar o fluxo de confirmação na interface e configurar envio externo. A rota da API e a caixa local não bastam para entrega ao membro |
+| Remanescentes do Fórum | O domínio vigente é Showcase. Revisar rotas, links, eventos e cópia de Fórum ainda no código; não documentar esses restos como funcionalidade aprovada |
+| Comunicado fixado | Manter no Feed. Não destacar o fixado na landing; conferir a seleção da prévia pública |
+
+## Pontos que ainda precisam de resposta
+
+Não bloqueiam a redação das regras que já estão fechadas. Também não autorizam preencher lacunas com suposições.
+
+- **Pausa:** qual o tratamento das candidaturas, ofertas e lista de espera já em andamento? A prioridade da lista antes de anunciar no Mural foi pedida; os prazos durante a pausa não ficaram claros.
+- **Afastamento:** duração e eventual prorrogação; prazo de cada passo da sucessão. Os exemplos de 30 e 2 dias não estão confirmados nesta conversa.
+- **Lembrete da pausa:** a staff precisa recebê-lo, mas a periodicidade não foi fechada. Os 7 dias usados no código parcial são valor de implementação, não decisão do time.
+- **Exclusão de conta:** alinhar Termos e a decisão de 02/12 sobre histórico das validações. Não afirmar que é preciso apagar o histórico do validador: o texto citado diz que ele permanece.
+- **Troca de capitão:** a proposta de histórico público só com troca/data e motivo só para a staff foi levada ao time; não registrar silêncio como aprovação.
+- **Áreas novas:** manter as atuais da validação; PO, QA e outras habilitações independentes não entram só por terem sido sugeridas.
+
+## Encerramento da rodada
+
+Documentação atualizada não significa MVP entregue. Há commits locais e implementação parcial não commitada,
+sem verificação conjunta concluída. Esta rodada não faz commit, push, merge nem implantação.
diff --git a/docs/proximos-passos.md b/docs/proximos-passos.md
index 8938736..8c91ff0 100644
--- a/docs/proximos-passos.md
+++ b/docs/proximos-passos.md
@@ -1,255 +1,51 @@
 # Próximos passos
 
-O que vem depois do MVP. O `PRODUCT.md` atual descreve o MVP. Este documento diz o que fica para as
-próximas etapas e o que ainda precisa ser decidido.
+O `PRODUCT.md` define o MVP. As entregas desse escopo que ainda faltam estão em
+[`pendencias-mvp.md`](./pendencias-mvp.md), inclusive telas parciais deixadas pelos subagentes.
+Este documento guarda apenas evoluções posteriores e questões ainda sem definição.
 
-Conferido no código e nos docs em 04/12/2026. Fontes:
+Revisão de 05/12/2026, a partir das decisões do time e das confirmações da Dandan nesta conversa.
+Uma preferência, uma sugestão técnica ou a ausência de objeção não vira decisão do time.
 
-- `PRODUCT.md` (Release Strategy) e `PRODUCT_METRICS.md`;
-- `docs/squads.md`, `docs/validation.md`, `docs/showcase.md`, `docs/achievements/spec.md` e `docs/metricas.md`;
-- as decisões do time de 04/12 (conversa do WhatsApp e o documento de decisões de squads e perfil).
+## Depois do MVP
 
-## Como ler
-
-- **Decidido:** o time respondeu. "Maioria" quer dizer que alguém discorda.
-- **Em aberto:** sem decisão. Não é regra.
-- **Ideia:** anotação ou sugestão, sem escopo.
-- Este documento não inventa regra nem data. Onde a fonte não diz, escreve "sem registro".
-
-Suposição: o MVP são as etapas 1 e 2 do Release Strategy (Fundação; Squads e validação). As etapas 3
-(Vagas exclusivas) e 4 (Reconhecimento: XP e conquistas) vêm depois. O `PRODUCT.md` ainda descreve as
-quatro. O código já tem Matriz, Showcase e Mural, que o `PRODUCT.md` não cita na etapa 1.
-
-## O que o MVP não faz
-
-### Squads e validação
-
-| Item | Estado | Hoje no código | Fonte |
-| --- | --- | --- | --- |
-| Contestação de "Ainda não atende" | Decidido: depois do MVP (03/12) | Quem recebe "Ainda não atende" pode se candidatar de novo. Sem ação, banco nem tela. As regras desenhadas estão em `docs/squads.md` | `docs/squads.md`, seção "Contestação" |
-| Segunda opção de função e Full-stack | Decidido (03/12) | Cada candidatura é a uma função. As funções são Front-end, Back-end e Mobile. Não há Full-stack | `docs/squads.md`, "Candidatura por função" |
-| Mudança de critérios com candidatura aberta | Decidido (03/12) | Os critérios ficam fixos durante o projeto. Versões do questionário são ideia do Renan e da Sther e vão para a validação do time | `docs/squads.md` |
-| Teste de entrada por nível (issues iniciante, intermediário, avançado) | Decidido (04/12) | Um teste só: um PR com merge num repositório da He4rt. O nível do projeto fica nos critérios por função | Decisões de 04/12 |
-| Pesos por critério | Decidido (04/12) | Hoje: metade dos critérios, nenhum obrigatório. Para o MVP o time decidiu "Essencial" e "Desejável", ainda fora do código | Decisões de 04/12 |
-| Tela de configuração do catálogo de áreas | Decidido (04/12): a staff configura, numa tela parecida com a de Regras dos squads. **Ainda não existe** | Não há tela. As funções são fixas no código (`RoleId`: Front-end, Back-end, Mobile). A staff só ajusta números em `/admin/squads/rules` | Decisões de 04/12 |
-| Trabalho sem PR (Figma, facilitação, documentação fora do repositório) | Decidido: etapa futura | Só trabalho com PR vira entrega | `docs/squads.md` |
-
-### Comunidade e conteúdo
-
-| Item | Estado | Hoje no código | Fonte |
-| --- | --- | --- | --- |
-| Enquete mensal do objetivo | Decidido (consenso, 04/12). Depende de Feed e Matriz | Não existe. O Feed ainda tem a pergunta "quanto isso aproximou você do objetivo" | Decisões de 04/12 |
-| Notificações do Mural | Fica para depois | São simuladas: o evento grava `notificationMode: 'simulation'` e não envia nada | `PRODUCT.md`, `docs/metricas.md` |
-| Denúncia e edição no Showcase | Pendente no doc | Não há botão de denunciar nem "Editar projeto" | `docs/showcase.md`, "Ordem de implementação" |
-| Moderação manual além do Feed | Fica para depois | A moderação do admin só cobre o Feed (publicações e comentários) | `src/modules/panel-admin/routes.tsx` |
-| Canal de denúncias e pedidos à staff | Decidido (04/12), sem tela | Não existe | Decisões de 04/12 |
-
-### Oportunidades e integrações
-
-| Item | Estado | Hoje no código | Fonte |
-| --- | --- | --- | --- |
-| Vagas exclusivas e consentimento | Roadmap: etapa 3 | Nenhuma rota, tela ou ação. `job_viewed` e `job_applied` nunca disparam | `PRODUCT.md` |
-| Selo público "Aberta a oportunidades" | Decidido: fora do MVP (7K) | Existe só um interruptor no perfil que a administração vê. Ele não aparece no perfil público | Decisões de 04/12 |
-| Contato de recrutadores, com consentimento | Roadmap: etapa 3 | Não existe | `PRODUCT.md`: "Nada sai da comunidade sem consentimento" |
-| Integrações com Basement e Job Finder (Vagalupa) e identidade única | Planejado no `PRODUCT.md` | Só o campo `origin` da conta (`hub`, `basement`, `job-finder`). Sem integração | `PRODUCT.md`, "Operating Context" |
-
-### Reconhecimento
-
-| Item | Estado | Hoje no código | Fonte |
-| --- | --- | --- | --- |
-| XP | Roadmap: etapa 4 | Não existe. Os valores da tabela do `PRODUCT_METRICS.md` são hipótese v0 | `PRODUCT_METRICS.md` |
-| Conquistas sem regra | Fica para depois | 37 das 84 conquistas do catálogo têm regra no código (as 86 numeradas, menos 2 removidas). As outras 47 não têm. A nota de 04/12 conta 46 de 86 | `src/mocks/achievements.ts` |
-| Concessão manual de conquistas | Fica para depois | Não há tela no admin | `src/modules/panel-admin/routes.tsx` |
-
-### Conta, plataforma e medição
-
-| Item | Estado | Hoje no código | Fonte |
-| --- | --- | --- | --- |
-| PostHog e Clarity | Decidido em 04/12: integrar. Ainda não implementado | Os eventos só gravam numa tabela local. O aviso de coleta diz que as duas ferramentas estão ativas. O mapa para a engenharia está em `docs/metricas.md` | `docs/metricas.md` |
-| Login com Discord e Google | **Decidido em 04/12: o login existe.** OAuth escrito; falta criar o app em cada provedor e definir as credenciais | `server/social-oauth.ts`. Sem credenciais o botão mostra "login não configurado". Não testado com provedor real | `docs/integracoes.md` |
-| Excluir a própria conta | Base fixa do MVP, implementada em 04/12 pelo que os termos dizem (as validações ficam sem o nome do titular). **Em aberto:** Daniel decidiu (02/12) que as validações somem para o membro, inclusive no perfil, e ficam no histórico de quem registrou; os dois textos não batem e o time não escolheu | Configurações › Excluir conta anonimiza a conta. Excluir usuário no admin falha em quem tem registros | `docs/identidade-e-perfil.md`, `docs/validation.md`, levantamento de lacunas |
-| Personificação pela staff | Fica para depois | Só existe como atalho do painel de debug | Levantamento de lacunas, 04/12 |
-| Banners da home | Fica para depois | Há modelo e seed (`homeBanners`), sem tela | `src/mocks/db.ts` |
-| Docs complementares inexistentes | Pendente | O `PRODUCT.md` cita squads, validação, métricas, competências, privacidade e integrações. Existem squads, validação e métricas (`docs/metricas.md`). Faltam competências, privacidade e integrações | `PRODUCT.md`, `docs/` |
-
-Sem decisão escrita em doc (login, excluir conta, personificação, banners, moderação, conquistas sem
-regra): neste documento ficam para depois do MVP. Confirmar com o time.
-
-## O que ainda precisa ser decidido
-
-Todos os itens abaixo estão **em aberto**.
-
-"Quem decide": as fontes não dão um dono para cada decisão. A coluna cita quem a fonte aponta. Onde ela
-não aponta, escreve "Time". Daniel e Renan não responderam às decisões de 04/12. Responderam 7K,
-Amanda e Sther, além da Dandan.
-
-### Squads
-
-| # | Pergunta | Quem decide | O que bloqueia | O que já se sabe |
-| --- | --- | --- | --- | --- |
-| 1 | O que é "mudar a natureza" do teste de entrada, e quem decide? | Time | **Depois do MVP.** A regra "vale para sempre e para qualquer squad" fica como está | Dandan (04/12): detalhar melhor depois do MVP. Falta definir o que muda a natureza (outro tipo de entrega? outra stack?), quem decide (a staff?), como a pessoa é avisada e se refaz o teste inteiro ou só a parte nova |
-| 2 | Quem aprova uma issue sugerida por membro de fora? | Dandan, 04/12 | Nada | **Decidido:** a staff aprova. A sugestão vira pedido na fila de Pedidos; aprovada, a issue ganha o rótulo `teste-de-entrada` e entra na lista; recusada, volta com motivo, e a pessoa é avisada no sino |
-| 3 | Quais áreas entram na lista do MVP, e como a validação trata PO e QA? A tela do catálogo já está decidida (ver abaixo) | Time | A lista inicial do catálogo e a ordem de abrir cada área na validação. Função nova só entra depois de abrir a área na validação | Hoje: Front-end, Back-end e Mobile. O 7K sugeriu Análise de Dados, Infraestrutura, QA, DevOps, Cybersecurity e PO (se o capitão não for o PO). Na v1 a validação é só de desenvolvimento; Dados e QA são focos dentro das áreas (`docs/validation.md`) |
-| 4 | Estado "descartado" do projeto ou "só encerra concluído"? | Dandan, 04/12 | Nada | **Decidido:** só encerra quando concluído (critérios de aceite cumpridos). Não existe "descartado". Projeto sem como seguir fica "Pausado", com motivo, e a staff recebe lembrete periódico para reativá-lo |
-| 5 | Prazo e prorrogação do afastamento temporário do capitão. Quem pode ser interino? | Dandan | Nada | **Decidido** pela Dandan nas conversas com a Amanda (04/12). Detalhe em `docs/squads.md` |
-| 6 | O que acontece com candidatura e lista de espera quando o projeto é pausado? | Time | A pausa do projeto | O 7K respondeu "Sim", sem dizer a quê. A Amanda: com o projeto pausado, as pessoas ficam livres para outro projeto da mesma área e perdem a vaga reservada |
-| 7 | A staff pode convidar o capitão de outro squad ativo? | Dandan, 04/12 | Nada | **Decidido:** pode, mas só se o squad de origem já tem subcapitão pronto, a pessoa aceita e a staff escreve o motivo da mudança. A trava está no código. Falta exigir um subcapitão em todo squad |
-| 8 | O capitão que pausou fica bloqueado de conduzir outro projeto? | Dandan, 04/12 | O estado "Pausado" | **Decidido:** sim, com um prazo curto, ajustável em Regras dos squads. O número ainda não existe, e o estado "Pausado" também não |
-
-#### Catálogo de áreas: o que está decidido e o que está em aberto
-
-| Ponto | Estado | Detalhe |
-| --- | --- | --- |
-| Existe um catálogo de áreas de desenvolvimento, definido e configurado pela staff | **Decidido** (04/12) | A staff mexe numa tela parecida com a de Regras dos squads. As áreas se ligam às áreas da validação |
-| A tela de configuração | **Decidido, ainda não existe** | Não há rota nem ação. Hoje as funções são fixas no código (Front-end, Back-end e Mobile) |
-| O capitão escolhe as funções do projeto | **Decidido** (04/12) | Ao criar o projeto, ele marca as funções de que precisa. As demais ficam ocultas. A validação segue as funções do projeto |
-| Área nova no catálogo | **Decidido** (04/12) | Entra depois de abrir a área na validação |
-| Quais áreas entram no MVP | **Em aberto** | O 7K sugeriu Análise de Dados, Infraestrutura, QA, DevOps, Cybersecurity e PO. Nada foi aprovado. Sem registro de quem decide |
-| Como a validação trata PO e QA | **Em aberto** | A validação da v1 é só de desenvolvimento |
-
-### Validação
-
-| # | Pergunta | Quem decide | O que bloqueia | O que já se sabe |
-| --- | --- | --- | --- | --- |
-| 9 | Quem não pode validar | Dandan, 04/12 | Nada | **Decidido:** não valida quem é ou foi do mesmo squad do membro, nem quem trabalhou com ele em outro squad. O código já faz isso. Ver "Decidido pela Dandan em 04/12" |
-| 10 | Trocar "ainda não" por "Retorno para crescer"? | Dandan, 04/12 | Nada | **Decidido:** sim. Ainda não implementado |
-| 11 | Mínimo de anos de atuação para ser validador? | Dandan, 04/12 | Nada | **Decidido:** sem mínimo de anos; basta ser maior de 18 anos |
-| 12 | Como fica a validação aberta (P19)? | Felipe | Nada além da explicação dele | **Pendência do Felipe:** ele precisa explicar o que é a P19. Ninguém sabe, e o repositório não a descreve. A ideia é dele |
-| 13 | Os Avisos da validação passam para o sino, e o painel Avisos sai? | Dandan, 04/12 | Nada | **Decidido:** os avisos ficam só no sino. O painel próprio sai da fila do validador, e `/app/notifications` ganha o filtro "Validação". Em implementação |
-
-### Perfil, Matriz e identidade
-
-| # | Pergunta | Quem decide | O que bloqueia | O que já se sabe |
-| --- | --- | --- | --- | --- |
-| 14 | O interruptor "Aberta a oportunidades", que só a staff vê, continua? | Dandan, 04/12 | Nada | **Decidido:** continua como está |
-| 15 | Matriz: o membro pode baixar a meta? | Dandan, Amanda | A regra da meta da Matriz | **Próximos passos**, depois do MVP. Hoje a meta só pode ficar no nível de hoje ou acima. Preferência da Dandan: poder refazer a autoavaliação e baixar o nível, porque reconhecer as próprias habilidades faz parte. A Dandan conversa com a Amanda, que fez a Matriz |
-| 16 | Senioridade e áreas da Matriz | Dandan, Amanda | A Matriz como parte do perfil | **Próximos passos.** A Dandan precisa ver isso com a Amanda. O `PRODUCT.md` diz "sem senioridade geral". A Matriz pede de Júnior 1 a Sênior. A Matriz tem 4 áreas (Front-end, Back-end, Cybersegurança e QA), o perfil tem 8 e a validação tem 3. Regra já decidida: as áreas vêm da validação, e telas do mesmo assunto mostram as mesmas informações |
-| 17 | 18+ vale para contas que vêm da Basement e do Job Finder? | Dandan, 04/12 | Nada | **Decidido:** sim, o 18+ vale também para essas contas. O Basement pode ter menores, e o Daniel decide isso na integração |
-
-### Oportunidades e reconhecimento
-
-| # | Pergunta | Quem decide | O que bloqueia | O que já se sabe |
-| --- | --- | --- | --- | --- |
-| 18 | Critério de acesso ao mural de vagas | Time | A etapa 3 inteira | **Fica depois do MVP** (Dandan, 04/12). Opções na `docs/achievements/spec.md`: A (piso literal do roadmap), B (piso com tempo de evidência) ou C (tempo de casa e publicações, que muda o `PRODUCT.md`). Regra de hoje: ter participado de squad ou ter validação registrada |
-| 19 | "Participou de squad" é entrar ou ter entrega aceita? | Time | O piso de acesso à vaga e as conquistas de squad | Pergunta 2 da spec de conquistas |
-| 20 | Evidência insuficiente conta para "Validado"? | Time | O estágio "Validado" da jornada | Pergunta 3 da spec de conquistas. A validação com evidência insuficiente é uma validação registrada |
-| 21 | O XP aparece no perfil sem comparação com outros membros? | Time | O perfil público na etapa 4 | XP é gamificação, que está sendo pensada em outro lugar: **fica depois do MVP** (Dandan, 04/12). O `PRODUCT.md` já diz que XP não aparece em ranking |
-| 22 | Qual é a fonte para "He4rt antes do Hub"? | Dandan, 04/12 | Nada | **Decidido:** o histórico de contribuições antigas |
-
-Quem concede conquista manual: **só a staff**, e só conquistas que ela mesma criar e controlar (Dandan, 04/12). Falta a tela de concessão. O limite continua em aberto (pergunta 6 da spec).
-
-### Decidido pela Dandan em 04/12
-
-| Tema | Decisão | Estado |
-| --- | --- | --- |
-| Quem não pode validar | Não valida quem é ou foi do mesmo squad do membro (qualquer projeto, em qualquer época, capitão incluído), nem quem trabalhou com ele em outro squad. A validação é de alguém sem ligação com o membro | No código (`inConflict`, em `src/mocks/validation.ts`), com teste |
-| Matriz e Competências | As duas se ligam. A validação dita as áreas, e telas que tratam do mesmo assunto mostram as mesmas informações | Regra no `PRODUCT.md`. A ligação ainda não existe no código |
-| Mural de vagas | Depois do MVP | Sem código |
-| XP | Depois do MVP (gamificação) | Sem código |
-| Conquista manual | Só a staff, para conquistas que ela mesma criar e controlar | Falta a tela |
-
-### Decidido com discordância, e propostas
-
-| Tema | Estado em 04/12 | Posições |
-| --- | --- | --- |
-| Saída do capitão | Decidido, maioria | Sai na hora, com o motivo só para a staff. Assume o subcapitão, depois alguém indicado pelo capitão que sai, e só então a staff aloca um capitão temporário |
-| Troca de capitão | Proposta | Motivo obrigatório, só para a staff. O histórico registra a troca e a data. Ninguém contestou |
-| Projeto sem como seguir | Maioria (7K e Dandan), sem decisão final | Depois de 14 dias sem capitão, aparece em Acompanhamento. O projeto "descartado" depende do item 4 |
-| Votação de subcapitão | Decidido, maioria | Abre 7 dias depois que o capitão assume, com 3 dias de inscrição e 3 de votação. O 7K pediu 1 a 2 dias |
-
-## Próximas etapas
-
-Em ordem de dependência. Sem datas. Cada passo diz o que precisa estar pronto antes.
-
-### 1. Alinhar o código às decisões de 04/12
-
-Depende de: nada além das decisões já fechadas. Não inclui o que está só como proposta (troca de capitão) nem o que ainda não tem decisão final (capitão de outro squad, projeto sem como seguir).
-
-- ~~GitHub exigido só para entrar em squad, se candidatar e pedir validação.~~ Feito: o onboarding não pede o GitHub.
-- Critérios "Essencial" e "Desejável" (até 2 essenciais por função, de 1 a 5 critérios; apta com todos os essenciais e metade dos desejáveis).
-- Atividade para inatividade: commits, reviews e comentários em PR ou issue. Hoje o código não conta review nem comentário.
-- Prazos de 7 e 14 dias de inatividade e 3 dias de resposta, ajustáveis na tela de Regras dos squads.
-- Revisão do projeto do capitão pela staff, com checklist e prazo de 3 dias.
-- Tela do catálogo de áreas, para a staff configurar (decidida em 04/12, ainda não existe). A lista de áreas do MVP depende do item 3.
-- Encerramento só com critérios cumpridos, e "Projeto encerrado" no lugar de "Encerrada" na candidatura.
-- Saída do capitão com sucessão, e o histórico do capitão para a staff.
-- Participação em squad sempre no perfil, sem o interruptor de esconder.
-- Votação de subcapitão com os prazos de 04/12.
-- Quem segue no projeto novo, e uma validação por entrega e área.
-
-### 2. Fechar a medição
-
-Depende de: decidir quais dos 48 eventos fora do `PRODUCT_METRICS.md` entram (`docs/metricas.md`).
-
-- Integrar PostHog e Clarity, ou corrigir o aviso de coleta.
-- Definir os eventos que faltam: `validation_request_expired` não existe; `job_*` dependem da etapa 3.
-- Sem isso as hipóteses v0 não têm dado para a revisão de 60 dias.
-
-### 3. Conta e identidade
-
-Depende de: item 17 (18+), para o que cruza com Basement e Job Finder.
-
-- Deixar o limite de tentativas de login configurável pelo super admin (hoje 5 senhas erradas e 15 minutos de espera, números sugeridos e aprovados pela Dandan em 04/12, fixos no código).
-- Criar o app do Discord e do Google, cadastrar a URL de retorno e definir as credenciais; testar o login de ponta a ponta.
-- Decidir qual texto vale para as validações de quem excluiu a conta (termos ou decisão do Daniel de 02/12). A tela de excluir a conta já existe e segue os termos.
-- Docs de competências, privacidade e integrações, antes da integração.
-- Integração com Basement e Job Finder e identidade única, com origem, integridade e histórico preservados.
-
-### 4. Squads: o que falta depois das decisões
-
-Depende de: itens 1 a 8 decididos e do passo 1.
-
-- Contestação de "Ainda não atende" (regras em `docs/squads.md`).
-- Pesos por critério, depois de "Essencial" e "Desejável" estarem no ar.
-- Teste de entrada por nível, depois do teste único e dos critérios por função.
-- Segunda opção de função e Full-stack, junto com o catálogo de funções (item 3).
-- Mudança de critérios com candidatura aberta, junto com a decisão sobre versões do questionário.
-- Trabalho sem PR.
-- Afastamento temporário, pausa e capitão de outro squad, conforme as respostas.
-
-### 5. Validação: o que falta depois das decisões
-
-Depende de: itens 10 a 13 decididos. A P19 (item 12) é pendência do Felipe.
-
-- Quem não pode validar já está decidido e no código (ver "Decidido pela Dandan em 04/12").
-- Indicação do capitão para a validação, com o texto do item 10.
-- Áreas novas da validação, quando o catálogo de funções crescer (item 3).
-
-### 6. Comunidade
-
-Depende de: passos 1 e 2, e da Matriz.
-
-- Enquete mensal do objetivo. Depende de Feed e Matriz.
-- Moderação manual além do Feed, denúncia e "Editar projeto" no Showcase, e o canal de denúncias (sem prazo fixo para a decisão final; primeira resposta em até 3 dias).
-- Notificações do Mural pelo sino.
-
-### 7. Etapa 3: Vagas exclusivas
-
-Depende de: itens 18 a 20 decididos, de consentimento por candidatura e do passo 3.
-
-- Mural de vagas curado, só para quem tem evidência. Nunca agrega vagas de outros sites.
-- Consentimento ativo e revogável para tudo o que ainda não foi enviado.
-- Eventos `job_viewed` e `job_applied`.
-- Depois: selo público "Aberta a oportunidades" e contato de recrutadores, com consentimento.
-
-### 8. Etapa 4: Reconhecimento
-
-Depende de: itens 21 e 22, da regra das conquistas e, para "Curso concluído na Basement", da integração do passo 3.
-
-- XP apurado pela plataforma (nunca por mensagem, voz ou presença).
-- Regras para as conquistas que não têm.
-- Concessão manual, depois de decidir quem concede e com que limite.
-
-## Ideias sem escopo
-
-Sem decisão e sem dono. Nada aqui é regra.
-
-| Ideia | Origem | O que existe hoje |
+| Domínio | Próxima etapa | O que precisa ser definido |
 | --- | --- | --- |
-| Central de ajuda: ícone ao lado do sino, perguntas por tópico (Squads, Candidatura, Inatividade, Validação, Perfil), com imagens e "Copiar como Markdown"; no fim, "Ainda com dúvida?" leva à fila de Pedidos | Dandan, 04/12 | Sem tela |
-| Prévia do Instagram na landing, com seleção manual de 3 a 6 posts pela staff | Dandan, 04/12 | A landing não tem Instagram |
-| Mural "Para publicar": rascunho automático quando as candidaturas reabrem, revisado e publicado pela staff | Dandan, 04/12 | O Mural tem rascunho e agendamento feitos à mão pela staff |
-| Convite do WhatsApp só para quem está logado | Dandan, 04/12 | Sem registro |
-| Banners da home | Sem registro | Modelo e seed, sem tela |
-| Versões do questionário de critérios | Renan e Sther | Os critérios são fixos durante o projeto |
-| Escala da enquete: Começando, Avançando, Perto, Cheguei | Sugestão, 04/12 | A enquete não existe |
+| Oportunidades | Mural de vagas exclusivas, candidatura com consentimento e revogação do que ainda não foi enviado | Critério detalhado de acesso, contato com empresas, dados compartilhados e operação da curadoria. Não confundir com candidaturas a squads nem com o Mural da He4rt |
+| Oportunidades | Selo público "Aberta a oportunidades" | Exposição e consentimento. No MVP a opção continua visível só para a staff |
+| Reconhecimento | XP e expansão das conquistas automáticas | Regras de apuração e revisão das hipóteses de XP; sem ranking nem acesso por pontos. A criação/concessão manual pela staff já tem código e não deve voltar para "depois" |
+| Teste de entrada | Níveis de complexidade e "mudar a natureza" do teste | O que muda, quem decide, como avisar e quando seria preciso refazer. No MVP vale o teste único, para sempre e para qualquer squad |
+| Candidatura | Pesos, segunda opção de função, Full-stack e versões de critérios com candidatura aberta | Regras antes de novas telas. No MVP: função escolhida e critérios Essencial/Desejável |
+| Candidatura | Contestação de "Ainda não atende" | Fluxo desenhado em `squads.md`, separado de nova candidatura e da contestação de validação |
+| Entregas | Trabalho sem PR | Evidência para design, facilitação e outros formatos; não inventar equivalência com uma entrega técnica aceita |
+| Validação | P19, chamada de "validação aberta" | **Felipe precisa descrever a ideia.** Não há definição suficiente para regra, tela, modelo ou estimativa |
+| Matriz | Reduzir meta, reavaliar nível, senioridade e áreas | Dandan conversa com Amanda. A regra já fechada de usar informações e áreas coerentes entre telas continua valendo no MVP |
+| Segurança | Limite de login configurável pelo super admin | Tela, histórico e limites de configuração. Até lá, regra aprovada de 5 senhas erradas e 15 minutos de espera |
+| Integrações | Identidade única com Basement e Job Finder (Vagalupa) | Fonte oficial, contrato de dados, eventos, falhas e sincronização. Contas externas também precisam respeitar 18+ para usar o Hub |
+
+## Anotações para retomar, sem escopo fechado
+
+- **Mural:** Dandan prefere rascunho automático e lista "Para publicar", com revisão da staff antes de anunciar reabertura. Usar a lista de espera antes de anúncio. Retomar a proposta depois do levantamento de squads e lacunas; não tratar como publicação automática aprovada.
+- **Landing:** avaliar prévia do Instagram. Seleção manual de 3 a 6 posts foi uma sugestão, não regra fechada.
+- **Eventos da comunidade na landing:** verificar como cadastrar, publicar, editar e retirar eventos;
+  de onde vêm, quem gerencia, quais entram na prévia e quais dados o visitante pode ver. Revisão pedida
+  pela Dandan; fica nos próximos passos, sem implementar nem fechar novas regras nesta rodada.
+- **Administração:** personificação em produção, gestão de times, caixa de e-mails e banners precisam de escopo próprio. A existência desses nomes na estrutura do Laravel não aprova uma tela no MVP.
+- **Conquistas:** "He4rt antes do Hub" usa o histórico de contribuições antigas. Conquistas ligadas a recusa não entram, nem privadas. Definir limites adicionais da concessão manual, se necessários, sem confundir com a permissão já decidida da staff.
+
+## Decisões já fechadas que não devem ser reabertas por falta de tela
+
+- GitHub opcional para entrar no Hub; exigido em squads, candidaturas e validação.
+- Enquete mensal substitui a pergunta obrigatória do diário, por consenso do time.
+- Áreas atuais da validação orientam funções e competências nas outras telas; o catálogo é configurável.
+- Projeto só encerra concluído. Sem como seguir, fica pausado com motivo e lembrete à staff; não existe "descartado".
+- Capitão pode sair. A sucessão prioriza subcapitão, depois convite feito pelo capitão que sai e staff em último caso.
+- Convite a capitão de outro squad exige subcapitão pronto na origem, aceite e motivo; o convite também aparece no sino.
+- Bloqueio de 14 dias para o capitão que pausou, ajustável nas regras. Isso não é uma penalidade automática por qualquer saída.
+- Avisos de validação ficam no sino, com filtro na página completa; sem painel duplicado.
+- Login com Discord e Google deve existir. Falta de credenciais não é decisão de esconder os botões.
+- Evidência insuficiente não coloca o membro no estágio "Validado".
+- Exclusão de usuário no admin precisa de aviso de permanência. A staff pode criar e conceder conquistas manuais.
+
+Questões ainda sem resposta clara estão no fim de [`pendencias-mvp.md`](./pendencias-mvp.md).
+Nenhuma delas deve ser implementada como se o time já tivesse decidido.
````
