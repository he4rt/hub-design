---
area: docs
tipo: Criação
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/pendencias-mvp.md]
commit_conferido: a89bf4f
---

# Integrar decisões e implementação de squads ao MVP

## O que mudou

- `docs/pendencias-mvp.md` criado (+97 −0 linhas).

## Por quê

Combina poc/squads com a main atual, preservando a prévia de comentários
do Feed e a Matriz redesenhada. Resolve os conflitos, remove declarações
duplicadas e completa os dados de debug dos comentários.

A suíte de API usa o banco da conexão compartilhada, evitando testar um
servidor com dados diferentes dos fixtures. Build aprovado, 260 testes
passando e lint com dois avisos existentes. Pendências funcionais mantidas.

## Specs atualizadas

- docs/pendencias-mvp.md

## Diff original

Reconstruído de `git show a89bf4f`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --cc docs/pendencias-mvp.md
index 0000000,6b5eb99..a851dcd
mode 000000,100644..100644
--- a/docs/pendencias-mvp.md
+++ b/docs/pendencias-mvp.md
@@@ -1,0 -1,95 +1,97 @@@
+ # Pendências do MVP
+ 
+ Revisão de 05/12/2026. O escopo decidido está no `PRODUCT.md` e nos documentos de cada domínio.
+ Esta lista separa **trabalho que falta para o MVP** de **próximas etapas**, em
+ [`proximos-passos.md`](./proximos-passos.md). Não terminar uma tela não a retira do MVP.
+ 
 -Por orientação da Dandan, esta rodada atualiza somente documentação. Nenhuma implementação adicional
 -é autorizada por esta lista. As alterações parciais deixadas pelos subagentes foram preservadas.
++Este inventário foi criado na rodada de documentação. Depois, a Dandan autorizou enviar o trabalho
++e integrá-lo à main. Essa integração não conclui automaticamente as entregas parciais desta lista.
+ 
+ ## Como ler o estado
+ 
+ - **Código presente:** há implementação identificável. Não significa publicação nem teste em produção.
+ - **Parcial — pendente do MVP:** há arquivos, ações ou modelo, mas a integração e a verificação não terminaram.
+ - **Sem implementação — pendente do MVP:** falta a capacidade necessária ao escopo.
+ - **Decisão pendente:** não transformar sugestão ou número de exemplo em regra sem confirmação.
+ 
 -## Bloqueio técnico atual
