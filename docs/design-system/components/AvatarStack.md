# AvatarStack

| | |
|---|---|
| Status | Em uso na main |
| Último registro | 2026_12_06_204950_design_avatar_stack |
| Conferido com a main | 2026-12-06, commit a89bf4f |
| Orb responsável | Feed da comunidade |

## Resumo

Grupo de até 3 avatares sobrepostos das pessoas por trás de uma contagem, como quem comentou ou quem
respondeu. É decorativo: o texto ao lado diz a contagem. Código em `src/components/ui/avatar-stack.tsx`
e `avatar-stack.css`.

## Regras

- Usa o `Avatar` de `ui/`: foto do GitHub ou iniciais, sempre círculo. Tamanho padrão `xs` (24px); aceita
  os tamanhos do `Avatar` pela prop `size`.
- Mostra no máximo `max` pessoas (padrão 3), na ordem recebida. Quem chama decide a ordem e tira as
  repetidas.
- Cada avatar depois do primeiro entra 8px sobre o anterior (`margin-left: -8px`), recortado por um anel
  de 2px na cor do que está atrás. O anel é `var(--avatar-stack-ring, var(--surface))`: sobre um fundo
  que não é `--surface`, quem chama define `--avatar-stack-ring`.
- Tem `aria-hidden`: o leitor de tela lê o texto ao lado, não os nomes.
- É um `span` nativo: o Radix não tem primitivo de grupo. Aceita as props de `span` e `className`.

## Onde é usado

| Tela | Uso |
| --- | --- |
| Feed, Salvos e página da publicação | Pilha "N comentários anteriores" (`feed/components/comment-stack.tsx`), com quem comentou antes, o mais recente primeiro |
| Showcase, página do projeto | Resumo de respostas de um retorno (`showcase/components/contributions-step.tsx`), com quem respondeu |

## Em aberto

- **Sobreposição diferente do `Avatar.md`.** O `Avatar.md` descreve grupos sobrepostos com
  `margin-left: -6px`; o `AvatarStack` usa -8px. Falta decidir qual vale e alinhar o outro.
