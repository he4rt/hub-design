# Domínio: identidade, conta, perfil e trajetória

Documentos de origem: `docs/identidade-e-perfil.md`, `docs/privacidade.md`, `docs/integracoes.md`,
`docs/landing.md`, `docs/achievements/`. Etapa 1 (Fundação).

## Modelo

**User** (`src/mocks/db.ts:54-120`, `schema.sql:13-62`): a identidade única.

| Grupo | Campos |
| --- | --- |
| Identidade | `name`, `email` (único), `emailVerifiedAt`, `username` (único, URL do perfil, imutável), `birthDate` (obrigatório, nunca público) |
| Acesso | `role: member \| admin \| super-admin`, `approvesValidators` (staff qualificada), `origin: hub \| basement \| job-finder` |
| Consentimento | `termsAcceptedAt`, `usageNoticeAcceptedAt`, `showcaseGuidelinesAcceptedAt`, `codeOfConductAcceptedAt` |
| Onboarding | `onboardedAt`, `objective`, `areas[]`, `startingPoint`, `languages[]` |
| Perfil | `situation`, `city`, `photoUrl`, `bio`, `portfolioUrl`, `published`, `openToOpportunities` (só staff vê no MVP) |
| Redes | `linkedAccounts[] {provider: discord \| github \| google \| linkedin, handle}` |
| Ciclo de vida | `suspension {reason, at, by}`, `deletedAt` (anonimização) |

**MemberProfile** (`db.ts:946-955`): a trajetória. Cada registro tem visibilidade
`private | community | public` (padrão `private`).

| Tipo de registro (`PRODUCT.md:45`) | Coleção no código |
| --- | --- |
| Conhecimento declarado | `knowledge` (competência + nível) |
| Aprendizagem registrada (inclui Basement) | `learnings` (`origin: member \| basement`) |
| Experiência registrada | `experiences` |
| Competência demonstrada | entregas aceitas de squad (domínio squads) |
| Competência validada | validações publicadas (domínio validação) |

Editar ou excluir guarda uma revisão privada (`ProfileRevision`, `db.ts:988-997`).

**Calculado, nunca gravado:** completude do perfil, estágio da jornada
(`member → prepared → practicing → delivered → validated`) e conquistas automáticas
(`src/mocks/achievements.ts:394-409`).

## Estados da conta

```text
 [cadastro] ──18+ e termos──► [sem onboarding] ──4 perguntas──► [ativo, perfil privado]
     │                                                            │        ▲
     └──menor de 18──► nada é gravado                     publicar│        │despublicar
                                                                  ▼        │(bloqueado p/ validador ativo)
                                                          [ativo, perfil publicado]
  qualquer estado ativo ──staff suspende──► [suspenso] ──staff reabilita──► volta
  qualquer estado ativo ──membro ou staff exclui──► [excluído/anonimizado]  (terminal)
                         (recusado se capitão, validador ativo ou staff)
```

## Regras principais

| # | Regra | Fonte |
| --- | --- | --- |
| I1 | 18+; abaixo disso nada é gravado. Vale para contas da Basement e do Job Finder | `PRODUCT.md:9, 117` |
| I2 | Um checkbox aceita termos e aviso de coleta | `identidade-e-perfil.md` § Decisões |
| I3 | Username 3-30 `[a-z0-9-]`, único, imutável; senha ≥ 8 | idem § Cadastro |
| I4 | Login com mensagem genérica; 5 erros por e-mail e guard → espera de 15 min | idem § Login (aprovado pela Dandan) |
| I5 | Login social: e-mail verificado de conta existente vincula e entra; não verificado pede senha; desconhecido vai ao cadastro | idem § Login |
| I6 | Botões Discord e Google ficam visíveis mesmo sem credencial | `proximos-passos.md` § Decisões fechadas |
| I7 | GitHub é opcional para entrar, usar Feed e Mural; obrigatório para teste de entrada, candidatura e validação | `PRODUCT.md:11` |
| I8 | Onboarding: 4 perguntas em ordem; só idiomas é pulável; o app abre só depois | `identidade-e-perfil.md` § Onboarding |
| I9 | Perfil nasce privado; cada registro nasce privado | `privacidade.md` § Decisões |
| I10 | Participação em squad sempre aparece no perfil publicado, sem chave de ocultar | `PRODUCT.md:105` (decidido 04/12) |
| I11 | Ponto de partida, objetivo, situação, nascimento, e-mail e Matriz nunca são públicos | `privacidade.md` § Dados sensíveis |
| I12 | Validador ativo não despublica o perfil nem desvincula GitHub ou LinkedIn | `identidade-e-perfil.md` § Publicação |
| I13 | Exclusão é permanente, com aviso explícito; recusada para capitão, validador ativo e staff | `PRODUCT.md:68` |
| I14 | A API recorta o estado por leitor; a tela não decide privacidade | `privacidade.md` § Resumo |
| I15 | Landing não fixa número que muda; não mostra squad inativo; nome do capitão só com perfil publicado | `landing.md` § Decisões |

## Telas do protótipo

| Rota | Arquivo | Ações |
| --- | --- | --- |
| `/app/login`, `/app/register`, `/app/forgot-password`, `/app/reset-password/:token` | `panel-app/features/auth/pages/*` | `panel-app.session.store`, `.registration.store`, `.password-reset-link.store`, `.new-password.store` |
| `/app/onboarding` | `auth/pages/onboarding.tsx` | `panel-app.onboarding.update` |
| `/app/settings/profile?aba=perfil\|trajetoria\|publicacao\|notificacoes` | `account/settings/pages/profile.tsx` | `panel-app.settings.*` (perfil, senha, redes, trajetória, publicação, exportar dados, excluir conta) |
| `/members/:username` | `landing/features/community/profiles/pages/show.tsx` | capa e foto; abas visão geral, trajetória, validações, publicações, showcase |
| `/` | `landing/features/home/pages/welcome.tsx` | leitura |
| `/admin/login` | `panel-admin/features/auth/pages/login.tsx` | `panel-admin.session.store` |

## Dependências

- Squads: participação, entregas e créditos alimentam a trajetória; capitão não exclui a conta.
- Validação: validações publicadas, travas do validador ativo, cargo e empresa do validador.
- Comunidade: abas Publicações e Showcase do perfil; prévia do Mural na landing.
- Medição: `account_created`, `profile_completed`, `trajectory_record_added`.

## Defeitos e lacunas deste domínio

Detalhe e evidência em `../contradictions.md`. Resumo:

- **Achado de leitura (segurança):** login social entra numa conta existente com e-mail não verificado
  quando a conta já tem qualquer vínculo daquele provedor (`panel-app/features/auth/actions.ts:92`).
- **Achado de leitura (privacidade):** o handle do Google é o e-mail e vai para qualquer leitor do
  perfil publicado (`server/social-oauth.ts:52`, `server/actions.ts:254`).
- LinkedIn "Conectar" grava o username do Hub como handle, sem OAuth
  (`account/settings/components/linked-accounts.tsx:72`).
- 18+ só no cadastro próprio; login social e contas externas não verificam.
- Gate de onboarding só na tela (`panel-app/layouts/app-layout.tsx:129`).
- Confirmação de e-mail tem ação e rota de API, mas nenhuma tela.
- A landing mostra eventos gerados (`labEvents`, `welcome.tsx:106`), contra "nunca inventar"
  (`PRODUCT.md:133`).
