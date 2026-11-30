import { useState } from 'react'
import { Link } from 'react-router'
import { BadgeCheck, CopyX, FilePen, Link2, Megaphone, type LucideIcon } from 'lucide-react'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { useActionRunner } from '@/hooks/use-action-runner'
import { acceptShowcaseGuidelines } from '../actions'
import './guidelines-step.css'

/** The guidelines in five lines; the full text lives in the shared document. */
const RULES: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Megaphone, title: 'Apresente, não anuncie', text: 'Conte o que o projeto faz e o que você aprendeu. Nada de pedir para comprar, assinar ou contratar.' },
  { icon: BadgeCheck, title: 'Publique o que você fez', text: 'Você é autor(a) ou colaborador(a) e tem autorização para mostrar o projeto.' },
  { icon: Link2, title: 'O link leva ao projeto', text: 'Repositório, site, protótipo, artigo ou notebook. Não o seu perfil ou portfólio.' },
  { icon: CopyX, title: 'Sem afiliado, cupom ou checkout', text: 'Produto comercial pode, com a marcação de projeto comercial. Link de venda, não.' },
  { icon: FilePen, title: 'Mudou algo? Edite', text: 'Atualize a publicação que já existe em vez de publicar o mesmo projeto de novo.' },
]

export const GUIDELINES_URL = 'https://ampcode.com/artifacts/showcase-publicacao-e-convivencia-25accbb0-bfd3-41df-bd8b-57bf33920c6c'

/** P8: before the first publication only, in place of the area step; once accepted, never again. */
export function GuidelinesStep({ userId }: { userId: string }) {
  const [read, setRead] = useState(false)
  const { run, pending, error } = useActionRunner()

  return (
    <section className="guidelines-step" aria-labelledby="guidelines-step-title">
      <h1 id="guidelines-step-title">Antes de apresentar</h1>
      <p>O Showcase é para aprender e trocar sobre projetos. Estes combinados valem para todo mundo, e você só lê uma vez.</p>
      <ul className="guidelines-step__rules">
        {RULES.map(({ icon: Icon, title, text }) => (
          <li key={title}>
            <Icon size={20} aria-hidden />
            <div>
              <strong>{title}</strong>
              <span>{text}</span>
            </div>
          </li>
        ))}
      </ul>
      <p className="guidelines-step__more">
        Publicações aparecem na hora. O que fugir disso pode ser denunciado e é avaliado pela equipe.{' '}
        <a href={GUIDELINES_URL} target="_blank" rel="noreferrer">
          Ler as diretrizes completas
        </a>
      </p>
      <label className="guidelines-step__accept" data-checked={read || undefined}>
        <Checkbox checked={read} onCheckedChange={(checked) => setRead(checked === true)} />
        <span>Li e aceito as diretrizes do Showcase.</span>
      </label>
      <div className="guidelines-step__actions">
        <Button variant="secondary" asChild>
          <Link to="/app/showcase">Voltar</Link>
        </Button>
        <Button disabled={!read} loading={pending} onClick={() => run(() => acceptShowcaseGuidelines(userId))}>
          Continuar
        </Button>
      </div>
      <FormMessage tone="error">{error}</FormMessage>
    </section>
  )
}
