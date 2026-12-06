---
area: matriz
tipo: Decisão
orb: Matriz do Usuário
specs: [docs/competencias.md]
commit_conferido: a89bf4f
---

# docs/competencias.md no modelo de registros

## O que mudou
A spec passou ao modelo aprovado pelo Daniel em 2026-12-06
(https://ampcode.com/artifacts/modelo-de-documentacao-do-hub-fa2e2fd4-1443-47d3-92cf-9119f98f816d):
tabela de estado no topo e seções na ordem Resumo, Decisões, Fluxos, Telas e rotas, Regras, Modelo de
dados, Ações e erros, Eventos, Ações de debug, Estado na main e Em aberto.

- "Competências declaradas", "Matriz", "Quem vê o quê" e "Estados e erros esperados" foram repartidas entre
  Fluxos, Telas e rotas, Regras e Ações e erros, sem cortar conteúdo.
- "Ainda não implementado" virou parte de "Estado na main".
- O parágrafo "Revisão de 05/12" do topo virou duas linhas em Decisões ("Ligação com competências" e "Meta
  e senioridade"); o texto original está em `2026_12_05_174823_matriz_revisao_05_12`.
- O cabeçalho "Conferido no código em 04/12" e "Decisões de 04/12/2026" foi trocado pela tabela de estado;
  o texto original está em `2026_12_04_184342_matriz_spec_competencias`. A marca passou a ser "Decidido,
  ainda não implementado".
- Saiu de Em aberto o item "Trabalho local da Matriz": ele foi respondido quando o trabalho entrou na
  `main` em `7687a2f`.
- Entrou a seção "Modelo de dados", com as tabelas `skill_matrices` e `skill_matrix_skills` do
  `server/database/schema.sql`.
- O item "Áreas" de Em aberto trocou "Sem decisão sobre uma lista única." pela nota de que a revisão de 05/12 decidiu seguir as áreas da validação, e a Matriz ainda não foi alterada.

## Por quê
Decisão do Daniel, no Space, de levar toda a documentação ao modelo de registros na branch `docs/mvp`.

## Texto anterior
Item removido de Em aberto:

> - **Trabalho local da Matriz.** Em 04/12 o levantamento de lacunas perguntou se o trabalho local da Matriz
>   entra na `main`. Sem resposta registrada.

Cabeçalho e topo substituídos:

> # Competências e Matriz
>
> **Revisão de 05/12:** ligar Matriz e competências e manter informações coerentes entre telas é regra
> confirmada para o MVP. As áreas seguem as existentes da validação. Essa ligação e o catálogo ainda
> precisam de integração; ver [`pendencias-mvp.md`](./pendencias-mvp.md). Reduzir meta e rever senioridade
> ficam para discussão com Amanda em [`proximos-passos.md`](./proximos-passos.md), sem inventar regra agora.
>
> Spec do item "Competências" do domínio "Identidade e trajetória" do `PRODUCT.md`. É o "documento
> complementar de competências" que o `PRODUCT.md` cita. Cobre as **competências declaradas** na trajetória e
> a **Matriz** (`/app/matriz`), a autoavaliação por área. A competência demonstrada e a validada vêm de
> squads e validação, em [`squads.md`](./squads.md) e [`validation.md`](./validation.md). O perfil e a
> trajetória estão em [`identidade-e-perfil.md`](./identidade-e-perfil.md).
>
> Conferido no código em 04/12/2026. Toda URL, ação e evento abaixo é do protótipo mockado e vale para o
> port no Laravel.
>
> **Decisões de 04/12/2026.** Onde o código ainda não faz o que o time decidiu, a regra leva a marca
> **Decidido em 04/12, ainda não implementado**. Proposta e o que não foi decidido ficam em
> [Em aberto](#em-aberto) e não valem como regra.

Trechos reescritos ou movidos de seção na conversão (o conteúdo continua na spec, com outra redação):

> - A **Matriz** é uma autoavaliação: o membro escolhe uma área e o nível dele nela, nota de 1 a 10 cada
>   habilidade da área e as habilidades interpessoais, e define uma meta para 6 meses. É declaração, nunca
>   validação.

> - Editar ou excluir guarda a versão anterior no histórico da trajetória, que é privado.
> - A competência declarada não é derivada de nada: a plataforma não a confere. A demonstrada vem de entrega
>   aceita num squad, e a validada, de uma validação publicada.
> - Evento: `trajectory_record_added`, `trajectory_record_updated` e `trajectory_record_deleted`, com o tipo
>   `knowledge`.

> Rota `/app/matriz`, no menu em "Desenvolvimento", com a marca "teste". Exige login e onboarding concluído.
> A etapa fica na URL (`?etapa=areas|hoje|meta`), então recarregar mantém a pessoa onde estava. Uma etapa só
> abre depois das anteriores salvas; senão a pessoa cai onde parou. Com a matriz completa, a página abre no
> resumo.

> ## Rotas e ações
>
> | Rota | O que é | Quem acessa |
> | --- | --- | --- |
> | `/app/matriz` | Matriz do membro | Membro logado |
> | `/app/settings/profile?aba=trajetoria` | Competências declaradas | Membro logado |
>
> | Ação (nome) | Função | Quem | Erro esperado |
> | --- | --- | --- | --- |
> | `panel-app.skill-matrix.update` | `updateSkillMatrix` | Dono (`userId` é o logado) | "Escolha a sua área.", "Escolha o seu nível na área.", "Há uma habilidade fora da sua área.", "Cada habilidade entra uma vez.", "Use níveis de 1 a 10.", "A meta fica entre o seu nível de hoje e 10.", as de prioridades |
> | `panel-app.skill-matrix.plan.update` | `updateSkillMatrixPlan` | Dono | "Salve a sua matriz antes de planejar os próximos passos.", "Escolha um prazo da lista para a reavaliação.", "Você já está no nível mais alto da escala.", "Escolha um prazo da lista para o próximo nível." |
> | `panel-app.settings.trajectory.store`, `.update`, `.destroy` | `saveTrajectoryRecord`, `deleteTrajectoryRecord` (coleção `knowledge`) | Dono | "Revise o campo: use de 1 a 100 caracteres.", "Escolha o nível declarado.", "Informe uma data válida." |
> | `panel-app.settings.trajectory.visibility.update` | `setTrajectoryVisibility` | Dono | "Escolha quem pode ver o registro." |
>
> ### Eventos de medição
>
> | Evento | Quando dispara |
> | --- | --- |
> | `skill_matrix_updated` | O membro salva uma etapa. Leva área, nível na área e quantas habilidades têm nota |
> | `skill_matrix_completed` | A matriz fica completa pela primeira vez. Leva a área |
> | `skill_matrix_plan_updated` | O membro escolhe a reavaliação ou o próximo nível |
>
> O `PRODUCT_METRICS.md` descreve `skill_matrix_completed` com "o nível de hoje e a meta de 6 meses". O código
> só envia a área.

> ## Estados e erros esperados
>
> - **Sem matriz:** abre a etapa de área e nível, com a prévia vazia ("Escolha a sua área e o seu nível.").
> - **Matriz parcial:** abre na etapa seguinte à última salva.
> - **Matriz completa:** abre o resumo.
> - **Nota fora de 1 a 10, meta abaixo do nível, prioridade a mais ou a menos:** `MockError` no campo, com a
>   mensagem da tabela acima. A tela confere as mesmas regras antes de enviar.
> - **Troca de área:** descarta as notas da área anterior sem pedir confirmação.
> - **Sênior:** o card "Próximo nível" explica que é o mais alto da escala.
> - **Competência declarada:** campo vazio ou acima de 100 caracteres; data no futuro; texto barrado pela
>   moderação automática.

> - **Áreas.** A Matriz tem 4 áreas, o perfil tem 8 e a validação tem Front-end, Back-end e Mobile. Só
>   Front-end e Back-end aparecem nas três. Sem decisão sobre uma lista única.

> ## Ainda não implementado
>
> - **Enquete mensal do objetivo.** Consenso do time, com card, histórico, ações e modelo parciais.
>   Falta integração e verificação de privacidade; ver `pendencias-mvp.md` e `metricas.md`.
> - **Lembrete da data de reavaliação.**
> - **Ligação entre a Matriz e as competências declaradas, validadas e demonstradas.**
> - **Competência com critérios próprios por área.** O `PRODUCT.md` fala em estrutura comum e critérios
>   próprios de cada competência; o código só tem as habilidades fixas da Matriz e o texto livre das
>   declaradas.
> - **Áreas de Produto, Design, Infraestrutura e Dados na Matriz.** O `PRODUCT.md` as coloca nas versões
>   seguintes à v1 (Dados, depois delas).

## Specs atualizadas
- docs/competencias.md: toda a estrutura.
