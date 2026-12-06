# Registros da documentação

A documentação do Hub funciona como as migrations do Laravel. Cada mudança no produto ou na documentação
vira um arquivo novo nesta pasta, com a data e a hora no nome, e nunca é editado depois. As specs em
`docs/` (e o `PRODUCT.md` e o `PRODUCT_METRICS.md` na raiz) mostram só o estado atual, como o schema que
as migrations produzem.

## Nome do arquivo

```
docs/registros/
  2026_11_28_143000_mural_criacao.md
  2026_12_06_221500_mural_evento_avulso.md
  2026_12_06_223000_squads_prazos_e_eleicao.md
```

- Formato: `AAAA_MM_DD_HHMMSS_area_descricao.md`, no horário de Brasília (America/Sao_Paulo), em
  snake_case sem acento.
- A ordem dos arquivos é a ordem dos fatos: listar a pasta mostra tudo que entrou, de todas as orbs, em
  sequência.
- A área no nome evita colisão quando duas orbs escrevem no mesmo minuto. Áreas em uso: `produto`,
  `metricas`, `mural`, `feed`, `matriz`, `showcase`, `validacao`, `squads`, `staff`, `identidade`,
  `denuncias`, `notificacoes`, `api`, `integracoes`, `privacidade`, `conquistas`, `forum`, `landing`,
  `design`, `docs`. Área nova só quando nenhuma serve.
- Registros reconstruídos de antes de 2026-12-06 usam o timestamp real do commit (`%ad`) convertido para
  o horário de Brasília. Registros novos usam a hora em que foram escritos.

## Um registro publicado não se edita

Se estava errado, entra um registro novo que corrige o anterior e aponta para ele no campo `corrige`. A
única exceção é corrigir um link quebrado por um arquivo renomeado.

## Conteúdo

```markdown
---
area: mural
tipo: Correção da spec
orb: Mural de comunicados
specs: [docs/mural.md, docs/feed.md]
commit_conferido: a89bf4f
corrige: (nome do registro anterior, se houver)
---

# Evento avulso e preenchimento da Twitch e do Discord

## O que mudou
O formulário de publicar ganhou a opção Evento avulso...

## Por quê
A spec estava atrasada em relação ao código da main.

## Specs atualizadas
- docs/mural.md: seções Telas e rotas, Regras M4
```

Campos do cabeçalho:

- `area`: uma das áreas acima.
- `tipo`: um dos tipos abaixo.
- `orb`: a orb (ou a pessoa) que escreveu o registro.
- `specs`: as specs que o registro altera.
- `commit_conferido`: o commit da main com que o texto foi comparado. Em registros reconstruídos, o
  commit de onde o registro saiu.
- `corrige`: o nome do registro anterior que este corrige, quando houver. Omita quando não houver.

Tipos:

- **Criação**: a spec ou a funcionalidade passou a existir.
- **Funcionalidade**: uma funcionalidade nova ou alterada, com o código correspondente.
- **Decisão**: uma escolha do Daniel ou do time, com o link de onde foi decidida.
- **Correção da spec**: o texto estava errado ou atrasado em relação ao código.
- **Correção de código**: um bug foi corrigido, com o commit da correção.
- **Conferência**: alguém comparou a spec com a main e nada mudou.

## Specs mostram o estado atual

Cada `docs/<funcionalidade>.md` é atualizada no mesmo commit do registro e começa com:

```markdown
# Mural

| | |
|---|---|
| Status | Em uso na main |
| Último registro | 2026_12_06_221500_mural_evento_avulso |
| Conferido com a main | 2026-12-06, commit a89bf4f |
| Orb responsável | Mural de comunicados |
```

- **Status**: Rascunho, Decidido sem código, Parcial na main, Em uso na main ou Legado.
- A spec não tem tabela de Histórico: o histórico é esta pasta, filtrada pela área.
- Seções, nesta ordem, deixando de fora as que não se aplicam: Resumo, Decisões, Fluxos, Telas e rotas,
  Regras, Modelo de dados, Ações e erros, Eventos, Ações de debug, Estado na main, Em aberto.

## Uma orb por spec

Registros são arquivos novos e nunca dão conflito. Cada spec tem uma orb responsável, indicada no
cabeçalho dela. Quem achar algo errado na spec de outra orb avisa a responsável em vez de editar.
`PRODUCT_METRICS.md` e `docs/metricas.md` são compartilhados: cada orb edita só as linhas dos próprios
eventos.

| Spec | Orb responsável |
| --- | --- |
| docs/mural.md | Mural de comunicados |
| docs/feed.md, componente AvatarStack | Feed da comunidade |
| docs/competencias.md (Matriz) | Matriz do Usuário |
| docs/showcase.md | Showcase |
| docs/validation.md, docs/notificacoes-e-ajuda.md | 7K - Validadores |
| docs/squads.md, docs/staff.md, docs/denuncias-e-pedidos.md, docs/identidade-e-perfil.md | Squads |
| docs/integracoes.md, docs/privacidade.md, spec da API | Backend relacional com autenticação |
| PRODUCT.md, PRODUCT_METRICS.md (parte geral), docs/metricas.md (parte geral), docs/achievements, docs/forum.md, docs/landing.md, docs/pendencias-mvp.md, docs/proximos-passos.md | Documentação MVP (integração) |

## Inventário

`docs/registros/inventario-2026-12-06.md` lista tudo que a documentação tinha em
`origin/main` (a89bf4f) antes da migração para este modelo: arquivos, seções, decisões, regras e
eventos. Serve para conferir que nada se perdeu.
