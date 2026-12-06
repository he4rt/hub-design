---
area: denuncias
tipo: Correção da spec
orb: Squads
specs: [docs/denuncias-e-pedidos.md]
commit_conferido: a89bf4f228ae1e9791477fd701e5893dde62fcf8
corrige: 2026_12_05_174823_denuncias_consolidar_decisoes_e_trabalho_parcial_do_mvp_3f904e3
---

# Converter a spec de denúncias e conferir o canal e Pedidos

## O que mudou

- Spec convertida ao cabeçalho e às seções ordenadas aprovadas, com status **Parcial na main**, orb
  Squads e base explícita. Regras substituídas não continuam como contrato; histórico permanece nos
  registros anteriores. Decisões vigentes, exemplos, ações, erros, debug e dúvidas foram reorganizados.
- `staffRequests` tem cinco tipos: `project-review`, `entry-test-issue`, `project-end`,
  `project-extension` e `captain-allocation`. Revisão/checklist e decisão de sugestões já têm código,
  assim como alerta/destaque de vencidos. Contestação continua na tela própria, não é um sexto tipo.
- Pedido de encerramento registra critérios; a staff confere/devolve, sem espera de 7 dias para novo
  pedido. Só encerra concluído; sem condições segue pausado, sem reabrir “descartado” como dúvida.
  Risco de encerramento pela staff sem critérios fica em Em aberto, remetido a `docs/squads.md`.
- Canal separado em `/app/staff` e `/admin/community/reports` documentado com fluxo de denúncia,
  mensagem, ajuda, primeira resposta, decisão e envio de recurso. Botões/diálogo já existem no Showcase
  e no Feed; registrar medida não executa sanção/remoção automaticamente.
- Documentadas persistência em `reports`/`report_handlers`, ações de ambos os módulos e recortes de
  `reportsFor`. Staff não designada, inclusive super admin, não ganha leitura integral do canal.
- `report_first_response_days` é separado de `staff_request_days`. Motivos, provas aceitas, alvos,
  limites de texto e forma de designação são descritos como parâmetros do protótipo, sem nova aprovação.
- Mantidas pendências de escolha/rotação do grupo, organização do menu, prova/motivos/escopo, recurso,
  escalonamento e integração. Explicitado o limite do código de só avisar a pessoa denunciada com medida
  e a necessidade de verificar anonimato nos fatos/metadados e julgamento de recurso.
- Eventos de squads e do canal constam na tabela atual de Core Events de `PRODUCT_METRICS.md`;
  `report_handlers_updated` é diferença ainda aberta. Integração PostHog/Clarity não foi declarada pronta.
  `docs/metricas.md` e arquivos de eventos não foram alterados.

## Por quê

O texto ainda dizia “sem tela/ação/evento”, só três tipos de fila, ausência de alerta e espera após
recusa, contrariando o código parcial da base conferida. Separar contrato aprovado de implementação e
verificação evita tanto apagar decisões quanto declarar o MVP entregue só por haver arquivos.

Não há cópia integral da spec nem reconstrução de histórico: o registro anterior é
[consolidar decisões e trabalho parcial do MVP](./2026_12_05_174823_denuncias_consolidar_decisoes_e_trabalho_parcial_do_mvp_3f904e3.md).

## Specs atualizadas

- [docs/denuncias-e-pedidos.md](../denuncias-e-pedidos.md): cabeçalho, separação de filas, cinco tipos,
  fluxos, rotas, regras, modelo, ações/erros, eventos, debug, estado da main e pendências.

Conferência por leitura de `src/mocks/reports.ts`, `src/mocks/squads.ts`, `src/mocks/db.ts`, ações/páginas
app/admin de `features/community/reports`, componentes de denúncia e de revisão/encerramento, Pedidos,
`server/database/schema.sql`, `read-state.ts`, `write-state.ts` e `server/actions.ts`. Verificação
ponta a ponta do MVP continua pendente; este registro não altera código nem decisões do time.