++## Verificação da integração
+ 
 -Em 05/12, `bun run build` falhou com `TS2300` em `src/mocks/db.ts`: `nominationId` e `improvement`
 -estão declarados duas vezes. `bun run lint` terminou com avisos em `users-table.tsx` (export para
++O bloqueio `TS2300` foi corrigido removendo as declarações duplicadas de `nominationId` e `improvement`.
++O build integrado passou e os 260 testes passaram. A suíte de API passou a abrir o mesmo banco usado
++na preparação dos testes, mesmo com a conexão compartilhada entre arquivos.
++`bun run lint` terminou com avisos em `users-table.tsx` (export para
+ Fast Refresh) e `captain-succession.tsx` (`Date.now()` durante o render).
+ 
 -Antes de tratar os lotes parciais como entregues, falta integrar os tipos, schema, leitura e escrita;
 -executar build, lint e testes; e conferir as telas nos tamanhos e temas exigidos pelo `AGENTS.md`.
 -Nesta rodada não houve correção de código nem nova verificação visual.
++Essas checagens não substituem a validação funcional e visual de cada lote parcial, nos tamanhos e
++temas exigidos pelo `AGENTS.md`. Os itens abaixo continuam pendentes até essa conferência.
+ 
+ **Bloqueio de privacidade:** o handler `answerObjectiveCheckIn` ainda envia `objective` e `progress`
+ nas propriedades de `objective_check_in_answered`. A resposta deve ficar fora dos eventos, só com a
+ pessoa; a staff recebe agregados sem nomes. Corrigir antes da coleta externa. Evidência e caminho em
+ [`metricas.md`](./metricas.md).
+ 
+ ## Código presente antes da interrupção
+ 
 -Estes fluxos têm implementação registrada em commits locais. A verificação conjunta do checkout
 -continua bloqueada pelo problema acima.
++Estes fluxos têm implementação registrada nos commits da branch de squads. Build e testes da
++integração passaram; isso não equivale ao aceite funcional completo de cada fluxo.
+ 
+ | Domínio | O que já tem código | Onde conferir |
+ | --- | --- | --- |
+ | Conta | GitHub opcional no onboarding; criar/trocar senha; limite de 5 tentativas e espera de 15 minutos; exportar dados e excluir a própria conta | `identidade-e-perfil.md`; autenticação e configurações de conta |
+ | Login social | Rotas OAuth de Discord e Google, além do GitHub; botões mantidos | `integracoes.md`; `server/social-oauth.ts`. Faltam credenciais e teste com os provedores |
+ | Squads | Saída de membro com confirmação e 24 horas para desfazer; restrição ao convite de capitão de outro squad sem subcapitão no de origem | `squads.md`; ações de membros e de administração de squads |
+ | Validação | Conflito considera histórico de squad e de trabalho conjunto, não só o projeto atual | `validation.md`; `src/mocks/validation.ts` |
+ | Notificações | Sino em painel lateral, até três recentes e página completa; preferências por tipo | `notificacoes-e-ajuda.md` |
+ | Administração | Lista, suspensão, papéis e exclusão permanente de usuários; log de atividade | `staff.md`; `/admin/users` e `/admin/system/activity` |
+ | Feed e Showcase | Desfazer remoção no Feed, editar comentário próprio; autor editar e excluir projeto no Showcase | `feed.md`; `showcase.md` |
+ | Conquistas manuais | Staff criar, conceder e revogar; origem indicada no perfil | `staff.md`; `/admin/community/achievements`. XP continua fora do MVP |
+ 
+ ## Lotes parciais — continuam pendentes do MVP
+ 
+ | Domínio | Entrega que falta concluir e validar | Base encontrada no checkout |
+ | --- | --- | --- |
+ | Projeto de squad | Rascunho do capitão, checklist da staff, prazo de 3 dias e destaque sem aprovação automática | Formulários de projeto, `project-review-decision.tsx`, Pedidos e teste `squad-project-review.test.ts` |
+ | Funções e áreas | Catálogo compartilhado com validação, funções do projeto e critérios Essencial/Desejável | `/admin/squads/areas`, `criterion-kind.tsx`, tipos e schema. A página encontrada só ativa/desativa as áreas já abertas na validação; não é uma tela completa de regras da validação |
+ | Entrada | Lista de issues do teste, sugestão de membro, aprovação pela staff e aviso no sino | Página do teste, ações de sugestões, integração GitHub e tabelas. Conferir fluxo real, não só simulado |
+ | Ciclo do projeto | Encerrar só com critérios cumpridos, sem espera de 7 dias para novo pedido; candidatura mostra "Projeto encerrado"; squad inativo preserva histórico | Ações, componentes de encerramento e catálogo de squads alterados |
+ | Lugares por função | Aceite respeita a função; realocação permite outro lugar livre, com aviso e escolha explícita da função de destino; nenhum projeto sem funções | Ações de candidatura/realocação e formulários. Falta comprovar os casos de função lotada e troca de função |
+ | Atividade | Aviso aos 7 dias, liberação a partir de 14 e resposta em 3; commits, abertura de PR, reviews e comentários contam; board não conta; liberação exige retorno | `src/mocks/squads.ts`, webhooks, ações de membros e regras. Conferir atividade real e os dois ciclos de mensagem |
+ | Capitão | Saída imediata, motivo privado, sucessão, aceite dos convites, resposta da staff e avisos ao squad/sino | `captain-leave-card.tsx`, `captain-succession.tsx`, ações e modelo. Não confundir com a saída de membro em 24 horas |
+ | Continuidade | Eleição automática 7/3/3, reposição de subcapitão e proteção do squad de origem na transferência | Regras e rotina de acompanhamento alteradas. Conferir a ausência de subcapitão durante eleição, sem inventar nomeação automática |
+ | Afastamento e pausa | Interino mantém trabalho, mas não pede conclusão; só pausar em último caso, com motivo, lembrete à staff e bloqueio de 14 dias ajustável para o capitão que pausou | Funções de afastamento/pausa/retomada e componentes de acompanhamento. Prazos não confirmados do afastamento continuam para decisão |
+ | Validação | Uma validação por entrega e área, novo pedido com melhoria, indicação com aceite e sem duplicação, "Retorno para crescer" e "aguardando outro validador" | `validation-nominations.ts`, `/app/validation/nominations`, ações e modelo. O link de melhoria ainda precisa de conferência de origem/evidência |
+ | Avisos de validação | Só no sino; filtro "Validação" em todas as notificações, sem painel duplicado | Filtro presente em `/app/notifications`; `notices-panel` removido. Falta validação integrada |
+ | Perfil | Participação em squad sempre na trajetória do perfil publicado, sem controle individual de ocultar | Configurações de trajetória, grafo e páginas públicas alterados |
+ | Objetivo | Enquete mensal no lugar da pergunta obrigatória do diário; histórico só da pessoa e agregado sem nomes para a staff | `objective-check-ins.ts`, card, histórico, ações e schema. Conferir recorte da API e dados antigos |
+ | Denúncias e pedidos | Canal restrito a 2 ou 3 designados, provas, primeira resposta em 3 dias, decisão e recurso sem expor denunciante | `/app/staff`, `/admin/community/reports`, ações, `reports.ts` e modelo. Conferir autorização e anonimato de ponta a ponta |
+ | Ajuda | Página por tópicos, imagens, cópia Markdown, links à pergunta certa e envio de dúvida à staff | `/app/help`, conteúdo e componentes. Falta revisão de conteúdo, renderização e fluxo de envio |
+ 
+ ## Sem entrega completa — pendentes do MVP
+ 
+ | Item | O que falta |
+ | --- | --- |
+ | Regras da validação | Tela configurável semelhante à de squads e integração das áreas compartilhadas. As rotas atuais têm validadores, fila, registros e contestações; não há rota própria de regras |
+ | Competências e Matriz | Unificar as informações que tratam do mesmo assunto, seguindo as áreas da validação. Discussões sobre senioridade e redução da meta ficam com Amanda nos próximos passos |
+ | Medição | Integrar PostHog e Clarity, configurar mascaramento e testar coleta. Evento local não comprova envio externo; mapa em `metricas.md` |
+ | Contas e idade | Aplicar a regra 18+ também à entrada de contas da Basement/Job Finder. Não há base antiga a migrar; o contrato de integração não deve permitir contornar a regra |
+ | Login em produção | Configurar apps, callbacks e credenciais dos provedores; testar login, vínculo, cancelamento e conta existente. Não esconder Discord/Google |
+ | E-mail | Completar o fluxo de confirmação na interface e configurar envio externo. A rota da API e a caixa local não bastam para entrega ao membro |
+ | Remanescentes do Fórum | O domínio vigente é Showcase. Revisar rotas, links, eventos e cópia de Fórum ainda no código; não documentar esses restos como funcionalidade aprovada |
+ | Comunicado fixado | Manter no Feed. Não destacar o fixado na landing; conferir a seleção da prévia pública |
+ 
+ ## Pontos que ainda precisam de resposta
+ 
+ Não bloqueiam a redação das regras que já estão fechadas. Também não autorizam preencher lacunas com suposições.
+ 
+ - **Pausa:** qual o tratamento das candidaturas, ofertas e lista de espera já em andamento? A prioridade da lista antes de anunciar no Mural foi pedida; os prazos durante a pausa não ficaram claros.
+ - **Afastamento:** duração e eventual prorrogação; prazo de cada passo da sucessão. Os exemplos de 30 e 2 dias não estão confirmados nesta conversa.
+ - **Lembrete da pausa:** a staff precisa recebê-lo, mas a periodicidade não foi fechada. Os 7 dias usados no código parcial são valor de implementação, não decisão do time.
+ - **Exclusão de conta:** alinhar Termos e a decisão de 02/12 sobre histórico das validações. Não afirmar que é preciso apagar o histórico do validador: o texto citado diz que ele permanece.
+ - **Troca de capitão:** a proposta de histórico público só com troca/data e motivo só para a staff foi levada ao time; não registrar silêncio como aprovação.
+ - **Áreas novas:** manter as atuais da validação; PO, QA e outras habilitações independentes não entram só por terem sido sugeridas.
+ 
+ ## Encerramento da rodada
+ 
 -Documentação atualizada não significa MVP entregue. Há commits locais e implementação parcial não commitada,
 -sem verificação conjunta concluída. Esta rodada não faz commit, push, merge nem implantação.
++Documentação atualizada e integração na main não significam MVP entregue. Os lotes parciais,
++integrações externas e decisões pendentes acima ainda precisam ser concluídos. Publicar os commits
++não comprova implantação nem funcionamento dos provedores externos.
````
