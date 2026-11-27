import { Circle, CircleCheck, CircleDashed, Info, type LucideIcon } from 'lucide-react'
import type { ShowcaseProject, User } from '@/mocks/db'
import { askedQuestions, isAboutWritten, missingRequirements, needsArticle } from '../lib/showcase'
import type { ShowcaseCard as Card } from '../lib/showcase-filters'
import { ShowcaseCard } from './showcase-card'
import './draft-aside.css'

type Item = { label: string; state: 'done' | 'missing' | 'recommended' | 'info'; note: string }
const ICONS: Record<Item['state'], LucideIcon> = { done: CircleCheck, missing: Circle, recommended: CircleDashed, info: Info }

/** Beside steps 2 to 4: the card as the gallery will show it, and what is still missing to publish. */
export function DraftAside({ project, account }: { project: ShowcaseProject; account: User }) {
  const missing = missingRequirements(project)
  const missingKey = (key: string) => missing.find((m) => m.key === key)
  const questions = askedQuestions(project)
  const card: Card = { ...project, helpRequests: questions, author: { name: 'Você', photoUrl: account.photoUrl }, feedbackCount: 0 }
  const article = needsArticle(project)

  const items: Item[] = [
    { label: 'Origem do projeto', state: missingKey('origin') ? 'missing' : 'done', note: missingKey('origin')?.message ?? 'obrigatório' },
    { label: 'Nome e frase', state: missingKey('identity') ? 'missing' : 'done', note: missingKey('identity')?.message ?? 'obrigatório' },
    article
      ? { label: 'Artigo em Markdown', state: missingKey('demos') ? 'missing' : 'done', note: missingKey('demos')?.message ?? 'obrigatório' }
      : project.area === 'design'
        ? { label: 'Demonstrações', state: missingKey('demos') ? 'missing' : 'done', note: missingKey('demos')?.message ?? 'obrigatório' }
        : { label: 'Demonstrações', state: project.images.length ? 'done' : 'recommended', note: 'recomendado' },
    { label: 'Sobre o projeto', state: isAboutWritten(project) ? 'done' : 'recommended', note: 'recomendado' },
    {
      label: 'Pedido de ajuda',
      state: 'info',
      note: questions.length === 0 ? 'Aberto a feedback geral' : questions.length === 1 ? '1 pergunta específica' : '2 perguntas específicas',
    },
  ]
  const title = missing.length === 0 ? 'Pronto para publicar' : missing.length === 1 ? 'Falta 1 item obrigatório' : `Faltam ${missing.length} itens obrigatórios`

  return (
    <aside className="draft-aside" aria-label="Prévia e checklist">
      <p className="draft-aside__label">Prévia do card</p>
      <ShowcaseCard project={card} preview />
      <section className="draft-aside__checklist" aria-labelledby="draft-aside-title">
        <h2 id="draft-aside-title" aria-live="polite">
          {title}
        </h2>
        <ul>
          {items.map((item) => {
            const Icon = ICONS[item.state]
            return (
              <li key={item.label} data-state={item.state}>
                <Icon size={18} aria-hidden />
                <span>
                  {item.label}
                  <small>{item.note}</small>
                </span>
              </li>
            )
          })}
        </ul>
      </section>
    </aside>
  )
}
