# Defeitos e contradições

Ordem: primeiro o que fere uma regra de `PRODUCT.md` ou expõe dado, depois contradição entre fontes,
depois documento atrasado. Cada item diz se é **achado de leitura** (visto no código, sem reprodução
pela tela) ou **contradição documental** (duas fontes dizem coisas diferentes).

Esses defeitos são do protótipo. Servem para o Laravel **não portar o erro**: cada entregável cita os
que o afetam.

## 1. Segurança e privacidade

| ID | Defeito | Evidência | Regra ferida | Entregável |
| --- | --- | --- | --- | --- |
| X-01 | Login social com e-mail **não verificado** entra numa conta existente quando ela já tem qualquer vínculo daquele provedor, sem comparar o handle | `panel-app/features/auth/actions.ts:92-104` | `identidade-e-perfil.md` § Login (não verificado pede senha) | D03 |
| X-02 | O handle do Google é o e-mail e vai a qualquer leitor do perfil publicado, inclusive visitante | `server/social-oauth.ts:52`; `server/actions.ts:254` | `privacidade.md` § Quem vê (e-mail só dono e staff) | D03, D04 |
| X-03 | O handle de Discord e Google é username ou e-mail, mutáveis, não o ID do provedor | `server/social-oauth.ts:35, 52` | — (risco técnico) | D03 |
| X-04 | Enquete do objetivo envia `objective` e `progress` nas propriedades do evento | `panel-app/features/matriz/matriz/check-ins/actions.ts:25` | `PRODUCT_METRICS.md` § Data Rules | D02, D17 |
| X-05 | O capitão recebe a validação privada inteira do membro indicado | `server/actions.ts:313-315`; `validation/nominations/pages/index.tsx:142` | `PRODUCT.md:76` (privada por padrão) | D14 |
| X-06 | Conquista automática pública revela registro privado (primeiro registro, experiência, autor) | `src/mocks/achievements.ts:258-275, 349` | `PRODUCT.md:115` | Fora (Etapa 4) |
| X-07 | LinkedIn "Conectar" grava o username do Hub, sem OAuth; aparece público e conta para habilitar validador | `account/settings/components/linked-accounts.tsx:72`; `server/actions.ts:91` | `PRODUCT.md:79` (LinkedIn vinculado como prova) | D04, D12 |
| X-08 | Sessão da staff recebe todas as Matrizes, que são autoavaliação privada | `server/actions.ts:298` | `competencias.md:178` | D20 |
| X-09 | Gate de onboarding só na tela; nenhuma ação do servidor checa `onboardedAt` | `panel-app/layouts/app-layout.tsx:129` | `identidade-e-perfil.md` § Onboarding | D03 |
| X-10 | Showcase publica sem checar diretrizes e autoria no servidor, e sem moderação automática no texto do projeto | `community/showcase/actions.ts:185-198` | `PRODUCT.md:91`; `AGENTS.md` (checagem fica na ação) | D18 |

## 2. Regra de produto ferida pelo código

