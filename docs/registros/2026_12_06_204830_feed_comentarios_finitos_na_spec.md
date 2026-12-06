---
area: feed
tipo: Correção da spec
orb: Feed da comunidade
specs: [docs/feed.md]
commit_conferido: a89bf4f
corrige: 2026_12_04_184342_feed_spec_do_feed
---

# Comentários finitos, página da publicação e debug dela

## O que mudou

- **Resumo:** a conversa no Feed é finita; o card mostra só os 2 comentários mais recentes e a conversa inteira fica em `/app/feed/:postId`.
- **Regras > Comentários:** nova subseção "Conversa finita no Feed" (fechada por padrão com contador e `aria-expanded`/`aria-controls`; aberta com pilha, 2 mais recentes em ordem cronológica e campo; foco não pula para o campo; pilha com `AvatarStack`, rótulo acessível e folhas decorativas; item com tronco, "Quem publicou", "editado" e Responder como @menção; campo; o que muda depois de enviar; a mesma conversa em Salvos). Também o botão de denúncia em comentário de outra pessoa.
- **Telas e rotas:** linha `/app/feed/:postId` (`feed/pages/show.tsx`) e o parágrafo da página da publicação ("Fim da conversa.", "Ninguém comentou ainda.", `#comentarios`, "Página não encontrada" para quem não é o autor, "Voltar ao Feed").
- **Ações de debug:** linha "Publicação" com gerar 25 comentários, esvaziar a conversa e a publicação é excluída.
- **Erros esperados:** comentário vazio (botão desabilitado; a ação responde "Escreva o comentário.").

## Por quê

Auditoria de 06/12: o código de `7ff1d2a` (05/12) estava na main, mas a spec descrevia só o limite de 300 caracteres, a edição e a remoção.

## Specs atualizadas

- docs/feed.md: Resumo, Telas e rotas, Regras (Comentários), Ações e erros, Ações de debug
