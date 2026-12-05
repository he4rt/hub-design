# Competências e Matriz

**Revisão de 05/12:** ligar Matriz e competências e manter informações coerentes entre telas é regra
confirmada para o MVP. As áreas seguem as existentes da validação. Essa ligação e o catálogo ainda
precisam de integração; ver [`pendencias-mvp.md`](./pendencias-mvp.md). Reduzir meta e rever senioridade
ficam para discussão com Amanda em [`proximos-passos.md`](./proximos-passos.md), sem inventar regra agora.

Spec do item "Competências" do domínio "Identidade e trajetória" do `PRODUCT.md`. É o "documento
complementar de competências" que o `PRODUCT.md` cita. Cobre as **competências declaradas** na trajetória e
a **Matriz** (`/app/matriz`), a autoavaliação por área. A competência demonstrada e a validada vêm de
squads e validação, em [`squads.md`](./squads.md) e [`validation.md`](./validation.md). O perfil e a
trajetória estão em [`identidade-e-perfil.md`](./identidade-e-perfil.md).

Conferido no código em 04/12/2026. Toda URL, ação e evento abaixo é do protótipo mockado e vale para o
port no Laravel.

**Decisões de 04/12/2026.** Onde o código ainda não faz o que o time decidiu, a regra leva a marca
**Decidido em 04/12, ainda não implementado**. Proposta e o que não foi decidido ficam em
[Em aberto](#em-aberto) e não valem como regra.

## Resumo

- Competência, no `PRODUCT.md`, é por área e nível de domínio, sem senioridade geral. O código tem duas
  coisas que se parecem e ainda não se ligam: a **competência declarada** (um registro da trajetória) e a
  **Matriz** (uma autoavaliação de habilidades).
- A **competência declarada** é um texto livre com um nível (básico, intermediário, avançado). É o tipo
  mais fraco de prova na trajetória e o membro escolhe quem a vê.
- A **Matriz** é uma autoavaliação: o membro escolhe uma área e o nível dele nela, nota de 1 a 10 cada
  habilidade da área e as habilidades interpessoais, e define uma meta para 6 meses. É declaração, nunca
  validação.
- A Matriz é só do membro. Não aparece no perfil público e não gera XP nem conquista.
- O menu mostra a Matriz com a marca "teste": o nome é provisório e a feature ainda está sendo definida.

## Decisões

| Tema | Decisão | Origem |
| --- | --- | --- |
| Autoavaliação, não validação | A Matriz declara onde o membro está. "A validação vem depois, com entregas reais" | Código |
| Privacidade da Matriz | Só o membro lê. Não aparece no perfil público | Código; texto da tela |
| Uma área por matriz | O membro escolhe a área em que trabalha ou estuda. Dá para trocar | Código |
| Escala | Nível de 1 a 10 por habilidade, com um texto de apoio para cada nível | Código |
| Meta em 6 meses | A meta fica entre o nível de hoje e 10. Nunca abaixo do nível de hoje | Código; time de produto, 04/12 |
| Prioridades | Até 3 habilidades técnicas e até 3 interpessoais crescem; as outras mantêm o nível de hoje | Código |
| Reavaliação | O membro escolhe em quanto tempo avalia de novo. Sem escolha, 6 meses | Código |
| Grau de força de um grupo | Cinco graus, lidos da média das notas. Nenhum grau diz que o membro é ruim | Código |
| Competência declarada | Registro da trajetória, privado por padrão, com data e nível declarado | Código |
| Evidência e validação | Competência declarada não vira demonstrada nem validada sozinha | `PRODUCT.md` |
| Enquete mensal do objetivo | Substitui a pergunta obrigatória do diário. Card, histórico e modelo têm código parcial, pendente do MVP; não depende de decidir uma nova senioridade | Time de produto, 04/12 (consenso) |

## Competências declaradas

Coleção `knowledge` da trajetória, em Configurações › Trajetória (`/app/settings/profile?aba=trajetoria`,
card "Competências").

| Campo | Regra |
| --- | --- |
| Competência | Texto livre, de 1 a 100 caracteres. Passa pela moderação automática |
| Nível declarado | Básico, Intermediário ou Avançado |
| Data da declaração | `AAAA-MM-DD`, nunca no futuro |
| Quem pode ver | Privado (padrão), Comunidade ou Público, escolhido registro a registro |

- No perfil público, o registro aparece na Trajetória como "Competência declarada", com o nível no selo e a
  origem "Declarado pelo membro". Entra só se a visibilidade deixa o leitor ver.
- Editar ou excluir guarda a versão anterior no histórico da trajetória, que é privado.
- A competência declarada não é derivada de nada: a plataforma não a confere. A demonstrada vem de entrega
  aceita num squad, e a validada, de uma validação publicada.
- Evento: `trajectory_record_added`, `trajectory_record_updated` e `trajectory_record_deleted`, com o tipo
  `knowledge`.

## Matriz

Rota `/app/matriz`, no menu em "Desenvolvimento", com a marca "teste". Exige login e onboarding concluído.
A etapa fica na URL (`?etapa=areas|hoje|meta`), então recarregar mantém a pessoa onde estava. Uma etapa só
abre depois das anteriores salvas; senão a pessoa cai onde parou. Com a matriz completa, a página abre no
resumo.

### Áreas e níveis

| Item | Valores |
| --- | --- |
| Áreas | Front-end, Back-end, Cybersegurança, QA |
| Nível na área | Júnior 1, Júnior 2, Pleno 1, Pleno 2, Sênior |
| Habilidades técnicas | 5 por área |
| Habilidades interpessoais | 5, iguais para todas as áreas: Comunicação, Trabalho em equipe, Liderança, Trabalho sob pressão, Gestão de tarefas e tempo |
| Nível de uma habilidade | De 1 a 10 |

Habilidades técnicas por área:

| Área | Habilidades |
| --- | --- |
| Front-end | HTML e CSS; JavaScript e TypeScript; Frameworks de interface; Acessibilidade; Testes no front-end |
| Back-end | Linguagem de back-end; APIs e HTTP; Bancos de dados e SQL; Arquitetura e padrões; Testes no back-end |
| Cybersegurança | Redes e protocolos; Segurança de aplicações; Sistemas e infraestrutura; Testes de intrusão; Monitoramento e resposta |
| QA | Planejamento de testes; Testes exploratórios; Automação de testes; Testes de API; Performance e CI |

O que cada nível de 1 a 10 quer dizer aparece enquanto o membro escolhe (por exemplo, 1: "Ainda não teve
contato com isso na prática"; 5: "Entrega tarefas do dia a dia sozinho, às vezes pedindo ajuda"; 10: "É
referência fora do time e ensina o tema para a comunidade"). O texto fica em `LEVEL_GUIDE`
(`features/matriz/matriz/lib/skills.ts`).

As áreas da Matriz não são as do perfil (oito) nem as da validação (Front-end, Back-end e Mobile). Ver
[Em aberto](#em-aberto).

### Fluxo

1. **Área e nível** (`?etapa=areas`): escolher a área e o nível na área. Trocar de área descarta as notas
   da outra; manter a mesma área mantém as notas.
2. **Ponto forte e evolução** (`?etapa=hoje`): nota de 1 a 10 em cada habilidade, técnicas primeiro. Ao
   notar a última técnica, o grupo fecha e abre o das interpessoais. A tela mostra uma prévia da matriz
   (radar), o grau de força de cada grupo, o ponto forte (maior nota) e o que evoluir (menor nota). Sem
   diferença entre as notas, nenhum dos dois aparece.
3. **Meta (6 meses)** (`?etapa=meta`): escolher 3 habilidades técnicas e 3 interpessoais para priorizar e
   até onde chegar em cada uma. O resumo mostra "N de 6 prioridades escolhidas".
4. **Resumo**: a matriz com o nível de hoje e a meta, os principais focos de evolução, as duas listas de
   habilidades com "hoje → meta", o card "Próxima reavaliação" e o card "Próximo nível".

Cada etapa é salva ao avançar. A matriz está **completa** quando toda habilidade tem nível de hoje e meta;
`completedAt` guarda a primeira vez e fica nulo se a matriz deixa de estar completa.

### Meta e prioridades

- A meta de uma habilidade fica entre o nível de hoje e 10: "A meta fica entre o seu nível de hoje e 10."
- Prioridade é a habilidade cuja meta é maior que o nível de hoje. Cada grupo aceita até 3: "Escolha até 3
  prioridades em cada grupo."
- Com a meta de um grupo toda preenchida, ele precisa ter 3 prioridades, ou todas as habilidades ainda
  abaixo de 10 quando restarem menos de 3. Senão: "Escolha 3 prioridades nas habilidades técnicas e 3 nas
  interpessoais."
- As outras habilidades mantêm o nível de hoje como meta. Um grupo sem nada a crescer mostra "Sua meta é
  manter este grupo como está hoje."
- Ao reavaliar o nível de hoje, uma meta abaixo do novo nível sobe junto. O grupo cujas prioridades deixam
  de valer (por exemplo, uma prioridade já alcançada) zera a meta e a pessoa a define de novo.

### Grau de força

Cada grupo recebe um grau da média arredondada das notas: 1 a 2, **Em formação**; 3 a 4, **Em evolução**;
5 a 6, **Bom**; 7 a 8, **Forte**; 9 a 10, **Muito forte**. O menor grau é onde todo mundo começa.

### Reavaliação e próximo nível

- **Próxima reavaliação:** 14 dias, 1 mês, 3 meses, 6 meses ou 1 ano, contados da conclusão da matriz.
  Sem escolha vale 6 meses. A página mostra a data ("Avalie de novo em …").
- **Próximo nível:** em quanto tempo o membro quer chegar ao nível seguinte da escala (3 meses, 6 meses,
  1 ano ou 2 anos). Não existe para Sênior: o card diz que é o nível mais alto da escala. Mudar o nível
  na área limpa essa escolha, porque a pergunta passa a ser outra.
- **Reavaliar matriz** (botão do resumo) leva à etapa de área e nível, e dali às notas. O código aceita
  qualquer nota de 1 a 10 ao reavaliar, inclusive menor que a anterior.
- A data de reavaliação é só informativa: o código não manda lembrete nem bloqueia nada quando ela chega.

## Rotas e ações

| Rota | O que é | Quem acessa |
| --- | --- | --- |
| `/app/matriz` | Matriz do membro | Membro logado |
| `/app/settings/profile?aba=trajetoria` | Competências declaradas | Membro logado |

| Ação (nome) | Função | Quem | Erro esperado |
| --- | --- | --- | --- |
| `panel-app.skill-matrix.update` | `updateSkillMatrix` | Dono (`userId` é o logado) | "Escolha a sua área.", "Escolha o seu nível na área.", "Há uma habilidade fora da sua área.", "Cada habilidade entra uma vez.", "Use níveis de 1 a 10.", "A meta fica entre o seu nível de hoje e 10.", as de prioridades |
| `panel-app.skill-matrix.plan.update` | `updateSkillMatrixPlan` | Dono | "Salve a sua matriz antes de planejar os próximos passos.", "Escolha um prazo da lista para a reavaliação.", "Você já está no nível mais alto da escala.", "Escolha um prazo da lista para o próximo nível." |
| `panel-app.settings.trajectory.store`, `.update`, `.destroy` | `saveTrajectoryRecord`, `deleteTrajectoryRecord` (coleção `knowledge`) | Dono | "Revise o campo: use de 1 a 100 caracteres.", "Escolha o nível declarado.", "Informe uma data válida." |
| `panel-app.settings.trajectory.visibility.update` | `setTrajectoryVisibility` | Dono | "Escolha quem pode ver o registro." |

### Eventos de medição

| Evento | Quando dispara |
| --- | --- |
| `skill_matrix_updated` | O membro salva uma etapa. Leva área, nível na área e quantas habilidades têm nota |
| `skill_matrix_completed` | A matriz fica completa pela primeira vez. Leva a área |
| `skill_matrix_plan_updated` | O membro escolhe a reavaliação ou o próximo nível |

O `PRODUCT_METRICS.md` descreve `skill_matrix_completed` com "o nível de hoje e a meta de 6 meses". O código
só envia a área.

## Quem vê o quê

| Dado | Dono | Outros membros | Visitante | Staff |
| --- | --- | --- | --- | --- |
| Matriz | Sim | Não | Não | Sem tela. O estado que a API manda à sessão da staff inclui todas as matrizes |
| Competência declarada | Todas | Comunidade e públicas | Públicas | Sim |
| Histórico das competências declaradas | Sim | Não | Não | Sim |

## Estados e erros esperados

- **Sem matriz:** abre a etapa de área e nível, com a prévia vazia ("Escolha a sua área e o seu nível.").
- **Matriz parcial:** abre na etapa seguinte à última salva.
- **Matriz completa:** abre o resumo.
- **Nota fora de 1 a 10, meta abaixo do nível, prioridade a mais ou a menos:** `MockError` no campo, com a
  mensagem da tabela acima. A tela confere as mesmas regras antes de enviar.
- **Troca de área:** descarta as notas da área anterior sem pedir confirmação.
- **Sênior:** o card "Próximo nível" explica que é o mais alto da escala.
- **Competência declarada:** campo vazio ou acima de 100 caracteres; data no futuro; texto barrado pela
  moderação automática.

## Ações de debug

Na Matriz: "Preencher um exemplo completo", "Só a área escolhida", "Nível 11 (erro esperado)", "Ir para a
meta" e "Apagar minha matriz". Em Configurações › Trajetória: "Abrir nova competência (vazio)" e
"Remover a primeira competência (confirmação)".

## Em aberto

Não são regra. Cada item diz o que o código faz hoje.

- **Senioridade.** O `PRODUCT.md` diz "sem senioridade geral". A Matriz pede o nível na área (Júnior 1 a
  Sênior) e o onboarding pede o ponto de partida (Estou começando a Sênior). A Dandan observa que a Matriz
  é onde a pessoa quer chegar e pede para avaliar se faz sentido com o `PRODUCT.md`. Sem decisão.
- **Áreas.** A Matriz tem 4 áreas, o perfil tem 8 e a validação tem Front-end, Back-end e Mobile. Só
  Front-end e Back-end aparecem nas três. Sem decisão sobre uma lista única.
- **Áreas além do foco da v1.** O `PRODUCT.md` diz que na v1 o foco é desenvolvimento e que QA entra nas
  versões seguintes. A Matriz já tem QA e Cybersegurança. Sem decisão sobre mantê-las.
- **Matriz e Competências.** Se a Matriz substitui as competências declaradas, se liga a elas ou fica
  separada. Hoje as duas não se leem. A competência declarada é texto livre, e o `PRODUCT.md` fala em
  competência por área, com estrutura comum e critérios próprios.
- **Baixar o nível na reavaliação.** A meta só pode ficar no nível de hoje ou acima, e é o que o código
  faz. A Dandan prefere que a pessoa possa refazer a autoavaliação e baixar o nível. Hoje a reavaliação
  aceita nota menor que a anterior, mas o time ainda não respondeu se é isso que quer, nem o que acontece
  com a meta já escolhida.
- **Nomes dos graus de força.** Em formação, Em evolução, Bom, Forte e Muito forte. Falta a aprovação.
- **XP e conquistas da Matriz.** Hoje a Matriz não gera XP nem conquista. Falta dizer se vai gerar e se
  entra nas métricas.
- **Lembrete de reavaliação.** Hoje não há aviso quando a data chega. A ideia de usar o sino é só ideia.
- **Matriz para a staff.** A API manda todas as matrizes à sessão da staff, e nenhuma tela as mostra. O
  texto da tela e o `db.ts` dizem que só o membro lê. Falta decidir se a staff pode ler (por exemplo, em
  números agregados, como a enquete mensal) ou se a API deixa de mandar.
- **Trabalho local da Matriz.** Em 04/12 o levantamento de lacunas perguntou se o trabalho local da Matriz
  entra na `main`. Sem resposta registrada.
- **Evento `skill_matrix_completed`.** O `PRODUCT_METRICS.md` diz que ele leva o nível de hoje e a meta. O
  código envia só a área.

## Ainda não implementado

- **Enquete mensal do objetivo.** Consenso do time, com card, histórico, ações e modelo parciais.
  Falta integração e verificação de privacidade; ver `pendencias-mvp.md` e `metricas.md`.
- **Lembrete da data de reavaliação.**
- **Ligação entre a Matriz e as competências declaradas, validadas e demonstradas.**
- **Competência com critérios próprios por área.** O `PRODUCT.md` fala em estrutura comum e critérios
  próprios de cada competência; o código só tem as habilidades fixas da Matriz e o texto livre das
  declaradas.
- **Áreas de Produto, Design, Infraestrutura e Dados na Matriz.** O `PRODUCT.md` as coloca nas versões
  seguintes à v1 (Dados, depois delas).