| ID | Defeito | Evidência | Regra | Entregável |
| --- | --- | --- | --- | --- |
| R-01 | Evidência insuficiente conta como "Validado" na jornada, na conquista #61 e na trajetória | `achievements.ts:236-238, 309, 399`; `src/lib/trajectory/graph.ts:323-338` | `PRODUCT.md:73` | D13, D04 |
| R-02 | 18+ só no cadastro próprio | `auth/actions.ts:47-106` | `PRODUCT.md:9, 117` | D03 |
| R-03 | Landing mostra eventos gerados (`labEvents`) | `landing/features/home/pages/welcome.tsx:106` | `PRODUCT.md:133` (nunca inventar) | D16 |
| R-04 | Matriz mostra XP, conquistas na página e senioridade | `matriz/lib/skills.ts:14-20, 90-94`; `matriz/pages/index.tsx:341-447` | `PRODUCT.md:46, 65, 87` | D20 |
| R-05 | Catálogo ainda tem conquistas ligadas a recusa e privadas (#49, #71) | `achievements.ts:128, 154` | `PRODUCT.md:84` | Fora (Etapa 4) |
| R-06 | Veredito "Confirma a competência / Retorno para crescer" na validação | `src/mocks/db.ts:762`; `validation-record.tsx:48` | `PRODUCT.md:72` (não é aprovação) | D14 |
| R-07 | Fórum continua publicável em `/app/discussions` | `panel-app/routes.tsx:105-109` | `PRODUCT.md:64, 91` | D17 |
| R-08 | Remoção pela staff não avisa o autor | `panel-admin/features/community/moderation/actions.ts:19-50` | `notificacoes-e-ajuda.md:96-97` | D17 |
| R-09 | Denunciado só recebe a decisão se houve medida | `src/mocks/reports.ts:76` | `PRODUCT.md:85` | D19 |
| R-10 | Edição de comentário sobrescreve; exclusão de retorno do Showcase é física | `feed/actions.ts:490-493`; `showcase/actions.ts:388-392` | `PRODUCT.md:112` (correções preservam histórico) | D17, D18 |
| R-11 | Catálogo de funções preso a 3 áreas por `CHECK` no schema | `schema.sql:815, 867` | `PRODUCT.md:51` (ajustável pela staff) | D06, D07 |
| R-12 | Staff encerra projeto direto sem conferir critérios | `panel-admin/.../squads/actions.ts:373` | `PRODUCT.md:96`; `squads.md:339` | D11 |
| R-13 | Aviso de escopo da validação não aparece na adesão do validador | código segue `validation.md:42-43` | `PRODUCT.md:77` | D12 |

## 3. Contradição entre fontes (precisa de decisão)

Cada uma tem pergunta em `QUESTIONS.md`.

| ID | Lado A | Lado B | Pergunta |
| --- | --- | --- | --- |
| K-01 | `PRODUCT.md:101` "A staff ajusta esses números" | `squads.md:646-650` e código: só o super admin | Q-SQ-06 |
| K-02 | `PRODUCT.md:103` "o capitão que pausou" | código: só a staff pausa, e só sem capitão | Q-SQ-07 |
| K-03 | `squads.md:70, 410` staff não escolhe brasão | `squads.md:965` e código: capitão e staff | Q-SQ-12 |
| K-04 | `squads.md:612` super admin cobre entregas | código bloqueia entrega sem capitão (`deliveries/actions.ts:37`) | Q-SQ-09 |
| K-05 | `validation.md:153-154` pausa: aceitos ficam com o validador | `validation.md:635-638, 727` e código: tudo volta | Q-VAL-04 |
| K-06 | `validation.md:38, 318` staff decide rodada 2 | `validation.md:526, 728` e código: super admin | Q-VAL-05 |
| K-07 | `PRODUCT.md:77` aviso de escopo na adesão | `validation.md:42-43` não aparece na adesão | Q-VAL-15 |
| K-08 | `proximos-passos.md` identidade única com Basement/JF é depois do MVP | `PRODUCT.md:28, 32` identidade compartilhada é contexto do produto | Q-MVP-05 |
| K-09 | `mural.md:12` Mural é POC de outra orb | `PRODUCT.md:150` Mural na Etapa 1 | Q-COM-15 |
| K-10 | `achievements/validation.md` motivo ≥ 20 | `staff.md:167` e código: ≥ 10 | Q-COM-16 |
| K-11 | `achievements/spec.md` conquista aparece sozinha | `achievements/entities.md`, `achievements/validation.md`: membro publica | Fora (Etapa 4) |
| K-12 | `onboarding.tsx:43` capitão vê o ponto de partida | API não envia (`server/actions.ts:246-257`) | Q-ID-05 |
| K-13 | `PRODUCT.md:76` validação privada | `squads.md:323` capitão lê o resultado | Q-VAL-02 |
| K-14 | `denuncias-e-pedidos.md:189-191` dúvida vai aos Pedidos de squad | código: vai para `reports` (`kind help`) | Q-COM-11 |

## 4. Documento atrasado em relação ao código

Não exigem decisão; exigem atualizar o documento. O código está certo segundo `PRODUCT.md`.

- `docs/squads.md` marca como "ainda não implementado": inatividade 7/14/3 (`:71, 667`), eleição 7/3/3
  (`:73, 593`), saída imediata do capitão (`:72, 618`), estado pausado (`:68, 630`), limite de
  essenciais e acompanhamento de 14 dias (`:661`), subcapitão com "Não vou continuar" (`:356, 400`),
  histórico do capitão (`:627`). O código tem todos (`src/mocks/squads.ts`).
- `docs/squads.md` e `docs/integracoes.md:42` dizem que `PRODUCT.md` exige GitHub para todos;
  `PRODUCT.md:11` já foi corrigido.
- `docs/landing.md:146` e `docs/mural.md:249` dizem que o onboarding exige GitHub; não exige.
- `docs/identidade-e-perfil.md:48` e `docs/privacidade.md:46` citam a chave de ocultar participação;
  o código já a removeu.
- `docs/privacidade.md:51, 166` e `docs/denuncias-e-pedidos.md:43` dizem que não há canal de denúncia
  nem suspensão de membro; o código tem os dois.
- `docs/validation.md` marca como pendentes "uma validação por entrega e área" e "aguardando outro
  validador"; o código tem os dois.
- `docs/notificacoes-e-ajuda.md:131` cita `notices-panel.tsx`, já removido.
- `docs/metricas.md` diz 66 eventos fora do contrato em `:215` e 48 em `:390`.
- `AGENTS.md` lista features que não existem (`setup/teams`, `setup/roles`, `system/mails`,
  `system/docs`, `two-factor-setup`), lista `discussions` como feature vigente e não cita o módulo
  `design-lab`.
- `docs/pendencias-mvp.md` diz "260 testes passaram"; fora do orb, 221 de 244 passam
  (`prototype.md` § Estado do build).

## 5. Restos do Fórum

`PRODUCT.md:64`: "rotas e textos antigos de discussão que restem no código não são escopo aprovado."

- Rotas: `/app/discussions`, `/new`, `/:id`, `/:id/feedback` (`panel-app/routes.tsx:105-109`);
  `/app/projects/:projectId` redireciona para o Fórum (`feed/pages/project.tsx:13`).
- Link "Tirar dúvida no Fórum" no menu do post (`feed/components/post-card.tsx:175-179`).
- O Mural usa `ForumLayout` (`panel-app/layouts/forum-layout.tsx:9`).
- Pasta `panel-app/features/community/discussions/**`, tabelas `discussions` e
  `discussion_replies` (`schema.sql:475-500`), eventos `discussion_*` (`src/mocks/analytics.ts:15-17`),
  exportação e exclusão de conta, migração `server/database/migrate-feed.ts:17-40`.
- Design-lab e o `README.md` do design system ainda citam o Fórum.
