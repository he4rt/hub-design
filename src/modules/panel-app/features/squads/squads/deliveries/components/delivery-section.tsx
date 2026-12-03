import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'
import './delivery-section.css'

/**
 * One section of a delivery page, in the Matriz's language: the title and a one-line subtitle on the page,
 * an optional help button beside the title, and the content in a card below.
 */
export function DeliverySection({
  id,
  title,
  subtitle,
  help,
  children,
}: {
  id: string
  title: string
  subtitle?: ReactNode
  help?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="delivery-section" aria-labelledby={id}>
      <header className="delivery-section__head">
        <div className="delivery-section__title">
          <h2 id={id}>{title}</h2>
          {help}
        </div>
        {subtitle && <p className="delivery-section__subtitle">{subtitle}</p>}
      </header>
      <Card>{children}</Card>
    </section>
  )
}
