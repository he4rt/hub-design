import { GraduationCap, ShieldCheck, TrendingUp, Users, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import './program-intro.css'

const REASONS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Users, title: 'Compartilhe conhecimento', text: 'Passe adiante o que você aprendeu, com revisões e orientações técnicas.' },
  { icon: GraduationCap, title: 'Evolua revisando', text: 'Ler e explicar o trabalho de outras pessoas aprofunda o seu próprio domínio técnico.' },
  { icon: TrendingUp, title: 'Faça os membros crescerem', text: 'Seu retorno mostra a cada membro o que manter e o que melhorar no próximo projeto.' },
]

const STEPS = [
  { title: 'Você se candidata', text: 'Conta sua especialização, como orienta e suas referências.' },
  { title: 'A staff analisa', text: 'Pelos mesmos critérios para todos: experiência, evidências e contribuições.' },
  { title: 'Você recebe o resultado', text: 'A decisão chega aqui no Hub, na página do seu pedido.' },
]

/** What the program is, for whoever arrives without context; the form comes after it. */
export function ProgramIntro() {
  return (
    <Card className="program-intro">
      <header className="program-intro__head">
        <ShieldCheck size={40} strokeWidth={1.5} aria-hidden />
        <div>
          <h2>Programa de validadores</h2>
          <p>Membros com experiência técnica que revisam o trabalho entregue nos projetos dos squads e dão um retorno técnico, numa competência.</p>
        </div>
      </header>
      <section className="program-intro__reasons" aria-labelledby="program-reasons">
        <h3 id="program-reasons">Por que participar?</h3>
        <ul>
          {REASONS.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Icon size={20} aria-hidden />
              <strong>{title}</strong>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </section>
    </Card>
  )
}

/** Beside the intro: the three steps of a request and the way into the form. */
export function ProgramSteps({ onStart }: { onStart: () => void }) {
  return (
    <Card className="program-steps">
      <CardHeader>
        <h2>Como funciona?</h2>
      </CardHeader>
      <ol className="program-steps__list">
        {STEPS.map((step) => (
          <li key={step.title}>
            <strong>{step.title}</strong>
            <span>{step.text}</span>
          </li>
        ))}
      </ol>
      <Button className="program-steps__action" onClick={onStart}>
        Quero me candidatar
      </Button>
    </Card>
  )
}
