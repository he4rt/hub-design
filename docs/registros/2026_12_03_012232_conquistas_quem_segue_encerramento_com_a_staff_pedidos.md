---
area: conquistas
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/achievements/spec.md]
commit_conferido: 7ff9e26
---

# Quem segue, encerramento com a staff, Pedidos e Regras dos squads, telas refeitas e perfil só registra

## O que mudou

- `docs/achievements/spec.md` alterado (+3 −2 linhas).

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

- docs/achievements/spec.md

## Diff original

Reconstruído de `git show 7ff9e26`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/achievements/spec.md b/docs/achievements/spec.md
index edb08e3..1fd499d 100644
--- a/docs/achievements/spec.md
+++ b/docs/achievements/spec.md
@@ -15,8 +15,9 @@ público, do Feed e da autenticação.
   vagas sai de uma checklist de evidência, que ainda espera decisão (ver "Acesso à área de vagas").
 - **Apurada pela plataforma.** O membro não pede, não edita e não apaga. Só a administração concede as
   conquistas manuais, sempre com motivo.
-- **Privada por padrão.** O membro escolhe quais aparecem no perfil público. Uma conquista ligada a algo
-  privado (validação, entrega, recusa) só aparece quando o registro de origem está publicado.
+- **Segue a origem** (decidido em 03/12). Não há botão de ocultar: a conquista aparece sozinha quando o
+  registro de origem está visível e some quando ele é escondido. "Objetivo definido" fica só com a pessoa,
+  porque o objetivo é privado. Conquistas que revelam uma recusa não existem.
 - **Sem comparação.** Nada de contagem pública, ranking, raridade ("3% dos membros têm") ou nível numérico.
 - **Visão comunidade.** No perfil, as conquistas ficam numa seção própria, fora da trajetória, e nunca vão
   para empresas junto de uma candidatura.
````
