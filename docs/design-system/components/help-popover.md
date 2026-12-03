# HelpPopover

Um botão de interrogação (`CircleHelp`, 16px) ao lado de um título, com perguntas e respostas sobre uma regra que a pessoa precisa entender, como a trajetória ou as candidaturas. Use só onde faz sentido; a maioria das telas não precisa.

- Use ao lado do título da página (no `status` do `PageHeader`) ou do título de uma seção.
- Conteúdo: título opcional e uma lista `items` de pergunta e resposta (pergunta em `body-strong`, resposta em `text-muted`, um fio `border` entre pares), ou `children` livre.
- Radix Popover: largura até 360px, `collisionPadding` de 16px, altura limitada à viewport e rolagem por dentro. Flutua com `shadow-float`.
- O botão tem `aria-label` com o assunto ("Dúvidas sobre as entregas"), que nomeia também o popover.
- Não use para regra que a pessoa precisa ver antes de agir (isso é `Callout`) nem para erro (isso é `FormMessage`).
