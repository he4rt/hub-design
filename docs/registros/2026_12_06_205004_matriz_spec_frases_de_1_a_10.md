---
area: matriz
tipo: Correção da spec
orb: Matriz do Usuário
specs: [docs/competencias.md]
commit_conferido: a89bf4f
corrige: 2026_12_04_184342_matriz_spec_competencias
---

# Frases de 1 a 10 da Matriz em primeira pessoa

## O que mudou
A spec citava as frases antigas, em terceira pessoa. O `LEVEL_GUIDE` agora está em primeira pessoa, e a spec traz as 10 frases e os nomes das 5 faixas, além da descrição de cada nível na área.

## Por quê
A auditoria de 2026-12-06 comparou a spec com a `origin/main` em `a89bf4f`: ela descrevia a Matriz de `e6b33b6`, e o redesenho de `7687a2f` não a atualizou.

## Texto anterior
> | Escala | Nível de 1 a 10 por habilidade, com um texto de apoio para cada nível | Código |

> O que cada nível de 1 a 10 quer dizer aparece enquanto o membro escolhe (por exemplo, 1: "Ainda não teve
> contato com isso na prática"; 5: "Entrega tarefas do dia a dia sozinho, às vezes pedindo ajuda"; 10: "É
> referência fora do time e ensina o tema para a comunidade"). O texto fica em `LEVEL_GUIDE`
> (`features/matriz/matriz/lib/skills.ts`).

## Specs atualizadas
- docs/competencias.md: Decisões (Escala), Regras › Escala de 1 a 10, Regras › Áreas e níveis.
