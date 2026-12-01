import { BadgeCheck, Inbox, Layers, Sparkles, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { Validator } from '@/mocks/db'
import { AREAS, labelOf } from '@/lib/member-profile'
import { VALIDATOR_WINDOW } from '@/mocks/validation'
import './validator-welcome.css'

/** Beside an approved request: what changes now that the member validates, and the way to the queue. */
export function ValidatorWelcome({ validator }: { validator: Validator }) {
  const primary = validator.primaryArea ? labelOf(AREAS, validator.primaryArea) : ''
  const items: { icon: LucideIcon; title: string; text: string }[] = [
    {
      icon: Layers,
      title: 'Sua especialização',
      text: !validator.primaryArea
        ? 'A staff ainda vai definir sua área. Até lá, você não recebe pedidos.'
        : validator.secondaryArea
          ? `Os pedidos chegam primeiro de ${primary}; ${labelOf(AREAS, validator.secondaryArea)} recebe os que sobram.`
          : `Os pedidos chegam de ${primary}.`,
    },
    {
      icon: Inbox,
      title: `Até ${VALIDATOR_WINDOW} validações por vez`,
      text: 'Você aceita ou recusa cada pedido oferecido.',
    },
    {
      icon: Sparkles,
      title: 'Obrigado por fazer parte',
      text: 'Sua experiência ajuda outros membros a evoluir nos projetos.',
    },
  ]

  return (
    <Card className="validator-welcome">
      <header className="validator-welcome__head">
        <BadgeCheck size={48} strokeWidth={1.5} aria-hidden />
        <h2>Parabéns!</h2>
        <p>Agora você é validador da comunidade.</p>
      </header>
      <ul className="validator-welcome__list">
        {items.map(({ icon: Icon, title, text }) => (
          <li key={title}>
            <Icon size={20} aria-hidden />
            <strong>{title}</strong>
            <span>{text}</span>
          </li>
        ))}
      </ul>
      <Button asChild className="validator-welcome__action">
        <Link to="/app/validation/queue">Continuar</Link>
      </Button>
    </Card>
  )
}
