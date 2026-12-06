---
area: matriz
tipo: Correção da spec
orb: Matriz do Usuário
specs: [docs/competencias.md]
commit_conferido: a89bf4f
corrige: 2026_12_04_184342_matriz_spec_competencias
---

# Etapa 3 da Matriz: três partes, régua e limite de +3

## O que mudou
A etapa 3 tem três partes na URL (`&parte=1|2|3`: técnicas, interpessoais e revisão). Cada prioridade usa a régua de 1 a 10, começa em +2, e as 3 menores de cada grupo vêm sugeridas. A meta vai no máximo 3 pontos acima de hoje, e a ação recusa acima disso com "Em 6 meses, a meta vai até 3 pontos acima de hoje." Uma meta salva acima de +3 é reduzida ao abrir a tela, e a reavaliação também respeita o limite. O contador "N de 6 prioridades escolhidas" saiu; cada grupo mostra "N de 3 escolhidas". A decisão "Meta em 6 meses" ganhou o limite de +3.

## Por quê
A auditoria de 2026-12-06 comparou a spec com a `origin/main` em `a89bf4f`: ela descrevia a Matriz de `e6b33b6`, e o redesenho de `7687a2f` não a atualizou.

## Texto anterior
> | Meta em 6 meses | A meta fica entre o nível de hoje e 10. Nunca abaixo do nível de hoje | Código; time de produto, 04/12 |

> 3. **Meta (6 meses)** (`?etapa=meta`): escolher 3 habilidades técnicas e 3 interpessoais para priorizar e
>    até onde chegar em cada uma. O resumo mostra "N de 6 prioridades escolhidas".

> ### Meta e prioridades
>
> - A meta de uma habilidade fica entre o nível de hoje e 10: "A meta fica entre o seu nível de hoje e 10."
> - Prioridade é a habilidade cuja meta é maior que o nível de hoje. Cada grupo aceita até 3: "Escolha até 3
>   prioridades em cada grupo."
> - Com a meta de um grupo toda preenchida, ele precisa ter 3 prioridades, ou todas as habilidades ainda
>   abaixo de 10 quando restarem menos de 3. Senão: "Escolha 3 prioridades nas habilidades técnicas e 3 nas
>   interpessoais."
> - As outras habilidades mantêm o nível de hoje como meta. Um grupo sem nada a crescer mostra "Sua meta é
>   manter este grupo como está hoje."
> - Ao reavaliar o nível de hoje, uma meta abaixo do novo nível sobe junto. O grupo cujas prioridades deixam
>   de valer (por exemplo, uma prioridade já alcançada) zera a meta e a pessoa a define de novo.

> - **Nota fora de 1 a 10, meta abaixo do nível, prioridade a mais ou a menos:** `MockError` no campo, com a
>   mensagem da tabela acima. A tela confere as mesmas regras antes de enviar.

## Specs atualizadas
- docs/competencias.md: Decisões, Fluxos › Matriz (etapa 3), Telas e rotas (estados), Regras › Meta e prioridades, Modelo de dados, Ações e erros.
