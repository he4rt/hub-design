# HelpPopover

A explicação de uma tela fica atrás de um botão de interrogação (`CircleHelp`, 16px) ao lado do título, nunca em parágrafos longos na tela. A tela guarda uma linha curta que a pessoa usa; o porquê e o como vão para o popover, em perguntas e respostas.

- Use ao lado do título da página (no `status` do `PageHeader`) ou do título de uma seção.
- Conteúdo: título opcional e uma lista `items` de pergunta e resposta (pergunta em `body-strong`, resposta em `text-muted`, um fio `border` entre pares), ou `children` livre.
- Radix Popover: largura até 360px, `collisionPadding` de 16px, altura limitada à viewport e rolagem por dentro. Flutua com `shadow-float`.
- O botão tem `aria-label` com o assunto ("Dúvidas sobre as entregas"), que nomeia também o popover.
- Não use para regra que a pessoa precisa ver antes de agir (isso é `Callout`) nem para erro (isso é `FormMessage`).
