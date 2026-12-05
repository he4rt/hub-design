import { Badge } from '@/components/ui/badge'
import './state-chip.css'
import type { RequestProgress } from '@/mocks/validation-nominations'
import type {
  Contestation,
  EntryTest,
  Project,
  Squad,
  SquadApplication,
  SquadDelivery,
  StaffReport,
  Validation,
  ValidationNomination,
  ValidationRequest,
  ValidatorApplication,
} from '@/mocks/db'

type Family = 'success' | 'warning' | 'info' | 'neutral'

/**
 * Every domain state with its chip family and text, from the design system's "Estados e chips".
 * A state never changes family between screens.
 */
const STATES = {
  'member-repository': {
    unavailable: ['neutral', 'Repositório indisponível'],
  },
  squad: {
    active: ['success', 'Ativo'],
    inactive: ['neutral', 'Inativo'],
    vacancy: ['warning', 'Sem capitão'],
    // The captain left and the succession is under way: the project goes on, and the staff covers (04/12).
    'awaiting-captain': ['warning', 'Aguardando capitão'],
  },
  project: {
    draft: ['warning', 'Aguardando a staff'],
    provisioning: ['neutral', 'Preparando'],
    active: ['success', 'Ativo'],
    paused: ['neutral', 'Pausado'],
    ended: ['neutral', 'Encerrado'],
  },
  'entry-test': {
    open: ['info', 'Aguardando revisão'],
    approved: ['success', 'Teste aprovado'],
    closed: ['neutral', 'Fechado sem merge'],
  },
  application: {
    pending: ['warning', 'Pendente'],
    waitlisted: ['neutral', 'Lista de espera'],
    offered: ['info', 'Lugar oferecido'],
    accepted: ['success', 'Aceita'],
    declined: ['neutral', 'Recusada com retorno'],
    withdrawn: ['neutral', 'Retirada'],
    'invite-expired': ['neutral', 'Convite não aceito'],
    ended: ['neutral', 'Projeto encerrado'],
  },
  delivery: {
    pending: ['warning', 'Pendente'],
    accepted: ['success', 'Aceita'],
    returned: ['warning', 'Devolvida'],
  },
  'validation-request': {
    queued: ['neutral', 'Na fila'],
    offered: ['neutral', 'Oferecido a um validador'],
    assigned: ['info', 'Atribuído a um validador'],
    recorded: ['success', 'Registrada'],
    cancelled: ['neutral', 'Cancelado'],
  },
  // Where a request stands for the member and the captain; the reason it changed hands stays with the staff.
  'validation-progress': {
    queued: ['neutral', 'Na fila'],
    'awaiting-other-validator': ['warning', 'Aguardando outro validador'],
    offered: ['neutral', 'Oferecido a um validador'],
    assigned: ['info', 'Com um validador'],
    recorded: ['success', 'Registrada'],
    cancelled: ['neutral', 'Cancelado'],
  },
  // The captain's invitation to be validated, from the member's answer.
  'validation-nomination': {
    invited: ['warning', 'Aguardando resposta'],
    accepted: ['success', 'Aceita'],
    declined: ['neutral', 'Não aceita'],
  },
  // A report or a request to the staff: received, then "recebemos e estamos olhando", then decided.
  'staff-report': {
    received: ['warning', 'Recebida'],
    acknowledged: ['info', 'Em análise'],
    decided: ['success', 'Decidida'],
  },
  validation: {
    draft: ['neutral', 'Rascunho'],
    recorded: ['success', 'Registrada'],
    'insufficient-evidence': ['neutral', 'Evidência insuficiente'],
  },
  'validation-publication': {
    unread: ['info', 'Nova'],
    private: ['neutral', 'Privada'],
    published: ['success', 'Publicada no perfil'],
  },
  contestation: {
    open: ['warning', 'Revisão em andamento'],
    upheld: ['neutral', 'Mantida'],
    answered: ['success', 'Respondida'],
    corrected: ['success', 'Corrigida'],
  },
  'validator-application': {
    pending: ['warning', 'Pendente'],
    approved: ['success', 'Aprovada'],
    declined: ['neutral', 'Recusada com retorno'],
  },
  validator: {
    active: ['success', 'Ativo'],
    'pause-requested': ['warning', 'Pausa em análise'],
    paused: ['neutral', 'Pausado'],
    'exit-requested': ['warning', 'Saída em análise'],
  },
  'mural-event': {
    soon: ['neutral', 'Em breve'],
    today: ['info', 'Hoje'],
    live: ['success', 'Ao vivo'],
    past: ['neutral', 'Encerrado'],
  },
  'mural-application': {
    upcoming: ['neutral', 'Em breve'],
    open: ['success', 'Abertas'],
    'closing-today': ['warning', 'Fecham hoje'],
    closed: ['neutral', 'Encerradas'],
  },
  // The squad project's window: the same chips as the mural's applications, plus paused, without a reason.
  'application-window': {
    upcoming: ['neutral', 'Em breve'],
    open: ['success', 'Abertas'],
    'closing-today': ['warning', 'Fecham hoje'],
    closed: ['neutral', 'Encerradas'],
    paused: ['neutral', 'Pausadas'],
  },
  // A decision waiting for the staff in Pedidos (docs/squads.md).
  'staff-request': {
    pending: ['warning', 'Pendente'],
    approved: ['success', 'Aprovado'],
    refused: ['neutral', 'Recusado'],
    returned: ['neutral', 'Devolvido'],
    resolved: ['neutral', 'Resolvido'],
  },
  'mural-publication': {
    draft: ['neutral', 'Rascunho'],
    scheduled: ['info', 'Agendado'],
    unpublished: ['neutral', 'Despublicado'],
  },
} satisfies Record<string, Record<string, readonly [Family, string]>>

type States = {
  'member-repository': 'unavailable'
  squad: Squad['status'] | 'vacancy' | 'awaiting-captain'
  project: Project['status']
  'entry-test': EntryTest['status']
  application: SquadApplication['status']
  delivery: SquadDelivery['status']
  'validation-request': ValidationRequest['status']
  'validation-progress': RequestProgress
  'staff-report': StaffReport['status']
  'validation-nomination': ValidationNomination['status']
  validation: Validation['status'] | 'insufficient-evidence'
  'validation-publication': 'unread' | 'private' | 'published'
  contestation: Contestation['status']
  'validator-application': ValidatorApplication['status']
  validator: 'active' | 'pause-requested' | 'paused' | 'exit-requested'
  'mural-event': 'soon' | 'today' | 'live' | 'past'
  'mural-application': 'upcoming' | 'open' | 'closing-today' | 'closed'
  'mural-publication': 'draft' | 'scheduled' | 'unpublished'
  'staff-request': 'pending' | 'approved' | 'refused' | 'returned' | 'resolved'
  'application-window': 'upcoming' | 'open' | 'closing-today' | 'closed' | 'paused'
}

/** The chip of a domain state, with the family and text every screen uses for it. */
export function StateChip<E extends keyof States>({ entity, state }: { entity: E; state: States[E] }) {
  const [family, label] = (STATES[entity] as Record<string, readonly [Family, string]>)[state]
  // An event happening now: a dot that pulses beside "Ao vivo", like a live broadcast.
  const live = entity === 'mural-event' && state === 'live'
  return (
    <Badge variant={family}>
      {live && <span className="state-chip__live" aria-hidden />}
      {label}
    </Badge>
  )
}
