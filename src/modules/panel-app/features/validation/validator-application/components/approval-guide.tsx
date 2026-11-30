import { ChartColumnBig, FileUser, HeartHandshake, Link2, type LucideIcon } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/card'
import './approval-guide.css'

/** The staff's single checklist, shown to whoever asks: everyone is weighed by the same yardstick. */
const CRITERIA: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: FileUser,
    title: 'Informações da candidatura',
    text: 'Especialização, contexto e como você orienta.',
  },
  {
    icon: Link2,
    title: 'Redes e referências',
    text: 'LinkedIn, GitHub, portfólio e certificações.',
  },
  {
    icon: ChartColumnBig,
    title: 'Qualidade técnica',
    text: 'Atuação e domínio na área.',
  },
  {
    icon: HeartHandshake,
    title: 'Contribuições com a comunidade',
    text: 'O que você já fez pela He4rt.',
  },
]

export function ApprovalGuide() {
  return (
    <Card className="approval-guide">
      <CardHeader>
        <h2>Como funciona a análise</h2>
      </CardHeader>
      <ul className="approval-guide__list">
        {CRITERIA.map(({ icon: Icon, title, text }) => (
          <li key={title}>
            <Icon size={20} aria-hidden />
            <strong>{title}</strong>
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
