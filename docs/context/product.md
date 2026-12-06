# O produto em uma página

Fonte: `PRODUCT.md` e `PRODUCT_METRICS.md`. Este resumo não cria regra nova; na dúvida, leia a linha
citada.

## O que é

O He4rt Hub é a referência da trajetória dos membros da He4rt Developers: reúne o que a pessoa
aprendeu, praticou, entregou e teve validado, e ela escolhe o que mostrar (`PRODUCT.md:15`). O Hub
produz **reputação verificável**; não vende curso (Basement) nem prepara candidatura (Job Finder), que
são produtos irmãos com o mesmo cadastro (`PRODUCT.md:28`).

O diferencial é a **validação feita por pessoas**: um validador habilitado, sem ligação com o membro,
registra um retorno técnico sobre uma entrega real de squad (`PRODUCT.md:52, 139`).

## Para quem

- Maiores de 18 anos, sem exceção, inclusive contas vindas da Basement ou do Job Finder (`PRODUCT.md:9`).
- Entrantes, juniores, plenos e quem migra de carreira. Na v1, só desenvolvimento (`PRODUCT.md:11`).
- Membros experientes que voltam para validar, orientar e conduzir squads, com tempo limitado e
  voluntário (`PRODUCT.md:11`, princípio 6).
- Visitantes leem o perfil público e o Mural; qualquer ação exige login (`PRODUCT.md:11, 31`).

## Papéis

| Papel | Pode | Fonte |
| --- | --- | --- |
| Visitante | Ler landing, perfis publicados, Mural, páginas públicas de squad | `PRODUCT.md:31` |
| Membro | Perfil, trajetória, Feed, Showcase, reagir no Mural; com GitHub vinculado: teste de entrada, candidatura, pedir validação | `PRODUCT.md:11` |
| Capitão | Conduz o próprio squad: cria projeto como rascunho, decide candidaturas, aceita entregas, indica para validação | `PRODUCT.md:33` |
| Subcapitão | Eleito pelo squad; assume quando o capitão sai ou se afasta | `PRODUCT.md:33, 104` |
| Validador | Registra validações nas áreas aprovadas; janela de 3 abertas | `PRODUCT.md:79-80` |
| Staff (admin) | Revisa teste de entrada, aprova projeto do capitão, confere encerramento, cria squads e projetos, aloca capitão, concede conquistas, modera | `PRODUCT.md:33` |
| Staff qualificada | Staff autorizada pelo super admin a habilitar validadores | `PRODUCT.md:33, 79` |
| Super admin | Tudo, inclusive trocar capitão e tirar ou realocar membro, sempre com motivo no log | `PRODUCT.md:33` |

## Funil e North Star

```text
 Alcance da marca ──► Conta no Hub ──► Perfil ativado ──► Prática em squad ──► Trabalho validado
 (~49 mil cadastros,  account_created   perfil completo +   passou no teste de   ≥ 1 validação
  26.161 no Discord;                    1 registro de       entrada e está em    registrada
  nunca somados)                        trajetória          um squad
                      meta v0:          meta v0: 50%        meta v0: 10%         meta v0: 50% de quem
                      2.000 em 90 dias  das contas          das contas           está em squad, em 60 dias
```

**North Star:** membros distintos com pelo menos uma validação nos últimos 30 dias. Hipótese v0: 100
por mês ao fim dos primeiros 90 dias de squads e validação (`PRODUCT_METRICS.md` § North Star).

Ponto aberto: o contrato não diz se uma validação com "evidência insuficiente" conta para a North
Star (ver `QUESTIONS.md` Q-VAL-01).

## Etapas (Release Strategy, `PRODUCT.md:148-155`)

| Etapa | Conteúdo | No MVP? |
| --- | --- | --- |
| 1. Fundação | Identidade, perfil público, trajetória, Feed como diário, Showcase, Mural da He4rt, ajuda, preparação para o squad, medição de uso | Sim |
| 2. Squads e validação | Squads, teste de entrada, candidatura, entregas, validação | Sim |
| 3. Vagas exclusivas | Mural de vagas restrito, consentimento, selo "Aberta a oportunidades" | Não |
| 4. Reconhecimento | XP e conquistas automáticas. Conquistas **manuais** da staff já são MVP | Não |

