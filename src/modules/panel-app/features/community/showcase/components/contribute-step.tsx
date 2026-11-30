import { useActionState } from 'react'
import { Check, ChevronDown, Plus, Quote } from 'lucide-react'
import { FormMessage } from '@/components/form-message'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { ShowcaseProject } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { createShowcaseFeedback } from '../actions'
import { useStickyWhenFits } from '../hooks/use-sticky-when-fits'
import {
  appendBlock,
  citedQuestions,
  feedbackSections,
  GUIDE_TOPICS,
  hasSection,
  helpLabel,
  LIMITS,
  quoteLine,
} from '../lib/showcase'
import { MarkdownField } from './markdown-field'
import './contribute-step.css'

const COMMUNITY_RULES = [
  'Critique o trabalho, não a pessoa.',
  'Diga onde: tela, arquivo ou trecho.',
  'Se alguém já falou, marque como útil.',
  // R3, in the guidelines' words.
  'Indique referências e compartilhe exemplos que ajudem na discussão, não use os retornos para fazer autopromoção.',
]

/**
 * "Contribuir": the feedback form. "Responder" quotes a question in the text, and the quote is what
 * links the feedback to it; sections are only added at the end, never over what was written.
 */
export function ContributeStep({
  project,
  authorFirstName,
  viewerId,
  body,
  onBodyChange,
  onPublished,
  onContributions,
}: {
  project: ShowcaseProject
  authorFirstName: string
  viewerId: string
  /** Kept by the page, so the text survives a visit to the other steps. */
  body: string
  onBodyChange: (body: string) => void
  onPublished: () => void
  onContributions: () => void
}) {
  const [asideRef, sticky] = useStickyWhenFits()
  const questions = project.helpRequests.filter((r) => r.question.trim())
  const cited = citedQuestions(project, body)
  const sections = feedbackSections(project.area)
  const guideDone = GUIDE_TOPICS.every((t) => hasSection(body, t.section))
  const [error, publish, pending] = useActionState(async () => {
    try {
      await createShowcaseFeedback(viewerId, project.id, body)
      onPublished()
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, null)

  function addSection(section: string) {
    onBodyChange(appendBlock(body, `### ${section}`))
  }

  return (
    <div className="contribute-step">
      <div className="contribute-step__main">
        <header className="contribute-step__header">
          <h2>Escreva o seu retorno</h2>
          <p>
            {questions.length
              ? `Responda ao que ${authorFirstName} perguntou e conte também o que mais você encontrou: um ${project.area === 'development' ? 'bug' : 'erro'}, uma ideia, algo que funcionou bem.`
              : 'Escreva do seu jeito: um erro que encontrou, uma ideia, algo que funcionou bem.'}
          </p>
        </header>

        {questions.length > 0 && (
          <section className="contribute-step__questions" aria-labelledby="contribute-step-questions">
            <h3 id="contribute-step-questions">
              Perguntas de {authorFirstName}
              <span className="contribute-step__rule" aria-hidden />
              <span>use “Responder” para citar no seu texto</span>
            </h3>
            <ul>
              {questions.map((request) => {
                const quoted = cited.includes(request.id)
                const index = project.helpRequests.indexOf(request)
                return (
                  <li key={request.id}>
                    <div>
                      <Badge variant="comp">{helpLabel(request, index)}</Badge>
                      <p>{request.question}</p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="contribute-step__quote"
                      data-quoted={quoted || undefined}
                      disabled={quoted}
                      aria-label={quoted ? `Citada: ${request.question}` : `Responder: ${request.question}`}
                      onClick={() => onBodyChange(appendBlock(body, quoteLine(request.question)))}
                    >
                      {quoted ? <Check size={14} aria-hidden /> : <Quote size={14} aria-hidden />}
                      {quoted ? 'Citada' : 'Responder'}
                    </Button>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        <form action={publish} className="contribute-step__form">
          <MarkdownField
            label="O seu retorno, em Markdown"
            value={body}
            onChange={onBodyChange}
            maxLength={LIMITS.feedback}
            placeholder={
              questions.length
                ? 'Use “Responder” para citar uma pergunta, ou comece pelo que você encontrou.'
                : 'O que funcionou, o que você mudaria e por quê.'
            }
            tools={
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <Button variant="secondary" size="sm" aria-label="Adicionar seção ao retorno">
                    <Plus size={14} aria-hidden />
                    Adicionar seção
                    <ChevronDown size={14} aria-hidden />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {sections.map((section) => {
                    const used = hasSection(body, section)
                    return (
                      <DropdownMenuItem key={section} className="contribute-step__section" onSelect={() => addSection(section)}>
                        <span className="contribute-step__check" aria-hidden>
                          {used && <Check size={14} />}
                        </span>
                        {section}
                        {used && <span className="contribute-step__used">já no texto</span>}
                      </DropdownMenuItem>
                    )
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            }
            footer={
              <>
                <p className="contribute-step__note">
                  Aceita Markdown
                  <span className="contribute-step__rule" aria-hidden />
                  passa pela moderação
                </p>
                <Button type="submit" loading={pending} disabled={!body.trim()}>
                  Publicar retorno
                </Button>
              </>
            }
          />
          <FormMessage tone="error">{error}</FormMessage>
        </form>

        <nav className="contribute-step__nav" aria-label="Etapas">
          <Button variant="secondary" onClick={onContributions}>
            Rever as contribuições
          </Button>
        </nav>
      </div>

      <aside ref={asideRef} className="contribute-step__aside" data-sticky={sticky || undefined} aria-label="Como dar um bom retorno">
        <Card className="contribute-step__card">
          <h2>O que faz um retorno ser bom</h2>
          <ol>
            {GUIDE_TOPICS.map((topic, index) => (
              <li key={topic.title}>
                <span className="contribute-step__number" aria-hidden>
                  {index + 1}
                </span>
                <div>
                  <strong>{topic.title}</strong>
                  <p>{topic.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <Button
            variant="secondary"
            className="contribute-step__guide"
            disabled={guideDone}
            onClick={() =>
              onBodyChange(
                GUIDE_TOPICS.filter((t) => !hasSection(body, t.section)).reduce((text, t) => appendBlock(text, `### ${t.section}`), body),
              )
            }
          >
            Começar com esses 3 tópicos
          </Button>
        </Card>
        <Card className="contribute-step__card">
          <h2 className="contribute-step__rules-title">Combinados da comunidade</h2>

          <ul className="contribute-step__rules">
            {COMMUNITY_RULES.map((rule) => (
              <li key={rule}>
                <Check size={16} aria-hidden />
                {rule}
              </li>
            ))}
          </ul>
        </Card>
      </aside>
    </div>
  )
}
