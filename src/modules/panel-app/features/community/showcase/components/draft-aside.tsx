import { Check } from 'lucide-react'
import type { ShowcaseProject, User } from '@/mocks/db'
import { askedQuestions, isAboutWritten, missingRequirements, needsArticle, ORIGIN_TITLES } from '../lib/showcase'
import type { ShowcaseCard as Card } from '../lib/showcase-filters'
import { ShowcaseCard } from './showcase-card'
import './draft-aside.css'

type Item = { label: string; done: boolean; missing?: boolean; note: string }

/** Beside steps 2 to 4: the card as the gallery will show it, and what is still missing to publish. */
export function DraftAside({ project, account, authorship }: { project: ShowcaseProject; account: User; authorship: boolean }) {
  const missing = missingRequirements(project)
  const missingOf = (key: string) => missing.find((m) => m.key === key)?.message
  const questions = askedQuestions(project)
  const card: Card = { ...project, helpRequests: questions, author: { name: 'Você', photoUrl: account.photoUrl }, feedbackCount: 0 }
  const required = (label: string, key: string): Item => {
    const message = missingOf(key)
    return { label, done: !message, missing: !!message, note: message ?? 'obrigatório' }
  }

  const items: Item[] = [
    required(ORIGIN_TITLES[project.area], 'origin'),
    required('Nome e frase', 'identity'),
    needsArticle(project)
      ? required('Artigo em Markdown', 'demos')
      : project.area === 'design'
        ? required('Demonstrações', 'demos')
        : { label: 'Demonstrações', done: project.images.length > 0, note: 'recomendado' },
    { label: 'Sobre o projeto', done: isAboutWritten(project), note: 'recomendado' },
    { label: 'Autoria confirmada', done: authorship, note: authorship ? 'obrigatório' : 'obrigatório, na revisão' },
    // Informs, never blocks: both answers are a complete request.
    {
      label: questions.length === 0 ? 'Aberto a feedback geral' : questions.length === 1 ? '1 pergunta específica' : '2 perguntas específicas',
      done: true,
      note: 'pedido de ajuda',
    },
  ]
  const left = missing.length + (authorship ? 0 : 1)
  const title = left === 0 ? 'Pronto para publicar' : left === 1 ? 'Falta 1 item obrigatório' : `Faltam ${left} itens obrigatórios`

  return (
    <aside className="draft-aside" aria-label="Prévia e checklist">
      <p className="draft-aside__label">Como vai aparecer na galeria</p>
      <ShowcaseCard project={card} preview />
      <section className="draft-aside__checklist" aria-labelledby="draft-aside-title" data-ready={left === 0 || undefined}>
        <h2 id="draft-aside-title" aria-live="polite">
          {title}
        </h2>
        <ul>
          {items.map((item) => (
            <li key={item.note + item.label} data-done={item.done || undefined} data-missing={item.missing || undefined}>
              <span className="draft-aside__mark" aria-hidden>
                {item.done && <Check size={12} strokeWidth={3} />}
              </span>
              <span className="draft-aside__item">{item.label}</span>
              <small>{item.note}</small>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  )
}
