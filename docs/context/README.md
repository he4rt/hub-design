# Contexto do He4rt Hub para engenharia e agentes

Esta pasta resume o protótipo do time de produto para quem vai construir o He4rt Hub v5 no Laravel
(heartdevs.com). Ela não substitui `PRODUCT.md`, `PRODUCT_METRICS.md` nem os documentos de domínio em
`docs/`. Ela diz o que eles decidem, o que o código do protótipo já faz, onde os dois divergem e o que
ninguém decidiu ainda.

Levantamento de 06/12/2026, sobre a `main` em `a89bf4f`.

## Ordem de leitura

| Arquivo | Para quê |
| --- | --- |
| [`product.md`](./product.md) | O produto em uma página: propósito, papéis, vocabulário, regras invioláveis e etapas |
| [`prototype.md`](./prototype.md) | Como o protótipo funciona, o que é simulado e como cada peça vira Laravel |
| [`domains/identity.md`](./domains/identity.md) | Conta, acesso, perfil, trajetória, privacidade, landing |
| [`domains/squads.md`](./domains/squads.md) | Squads, projetos, teste de entrada, candidatura, entregas, liderança |
| [`domains/validation.md`](./domains/validation.md) | Validadores, fila, registro, contestação, áreas, Matriz, conquistas |
| [`domains/community.md`](./domains/community.md) | Feed, Mural, Showcase, notificações, ajuda, denúncias, administração |
| [`status.md`](./status.md) | Matriz de estado por capacidade: feito, parcial, faltando, fora do MVP |
| [`contradictions.md`](./contradictions.md) | Defeitos e contradições achados, por gravidade |
| [`QUESTIONS.md`](./QUESTIONS.md) | Perguntas para o time de produto, com contexto e o entregável que cada uma bloqueia |

Os entregáveis do MVP estão em [`../deliverables/`](../deliverables/README.md).

## Hierarquia das fontes

Quando duas fontes discordam, vale a primeira desta lista, e a divergência entra em
`contradictions.md` ou `QUESTIONS.md`:

1. `PRODUCT.md`: o que precisa continuar verdadeiro. A própria seção Operating Context diz que
   "decisão fechada e ainda não implementada continua sendo regra do produto".
2. `docs/proximos-passos.md` § "Decisões já fechadas" e as seções `## Decisões` de cada documento de
   domínio. **Não há ADR**: as decisões vivem dentro de cada `docs/<domínio>.md`, com data.
3. `docs/pendencias-mvp.md`: inventário do que falta, revisado em 05/12/2026.
4. O código do protótipo. Ele está à frente dos documentos em vários pontos (ver
   `contradictions.md` § "Documento atrasado"), mas também codifica números que o time não decidiu.
5. `PRODUCT_METRICS.md`: contrato de medição. As metas são hipóteses v0.

## Como ler as marcações

- **Fato:** vem com `arquivo:linha`, saída de comando ou trecho de documento.
- **Hipótese:** vem marcada como tal, com o comando ou a tela que a confirmaria.
- **Achado de leitura:** defeito visto no código, ainda não reproduzido pela tela ou por teste.
- `PRODUCT.md:NN` aponta a linha do arquivo na `main` de 06/12/2026.

## Fatos sobre a origem do protótipo

- 153 commits entre 18/11/2026 e 05/12/2026; 148 têm autor `Amp` (agente de código), 5 têm autor
  Daniel Reis (`git log --format='%an' | sort | uniq -c`).
- As decisões citadas nos documentos vêm de conversas com Dandan (produto), Amanda, Daniel e Felipe.
  Os documentos distinguem "decidido" de "sugestão"; esta pasta mantém essa distinção.
- Os documentos de domínio somam cerca de 6.500 linhas; o código, cerca de 65 mil linhas TS/TSX.
