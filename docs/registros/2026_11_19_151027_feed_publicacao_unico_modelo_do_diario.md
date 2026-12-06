---
area: feed
tipo: Funcionalidade
orb: Feed da comunidade
specs: [docs/feed.md]
commit_conferido: 7e05955
---

# A publicação do Feed é o único modelo do diário

## O que mudou

- O diário é o conjunto das publicações do próprio membro; o Feed mostra as que ele compartilha. `JournalPost` e `MemberProfile.journalPosts` saem.
- `FeedPost` ganha `learningId` opcional; o perfil mostra a publicação dentro do registro de aprendizado só quando o autor a mostrou no perfil, com "editada em" quando foi editada.
- O contexto `journal-post` do Fórum vira `post`: só o autor liga a própria publicação, e só uma que os outros podem ler. Privada ou excluída aparece como "Publicação privada".

## Por quê

O commit não registra o motivo.

## Specs atualizadas

Registro reconstruído do commit `7e05955` ("refactor: make the Feed publication the only diary model"), na rodada de migração para o modelo de registros. A spec só passou a existir em 04/12; o estado que este commit produziu está refletido em `docs/feed.md` até onde continua valendo.
