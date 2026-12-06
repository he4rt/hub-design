---
area: mural
tipo: Correção da spec
orb: Mural de comunicados
specs: [docs/mural.md]
commit_conferido: a89bf4f
corrige: 2026_12_04_184342_mural_spec_por_dominio
---

# Evento avulso, Twitch e Discord, horário de Brasília e reações instantâneas

## O que mudou
- **Evento avulso.** O campo Encontro do formulário tem a opção padrão Evento avulso ("Uma live, um workshop, a Conf."), além dos três encontros fixos. O campo só aparece ao criar.
- **Twitch e Discord.** Reunião semanal e Aulão semanal preenchem o lugar `https://www.twitch.tv/he4rtdevs` e um texto que termina com o convite https://discord.com/invite/he4rt. O Pub vem presencial, sem o Discord e com o endereço vazio. Título e texto só são preenchidos quando estão vazios.
- **Horário de Brasília.** A próxima data é calculada no horário de Brasília, sem horário de verão. O campo "Data e hora" mostra a hora no fuso de quem edita.
- **Reações instantâneas.** A reação aparece no clique e só volta se a ação falhar; um segundo clique durante o envio é ignorado. Isso é exceção à regra do botão desabilitado.
- **GitHub opcional.** Saiu de "Ainda não implementado": o onboarding da main já não pede o vínculo, e a própria tabela de decisões já dizia isso.
- **Mensagens do aviso de mudança.** A spec trazia só a frase da ação. O formulário usa outra frase antes de chamar a ação; as duas estão na tabela de erros, e a diferença ficou em Em aberto.
- **Modelo de documentação.** A spec ganhou o cabeçalho e as seções do modelo de registros. A nota "Revisão de 05/12" virou linhas da tabela de Decisões; "Quem vê o quê" foi para Regras; os estados e erros esperados foram para Ações e erros; as tabelas do banco ganharam a seção Modelo de dados.

## Por quê
A auditoria de 2026-12-06 achou a spec atrasada em relação ao código da main (`mural/lib/fixed-events.ts`, `mural-post-form.tsx`, `mural-reactions.tsx`, `onboarding.tsx`).

## Specs atualizadas
- docs/mural.md: cabeçalho, Decisões, Fluxos (publicar um evento), Regras (Tipos de post, Reações, Quem vê o quê), Modelo de dados, Ações e erros, Estado na main, Em aberto.
- docs/feed.md não foi alterado: as reações instantâneas do Feed foram passadas à orb Feed da comunidade.
