# Competências e Matriz

| | |
|---|---|
| Status | Parcial na main |
| Último registro | 2026_12_06_205006_matriz_spec_xp_e_conquistas |
| Conferido com a main | 2026-12-06, commit a89bf4f |
| Orb responsável | Matriz do Usuário |

Spec do item "Competências" do domínio "Identidade e trajetória" do `PRODUCT.md`. É o "documento
complementar de competências" que o `PRODUCT.md` cita. Cobre as **competências declaradas** na trajetória e
a **Matriz** (`/app/matriz`), a autoavaliação por área. A competência demonstrada e a validada vêm de
squads e validação, em [`squads.md`](./squads.md) e [`validation.md`](./validation.md). O perfil e a
trajetória estão em [`identidade-e-perfil.md`](./identidade-e-perfil.md). Toda URL, ação e evento abaixo é
do protótipo mockado e vale para o port no Laravel.

O histórico desta spec está em [`registros/`](./registros/), nos arquivos com a área `matriz`. Onde o
código ainda não faz o que o time decidiu, a regra leva a marca **Decidido, ainda não implementado**.
Proposta e o que não foi decidido ficam em [Em aberto](#em-aberto) e não valem como regra.

## Resumo

- Competência, no `PRODUCT.md`, é por área e nível de domínio, sem senioridade geral. O código tem duas
  coisas que se parecem e ainda não se ligam: a **competência declarada** (um registro da trajetória) e a
  **Matriz** (uma autoavaliação de habilidades).
- A **competência declarada** é um texto livre com um nível (básico, intermediário, avançado). É o tipo
  mais fraco de prova na trajetória e o membro escolhe quem a vê.
- A **Matriz** é uma autoavaliação: o membro escolhe uma área e o nível dele nela, dá um nível de 1 a 10 a
  cada habilidade da área e às habilidades interpessoais, uma por vez, e define uma meta para 6 meses. É
  declaração, nunca validação.
- A Matriz é só do membro. Não aparece no perfil público. A tela mostra XP de reconhecimento e três
  conquistas, calculados na tela e sem gravar nada (ver [XP e conquistas](#xp-e-conquistas-da-matriz)).
- O menu mostra a Matriz com a marca "teste": o nome é provisório e a feature ainda está sendo definida.

## Decisões

| Tema | Decisão | Origem |
| --- | --- | --- |
| Autoavaliação, não validação | A Matriz declara onde o membro está. "A validação vem depois, com entregas reais" | Código |
| Privacidade da Matriz | Só o membro lê. Não aparece no perfil público | Código; texto da tela |
| Uma área por matriz | O membro escolhe a área em que trabalha ou estuda. Dá para trocar | Código |
| Escala | Nível de 1 a 10 por habilidade, em cinco faixas de dois níveis, com uma frase em primeira pessoa para cada nível | Código |
| Meta em 6 meses | A meta fica entre o nível de hoje e 10, nunca abaixo do nível de hoje, e no máximo 3 pontos acima dele | Código; time de produto, 04/12; Daniel, 02/12 (limite de +3) |
| Prioridades | Até 3 habilidades técnicas e até 3 interpessoais crescem; as outras mantêm o nível de hoje | Código |
| Reavaliação | O membro escolhe em quanto tempo avalia de novo. Sem escolha, 6 meses | Código |
| Grau de força de um grupo | Cinco graus, lidos da média das notas. Nenhum grau diz que o membro é ruim | Código |
| XP pela Matriz | Conta respostas, nunca o valor delas | Código; Daniel, 02/12 |
| Ligação com competências | Ligar Matriz e competências e manter informações coerentes entre telas é regra confirmada para o MVP. As áreas seguem as existentes da validação. **Decidido, ainda não implementado**: a ligação e o catálogo precisam de integração; ver [`pendencias-mvp.md`](./pendencias-mvp.md) | Revisão de 05/12 |
| Meta e senioridade | Reduzir meta e rever senioridade ficam para discussão com a Amanda em [`proximos-passos.md`](./proximos-passos.md), sem inventar regra agora | Revisão de 05/12 |
| Competência declarada | Registro da trajetória, privado por padrão, com data e nível declarado | Código |
| Evidência e validação | Competência declarada não vira demonstrada nem validada sozinha | `PRODUCT.md` |
| Enquete mensal do objetivo | Substitui a pergunta obrigatória do diário. Card, histórico e modelo têm código parcial, pendente do MVP; não depende de decidir uma nova senioridade | Time de produto, 04/12 (consenso) |

## Fluxos

### Matriz

A etapa fica na URL (`?etapa=areas|hoje|meta`), então recarregar mantém a pessoa onde estava. Uma etapa só
abre depois das anteriores salvas; senão a pessoa cai onde parou. Com a matriz completa, a página abre no
resumo.

Uma trilha das três etapas aparece no topo de todas elas: "Área e nível" (30 segundos), "Onde você está"
(10 habilidades, 4 minutos) e "Meta de 6 meses" (2 minutos), com um ícone de relógio antes da duração. A
etapa atual fica em destaque; as salvas mostram um check e abrem com um clique; as que ainda não abrem
ficam esperando.

1. **Área e nível** (`?etapa=areas`): um card por área, com ícone e as competências da área em chips, e
   cinco botões de nível com degraus. A descrição do nível escolhido aparece abaixo, com uma dica para quem
   ainda está estudando ("Comece em Júnior 1"). Seleção única. "Fazer depois" volta ao Início; "Começar
   avaliação" salva e vai à etapa 2. Trocar de área descarta as notas da outra; manter a mesma área mantém
   as notas.
2. **Onde você está** (`?etapa=hoje`): uma habilidade por vez, as 5 técnicas e depois as 5 interpessoais.
   - Cada pergunta mostra "Habilidade N de 10", o chip "Técnica" ou "Interpessoal", o nome e a descrição,
     e a escala em cinco faixas de dois níveis (ver [Escala](#escala-de-1-a-10)). A caixa abaixo mostra a
     frase do nível escolhido e a faixa.
   - Cada resposta é salva assim que é escolhida. Ao voltar, a pessoa retoma na primeira habilidade sem
     resposta, e as respostas salvas aparecem marcadas.
   - "Voltar" volta uma habilidade; na primeira, volta à etapa 1. "Próxima habilidade" (ou "Concluir
     avaliação" na 10ª) fica desabilitado até haver resposta.
   - Um cartão de progresso mostra 5 segmentos por grupo e a conquista que cada grupo libera.
   - **Pausa**, depois da 5ª técnica: "Metade do caminho", a conquista Bloco técnico, a técnica de maior
     nível em destaque e "Continuar".
   - **Fim**, depois da 10ª: a conquista Autoconhecimento, "Esse é o seu ponto de partida.", as 2
     habilidades de maior nível ("Seus pontos fortes") e as 3 de menor ("Onde dá para evoluir"). Empates
     seguem a ordem do catálogo. "Revisar respostas" volta à 1ª habilidade com as respostas mantidas;
     "Definir minha meta" vai à etapa 3.
   - Ao lado, o card "Sua matriz se desenhando": o radar de 10 eixos (habilidade sem resposta conta como
     0), o ponto da habilidade atual e a lista das 10 respostas.
3. **Meta de 6 meses** (`?etapa=meta`), em três partes (`&parte=1|2|3`), com a linha "Meta de 6 meses,
   parte N de 3" e uma barra de 3 segmentos:
   - **Parte 1, técnicas:** "Quais técnicas você quer priorizar?". Cada habilidade mostra o nível de hoje
     em palavras e uma régua de 1 a 10, roxa até hoje. Marcar a habilidade a torna prioridade, com a meta
     em +2; a régua fica tracejada em azul até a meta, e os 3 pontos acima de hoje (sem passar de 10)
     viram opções de meta, por clique ou pelas setas. Abaixo aparece "Chegar ao N, ritmo leve/sugerido/
     puxado." com a frase do ponto. As 3 de menor nível de cada grupo vêm marcadas com o chip "Sugerida",
     a não ser que o grupo já tenha prioridades salvas. Com 3 marcadas, as outras ficam esmaecidas e não
     marcam. O botão de avançar mostra "Escolha mais N" enquanto faltar escolher.
   - **Parte 2, interpessoais:** "E quais interpessoais?", com as mesmas regras.
   - **Parte 3, revisão:** "Confira sua meta", com os dois grupos, um "Editar" em cada e "de X para Y" por
     prioridade. Na lateral, a conquista Rumo definido e "Salvar minha meta".
   - Em todas as partes, o card "Hoje e daqui a 6 meses" mostra o radar de hoje e a meta tracejada, e o
     link "Voltar para as respostas" leva à etapa 2. Uma parte só abre com as anteriores escolhidas.
4. **Resumo**: a matriz com o nível de hoje e a meta, os principais focos de evolução, as duas listas de
   habilidades com "hoje → meta", o card "Próxima reavaliação" e o card "Próximo nível".

Cada etapa é salva ao avançar, e a etapa 2 a cada resposta. A matriz está **completa** quando toda
habilidade tem nível de hoje e meta; `completedAt` guarda a primeira vez e fica nulo se a matriz deixa de
estar completa.

### Competências declaradas

Coleção `knowledge` da trajetória, em Configurações › Trajetória (`/app/settings/profile?aba=trajetoria`,
card "Competências"). Criar, editar, excluir e trocar a visibilidade de um registro. Editar ou excluir
guarda a versão anterior no histórico da trajetória, que é privado.

## Telas e rotas

| Rota | O que é | Quem acessa |
| --- | --- | --- |
| `/app/matriz` | Matriz do membro, no menu em "Desenvolvimento" com a marca "teste" e no "Mais" do celular | Membro logado, com onboarding concluído |
| `/app/settings/profile?aba=trajetoria` | Competências declaradas | Membro logado |

Estados da Matriz:

- **Sem matriz:** abre a etapa de área e nível, sem área nem nível marcados.
- **Matriz parcial:** abre na etapa seguinte à última salva; na etapa 2, na primeira habilidade sem resposta.
- **Matriz completa:** abre o resumo.
- **Troca de área:** descarta as notas da área anterior sem pedir confirmação.
- **Sênior:** o card "Próximo nível" explica que é o mais alto da escala.
- **Habilidade em 10 na meta:** fica desabilitada ("Já está no ponto mais alto."). Em 9, só a opção 10.

## Regras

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

O que cada nível na área quer dizer aparece ao escolher:

| Nível | Descrição |
| --- | --- |
| Júnior 1 | Você conhece os conceitos e pratica com tutoriais ou com alguém por perto. |
| Júnior 2 | Você resolve tarefas simples com autonomia e pede ajuda nas mais difíceis. |
| Pleno 1 | Você entrega o dia a dia sem orientação e começa a revisar o trabalho de outras pessoas. |
| Pleno 2 | Você resolve problemas complexos, escolhe soluções e apoia quem está chegando. |
| Sênior | Você define caminhos técnicos, antecipa riscos e eleva o nível do time. |

As áreas da Matriz não são as do perfil (oito) nem as da validação (Front-end, Back-end e Mobile). Ver
[Em aberto](#em-aberto).

### Escala de 1 a 10

Cinco faixas de dois níveis: 1 e 2, "Ainda não pratiquei"; 3 e 4, "Faço com apoio"; 5 e 6, "Faço com
autonomia"; 7 e 8, "Resolvo e oriento"; 9 e 10, "Sou referência". A frase de cada nível, em primeira
pessoa, aparece ao escolher e na meta. O texto fica em `LEVEL_GUIDE` (`features/matriz/matriz/lib/skills.ts`):

| Nível | Frase |
| --- | --- |
| 1 | Nunca pratiquei, só ouvi falar. |
| 2 | Já li ou assisti algo, mas ainda não pratiquei. |
| 3 | Faço o básico seguindo um tutorial ou um exemplo. |
| 4 | Entrego tarefas simples com apoio de alguém. |
| 5 | Entrego tarefas do dia a dia, às vezes pedindo ajuda. |
| 6 | Entrego soluções completas e entendo os trade-offs. |
| 7 | Resolvo problemas difíceis e reviso o trabalho de outras pessoas. |
| 8 | Defino padrões e oriento quem está começando. |
| 9 | Sou referência no time para esse tema. |
| 10 | Sou referência fora do time: ensino e defino rumos. |

### Meta e prioridades

- A meta de uma habilidade fica entre o nível de hoje e 10: "A meta fica entre o seu nível de hoje e 10."
- Em 6 meses, a meta vai no máximo 3 pontos acima de hoje: "Em 6 meses, a meta vai até 3 pontos acima de
  hoje." A tela oferece +1 ("Ritmo leve"), +2 ("Ritmo sugerido", o padrão ao marcar) e +3 ("Ritmo
  puxado"). Uma meta salva acima disso é reduzida a +3 quando a tela abre.
- Prioridade é a habilidade cuja meta é maior que o nível de hoje. Cada grupo aceita até 3: "Escolha até 3
  prioridades em cada grupo."
- Com a meta de um grupo toda preenchida, ele precisa ter 3 prioridades, ou todas as habilidades ainda
  abaixo de 10 quando restarem menos de 3. Senão: "Escolha 3 prioridades nas habilidades técnicas e 3 nas
  interpessoais."
- As outras habilidades mantêm o nível de hoje como meta. Um grupo sem nada a crescer mostra "Sua meta é
  manter este grupo como está hoje."
- Ao reavaliar o nível de hoje, uma meta abaixo do novo nível sobe junto, sem passar de +3. O grupo cujas
  prioridades deixam de valer (por exemplo, uma prioridade já alcançada) zera a meta e a pessoa a define
  de novo.

### Grau de força

Cada grupo recebe um grau da média arredondada das notas: 1 a 2, **Em formação**; 3 a 4, **Em evolução**;
5 a 6, **Bom**; 7 a 8, **Forte**; 9 a 10, **Muito forte**. O menor grau é onde todo mundo começa. Aparece
no resumo.

### XP e conquistas da Matriz

Calculados na tela a partir da matriz salva. Nada é gravado, e o XP não entra no XP do perfil.

| O quê | Quando | XP |
| --- | --- | --- |
| Resposta | Cada habilidade com nível de hoje, na etapa 2 | 10 |
| Conquista Bloco técnico | As 5 técnicas respondidas | 25 |
| Conquista Autoconhecimento | As 10 habilidades respondidas | 25 |
| Meta salva | Texto da etapa 3 ao salvar | 50 |
| Matriz concluída | Texto da etapa 3 ao salvar | 100 |

- O XP nunca depende do valor da resposta, só de completar.
- Na etapa 2, "{xp} XP de reconhecimento" fica acima do cartão de progresso, e um "+10 XP" sobe e some
  quando a pessoa avança numa habilidade respondida pela primeira vez naquela visita.
- Conquista bloqueada aparece em cinza com um cadeado. A conquista Rumo definido aparece na revisão da
  meta, com o texto "Ao salvar, 150 XP de reconhecimento: 50 pela meta e 100 por concluir a matriz."
- As três conquistas não estão no catálogo de conquistas ([`achievements/`](./achievements/)).

### Reavaliação e próximo nível

- **Próxima reavaliação:** 14 dias, 1 mês, 3 meses, 6 meses ou 1 ano, contados da conclusão da matriz.
  Sem escolha vale 6 meses. A página mostra a data ("Avalie de novo em …").
- **Próximo nível:** em quanto tempo o membro quer chegar ao nível seguinte da escala (3 meses, 6 meses,
  1 ano ou 2 anos). Não existe para Sênior: o card diz que é o nível mais alto da escala. Mudar o nível
  na área limpa essa escolha, porque a pergunta passa a ser outra.
- **Reavaliar matriz** (botão do resumo) leva à etapa de área e nível, e dali às notas. O código aceita
  qualquer nota de 1 a 10 ao reavaliar, inclusive menor que a anterior.
- A data de reavaliação é só informativa: o código não manda lembrete nem bloqueia nada quando ela chega.

### Competências declaradas

| Campo | Regra |
| --- | --- |
| Competência | Texto livre, de 1 a 100 caracteres. Passa pela moderação automática |
| Nível declarado | Básico, Intermediário ou Avançado |
| Data da declaração | `AAAA-MM-DD`, nunca no futuro |
| Quem pode ver | Privado (padrão), Comunidade ou Público, escolhido registro a registro |

- No perfil público, o registro aparece na Trajetória como "Competência declarada", com o nível no selo e a
  origem "Declarado pelo membro". Entra só se a visibilidade deixa o leitor ver.
- A competência declarada não é derivada de nada: a plataforma não a confere. A demonstrada vem de entrega
  aceita num squad, e a validada, de uma validação publicada.

### Quem vê o quê

| Dado | Dono | Outros membros | Visitante | Staff |
| --- | --- | --- | --- | --- |
| Matriz | Sim | Não | Não | Sem tela. O estado que a API manda à sessão da staff inclui todas as matrizes |
| Competência declarada | Todas | Comunidade e públicas | Públicas | Sim |
| Histórico das competências declaradas | Sim | Não | Não | Sim |

## Modelo de dados

| Tabela | Colunas |
| --- | --- |
| `skill_matrices` | `user_id` (chave, `users`), `area` (`front-end`, `back-end`, `cybersec`, `qa`), `seniority` (`junior-1` a `senior`), `completed_at`, `reassess_in`, `promotion_in` (`2w`, `1m`, `3m`, `6m`, `1y`, `2y`), `updated_at` |
| `skill_matrix_skills` | `user_id`, `skill`, `current_level` (1 a 10), `target_level` (entre o nível de hoje e 10, ou nulo) |

O limite de +3 da meta é validado na ação, não no schema. XP e conquistas da Matriz não têm tabela. A
enquete mensal usa `objective_check_ins`, descrita em [`identidade-e-perfil.md`](./identidade-e-perfil.md).

## Ações e erros

| Ação (nome) | Função | Quem | Erro esperado |
| --- | --- | --- | --- |
| `panel-app.skill-matrix.update` | `updateSkillMatrix` | Dono (`userId` é o logado) | "Escolha a sua área.", "Escolha o seu nível na área.", "Há uma habilidade fora da sua área.", "Cada habilidade entra uma vez.", "Use níveis de 1 a 10.", "A meta fica entre o seu nível de hoje e 10.", "Em 6 meses, a meta vai até 3 pontos acima de hoje.", as de prioridades |
| `panel-app.skill-matrix.plan.update` | `updateSkillMatrixPlan` | Dono | "Salve a sua matriz antes de planejar os próximos passos.", "Escolha um prazo da lista para a reavaliação.", "Você já está no nível mais alto da escala.", "Escolha um prazo da lista para o próximo nível." |
| `panel-app.settings.trajectory.store`, `.update`, `.destroy` | `saveTrajectoryRecord`, `deleteTrajectoryRecord` (coleção `knowledge`) | Dono | "Revise o campo: use de 1 a 100 caracteres.", "Escolha o nível declarado.", "Informe uma data válida." |
| `panel-app.settings.trajectory.visibility.update` | `setTrajectoryVisibility` | Dono | "Escolha quem pode ver o registro." |

Nota fora de 1 a 10, meta abaixo do nível ou acima de +3, prioridade a mais ou a menos: `MockError` no
campo, com a mensagem da tabela acima. A tela confere as mesmas regras antes de enviar. Competência
declarada: campo vazio ou acima de 100 caracteres; data no futuro; texto barrado pela moderação automática.

## Eventos

| Evento | Quando dispara |
| --- | --- |
| `skill_matrix_updated` | O membro salva uma etapa, inclusive cada resposta da etapa 2. Leva área, nível na área e quantas habilidades têm nota |
| `skill_matrix_completed` | A matriz fica completa pela primeira vez. Leva a área |
| `skill_matrix_plan_updated` | O membro escolhe a reavaliação ou o próximo nível |
| `trajectory_record_added`, `trajectory_record_updated`, `trajectory_record_deleted` | Competência declarada, com o tipo `knowledge` |

XP e conquistas da Matriz não disparam evento. As linhas `skill_matrix_achievement_unlocked` e
`skill_matrix_xp_earned` no `PRODUCT_METRICS.md` estão marcadas como ainda não emitidas.

O `PRODUCT_METRICS.md` descreve `skill_matrix_completed` com "o nível de hoje e a meta de 6 meses". O código
só envia a área.

## Ações de debug

Na Matriz: "Preencher um exemplo completo", "Só a área escolhida", "Nível 11 (erro esperado)", "Responder
só as técnicas" (abre a pausa depois das 5 técnicas), "Ir para a meta" e "Apagar minha matriz". Em
Configurações › Trajetória: "Abrir nova competência (vazio)" e "Remover a primeira competência
(confirmação)".

## Estado na main

- **Em uso:** as três etapas e o resumo da Matriz, a escala em faixas, a meta em régua com o limite de +3, o
  XP e as conquistas calculados na tela, e as competências declaradas.
- **Parcial:** a enquete mensal do objetivo, com card, histórico, ações e modelo parciais
  (`features/matriz/matriz/check-ins/actions.ts`). Falta integração e verificação de privacidade; ver
  `pendencias-mvp.md` e `metricas.md`.
- **Ainda não implementado:**
  - Lembrete da data de reavaliação.
  - Ligação entre a Matriz e as competências declaradas, validadas e demonstradas.
  - Competência com critérios próprios por área. O `PRODUCT.md` fala em estrutura comum e critérios
    próprios de cada competência; o código só tem as habilidades fixas da Matriz e o texto livre das
    declaradas.
  - Áreas de Produto, Design, Infraestrutura e Dados na Matriz. O `PRODUCT.md` as coloca nas versões
    seguintes à v1 (Dados, depois delas).

## Em aberto

Não são regra. Cada item diz o que o código faz hoje.

- **Senioridade.** O `PRODUCT.md` diz "sem senioridade geral". A Matriz pede o nível na área (Júnior 1 a
  Sênior) e o onboarding pede o ponto de partida (Estou começando a Sênior). A Dandan observa que a Matriz
  é onde a pessoa quer chegar e pede para avaliar se faz sentido com o `PRODUCT.md`. Sem decisão.
- **Áreas.** A Matriz tem 4 áreas, o perfil tem 8 e a validação tem Front-end, Back-end e Mobile. Só
  Front-end e Back-end aparecem nas três. A revisão de 05/12 decidiu seguir as áreas da validação; a Matriz
  ainda não foi alterada.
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
- **XP e conquistas da Matriz.** A tela mostra XP e três conquistas desde 05/12, sem gravar nada. Falta
  decidir se entram no XP do perfil e no catálogo de conquistas, e se os eventos passam a ser emitidos. Os
  150 XP da meta (50 + 100) não seguem a mesma conta da etapa 2 (10 por resposta e 25 por conquista).
- **Lembrete de reavaliação.** Hoje não há aviso quando a data chega. A ideia de usar o sino é só ideia.
- **Matriz para a staff.** A API manda todas as matrizes à sessão da staff, e nenhuma tela as mostra. O
  texto da tela e o `db.ts` dizem que só o membro lê. Falta decidir se a staff pode ler (por exemplo, em
  números agregados, como a enquete mensal) ou se a API deixa de mandar.
- **Evento `skill_matrix_completed`.** O `PRODUCT_METRICS.md` diz que ele leva o nível de hoje e a meta. O
  código envia só a área.
