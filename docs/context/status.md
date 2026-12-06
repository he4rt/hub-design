# Estado por capacidade

Leitura do código em 06/12/2026. "Feito" quer dizer "há implementação no protótipo", não "pronto
para produção" nem "aceito pelo produto" (`pendencias-mvp.md` § Como ler o estado). No Laravel, tudo
começa do zero; esta tabela diz quanto da **especificação** o protótipo já resolveu.

Legenda: **Feito** · **Parcial** · **Falta** · **Simulado** (depende de integração externa) ·
**Fora** (depois do MVP).

| Entregável | Capacidade | Estado | Evidência |
| --- | --- | --- | --- |
| D01 | Guards `web`/`admin`, sessões separadas | Feito | `server/auth.ts` |
| D01 | Notificações in-app (sino, página, filtros, preferências) | Feito | `notification-bell.tsx`; `/app/notifications` |
| D01 | Notificação por e-mail | Falta | `notificacoes-e-ajuda.md` § Em aberto |
| D01 | Moderação automática | Simulado | lista local, `src/lib/moderation.ts:4` |
| D01 | Log de atividade | Parcial | 12 ações; não cobre Mural, denúncias, Showcase (`src/mocks/activity.ts:4-17`) |
| D01 | Scheduler dos prazos | Falta | squads usam `settle*` preguiçoso (`server/actions.ts:116-129`) |
| D02 | PostHog e Clarity | Falta | só tabela local (`src/mocks/analytics.ts:154-160`) |
| D02 | Evento sem dado pessoal | Defeito | enquete envia a resposta (`check-ins/actions.ts:25`) |
| D03 | Cadastro 18+, login, limite 5/15 | Feito | `panel-app/features/auth/actions.ts:47-190` |
| D03 | 18+ para conta externa e login social | Falta | `login()` e `socialLogin()` não olham `birthDate` |
| D03 | OAuth GitHub | Feito (real com credenciais) | `server/github.ts` |
| D03 | OAuth Discord e Google | Simulado | `server/social-oauth.ts`, nunca testado com provedor |
| D03 | Recuperar senha | Feito | `server/mail-auth.ts` |
| D03 | Confirmar e-mail | Parcial | ação e rota, sem tela |
| D03 | Onboarding 4 perguntas, GitHub opcional | Feito (gate só na tela) | `app-layout.tsx:129` |
| D04 | Perfil, completude, publicação | Feito | `account/settings/actions.ts:125-193` |
| D04 | Trajetória com visibilidade e revisões | Feito | `account/settings/trajectory/actions.ts` |
| D04 | Perfil público com recorte por leitor | Feito | `server/actions.ts:246-257` |
| D04 | Exportar dados, excluir conta | Feito | `src/mocks/data-export.ts`, `account-deletion.ts` |
| D04 | LinkedIn verificado | Simulado | grava o username do Hub |
| D04 | Sincronização Basement/Job Finder | Falta | só campo `origin` |
| D05 | Usuários: listar, suspender, excluir, papéis | Feito | `setup/users/actions.ts:39-171` |
| D05 | Conquistas manuais | Feito | `community/achievements/actions.ts` |
| D05 | Advertência a membro | Falta | sem ação |
| D06 | Catálogo único de áreas | Parcial | 5 listas (`domains/validation.md`) |
| D07 | Criar squad, brasão, convidar capitão | Feito | `panel-admin/.../squads/actions.ts` |
| D07 | Projeto pela staff + provisionamento GitHub | Feito (real com credenciais) | `server/github-sync.ts:72-137` |
| D07 | Proteção de branch, merge só por capitães | Falta | nada em `server/` |
| D07 | Catálogo público, log do squad | Feito | `landing/features/squads` |
| D08 | Teste de entrada por PR merged pela staff | Feito | `server/github-sync.ts:223-237` |
| D08 | Lista de issues do teste por label | Simulado | sem branch `issues` no webhook |
| D08 | Página de preparação (material do teste) | Falta | `squads.md:246` |
| D09 | Candidatura com evidência, decisão com retorno, lugar por função | Feito | `squads/applications/actions.ts` |
| D09 | Convite GitHub → participação | Feito | `src/mocks/github.ts:72-129` |
| D09 | Espera, oferta, expiração e reenvio de convite | Feito | `src/mocks/squads.ts:148-189` |
| D09 | Hub indica o próximo da fila | Falta (regra inativa) | `offer_check_days`, `squads.ts:54` |
| D10 | Entrega por PR merged, créditos, README | Feito (real com credenciais) | `server/github-effects.ts:180-208` |
| D11 | Rascunho do capitão + checklist da staff | Parcial | sem recusa nem devolução |
| D11 | Encerramento com critérios | Feito; staff encerra direto sem conferir | `admin squads/actions.ts:373` |
| D11 | Extensões, continuidade, saída 24 h | Feito | `squads.ts:792-857` |
| D12 | Pedido de habilitação, decisão por área, 30 dias | Feito | `validator-application/actions.ts:64-184` |
| D12 | Roteiro de critérios gravado | Falta | só checkbox por área |
| D13 | Pedido, fila, distribuição, conflito, prazos | Feito | `src/mocks/validation.ts:193-346` |
| D13 | Registro com rascunho e evidência insuficiente | Feito | `queue/actions.ts:148-217` |
| D13 | Evidência insuficiente fora de "Validado" | Defeito | `achievements.ts:236-238` |
| D14 | Ler e publicar | Feito | `validations/actions.ts:20-50` |
| D14 | Contestação em 2 rodadas | Feito | testes `validation.test.ts:177-264` |
| D14 | Pausa, saída, suspensão, reatribuição, área nova | Feito | `panel-admin/features/validation/actions.ts` |
| D14 | Indicação do capitão | Parcial | área não limitada às funções |
| D15 | Inatividade 7/14/3 | Feito (docs dizem parcial) | `squads.ts:1665-1801` |
| D15 | Saída do capitão, sucessão, eleição 7/3/3 | Feito | `squads.ts:1128, 1574-1646` |
| D15 | Afastamento, interino, pausa | Feito com números não decididos | `squads.ts:1200-1357` |
| D15 | Tela de Regras com histórico | Feito | `/admin/squads/rules` |
| D16 | Landing | Feito, com eventos inventados | `welcome.tsx:106` |
| D16 | Mural: publicar, agendar, fixar, reagir, agenda | Feito | `community/mural/actions.ts` |
| D16 | Tela de Mural no admin | Falta | staff publica pelo `/app/mural` |
| D17 | Diário: criar, editar, apagar, visibilidade | Feito | `community/feed/actions.ts:204-319` |
| D17 | Projeto pessoal do GitHub | Simulado | repositórios semeados |
| D17 | Reações, comentários, salvos, trilhas | Feito | `feed/actions.ts:340-493` |
| D17 | Remoção e restauração pela staff | Feito, sem aviso ao autor na remoção | `moderation/actions.ts:19-78` |
| D17 | Enquete mensal do objetivo | Parcial | card e histórico; sem tela de agregado para a staff |
| D18 | Showcase: publicar, retorno, "Útil", editar, excluir | Feito | `community/showcase/actions.ts` |
| D18 | Diretrizes e autoria checadas no servidor | Falta | só na tela |
| D18 | Moderação, denúncia, restrição no Showcase | Falta | `showcase.md:297-318` "Proposta" |
| D19 | Denúncia: criar, confirmar, decidir, recorrer | Parcial | ações sem teste; recurso sem decisão |
| D19 | Denúncia no comentário e no Showcase | Falta | `ReportDialog` só em `post-card.tsx:156` |
| D19 | Central de ajuda | Parcial | 5 tópicos, sem Feed, Showcase, Mural |
| D20 | Tela de regras da validação | Falta | `pendencias-mvp.md` |
| D20 | Matriz ligada às competências | Falta | `competencias.md:235` |
| — | Fórum | Fora (remover) | `PRODUCT.md:64` |
| — | Conquistas automáticas, jornada, XP | Fora (Etapa 4) | `proximos-passos.md` |
| — | Vagas exclusivas, selo "Aberta a oportunidades" | Fora (Etapa 3) | `PRODUCT.md:58` |
