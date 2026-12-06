---
area: design
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/design-system/estados.md]
commit_conferido: 96e11d5
---

# Encerrada, vaga por função, projeto da staff por função e perfil só com o que é dos squads

## O que mudou

- `docs/design-system/estados.md` alterado (+1 −0 linhas).

## Por quê

- Candidatura aberta vira "Encerrada" quando o projeto acaba, sem recusa.
- Aceite e lista de espera contam os lugares da função.
- Staff cria projeto por função, até 8 pessoas; janela de no máximo 30 dias.
- Participação no squad sempre no perfil, com interruptor em Configurações.
- Quem saiu não abre Meu squad; visitante vê "Um membro" no projeto.
- Tela do GitHub mostra a configuração real.
- Cursos e certificações com link; certificações do validador viram cursos.
- Sai o cadastro de evidência técnica; objetivo e situação ficam com a pessoa.
- Competências, FAQ da trajetória, aba Validações sempre no perfil.
- Saem as conquistas que revelam recusa.

## Specs atualizadas

- docs/design-system/estados.md

## Diff original

Reconstruído de `git show 96e11d5`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/design-system/estados.md b/docs/design-system/estados.md
index f69d5c5..f978ac1 100644
--- a/docs/design-system/estados.md
+++ b/docs/design-system/estados.md
@@ -17,6 +17,7 @@ Mapa dos estados do domínio para a família semântica de cor. Um estado nunca
 | `accepted` | candidatura | success | Aceita |
 | `declined` | candidatura | neutral | Recusada com retorno |
 | `invite-expired` | candidatura | neutral | Convite não aceito |
+| `ended` | candidatura (o projeto acabou antes da decisão) | neutral | Encerrada |
 | devolvida | entrega | warning | Devolvida |
 | `queued` | pedido de validação | neutral | Na fila |
 | `offered` | pedido de validação | info | Oferecido a um validador |
````
