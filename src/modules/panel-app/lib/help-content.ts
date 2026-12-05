/**
 * The questions of the help center (/app/help), by topic. Short answers, written from docs/squads.md and
 * docs/validation.md: no rule is invented here. `flow` names an illustration drawn by the page; an answer
 * with one is copied to Markdown with the steps as text.
 */
export type HelpQuestion = { id: string; question: string; answer: string; flow?: { alt: string; steps: string[] } }
export type HelpTopic = { id: string; title: string; questions: HelpQuestion[] }

export const HELP_TOPICS: HelpTopic[] = [
  {
    id: 'squads',
    title: 'Squads',
    questions: [
      {
        id: 'sq-o-que-e',
        question: 'O que é um squad?',
        answer: 'Um time que trabalha num projeto criado no Hub, com um objetivo final e critérios de aceite. O código, os PRs e o board ficam no GitHub; as pessoas, as candidaturas e as entregas aceitas ficam no Hub. Cada squad tem um projeto ativo por vez.',
      },
      { id: 'sq-um-por-vez', question: 'Posso estar em mais de um squad?', answer: 'Não: você está em um squad por vez, e o capitão também.' },
      {
        id: 'sq-entregas',
        question: 'Como minha entrega é aceita?',
        answer: 'O capitão confere a entrega contra os critérios de aceite do projeto e registra quem fez o quê. A entrega aceita entra no histórico de cada pessoa creditada e chega privada ao seu perfil.',
      },
      {
        id: 'sq-perfil',
        question: 'Minha participação aparece no perfil?',
        answer: 'Sim. A participação em squad faz parte da sua trajetória e aparece sempre no perfil publicado. Quem não quer aparecer deixa o perfil não publicado e aparece como "Um membro".',
      },
    ],
  },
  {
    id: 'candidatura',
    title: 'Candidatura',
    questions: [
      {
        id: 'cand-teste',
        question: 'O que preciso antes de me candidatar?',
        answer: 'Do teste de entrada aprovado, do GitHub vinculado e do código de conduta aceito. O teste é um PR com merge num repositório da He4rt, revisado por qualquer pessoa da staff. Você faz uma vez e vale para sempre, em qualquer squad.',
        flow: { alt: 'Do teste de entrada à candidatura', steps: ['Teste de entrada', 'Candidatura', 'Retorno do capitão'] },
      },
      {
        id: 'cand-como',
        question: 'Como me candidato?',
        answer: 'A uma função do projeto, com um link e um relato em cada critério que você diz atender. Você tem uma candidatura pendente por projeto e pode desistir enquanto ela estiver pendente.',
      },
      {
        id: 'cand-criterios',
        question: 'Quando estou apta ou apto?',
        answer: 'Quando você cumpre todos os critérios "Essenciais" da função e metade dos "Desejáveis", arredondando para cima. O capitão marca cada critério como Essencial ou Desejável.',
      },
      {
        id: 'cand-retorno',
        question: 'Vou receber retorno?',
        answer: 'Sempre. Toda decisão (aceitar, lista de espera ou recusar) vem com um retorno escrito: o que você já atende, o que faltou e o que fortalecer. Se for recusada, você pode se candidatar de novo.',
      },
      {
        id: 'cand-espera',
        question: 'O que é a lista de espera e o lugar oferecido?',
        answer: 'Você atende aos critérios, mas faltou lugar. Quando um lugar abre, ele é oferecido a quem está na frente da lista, que tem 3 dias para confirmar. Depois do aceite, a organização manda um convite do GitHub, e a participação vale quando você o aceita.',
      },
      {
        id: 'cand-encerrado',
        question: 'Minha candidatura virou "Projeto encerrado". E agora?',
        answer: 'Não é uma recusa: o projeto terminou antes da decisão. O seu teste de entrada continua valendo, e você pode se candidatar ao próximo projeto.',
      },
    ],
  },
  {
    id: 'inatividade',
    title: 'Inatividade',
    questions: [
      {
        id: 'in-aviso',
        question: 'Quando o capitão é avisado?',
        answer: 'Aos 7 dias sem atividade. Ele pode liberar o lugar a partir de 14 dias sem atividade, contados da última atividade, e só depois de falar com você. O Hub não libera o lugar sozinho.',
        flow: { alt: 'Prazos de inatividade', steps: ['7 dias: o capitão é avisado', 'Mensagem do capitão', '14 dias: pode liberar'] },
      },
      {
        id: 'in-conta',
        question: 'O que conta como atividade?',
        answer: 'Commits seus no projeto (com ou sem PR, em rascunho ou não), reviews e comentários seus em PR ou issue. Abrir um PR conta uma vez. Mexer em card do board não conta.',
      },
      {
        id: 'in-resposta',
        question: 'O capitão me mandou uma mensagem. O que faço?',
        answer: 'Responda "Vou continuar" ou "Quero sair". Você tem 3 dias para responder. "Vou continuar" recomeça a contagem; "Quero sair" começa a saída do squad, com 24 horas para desfazer.',
      },
      {
        id: 'in-historico',
        question: 'Perco o que já fiz?',
        answer: 'Não. Liberar o lugar não é punição, e nada sai do seu histórico.',
      },
    ],
  },
  {
    id: 'validacao',
    title: 'Validação',
    questions: [
      {
        id: 'val-o-que',
        question: 'O que é uma validação?',
        answer: 'Um retorno técnico sobre o trabalho que você entregou neste projeto, nesta competência. Ela não avalia você como profissional, não é indicação nem recomendação de contratação, e não garante vaga. O validador fala por si, não pela empresa em que trabalha.',
      },
      {
        id: 'val-pedir',
        question: 'Como peço uma validação?',
        answer: 'Em Validações, "Pedir validação": escolha uma entrega aceita em que você tem crédito, a área (Front-end, Back-end ou Mobile), de um a três focos e a sua dúvida. Você tem um pedido aberto por projeto.',
        flow: { alt: 'Do pedido ao perfil', steps: ['Pedido na fila', 'Um validador', 'Retorno privado', 'Você publica, se quiser'] },
      },
      {
        id: 'val-de-novo',
        question: 'Posso pedir de novo na mesma entrega?',
        answer: 'Há uma validação por entrega e área. Para pedir de novo, escolha uma entrega nova, ou marque o pedido como melhoria da validação anterior, com o link do PR que mostra a melhoria.',
      },
      {
        id: 'val-indicacao',
        question: 'Meu capitão me indicou para validação. O que acontece?',
        answer: 'Ele convida você ("Quero te indicar para validação em Front-end. Topa?"). Só vai a um validador se você aceitar. O resultado é "Confirma a competência" ou "Retorno para crescer", com o que falta e o que praticar, e você lê tudo. O capitão lê o resultado numa tela própria.',
      },
      {
        id: 'val-espera',
        question: 'Meu pedido está "Aguardando outro validador". Por quê?',
        answer: 'O validador que recebeu o pedido não pôde pegá-lo. O pedido segue na frente da fila para outro validador e você não precisa fazer nada. O motivo fica só com a staff.',
      },
      {
        id: 'val-quem',
        question: 'Quem pode validar o meu trabalho?',
        answer: 'Alguém sem ligação com você: não valida quem é ou foi do seu squad, nem quem trabalhou com você em outro squad.',
      },
      {
        id: 'val-privada',
        question: 'Quem vê a minha validação?',
        answer: 'Ela chega privada. Você lê o retorno inteiro e escolhe quais validações publicar no perfil, uma a uma, e cada uma é publicada inteira. Se discordar, você pode contestar em até duas rodadas.',
      },
    ],
  },
  {
    id: 'perfil',
    title: 'Perfil',
    questions: [
      {
        id: 'perf-publicar',
        question: 'O que o perfil público mostra?',
        answer: 'O que você publica: identidade, trajetória e as validações que você escolheu mostrar. Com o perfil não publicado, você aparece como "Um membro".',
      },
      {
        id: 'perf-trajetoria',
        question: 'O que entra na minha trajetória?',
        answer: 'Suas entregas nos squads e suas validações entram sozinhas. Cada registro começa privado e você escolhe quem vê: só você, a comunidade ou o público. Projeto de fora vai para o Showcase.',
      },
      {
        id: 'perf-objetivo',
        question: 'Para que serve a pergunta mensal sobre o objetivo?',
        answer: 'Uma vez por mês, o Início pergunta como você está em relação ao seu objetivo. A resposta é só sua, e o histórico fica na Matriz. A staff vê apenas totais, sem nomes.',
      },
      {
        id: 'perf-github',
        question: 'Preciso do GitHub para usar o Hub?',
        answer: 'Não para entrar, nem para usar o Feed e o Mural. O GitHub só é exigido para entrar em squad, se candidatar e pedir validação.',
      },
      {
        id: 'perf-denunciar',
        question: 'Como denuncio algo?',
        answer: 'Use "Denunciar" na publicação, no comentário, no projeto ou no retorno do Showcase, com um link ou a descrição do que aconteceu. A denúncia é anônima para a pessoa denunciada; só um grupo pequeno da staff lê, e o capitão nunca vê. Você recebe o status e se houve medida.',
      },
    ],
  },
]

/** The page and anchor of a question, for a help icon to lead straight to it. */
export function helpPath(questionId: string): string {
  return `/app/help#${questionId}`
}

/** The whole page as Markdown, to paste elsewhere. */
export function helpAsMarkdown(topics: HelpTopic[] = HELP_TOPICS): string {
  const body = topics.map((topic) => {
    const questions = topic.questions.map((q) => {
      const flow = q.flow ? `\n\n*Imagem: ${q.flow.alt}. ${q.flow.steps.join(' → ')}.*` : ''
      return `### ${q.question}\n\n${q.answer}${flow}`
    })
    return `## ${topic.title}\n\n${questions.join('\n\n')}`
  })
  return `# Central de ajuda do Hub\n\n${body.join('\n\n')}\n\n## Ainda com dúvida?\n\nEnvie uma mensagem à staff pela central de ajuda do Hub.\n`
}
