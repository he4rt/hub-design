# Domínio: comunidade e operação da staff

Documentos de origem: `docs/feed.md`, `docs/mural.md`, `docs/showcase.md`,
`docs/notificacoes-e-ajuda.md`, `docs/denuncias-e-pedidos.md`, `docs/staff.md`,
`docs/design-system/`. Etapa 1, exceto onde marcado.

## Subdomínios

| Subdomínio | O que é | Fonte |
| --- | --- | --- |
| Feed | Diário de aprendizado ("Aprendi" + "Apliquei") e divulgação de projeto pessoal do GitHub. É a home do `/app` | `PRODUCT.md:63`; `feed.md` |
| Mural da He4rt | Página oficial: novidades, comunicados, candidaturas de projeto e eventos. Staff publica como He4rt Developers; membros só reagem. Aberta a visitantes. POC | `PRODUCT.md:62`; `mural.md` |
| Showcase | Apresentar projeto para receber retorno da comunidade. Substitui o Fórum | `PRODUCT.md:64`; `showcase.md` |
| Notificações | Sino com 3 recentes, página com filtros Todas, Não lidas, Validação; preferências por tipo | `PRODUCT.md:66` |
| Ajuda | Central por tópicos com imagens e cópia Markdown; "Ainda com dúvida?" envia à staff | `PRODUCT.md:67` |
| Denúncias e pedidos | Canal restrito a 2 ou 3 da staff; provas; primeira resposta em 3 dias; recurso | `PRODUCT.md:85`; `denuncias-e-pedidos.md` |
| Administração | Usuários, moderação, log de atividade, conquistas manuais, configurações | `PRODUCT.md:68`; `staff.md` |

## Modelo

| Entidade | Onde | Estados e campos |
| --- | --- | --- |
| Publicação do Feed | `FeedPost`, `db.ts:1263-1299` | viva, apagada pelo autor, removida pela staff (com `removal {reason, removedBy}`); visível no Feed, no perfil, nos dois ou privada; revisões |
| Comentário | `FeedComment`, `db.ts:1144-1156` | ≤ 300 caracteres; remoção; **sem revisões** |
| Post do Mural | `MuralPost`, `db.ts:1175-1222` | tipo novidade, comunicado, candidatura ou evento; rascunho, agendado, publicado, retirado (derivado de datas); fixado; revisões |
| Projeto do Showcase | `ShowcaseProject`, `db.ts:1029-1088` | área, até 2 pedidos de ajuda, rascunho (1 por membro) ou publicado, excluído |
| Retorno do Showcase | `ShowcaseFeedback` | um nível de resposta; voto "Útil" |
| Notificação | `UserNotification`, `db.ts:1397` | 14 tipos; opt-out por grupo |
| Denúncia ou pedido | `StaffReport`, `db.ts:837-870` | `kind report \| support \| help`; recebida → confirmada → decidida (com ou sem medida); recurso |
| Log de atividade | `ActivityEntry`, `db.ts:1496-1521` | 12 ações (usuários, moderação do Feed, conquistas) |

## Regras principais

| # | Regra | Fonte |
| --- | --- | --- |
| C1 | Feed em ordem cronológica, 10 por página, nunca por reações | `feed.md` § Resumo |
| C2 | "Aprendi" e "Apliquei" obrigatórios, até 500 cada | `feed.md` § Publicação |
| C3 | Moderação automática em publicação, projeto, repositório e comentário; sem rota alternativa | `PRODUCT.md:91` |
| C4 | Projeto pessoal vem do GitHub vinculado, um post por repositório; não gera XP nem `feed_post_created` | `PRODUCT.md:63` |
| C5 | 4 reações; autor não reage ao próprio post; contagem oculta por padrão | `feed.md` § Reações |
| C6 | Remoção pela staff exige motivo (≥ 20); autor vê o motivo; quem removeu fica só para a administração | `PRODUCT.md:92` |
| C7 | Enquete mensal do objetivo substitui a pergunta obrigatória; resposta só da pessoa; staff vê agregado | `PRODUCT.md:63` |
| C8 | Mural: título ≤ 120, corpo ≤ 2000; endereço de evento presencial exige login; editar data de evento pede "Avisar" ou "Não avisar" | `mural.md` |
| C9 | Showcase: sem limite de publicação e sem pré-aprovação; diretrizes aceitas uma vez; autoria confirmada a cada publicação; sem visualizações nem ranking | `showcase.md` P1-P8, V1-V4 |
| C10 | Cada pessoa lê só as próprias notificações; tipo desligado nem é criado | `notificacoes-e-ajuda.md` |
| C11 | Denúncia: prova (link https ou ≥ 30 caracteres); uma aberta por pessoa e alvo; ninguém denuncia o próprio conteúdo; recurso uma vez | `src/mocks/reports.ts`; `PRODUCT.md:85` |
| C12 | Excluir conta e suspender exigem motivo (≥ 10); só o super admin muda papéis e exclui staff | `staff.md` § Usuários |

## Telas do protótipo

| Rota | Quem | O que faz |
| --- | --- | --- |
| `/app`, `/app/feed/:postId`, `/edit`, `/app/saved` | membro | Feed, post, edição, salvos |
| `/app/mural`, `/app/mural/:postId` | membro, staff | ler, reagir, adicionar à agenda; staff publica pelo próprio `/app/mural` |
| `/app/showcase`, `/new`, `/:slug`, `/:slug/edit` | membro | galeria, criar, ver com retornos, editar |
| `/app/notifications` + sino na barra lateral | membro | notificações |
| `/app/help` | membro | central de ajuda |
| `/app/staff` | membro | falar com a staff, recorrer de denúncia (sem link no menu) |
| `/admin/users` | staff | listar, suspender, excluir, papéis |
| `/admin/community/moderation`, `/reports`, `/achievements` | staff | moderação do Feed, denúncias e pedidos, conquistas |
| `/admin/system/activity`, `/settings` | staff | log, convite do WhatsApp |

## Dependências

- Identidade: perfil publicado, abas do perfil, exclusão e exportação levam junto Feed e Showcase.
- GitHub: repositórios para projeto pessoal e importação no Showcase (simulado).
- Squads e validação: tipos de notificação, "Pedidos" da staff (prazo `staff_request_days`).
- Medição: eventos `feed_*`, `mural_*`, `showcase_*`, `report_*`.

## Defeitos e lacunas deste domínio

- **Fórum ainda vivo**: rotas, link "Tirar dúvida no Fórum" no menu do post, layout do Mural, tabelas,
  eventos, exportação de dados. Lista em `../contradictions.md` § Fórum.
- **Showcase sem moderação automática** no título, resumo e descrição, e sem checar diretrizes e
  autoria no servidor (`panel-app/features/community/showcase/actions.ts:185-198`).
- Botão de denúncia só no post do Feed; falta em comentário e em todo o Showcase, que exige "canal de
  denúncia" (`PRODUCT.md:64`).
- Remoção pela staff não notifica o autor (`panel-admin/features/community/moderation/actions.ts:19-33`).
- Recurso de denúncia sem ação de decisão; "medida" é texto livre, sem efeito.
- Denunciado só recebe a decisão quando há medida (`src/mocks/reports.ts:76`), contra "recebe a
  decisão, os fatos e a chance de recorrer" (`PRODUCT.md:85`).
- Ajuda cobre só Squads, Candidatura, Inatividade, Validação e Perfil; nada de Feed, Showcase, Mural.
- Mural sem tela no admin; a staff publica dentro do `/app`.
- Sem PostHog e Clarity; sino e ajuda sem eventos.
