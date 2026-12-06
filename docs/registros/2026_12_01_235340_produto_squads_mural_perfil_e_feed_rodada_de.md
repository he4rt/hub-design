---
area: produto
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [PRODUCT.md]
commit_conferido: fb0aeb4
---

# Squads, Mural, perfil e Feed: rodada de ajustes da landing

## O que mudou

- `PRODUCT.md` alterado (+1 −1 linhas).

## Por quê

- Página pública do squad: faixa do topo com os quadradinhos da landing,
  seções sem cards, card lateral de candidatura e histórico público com
  links para os perfis publicados.
- Meu squad no padrão da página pública: board em largura total, entregas,
  critérios e histórico à esquerda, projeto e ações fixos à direita.
- Showcase: caixa "Divulgar também no Feed" ao publicar; o Feed mostra o
  card do projeto com link, e os retornos ficam no Showcase.
- Graphs: o ramo do squad nasce da linha do membro em degradê, na landing
  e na trajetória do perfil.
- Mural: destaques do dia com borda roxa, linha do tempo única, ícones das
  redes e convite do WhatsApp configurável no admin.
- Perfil: aba Showcase no lugar do Fórum; Publicações mostra só o que a
  pessoa escolheu mostrar. "Aproximou do objetivo" só a autora vê.

## Specs atualizadas

- PRODUCT.md

## Diff original

Reconstruído de `git show fb0aeb4`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/PRODUCT.md b/PRODUCT.md
index 478bee6..4a233eb 100644
--- a/PRODUCT.md
+++ b/PRODUCT.md
@@ -56,7 +56,7 @@ O que existe, uma linha cada, em quatro domínios:
 **Comunidade**
 
 - **Mural da He4rt (POC):** página oficial de novidades, comunicados, candidaturas de projetos e eventos, aberta também a visitantes. A staff publica como He4rt Developers; membros reagem, sem comentários nem ordenação por popularidade. Rascunhos e histórico editorial ficam com a staff; local e endereço de encontros presenciais exigem login. Notificações são simuladas nesta POC. Não é o mural de vagas exclusivas.
-- **Feed:** publicações de aprendizado e divulgação de projetos pessoais. No diário, o membro registra o que aprendeu, como aplicou e o quanto isso o aproximou do objetivo. Um projeto pessoal da conta vinculada do GitHub ganha uma prévia curta com saída para o repositório. Só aparece no perfil público por escolha do autor; não equivale a entrega de squad nem a competência validada e não gera XP de diário.
+- **Feed:** publicações de aprendizado e divulgação de projetos pessoais. No diário, o membro registra o que aprendeu, como aplicou e o quanto isso o aproximou do objetivo; essa última resposta é só dele, e ninguém mais a vê. Um projeto publicado no Showcase pode ser divulgado também no Feed, por escolha do autor ao publicar, com os retornos no Showcase. Um projeto pessoal da conta vinculada do GitHub ganha uma prévia curta com saída para o repositório. Só aparece no perfil público por escolha do autor; não equivale a entrega de squad nem a competência validada e não gera XP de diário.
 - **Fórum:** dúvidas e discussões, inclusive sobre projetos pessoais. O membro pode vincular um projeto divulgado à discussão para reunir a dúvida, os documentos do repositório e as respostas no mesmo lugar. Pode abrir mais de uma dúvida sobre o projeto, sem criar novas publicações no Feed. Essas conversas ficam entre membros enquanto a publicação estiver no Feed; quando ela fica privada ou é excluída, só o dono mantém acesso ao histórico. A escolha de exibir o projeto no perfil público não torna a conversa pública. Discussões gerais continuam públicas, com login para participar.
 - **Progresso e conquistas:** XP e conquistas como reconhecimento no perfil, derivados de atividade apurada pela plataforma.
 - **Administração:** moderação, vagas, squads, validadores e conquistas manuais.
````
