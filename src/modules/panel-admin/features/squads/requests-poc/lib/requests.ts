/** The squad decisions waiting for the staff (POC data). The admin menu counter reads the same list. */

export type Kind = 'closing' | 'extension' | 'succession' | 'contestation'

export const KIND_LABEL: Record<Kind, string> = {
  closing: 'Encerramento de projeto',
  extension: 'Terceira extensão',
  succession: 'Sucessão sem maioria',
  contestation: 'Contestação de candidatura',
}

/** The queue the menu counter reads. Sorted by deadline, the closest first. */
export const SQUAD_REQUESTS: { id: string; kind: Kind; squad: string; text: string; due: string; today?: boolean; to: string }[] = [
  {
    id: 'r1',
    kind: 'contestation',
    squad: 'Loja Comunitária',
    text: 'Ana Souza contesta “Escreve teste de componente”, no Catálogo.',
    due: 'Responder até hoje',
    today: true,
    to: '/admin/squads/contestation-poc?cenario=prazo-hoje',
  },
  {
    id: 'r2',
    kind: 'succession',
    squad: 'Agenda Aberta',
    text: 'Lia Prado saiu sem subcapitão, e o voto terminou sem maioria de sim. A fila está pausada.',
    due: 'Fila pausada desde 25/11',
    to: '/admin/squads/staff-poc?cenario=sucessao',
  },
  {
    id: 'r3',
    kind: 'closing',
    squad: 'Loja Comunitária',
    text: 'Rafael Costa pediu para encerrar o projeto Checkout.',
    due: 'Pedido em 27/11',
    to: '/admin/squads/staff-poc?cenario=encerramento',
  },
  {
    id: 'r4',
    kind: 'extension',
    squad: 'Loja Comunitária',
    text: 'Rafael Costa pediu a conversa para a terceira extensão do Checkout.',
    due: 'Pedido em 27/11',
    to: '/admin/squads/staff-poc?cenario=extensao',
  },
]
