# Entregáveis do MVP

Esta pasta corta o MVP do He4rt Hub v5 em entregáveis com começo, fim e critério de aceite, para que
cada um vire uma ou mais issues no Laravel sem depender de "implementa aí". O contexto de produto e
do protótipo está em [`../context/`](../context/README.md).

## O problema que esta pasta resolve

`PRODUCT.md:155` define o MVP como "as etapas 1 e 2" e diz que nada incompleto delas passa
automaticamente para depois. Isso dá um escopo, mas não dá **ordem**, **fronteira** nem **critério de
pronto**: as duas etapas cobrem cerca de 20 blocos de trabalho, e boa parte do volume de squads vem de
"regras aprovadas das POCs" que o `PRODUCT.md` não cita.

Esta pasta propõe:

1. uma **ordem** em ondas, guiada pelo funil do `PRODUCT_METRICS.md`;
2. um **corte** entre núcleo e complemento dentro de cada entregável;
3. um **critério de pronto** comum.

O corte é **proposta da engenharia**. O time de produto decide (`../context/QUESTIONS.md` Q-MVP-01 a
Q-MVP-04). Até lá, todos os entregáveis continuam sendo MVP, como diz o `PRODUCT.md`.

## Proposta de corte

**Núcleo do MVP:** a menor fatia que mede o funil inteiro e a North Star. Uma pessoa cria conta, ativa
o perfil, passa no teste de entrada, entra num squad, tem uma entrega aceita e recebe uma validação
de um validador habilitado e sem conflito. A staff opera tudo isso e cada passo chega ao PostHog.

**Complemento do MVP:** o que o `PRODUCT.md` exige, mas que corrige, protege ou enriquece um fluxo que
já existe. Exemplos: sucessão do capitão, contestação, lista de espera, Feed, Showcase. Fica no MVP;
só vem depois do núcleo na ordem.

Critério para pôr um item no núcleo: sem ele, uma das cinco etapas do funil
(`PRODUCT_METRICS.md` § Funnel) não acontece ou não é medida.

## Ondas e dependências

```text
 Onda 0 · Plataforma        D01 Plataforma base ─────┬──► D02 Medição
                                                     │
 Onda 1 · Conta e perfil    D03 Conta e acesso ──► D04 Perfil e trajetória ──► D05 Administração
                                    │
 Onda 2 · Prática em squad  D06 Catálogo de áreas ──► D07 Squads e projetos ──► D08 Teste de entrada
                                                             │                        │
                                                             ▼                        ▼
                                                      D11 Ciclo do projeto ◄── D09 Candidatura e entrada
                                                             ▲                        │
                                                             └──────── D10 Entregas ◄─┘
                                                                            │
 Onda 3 · Trabalho validado D12 Habilitação de validador ──► D13 Pedido, fila e registro ──► D14 Depois do registro

 Onda 4 · Complementos      D15 Liderança e saúde do squad   (depende de D07, D09)
                            D16 Landing e Mural              (depende de D03, D04)
                            D17 Feed                         (depende de D03, D04)
                            D19 Denúncias, pedidos e ajuda   (depende de D05, D17)
                            D18 Showcase                     (depende de D04, D19: abre com canal de denúncia)
                            D20 Matriz e regras da validação (depende de D06, D13)
```

D16 a D19 dependem só das ondas 0 e 1. Se o time decidir lançar a Etapa 1 antes da Etapa 2
(Q-MVP-02), eles sobem para logo depois da onda 1, sem mudar mais nada.

## Lista

