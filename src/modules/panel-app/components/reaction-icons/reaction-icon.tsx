import type { MuralReactionType, ReactionType } from '@/mocks/db'
import lampada from './lampada.svg'
import cerebro from './cerebro.svg'
import apertoDeMaos from './aperto-de-maos.svg'
import coracao from './coracao.svg'
import foguete from './foguete.svg'
import rostoSurpreso from './rosto-surpreso.svg'
import trofeu from './trofeu.svg'

/*
 * The illustrated reactions of the Feed and of the Mural da He4rt. Each one is an <img>: the SVGs
 * carry gradients with fixed ids, which would collide if the same drawing were inlined twice.
 */
const ICONS: Record<ReactionType | MuralReactionType, string> = {
  inspiring: lampada,
  learned: cerebro,
  support: apertoDeMaos,
  liked: coracao,
  hype: foguete,
  wow: rostoSurpreso,
  achievement: trofeu,
}

/** Decorative: the button around it carries the reaction's name. */
export function ReactionIcon({ reaction, size = 20 }: { reaction: ReactionType | MuralReactionType; size?: number }) {
  return <img className="reaction-icon" data-reaction={reaction} src={ICONS[reaction]} width={size} height={size} alt="" aria-hidden draggable={false} />
}
