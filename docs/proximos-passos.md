# Próximos passos

| | |
|---|---|
| Status | Decidido sem código |
| Último registro | 2026_12_06_205240_docs_specs_gerais_no_modelo |
| Conferido com a main | 2026-12-06, commit a89bf4f |
| Orb responsável | Documentação MVP (integração) |

O `PRODUCT.md` define o MVP. As entregas desse escopo que ainda faltam estão em
[`pendencias-mvp.md`](./pendencias-mvp.md), inclusive telas parciais deixadas pelos subagentes.
Este documento guarda apenas evoluções posteriores e questões ainda sem definição.

Revisão de 05/12/2026, a partir das decisões do time e das confirmações da Dandan nesta conversa.
Uma preferência, uma sugestão técnica ou a ausência de objeção não vira decisão do time.

## Depois do MVP

| Domínio | Próxima etapa | O que precisa ser definido |
| --- | --- | --- |
| Oportunidades | Mural de vagas exclusivas, candidatura com consentimento e revogação do que ainda não foi enviado | Critério detalhado de acesso, contato com empresas, dados compartilhados e operação da curadoria. Não confundir com candidaturas a squads nem com o Mural da He4rt |
| Oportunidades | Selo público "Aberta a oportunidades" | Exposição e consentimento. No MVP a opção continua visível só para a staff |
| Reconhecimento | XP e expansão das conquistas automáticas | Regras de apuração e revisão das hipóteses de XP; sem ranking nem acesso por pontos. A criação/concessão manual pela staff já tem código e não deve voltar para "depois" |
| Teste de entrada | Níveis de complexidade e "mudar a natureza" do teste | O que muda, quem decide, como avisar e quando seria preciso refazer. No MVP vale o teste único, para sempre e para qualquer squad |
| Candidatura | Pesos, segunda opção de função, Full-stack e versões de critérios com candidatura aberta | Regras antes de novas telas. No MVP: função escolhida e critérios Essencial/Desejável |
| Candidatura | Contestação de "Ainda não atende" | Fluxo desenhado em `squads.md`, separado de nova candidatura e da contestação de validação |
| Entregas | Trabalho sem PR | Evidência para design, facilitação e outros formatos; não inventar equivalência com uma entrega técnica aceita |
| Validação | P19, chamada de "validação aberta" | **Felipe precisa descrever a ideia.** Não há definição suficiente para regra, tela, modelo ou estimativa |
| Matriz | Reduzir meta, reavaliar nível, senioridade e áreas | Dandan conversa com Amanda. A regra já fechada de usar informações e áreas coerentes entre telas continua valendo no MVP |
| Segurança | Limite de login configurável pelo super admin | Tela, histórico e limites de configuração. Até lá, regra aprovada de 5 senhas erradas e 15 minutos de espera |
| Integrações | Identidade única com Basement e Job Finder (Vagalupa) | Fonte oficial, contrato de dados, eventos, falhas e sincronização. Contas externas também precisam respeitar 18+ para usar o Hub |

## Anotações para retomar, sem escopo fechado

- **Mural:** Dandan prefere rascunho automático e lista "Para publicar", com revisão da staff antes de anunciar reabertura. Usar a lista de espera antes de anúncio. Retomar a proposta depois do levantamento de squads e lacunas; não tratar como publicação automática aprovada.
- **Landing:** avaliar prévia do Instagram. Seleção manual de 3 a 6 posts foi uma sugestão, não regra fechada.
- **Eventos da comunidade na landing:** verificar como cadastrar, publicar, editar e retirar eventos;
  de onde vêm, quem gerencia, quais entram na prévia e quais dados o visitante pode ver. Revisão pedida
  pela Dandan; fica nos próximos passos, sem implementar nem fechar novas regras nesta rodada.
- **Administração:** personificação em produção, gestão de times, caixa de e-mails e banners precisam de escopo próprio. A existência desses nomes na estrutura do Laravel não aprova uma tela no MVP.
- **Conquistas:** "He4rt antes do Hub" usa o histórico de contribuições antigas. Conquistas ligadas a recusa não entram, nem privadas. Definir limites adicionais da concessão manual, se necessários, sem confundir com a permissão já decidida da staff.

## Decisões já fechadas que não devem ser reabertas por falta de tela

- GitHub opcional para entrar no Hub; exigido em squads, candidaturas e validação.
- Enquete mensal substitui a pergunta obrigatória do diário, por consenso do time.
- Áreas atuais da validação orientam funções e competências nas outras telas; o catálogo é configurável.
- Projeto só encerra concluído. Sem como seguir, fica pausado com motivo e lembrete à staff; não existe "descartado".
- Capitão pode sair. A sucessão prioriza subcapitão, depois convite feito pelo capitão que sai e staff em último caso.
- Convite a capitão de outro squad exige subcapitão pronto na origem, aceite e motivo; o convite também aparece no sino.
- Bloqueio de 14 dias para o capitão que pausou, ajustável nas regras. Isso não é uma penalidade automática por qualquer saída.
- Avisos de validação ficam no sino, com filtro na página completa; sem painel duplicado.
- Login com Discord e Google deve existir. Falta de credenciais não é decisão de esconder os botões.
- Evidência insuficiente não coloca o membro no estágio "Validado".
- Exclusão de usuário no admin precisa de aviso de permanência. A staff pode criar e conceder conquistas manuais.

Questões ainda sem resposta clara estão no fim de [`pendencias-mvp.md`](./pendencias-mvp.md).
Nenhuma delas deve ser implementada como se o time já tivesse decidido.
