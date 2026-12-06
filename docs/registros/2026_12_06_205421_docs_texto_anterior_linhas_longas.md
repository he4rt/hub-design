---
area: docs
tipo: Correção da spec
orb: Documentação MVP (integração)
specs: [docs/validation.md]
commit_conferido: a89bf4f
corrige: 2026_12_06_205355_docs_texto_anterior_preservado
---

# Linhas longas de validation.md, sem corte

## O que mudou

O registro anterior guardou duas linhas da tabela de Telas de `docs/validation.md` cortadas em 200 caracteres. Aqui está o texto completo, como estava em `a89bf4f`:

```markdown
| Quero validar | `/app/validation/validator-application` | `.../validation/validator-application/pages/show.tsx` | Especialização principal e secundária; experiência em orientar (texto livre com medidor); perfil profissional (redes, cargo, empresa e certificações do perfil, só leitura ou a preencher); outras referências; roteiro de aprovação ao lado; modal de pedido enviado; status do pedido em etapas com o que foi enviado; pedidos anteriores com o retorno da recusa; pedir de novo |
| Fila do validador | `/app/validation/queue` | `.../validation/queue/pages/index.tsx` | Janela (X de 3 abertas) e "Como funciona" ao lado de duas listas: "Pedidos na fila" (ofertas a decidir) e "Aceitos para validar" (com "Registre até"). Uma oferta abre o painel lateral do pedido (`?pedido=<id>`: membro, o que validar, projeto, nível, prazo de resposta, repositório e PRs); só ali se aceita ou recusa, para ler antes de decidir. Recusar troca o painel pelo seletor de motivos. Aceitos levam ao registro (prazo de 7 dias) |
```

A spec atual mantém esse texto nas mesmas linhas, ampliado pela orb 7K - Validadores (`2026_12_06_204710_validacao_telas_da_fila_e_do_programa`).

## Por quê

O script da conferência imprimia cada linha com no máximo 200 caracteres.

## Specs atualizadas

Nenhuma.
