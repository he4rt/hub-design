---
area: matriz
tipo: Correção da spec
orb: Matriz do Usuário
specs: [docs/competencias.md]
commit_conferido: a89bf4f
corrige: 2026_12_04_184342_matriz_spec_competencias
---

# Etapa 2 da Matriz: "Onde você está", uma habilidade por vez

## O que mudou
A etapa 2 deixou de ser "Ponto forte e evolução", com grupos que fecham e abrem, grau de força, ponto forte e o que evoluir. Agora é "Onde você está": uma habilidade por vez em cinco faixas de dois níveis, salvamento a cada resposta, retomada na primeira habilidade sem resposta, pausa depois das técnicas, tela de fim com 2 pontos fortes e 3 para evoluir (empates na ordem do catálogo) e o radar se desenhando ao lado. O grau de força continua só no resumo. Entrou a ação de debug "Responder só as técnicas" e a nota de que `skill_matrix_updated` dispara a cada resposta.

## Por quê
A auditoria de 2026-12-06 comparou a spec com a `origin/main` em `a89bf4f`: ela descrevia a Matriz de `e6b33b6`, e o redesenho de `7687a2f` não a atualizou.

## Texto anterior
> ### Fluxo
>
> 1. **Área e nível** (`?etapa=areas`): escolher a área e o nível na área. Trocar de área descarta as notas
>    da outra; manter a mesma área mantém as notas.
> 2. **Ponto forte e evolução** (`?etapa=hoje`): nota de 1 a 10 em cada habilidade, técnicas primeiro. Ao
>    notar a última técnica, o grupo fecha e abre o das interpessoais. A tela mostra uma prévia da matriz
>    (radar), o grau de força de cada grupo, o ponto forte (maior nota) e o que evoluir (menor nota). Sem
>    diferença entre as notas, nenhum dos dois aparece.
> 3. **Meta (6 meses)** (`?etapa=meta`): escolher 3 habilidades técnicas e 3 interpessoais para priorizar e
>    até onde chegar em cada uma. O resumo mostra "N de 6 prioridades escolhidas".
> 4. **Resumo**: a matriz com o nível de hoje e a meta, os principais focos de evolução, as duas listas de
>    habilidades com "hoje → meta", o card "Próxima reavaliação" e o card "Próximo nível".
>
> Cada etapa é salva ao avançar. A matriz está **completa** quando toda habilidade tem nível de hoje e meta;
> `completedAt` guarda a primeira vez e fica nulo se a matriz deixa de estar completa.

Ações de debug:

> Na Matriz: "Preencher um exemplo completo", "Só a área escolhida", "Nível 11 (erro esperado)", "Ir para a
> meta" e "Apagar minha matriz". Em Configurações › Trajetória: "Abrir nova competência (vazio)" e
> "Remover a primeira competência (confirmação)".

## Specs atualizadas
- docs/competencias.md: Fluxos › Matriz (etapa 2), Regras › Grau de força, Telas e rotas (estados), Eventos, Ações de debug.