`PRODUCT.md:155`: "O MVP são as etapas 1 e 2. Entregas incompletas dessas etapas [...] não passam
automaticamente para depois do MVP." Ou seja, o documento define o MVP por etapa, não por fatia
mínima. Essa é a tensão que `../deliverables/README.md` trata.

## Regras invioláveis (resumo de `PRODUCT.md:70-106`)

Use como checklist de revisão de qualquer entregável.

**Validação**
- Não é certificado, nota, aprovação nem selo. Tem avaliador identificado, conflito declarado, pontos
  fortes e de melhoria. É imutável; correção é registro novo que não oculta o anterior.
- Evidência insuficiente é registrada, mas não leva ao estágio "Validado".
- Quem valida nunca é nem foi do squad do membro, nem trabalhou com ele em outro squad. O capitão não
  valida o próprio squad.
- Privada por padrão; publicada uma a uma, inteira. Cargo e empresa do validador sempre aparecem.
- Escopo de projeto: não avalia a pessoa, não é indicação de contratação. A interface diz isso na
  adesão, no pedido e em toda validação.
- Janela de 3 por validador, fila única, distribuição automática, sem prometer prazo.
- Uma validação por entrega e área; pedir de novo exige entrega nova ou PR de melhoria.
- Indicação do capitão é convite com aceite.

**Squads**
- Squad nunca é encerrado nem apagado; fica inativo.
- Um projeto ativo por vez; o pausado conta como ativo.
- Projeto só encerra com os critérios de aceite cumpridos; pausa não é descarte.
- O lugar pertence à função.
- Saída do membro: confirmação e 24 h para desfazer. O capitão sai na hora.
- Inatividade não é punição: aviso aos 7 dias, liberação a partir de 14, resposta em 3.
- Subcapitão eleito pelo squad (7/3/3).
- Participação em squad sempre aparece no perfil publicado.

**Comunidade e dados**
- Conquista nunca nasce de recusa.
- Denúncia tem canal próprio, grupo de 2 ou 3 da staff, primeira resposta em 3 dias.
- Nada sai da comunidade sem consentimento; o que a plataforma apura o membro não edita.
- Nada contorna a moderação; remoção pela staff tem motivo.
- O Feed serve ao aprendizado, não à disputa de atenção.
- XP não é competência, não libera acesso, não tem ranking.
- Informação privada nunca é publicada automaticamente.
- PostHog e Clarity desde o primeiro dia, com dados pessoais mascarados (`PRODUCT.md:116`).
- Funcionalidade nova entra com evento de medição definido (princípio 10).

**Fora do produto de propósito** (`PRODUCT.md:108`): rede social, portal de recrutamento, agregador
de vagas, chat próprio, streaming, certificado, ranking de XP, venda de curso, acesso de empresa sem
consentimento.

## Vocabulário obrigatório (`PRODUCT.md:124`)

`PRODUCT.md` proíbe qualquer sinônimo destes termos e cita só três: "talento", "job board" e
"certificado, aprovação ou nota". Os demais exemplos da última coluna são derivados dessa regra.

| Termo | Significado | Sinônimos a evitar |
| --- | --- | --- |
| membro | a pessoa usuária | talento, usuário (na interface) |
| squad | time de projeto colaborativo | equipe, time |
| capitão / subcapitão | quem conduz / substituto eleito | líder, gestor |
| validação | registro de avaliação de trabalho | certificado, aprovação, nota |
| validador | quem registra a validação | avaliador (na interface), mentor |
| evidência | o que sustenta uma validação | prova |
| trajetória | registro de evolução | currículo (o perfil é "currículo vivo") |
| publicação | post do Feed | post |
| conquista | insígnia | badge, medalha |
| Vacancy | squad sem capitão | vaga de emprego |

Nomes de marca: **He4rt** (sempre com 4), **He4rt Hub**, **Basement**, **Job Finder**. Não usar
"Ferramenta de IA" nem "Jobs Academy".
