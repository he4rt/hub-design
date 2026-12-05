import type { MockDb, ShowcaseFeedback, ShowcaseFeedbackVote, ShowcaseProject } from './db'
import { ABOUT_FILAS, ARTICLE_FILAS, README_FILA_ZERO_SHOWCASE } from './showcase-seed-texts'

const DAY = 86_400_000
const after = (iso: string, days: number) => new Date(new Date(iso).getTime() + days * DAY).toISOString()

/** A feedback, or a reply with `parentId`, some days after the publication. */
function feedback(
  id: string,
  projectId: string,
  publishedAt: string,
  authorId: string,
  days: number,
  body: string,
  extra: Partial<Pick<ShowcaseFeedback, 'questionIds' | 'parentId'>> = {},
): ShowcaseFeedback {
  return { id, projectId, authorId, body, createdAt: after(publishedAt, days), parentId: null, questionIds: [], ...extra }
}

/** "Útil" from these members on one feedback. */
const votes = (feedbackId: string, userIds: string[]): ShowcaseFeedbackVote[] =>
  userIds.map((userId) => ({ feedbackId, userId, createdAt: '2026-11-25T12:00:00Z' }))

/** A published project: what the publication form leaves empty stays empty here. */
function published(
  fields: Pick<ShowcaseProject, 'id' | 'slug' | 'title' | 'summary' | 'area' | 'authorId' | 'link' | 'publishedAt' | 'helpRequests'> &
    Partial<ShowcaseProject>,
): ShowcaseProject {
  const at = fields.publishedAt ?? ''
  return {
    kind: null,
    dataSource: null,
    areaName: null,
    tools: [],
    images: [],
    article: null,
    about: '',
    aboutSource: 'written',
    github: null,
    commercial: false,
    sharedOnFeed: false,
    shownOnProfile: true,
    deletedAt: null,
    createdAt: at,
    updatedAt: at,
    ...fields,
  }
}

const FILA_ZERO_AT = '2026-11-21T14:00:00Z'
const FILAS_AT = '2026-11-19T11:00:00Z'

/**
 * Development seed for the Showcase: one project per area or more, with and without a cover and with
 * and without feedback. Every project here is fictional and exists only to exercise the screens.
 */
