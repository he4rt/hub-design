---
area: produto
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [PRODUCT.md]
commit_conferido: 7ff9e26
---

# Quem segue, encerramento com a staff, Pedidos e Regras dos squads, telas refeitas e perfil só registra

## O que mudou

- `PRODUCT.md` alterado (+1 −1 linhas).

## Por quê

- Capitão escolhe quem segue para o projeto novo; quem segue tem 3 dias para "Não vou continuar";
  quem não segue recebe retorno privado.
- Capitão pede o encerramento; a staff aprova ou recusa com motivo (novo pedido em 7 dias).
- Pedidos: fila única da staff. Regras dos squads: números no banco, só o super admin muda, com motivo.
- Troca de capitão encerra a participação do antigo; 13 eventos de métrica novos.
- Critérios de avaliação saem das telas; filtro do catálogo corrigido.
- Entregas (lista, pendente, aceita), candidaturas do capitão, convite, Mural e FAQ refeitos.
- HelpPopover e regra de texto curto no AGENTS.md e no design system.
- Conquistas seguem a origem, sem botão de ocultar; perfil só registra; Showcase com
  "Não mostrar no perfil"; experiência do validador nasce pública.

## Specs atualizadas

- PRODUCT.md

## Diff original

Reconstruído de `git show 7ff9e26`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/PRODUCT.md b/PRODUCT.md
index 54ab040..5055ffd 100644
--- a/PRODUCT.md
+++ b/PRODUCT.md
@@ -44,7 +44,7 @@ O que existe, uma linha cada, em quatro domínios:
 **Desenvolvimento**
 
 - **Preparação para o squad:** antes de entrar em um squad o membro monta o perfil, registra a trajetória e tem acesso ao material que cobre o teste de entrada.
-- **Squads:** times de projeto colaborativo em repositórios da organização He4rt no GitHub, conduzidos por um capitão. Cada projeto nasce no Hub com objetivo, critérios de aceite e critérios de avaliação. A entrada tem duas camadas: o teste de entrada, um pull request merged num repositório da He4rt e revisado por uma pessoa da staff, cujo conteúdo é publicado antes; e a candidatura, que o capitão aceita ou recusa, sempre com retorno construtivo.
+- **Squads:** times de projeto colaborativo em repositórios da organização He4rt no GitHub, conduzidos por um capitão. Cada projeto nasce no Hub com objetivo, critérios de aceite e, para cada função, os critérios que o capitão confere na candidatura. A entrada tem duas camadas: o teste de entrada, um pull request merged num repositório da He4rt e revisado por uma pessoa da staff, cujo conteúdo é publicado antes; e a candidatura, que o capitão decide pelos critérios da função, sempre com retorno construtivo.
 - **Validação:** registro da avaliação do trabalho individual, feito por validador habilitado na área da competência e de fora do squad, em geral alguém já no mercado. É um retorno técnico sobre o trabalho entregue num projeto, numa competência, que o membro usa no portfólio, com contexto, contribuição, pontos fortes, pontos de melhoria, avaliador identificado e conflito de interesse declarado.
 - **Histórico de participação:** projetos, funções, entregas, contribuições técnicas e não técnicas e validações.
 - **Log do squad:** registro permanente do que cada squad fez, projeto a projeto, que serve de referência e de currículo para os membros.
````
