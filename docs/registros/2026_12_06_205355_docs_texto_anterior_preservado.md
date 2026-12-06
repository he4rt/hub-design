---
area: docs
tipo: Conferência
orb: Documentação MVP (integração)
specs: [docs/feed.md, docs/mural.md, docs/notificacoes-e-ajuda.md, docs/showcase.md, docs/validation.md]
commit_conferido: a89bf4f
---

# Texto anterior das specs convertidas, preservado palavra por palavra

## O que mudou

Nenhuma spec mudou. A conferência comparou cada linha não vazia da documentação em `a89bf4f` com as specs e os registros de `docs/mvp` (espaços, quebras de linha, negrito e crases normalizados; janelas de 6 palavras para texto reflowed). As linhas abaixo não aparecem em lugar nenhum com essas palavras: foram reescritas pelas correções da spec de 06/12. Os fatos que elas descrevem foram conferidos à mão contra a spec atual. Este registro guarda o texto exato, para que nada dependa só do git.

### `docs/feed.md` (Feed da comunidade)

Estado atual e motivo da mudança: 2026_12_06_204930_feed_objetivo_fora_do_estado_dos_outros (cita o texto anterior).

```markdown
- Mudar o texto (ou a resposta do objetivo) marca "editado" com a data e guarda a versão anterior. Só a
| Resposta sobre o objetivo | Não | Não | Sim | A tela não a mostra |
| Objetivo sem resposta | "Escolha quanto isso aproximou você do objetivo." |
- **A API entrega `objectiveProgress`.** A tela só mostra a resposta ao autor, mas o estado que a API
```

### `docs/mural.md` (Mural de comunicados)

Estado atual e motivo da mudança: docs/mural.md (texto reorganizado em tabelas) e 2026_12_06_204600_mural_correcao_da_spec.

```markdown
**Revisão de 05/12:** comunicado fixado permanece no Feed, sem destaque de fixado na landing.
espera antes de anunciar reabertura. O Mural da comunidade não é o mural de vagas de emprego.
| Vagas exclusivas | Não fazem parte do Mural | PRODUCT.md |
- O formulário oferece três encontros fixos, já preenchidos com a próxima data: Reunião semanal
  (segunda, 21h, 1h, Twitch), Aulão semanal (quarta, 19h, 1h30, Twitch) e Pub da He4rt (último sábado
  do mês, 18h, 4h, presencial em Cachoeira Paulista, SP, a partir de 01/01/2027). Eles não aparecem no
  Mural por si só.
| Evento publicado muda de data sem escolha | "Escolha se quem recebeu o evento será avisado da mudança." |
Um botão que dispara ação fica desabilitado enquanto ela roda. A reação aparece na hora e volta atrás
- **GitHub opcional para usar o Mural.** Decidido em 04/12, consenso. O onboarding ainda exige o
```

### `docs/notificacoes-e-ajuda.md` (7K - Validadores)

Estado atual e motivo da mudança: 2026_12_06_204740_notificacoes_painel_da_fila_removido.

```markdown
**Estado em 05/12:** sino e preferências têm código registrado. A central em `/app/help`, o filtro
"Validação" e a retirada do painel duplicado têm implementação parcial, ainda **pendente do MVP**.
- O painel próprio da fila foi removido no checkout. A integração do filtro continua pendente de verificação.
| `/app/validation/queue` | Painel "Avisos da validação" | `panel-app/components/notices-panel.tsx` |
| Painel de avisos da validação | Não | Só quem é validador, na fila | Idem |
`src/mocks/analytics.ts`. Ele não está no `PRODUCT_METRICS.md`. Nem o sino, nem a página, nem o painel, nem a ajuda
- **Unificação dos avisos.** Filtro "Validação" e retirada do painel duplicado têm código parcial;
```

### `docs/showcase.md` (Showcase)

Estado atual e motivo da mudança: 2026_12_06_204600_showcase_denuncia_m1_e_modelo e 2026_12_06_204500_showcase_telas_da_galeria_publicar_e_projeto (resumem a mudança sem citar o texto).