export const showcaseSeed: Pick<MockDb, 'showcaseProjects' | 'showcaseFeedbacks' | 'showcaseFeedbackVotes' | 'showcaseSaves'> = {
  showcaseProjects: [
    published({
      id: 'sp1',
      slug: 'fila-zero',
      title: 'Fila Zero',
      summary: 'Agenda para clínicas pequenas. Comecei para acabar com a fila na clínica da minha mãe; hoje três clínicas usam.',
      area: 'development',
      authorId: 'u9',
      link: 'https://github.com/diego-ramos/fila-zero',
      tools: ['Laravel', 'Livewire', 'Pest'],
      images: ['/showcase/fila-zero.svg', '/showcase/fila-zero-agenda.svg', '/showcase/fila-zero-checkin.svg'],
      about: README_FILA_ZERO_SHOWCASE,
      aboutSource: 'readme',
      github: {
        fullName: 'diego-ramos/fila-zero',
        archived: false,
        pushedAt: '2026-11-25T18:10:00Z',
        openIssues: 3,
        license: 'MIT',
        languages: ['PHP', 'Blade', 'JavaScript'],
        readAt: '2026-11-21T13:50:00Z',
      },
      publishedAt: FILA_ZERO_AT,
      helpRequests: [
        {
          id: 'sp1-q1',
          question: 'A consulta de faltas está contando certo?',
          context: 'Quero medir quem falta sem avisar, mas acho que estou contando quem ainda vai chegar.',
          topic: 'Algo que não funciona',
        },
        {
          id: 'sp1-q2',
          question: 'Os testes estão bem organizados?',
          context: 'Comecei a escrever testes agora e não sei se separei bem os de unidade e os de feature.',
          topic: 'Organização do código',
        },
      ],
    }),
    published({
      id: 'sp2',
      slug: 'biblioteca-de-bolso',
      title: 'Biblioteca de Bolso',
      summary: 'Redesign do app da biblioteca municipal para reservar livros pelo celular.',
      area: 'design',
      authorId: 'u8',
      link: 'https://www.figma.com/design/biblioteca-de-bolso',
      kind: 'ui',
      tools: ['Figma'],
      images: ['/showcase/biblioteca-de-bolso.svg'],
      about: '## Contexto\n\nA biblioteca municipal só aceita reserva no balcão. Redesenhei o app para reservar pelo celular.\n\n## O que mudei\n\n- Busca no topo de todas as telas\n- Reserva em dois toques\n- Aviso quando o livro volta\n',
      publishedAt: '2026-11-20T18:30:00Z',
      helpRequests: [{ id: 'sp2-q1', question: 'A busca fica fácil de achar no celular?', context: 'Testei com três pessoas e duas procuraram a busca no rodapé.', topic: 'Fluxo de navegação' }],
    }),
    published({
      id: 'sp3',
      slug: 'filas-no-laravel-sem-misterio',
      title: 'Filas no Laravel sem mistério',
      summary: 'Artigo para quem nunca usou jobs: do primeiro dispatch ao painel do Horizon.',
      area: 'content',
      authorId: 'u2',
      link: 'https://anasouza.dev/filas-no-laravel',
      kind: 'article',
      tools: ['Laravel', 'Filas e jobs', 'Horizon'],
      images: ['/showcase/filas-no-laravel.svg'],
      article: { fileName: 'filas-no-laravel.md', markdown: ARTICLE_FILAS },
      about: ABOUT_FILAS,
      publishedAt: FILAS_AT,
      sharedOnFeed: true,
      helpRequests: [
        {
          id: 'sp3-q1',
          question: 'Os exemplos de código são fáceis de seguir?',
          context: 'Quero que alguém que nunca viu uma fila consiga rodar o primeiro job só lendo.',
          topic: 'Exemplos',
        },
        {
          id: 'sp3-q2',
          question: 'A introdução prende quem está começando?',
          context: 'Tenho medo de os dois primeiros parágrafos estarem teóricos demais.',
          topic: 'Título e abertura',
        },
      ],
    }),
    published({
      id: 'sp4',
      slug: 'chuvas-em-sp-com-dados-abertos',
      title: 'Chuvas em SP com dados abertos',
      summary: 'Análise de 20 anos de chuva na cidade, com notebooks em Python comentados passo a passo.',
      area: 'data',
      authorId: 'u6',
      link: 'https://colab.research.google.com/drive/chuvas-sp',
      dataSource: 'INMET, estações automáticas',
      tools: ['Python', 'pandas'],
      images: ['/showcase/chuvas-em-sp.svg'],
      about: '## Contexto\n\nQueria saber se a cidade chove mais forte hoje do que há 20 anos.\n\n## Os dados\n\nEstações automáticas do INMET, de 2005 a 2025, limpas no próprio notebook.\n',
      publishedAt: '2026-11-17T09:15:00Z',
      helpRequests: [{ id: 'sp4-q1', question: 'Os gráficos sustentam as conclusões do notebook?', context: null, topic: 'Leitura dos gráficos' }],
    }),
    published({
      id: 'sp5',
      slug: 'identidade-do-meetup-front-end-bh',
      title: 'Identidade do Meetup Front-end BH',
      summary: 'Marca e peças no Figma para o encontro mensal de front-end da cidade.',
      area: 'design',
      authorId: 'u10',
      link: 'https://www.behance.net/gallery/meetup-front-end-bh',
      kind: 'branding',
      tools: ['Figma', 'Illustrator'],
      about: '## Contexto\n\nO meetup de front-end de BH acontece todo mês e nunca teve uma marca.\n\n## O que fiz\n\nLogo, cores e as peças para o Instagram e o telão do evento.\n',
      publishedAt: '2026-11-15T20:00:00Z',
      helpRequests: [],
    }),
    published({
      id: 'sp6',
      slug: 'acessa-form',
      title: 'acessa-form',
      summary: 'Componentes de formulário em React que funcionam bem com leitor de tela e teclado.',
      area: 'development',
      authorId: 'u3',
      link: 'https://github.com/brunolima/acessa-form',
      tools: ['React', 'TypeScript'],
      about: '## Por que existe\n\nOs formulários que eu usava não funcionavam com leitor de tela.\n\n## Funcionalidades\n\n- Campos com rótulo e erro anunciados\n- Navegação completa pelo teclado\n',
      publishedAt: '2026-11-14T16:45:00Z',
      helpRequests: [
        { id: 'sp6-q1', question: 'Os nomes das props estão claros para quem chega agora?', context: null, topic: 'Organização do código' },
        { id: 'sp6-q2', question: 'O que falta nos testes com leitor de tela?', context: 'Hoje testo só com o NVDA no Windows.', topic: null },
      ],
    }),
    published({
      id: 'sp7',
      slug: 'roteiro-de-mentoria-para-iniciantes',
      title: 'Roteiro de mentoria para iniciantes',
      summary: 'Guia de encontros quinzenais para quem está buscando a primeira vaga em tecnologia.',
      area: 'other',
      authorId: 'u7',
      link: 'https://www.notion.so/roteiro-de-mentoria',
      areaName: 'Educação',
      about: '## Contexto\n\nComecei a mentorar duas pessoas da comunidade e organizei o que funcionou.\n\n## Como funciona\n\nSeis encontros quinzenais: currículo, portfólio, LinkedIn, entrevista, primeiro mês e negociação.\n',
      publishedAt: '2026-11-12T13:00:00Z',
      helpRequests: [],
    }),
  ],
  showcaseFeedbacks: [
    feedback('sp1-f1', 'sp1', FILA_ZERO_AT, 'u2', 4,
      '> A consulta de faltas está contando certo?\n\n### O que funcionou\n\nO check-in pelo celular é muito simples. Minha tia testou sem ajuda.\n\n### O que melhorar\n\nA consulta conta quem **ainda vai chegar**. Filtre só os horários que já passaram:\n\n```php\nAppointment::whereNull(\'checked_in_at\')\n    ->where(\'scheduled_at\', \'<\', now())\n    ->count();\n```\n\n### Por quê\n\nDo jeito atual, o painel mostra mais faltas de manhã do que no fim do dia.',
      { questionIds: ['sp1-q1'] }),
    feedback('sp1-f1-r1', 'sp1', FILA_ZERO_AT, 'u9', 4.2,
      'Era isso! Corrigi e o número do painel bateu com a planilha da recepção.', { parentId: 'sp1-f1' }),
    feedback('sp1-f2', 'sp1', FILA_ZERO_AT, 'u3', 3,
      '> A consulta de faltas está contando certo?\n\n### Minha dúvida\n\nQuem remarca no mesmo dia entra como falta? Se entrar, o número sobe sem a pessoa ter faltado de verdade.',
      { questionIds: ['sp1-q1'] }),
    feedback('sp1-f2-r1', 'sp1', FILA_ZERO_AT, 'u9', 3.3,
      'Hoje conta como falta. Vou separar "remarcou" de "faltou".', { parentId: 'sp1-f2' }),
    feedback('sp1-f3', 'sp1', FILA_ZERO_AT, 'u6', 2,
      '### Achei um bug\n\nAo remarcar uma consulta, o horário antigo continua ocupado.\n\n**Como reproduzir**\n\n1. Marque uma consulta às 14h\n2. Remarque para as 15h\n3. Tente marcar outra pessoa às 14h'),
    feedback('sp1-f4', 'sp1', FILA_ZERO_AT, 'u8', 1,
      'Os botões de horário no celular ficam pequenos. Com **44px** de altura fica mais fácil de tocar, principalmente para quem tem mais idade.'),
    feedback('sp1-f5', 'sp1', FILA_ZERO_AT, 'u7', 0.5,
      'Que projeto bonito. Uma coisa feita para a sua mãe e que já ajuda três clínicas é muito legal.'),
    feedback('sp3-f1', 'sp3', FILAS_AT, 'u3', 1,
      '> Os exemplos de código são fáceis de seguir?\n\nSegui do zero e o job rodou de primeira. Só senti falta de dizer onde fica o arquivo do job: `app/Jobs`.',
      { questionIds: ['sp3-q1'] }),
    feedback('sp3-f2', 'sp3', FILAS_AT, 'u9', 2,
      '> Os exemplos de código são fáceis de seguir?\n\n> A introdução prende quem está começando?\n\nA história do e-mail que não saía prende sim. Nos exemplos, mostraria a saída do `queue:work` para a pessoa saber que deu certo.',
      { questionIds: ['sp3-q1', 'sp3-q2'] }),
    feedback('sp3-f3', 'sp3', FILAS_AT, 'u10', 3,
      '### Outras sugestões\n\nUma seção sobre `failed_jobs` com um exemplo de erro de verdade ajudaria muito.'),
    feedback('sp4-f1', 'sp4', '2026-11-17T09:15:00Z', 'u2', 1,
      'O notebook está muito bem comentado. Daria para pôr o link dos dados do INMET logo no começo.'),
    feedback('sp4-f2', 'sp4', '2026-11-17T09:15:00Z', 'u8', 2,
      '### Pontos positivos\n\nAs cores dos gráficos funcionam bem para daltônicos.'),
    feedback('sp5-f1', 'sp5', '2026-11-15T20:00:00Z', 'u8', 1,
      'A marca funciona bem pequena, no avatar do Discord. Testaria a versão em uma cor só para camiseta.'),
    feedback('sp7-f1', 'sp7', '2026-11-12T13:00:00Z', 'u2', 1, 'Usei o roteiro com duas pessoas e o encontro do currículo foi o que mais ajudou.'),
    feedback('sp7-f2', 'sp7', '2026-11-12T13:00:00Z', 'u4', 2, 'Sentiria falta de um encontro sobre entrevista técnica.'),
    feedback('sp7-f3', 'sp7', '2026-11-12T13:00:00Z', 'u5', 3, 'A sequência faz sentido. Quinzenal funciona bem para quem trabalha.'),
    feedback('sp7-f4', 'sp7', '2026-11-12T13:00:00Z', 'u11', 4, 'Uma lista de leituras por encontro ajudaria quem falta.'),
  ],
  showcaseFeedbackVotes: [
    ...votes('sp1-f1', ['u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u10', 'u11']),
    ...votes('sp1-f2', ['u2', 'u4', 'u6', 'u10']),
    ...votes('sp1-f3', ['u2', 'u3', 'u4', 'u5', 'u8', 'u11']),
    ...votes('sp1-f4', ['u3', 'u4', 'u5', 'u6', 'u7']),
    ...votes('sp1-f5', ['u3', 'u4', 'u8']),
    ...votes('sp3-f2', ['u3', 'u10']),
  ],
  showcaseSaves: [{ projectId: 'sp3', userId: 'u9', createdAt: '2026-11-22T10:00:00Z' }],
}
