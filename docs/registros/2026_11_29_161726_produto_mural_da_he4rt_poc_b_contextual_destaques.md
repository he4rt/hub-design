---
area: produto
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [PRODUCT.md]
commit_conferido: 980b4f3
---

# Mural da He4rt: POC B contextual, destaques do dia e reações novas

## O que mudou

- `PRODUCT.md` alterado (+2 −1 linhas).

## Por quê

- Mural em /app/mural com histórico, filtros por tipo, "Destaques do dia",
  agenda no calendário, leitura e notificações por tipo.
- Feed B: comunicado fixado com reações, coluna "Próximos encontros" e
  "Completar perfil" de volta na sidebar.
- Reações com os ícones novos: Inspirador, Aprendi, Apoio e Gostei no Feed;
  Hype, Uau! e Conquista no Mural. Migração converte as reações gravadas.
- Correções da auditoria no Showcase e no Mural (abas, alvos de toque) e
  na capa e foto do perfil.

## Specs atualizadas

- PRODUCT.md

## Diff original

Reconstruído de `git show 980b4f3`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/PRODUCT.md b/PRODUCT.md
index 3fa010a..7e9f457 100644
--- a/PRODUCT.md
+++ b/PRODUCT.md
@@ -55,6 +55,7 @@ O que existe, uma linha cada, em quatro domínios:
 
 **Comunidade**
 
+- **Mural da He4rt (POC):** página oficial de novidades, comunicados, candidaturas de projetos e eventos, aberta também a visitantes. A staff publica como He4rt Developers; membros reagem, sem comentários nem ordenação por popularidade. Rascunhos e histórico editorial ficam com a staff; local e endereço de encontros presenciais exigem login. Notificações são simuladas nesta POC. Não é o mural de vagas exclusivas.
 - **Feed:** publicações de aprendizado e divulgação de projetos pessoais. No diário, o membro registra o que aprendeu, como aplicou e o quanto isso o aproximou do objetivo. Um projeto pessoal da conta vinculada do GitHub ganha uma prévia curta com saída para o repositório. Só aparece no perfil público por escolha do autor; não equivale a entrega de squad nem a competência validada e não gera XP de diário.
 - **Fórum:** dúvidas e discussões, inclusive sobre projetos pessoais. O membro pode vincular um projeto divulgado à discussão para reunir a dúvida, os documentos do repositório e as respostas no mesmo lugar. Pode abrir mais de uma dúvida sobre o projeto, sem criar novas publicações no Feed. Essas conversas ficam entre membros enquanto a publicação estiver no Feed; quando ela fica privada ou é excluída, só o dono mantém acesso ao histórico. A escolha de exibir o projeto no perfil público não torna a conversa pública. Discussões gerais continuam públicas, com login para participar.
 - **Progresso e conquistas:** XP e conquistas como reconhecimento no perfil, derivados de atividade apurada pela plataforma.
@@ -79,7 +80,7 @@ Regras que toda funcionalidade precisa manter:
 - **Remoção pela staff tem motivo.** A staff remove publicação ou comentário do Feed, no painel de administração, sempre com motivo. O autor vê a remoção e o motivo no lugar do texto; os outros membros só deixam de ver. Quem removeu fica registrado para a administração, não no Feed.
 - **O feed serve ao aprendizado.** Recursos de feed cuja finalidade é disputar atenção ou tempo de permanência não entram.
 - **Squad não é encerrado.** Um squad fica inativo quando não há projeto encaminhado ou necessidade momentânea de desenvolvimento, mas nunca é apagado nem encerrado, e o log e o histórico dos membros são preservados.
-- **O mural é exclusivo.** Vaga restrita nunca fica acessível a quem não é membro, e o mural não agrega vagas de outros sites nem compete por volume.
+- **Vagas exclusivas continuam restritas.** Vaga restrita nunca fica acessível a quem não é membro, e o mural de vagas não agrega vagas de outros sites nem compete por volume. Essa regra não restringe a leitura do Mural da He4rt, a página oficial da comunidade.
 
 Excluído de propósito: ser rede social, ser portal de recrutamento, agregar vagas externas, ter chat próprio ou caixa de entrada unificada de redes, ter streaming próprio ou player de transmissão na v1, emitir certificado ou declaração, ranking de XP, vender curso dentro do Hub, e dar a empresas acesso a perfis e validações sem consentimento.
 
````
