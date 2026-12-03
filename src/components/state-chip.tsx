import { Badge } from '@/components/ui/badge'
import './state-chip.css'
import type {
  Contestation,
  EntryTest,
  Project,
  Squad,
  SquadApplication,
  SquadDelivery,
  Validation,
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
  },
  project: {
    provisioning: ['neutral', 'Preparando'],
    active: ['success', 'Ativo'],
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
    ended: ['neutral', 'Encerrada'],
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
  validation: {
    draft: ['neutral', 'Rascunho'],
    'in-review': ['warning', 'Em revisão do admin'],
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
  squad: Squad['status'] | 'vacancy'
  project: Project['status']
  'entry-test': EntryTest['status']
  application: SquadApplication['status']
  delivery: SquadDelivery['status']
  'validation-request': ValidationRequest['status']
  validation: Validation['status'] | 'insufficient-evidence'
  'validation-publication': 'unread' | 'private' | 'published'
  contestation: Contestation['status']
  'validator-application': ValidatorApplication['status']
  validator: 'active' | 'pause-requested' | 'paused' | 'exit-requested'
  'mural-event': 'soon' | 'today' | 'live' | 'past'
  'mural-application': 'upcoming' | 'open' | 'closing-today' | 'closed'
  'mural-publication': 'draft' | 'scheduled' | 'unpublished'
  'staff-request': 'pending' | 'approved' | 'refused' | 'resolved'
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