```markdown
# Showcase: publicação e convivência
**Estado em 05/12:** edição e exclusão pelo autor já têm implementação registrada. Denúncia,
encaminhamento à staff e permissões têm alterações parciais e continuam **pendentes do MVP**;
ver [`pendencias-mvp.md`](./pendencias-mvp.md). Showcase é o domínio vigente; restos do Fórum no código
não voltam a ser regra por aparecerem em uma rota antiga.
Regras de publicação, retornos, visibilidade e moderação do Showcase (`/app/showcase`), a área onde
membros, em squad ou não, apresentam projetos de qualquer área para receber retorno da comunidade.
Este documento traz a política [Showcase — Publicação e convivência](https://ampcode.com/artifacts/showcase-publicacao-e-convivencia-25accbb0-bfd3-41df-bd8b-57bf33920c6c),
consolidada em 28/11/2026, para o repositório, junto com as decisões do Daniel de 30/11/2026. Como
**Na interface (pendente):** o menu "•••" passa a aparecer para todos. No que é seu, ele tem
**Apagar**; no dos outros, **Denunciar**. O dialog traz os cinco motivos em radio e um campo de
detalhes, opcional e obrigatório em "Outro". Depois de enviar, a mensagem é "Recebemos sua denúncia. A
equipe vai analisar e te avisar do resultado.", e o item vira "Denúncia enviada". Uma denúncia por
pessoa por item; ninguém denuncia o próprio conteúdo.
**Na interface (pendente):** a página Moderação (`/admin/community/moderation`), que já existe para o
Feed, ganha a fila de denúncias do Showcase e o histórico.
| Denúncia enviada | Confirma o recebimento e encaminha à staff | Pendente |
| Denúncia analisada | Avisa quem denunciou do resultado, sem expor informação privada | Pendente |
- `showcase_reports`: quem denunciou, o alvo (projeto ou retorno), o motivo, os detalhes, a data e o
| `panel-app.showcase.reports.store` | `reportShowcaseContent` | Membro | Não é o próprio conteúdo; uma denúncia por item; motivo da lista; detalhes em "Outro" | Proposta |
| `panel-admin.showcase.reports.update` | `resolveShowcaseReport` | Staff | Motivo para quem foi afetado | Proposta |
| `showcase_guidelines_accepted` | Membro aceita as diretrizes, uma vez | Feito; falta entrar no `PRODUCT_METRICS.md` |
| `showcase_report_created` | Denúncia enviada, com o motivo e o tipo de alvo | Proposto |
| Apresentar um projeto | Ver o aceite das diretrizes de novo (limpa o aceite e o rascunho) |
| Showcase | Gerar projetos: um em cada quatro sai marcado como comercial |
## Decisões operacionais pendentes
```

### `docs/validation.md` (7K - Validadores)

Estado atual e motivo da mudança: 2026_12_06_204710_validacao_telas_da_fila_e_do_programa, 2026_12_06_204720_validacao_avisos_so_no_sino e 2026_12_06_204730_validacao_contestacao_respondida.

```markdown
  status: 'open' | 'upheld' | 'corrected'
| Quero validar | `/app/validation/validator-application` | `.../validation/validator-application/pages/show.tsx` | Especialização principal e secundária; experiência em orientar (texto livre com medi
| Fila do validador | `/app/validation/queue` | `.../validation/queue/pages/index.tsx` | Janela (X de 3 abertas) e "Como funciona" ao lado de duas listas: "Pedidos na fila" (ofertas a decidir) e "Acei
## Estado do protótipo
- Avisos da validação no sino de notificações, também listados num painel lateral aberto pela fila do
- "Aguardando outro validador", motivo só para a staff e avisos apenas no sino: código parcial;
  conferir a página completa com filtro "Validação", sem painel duplicado.
```

## Por quê

Pedido do Daniel: "garanta que nada se perca". O inventário está em `docs/registros/inventario-2026-12-06.md`.

## Specs atualizadas

Nenhuma.
