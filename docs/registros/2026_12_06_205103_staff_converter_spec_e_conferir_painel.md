---
area: staff
tipo: Correção da spec
orb: Squads
specs: [docs/staff.md]
commit_conferido: a89bf4f228ae1e9791477fd701e5893dde62fcf8
corrige: 2026_12_05_174823_denuncias_consolidar_decisoes_e_trabalho_parcial_do_mvp_3f904e3
---

# Converter a spec de staff e conferir o painel

## O que mudou

- Adotado o cabeçalho aprovado: status **Parcial na main**, último registro, base conferida e orb Squads.
  Blocos vigentes foram organizados nas seções do novo modelo; papéis, permissões, contratos, exemplos,
  erros, ações de debug e dúvidas permanecem na spec. Histórico fica nos registros anteriores.
- Corrigida a criação do squad: `createSquad` chama `drawCrest`; a staff não escolhe brasão.
- Revisão de projeto/checklist (`approveProjectDraft`, `ProjectReviewDecision`), sugestões de issues,
  cinco tipos de Pedidos e alertas de vencimento são código parcial, não funcionalidades sem arquivos.
- Canal em `/app/staff` e `/admin/community/reports` reconhecido com ações, modelo e recortes.
  A leitura administrativa ampla não elimina `reportsFor`: só staff designada lê o canal inteiro.
- Prazo de denúncias é `report_first_response_days`, separado de `staff_request_days`, conforme a spec
  do canal. Encerramento pode ser novamente pedido após devolução sem esperar 7 dias. Só vale conclusão;
  sem condições o projeto segue pausado. O risco de `closeProject`/`endProject` permanece em Em aberto,
  com referência a `docs/squads.md`, sem correção de código.
- Eventos foram comparados à tabela atual de Core Events de `PRODUCT_METRICS.md`, distinguindo eventos
  presentes do catálogo ainda incompleto e de coleta em produção não comprovada. `docs/metricas.md`
  não foi alterado. A divergência de analytics do check-in fica no domínio de identidade/perfil.
- Pendências reais ficaram em Estado na main/Em aberto. Cadastro de vagas foi situado na etapa 3 do
  `PRODUCT.md`, sem apresentá-lo como entrega do MVP.

## Por quê

A spec misturava regras atuais com notas de ausência superadas pelo código da base conferida. A conversão
separa decisão de produto, comportamento parcial e verificação pendente sem promover parâmetros do
protótipo a novas decisões. Não representa entrega concluída do MVP.

O histórico completo já preservado não foi reconstruído nem duplicado neste registro. A origem anterior
está em [consolidar decisões e trabalho parcial do MVP](./2026_12_05_174823_denuncias_consolidar_decisoes_e_trabalho_parcial_do_mvp_3f904e3.md).

## Specs atualizadas

- [docs/staff.md](../staff.md): cabeçalho e organização completa; Fluxos, Telas e rotas, Regras,
  Modelo de dados, Ações e erros, Eventos, Estado na main e Em aberto conferidos com o código.

Leitura de apoio: `src/modules/panel-admin/features/squads/squads/actions.ts`, componentes de revisão e
encerramento, `src/mocks/squads.ts`, ações e páginas de `features/community/reports` dos dois painéis,
`src/mocks/reports.ts`, `server/actions.ts` e schema/leitura/escrita relacionais. Sem alteração de código.