| ID | Entregável | Etapa | Corte proposto | Depende de | Perguntas que bloqueiam |
| --- | --- | --- | --- | --- | --- |
| [D01](./D01-plataforma-base.md) | Plataforma base | — | Núcleo | — | Q-ID-09, Q-COM-12 |
| [D02](./D02-medicao.md) | Medição (PostHog e Clarity) | 1 | Núcleo | D01 | Q-MET-01, Q-MET-02, Q-VAL-01 |
| [D03](./D03-conta-e-acesso.md) | Conta e acesso | 1 | Núcleo | D01 | Q-MVP-05, Q-ID-01, Q-ID-02 |
| [D04](./D04-perfil-e-trajetoria.md) | Perfil, trajetória e perfil público | 1 | Núcleo | D03 | Q-MVP-04, Q-ID-03 |
| [D05](./D05-administracao.md) | Administração de usuários e conquistas manuais | 1 | Núcleo (usuários) + complemento (conquistas) | D03 | Q-COM-14, Q-COM-16 |
| [D06](./D06-catalogo-de-areas.md) | Catálogo de áreas | 2 | Núcleo | D01 | Q-VAL-10 |
| [D07](./D07-squads-e-projetos.md) | Squads e projetos | 2 | Núcleo | D05, D06 | Q-PLAT-01, Q-SQ-12 |
| [D08](./D08-teste-de-entrada.md) | Teste de entrada e preparação | 1 e 2 | Núcleo | D07 | Q-SQ-14, Q-SQ-16 |
| [D09](./D09-candidatura-e-entrada.md) | Candidatura e entrada no squad | 2 | Núcleo + complemento | D07, D08 | Q-MVP-03, Q-SQ-15 |
| [D10](./D10-entregas.md) | Entregas | 2 | Núcleo | D09 | Q-SQ-09 |
| [D11](./D11-ciclo-do-projeto.md) | Ciclo de vida do projeto | 2 | Núcleo + complemento | D07, D10 | Q-SQ-01, Q-SQ-08, Q-SQ-13 |
| [D12](./D12-habilitacao-de-validador.md) | Habilitação de validador | 2 | Núcleo | D04, D06 | Q-VAL-06, Q-VAL-15 |
| [D13](./D13-pedido-fila-e-registro.md) | Pedido, fila e registro da validação | 2 | Núcleo | D10, D12 | Q-VAL-01, Q-VAL-03 |
| [D14](./D14-depois-do-registro.md) | Publicação, contestação e operação da validação | 2 | Núcleo (publicar) + complemento | D13 | Q-VAL-02, Q-VAL-04, Q-VAL-05 |
| [D15](./D15-lideranca-e-saude-do-squad.md) | Liderança e saúde do squad | 2 | Complemento | D07, D09 | Q-SQ-02 a Q-SQ-07, Q-SQ-10, Q-SQ-11 |
| [D16](./D16-landing-e-mural.md) | Landing e Mural da He4rt | 1 | Complemento (ver Q-MVP-02) | D03, D04 | Q-ID-11, Q-COM-15 |
| [D17](./D17-feed.md) | Feed (diário de aprendizado) | 1 | Complemento (ver Q-MVP-02) | D04 | Q-COM-01 a Q-COM-04 |
| [D18](./D18-showcase.md) | Showcase | 1 | Complemento (ver Q-MVP-02) | D04, D19 | Q-COM-05, Q-COM-06 |
| [D19](./D19-denuncias-pedidos-e-ajuda.md) | Denúncias, pedidos e ajuda | 1 | Complemento | D05, D17 | Q-COM-07 a Q-COM-11, Q-COM-13 |
| [D20](./D20-matriz-e-regras-da-validacao.md) | Matriz e regras configuráveis da validação | 2 | Complemento | D06, D13 | Q-MVP-04, Q-VAL-09, Q-VAL-11, Q-VAL-12 |

## Definição de pronto (vale para todo entregável)

Um entregável está pronto quando:

1. Todos os cenários de "Critérios de aceite" passam como teste automatizado (Pest) no Laravel.
2. Toda checagem de permissão e validação está no servidor, nunca só na tela (`AGENTS.md` § Ações).
3. Os eventos da seção "Medição" disparam com as propriedades do contrato e sem dado pessoal
   (`PRODUCT_METRICS.md` § Data Rules).
4. Nenhum defeito listado em "Não portar" foi reproduzido.
5. As telas seguem `docs/design-system/` e o "Layout estável" do `AGENTS.md`, nos temas claro e escuro,
   em 1440×900, 1366×650 e 390×844.
6. As perguntas da coluna "Perguntas que bloqueiam" foram respondidas, ou a resposta pendente está
   registrada na issue com o comportamento provisório escolhido.
7. O vocabulário da interface segue `PRODUCT.md:124`.

## Como usar com um agente

- Entregue ao agente o arquivo do entregável, o documento de domínio em `../context/domains/` e as
  seções do `docs/<domínio>.md` citadas. Não entregue a pasta inteira.
- O protótipo é a referência de comportamento: a seção "Referência no protótipo" diz onde olhar. Não
  copie código React para o Laravel.
- Uma issue por cenário de aceite grande, ou uma por entregável pequeno. A seção "Núcleo" vem antes
  da seção "Complemento".
- Se o agente achar uma regra que o entregável não cobre, ela vai para `../context/QUESTIONS.md`, não
  para o código.

## Formato de cada arquivo

Cabeçalho com onda, etapa, corte, dependências e perguntas; depois **Objetivo**, **Escopo** (núcleo,
complemento e fora), **Regras** com fonte, **Medição**, **Referência no protótipo**, **Não portar** e
**Critérios de aceite** em Gherkin.
