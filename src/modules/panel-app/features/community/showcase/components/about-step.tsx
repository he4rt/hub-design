import { MessageSquare, Plus, Target } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { ShowcaseArea, ShowcaseHelpRequest, ShowcaseProject } from '@/mocks/db'
import { MarkdownText } from '@/modules/panel-app/components/markdown-text'
import { askedQuestions, HELP_TOPICS, isGenericQuestion, LIMITS, type ShowcaseDraftChanges } from '../lib/showcase'
import './about-step.css'

type Change = (changes: ShowcaseDraftChanges) => void

const QUESTION_EXAMPLES: Record<ShowcaseArea, string> = {
  development: 'Ex.: a consulta de faltas está contando certo?',
  design: 'Ex.: a busca fica fácil de achar no celular?',
  content: 'Ex.: dá para seguir os exemplos sem nunca ter usado filas?',
  data: 'Ex.: os gráficos sustentam as conclusões?',
  other: 'Ex.: a sequência dos encontros faz sentido?',
}

const EMPTY: ShowcaseHelpRequest = { question: '', context: null, topic: null }

/** Step 3: "Sobre o projeto" in Markdown, then up to two help questions. */
export function AboutStep({ project, change }: { project: ShowcaseProject; change: Change }) {
  // The first question is always on screen; the second only once added.
  const requests = project.helpRequests.length ? project.helpRequests : [EMPTY]
  const asked = askedQuestions(project).length

  function setRequest(index: number, patch: Partial<ShowcaseHelpRequest>) {
    change({ helpRequests: requests.map((r, i) => (i === index ? { ...r, ...patch } : r)) })
  }

  return (
    <div className="about-step">
      <section className="about-step__section" aria-labelledby="showcase-about">
        <h2 id="showcase-about">
          Sobre o projeto
          <Badge variant="neutral" className="field__required">
            recomendado
          </Badge>
        </h2>
        <p className="about-step__hint">
          Markdown: <code>## título</code>, <code>**negrito**</code>, <code>`código`</code>, <code>- lista</code>.
        </p>
        <Tabs defaultValue="write">
          <TabsList variant="segmented" aria-label="Editor do texto">
            <TabsTrigger value="write">Escrever</TabsTrigger>
            <TabsTrigger value="preview">Visualizar</TabsTrigger>
          </TabsList>
          <TabsContent value="write">
            <Textarea
              aria-label="Sobre o projeto, em Markdown"
              className="about-step__editor"
              rows={14}
              value={project.about}
              onChange={(e) => change({ about: e.target.value })}
            />
          </TabsContent>
          <TabsContent value="preview" className="about-step__preview">
            {project.about.trim() ? <MarkdownText>{project.about}</MarkdownText> : <p>Nada escrito ainda.</p>}
          </TabsContent>
        </Tabs>
      </section>

      <section className="about-step__section" aria-labelledby="showcase-help">
        <h2 id="showcase-help">
          Precisa de ajuda em algo específico?
          <Badge variant="neutral" className="field__required">
            opcional
          </Badge>
        </h2>
        <p className="about-step__hint">Faça até 2 perguntas. Sem perguntas, seu projeto aparece como aberto a feedback geral.</p>
        {requests.map((request, index) => (
          // At most two, in a fixed order: the position is the identity.
          <HelpQuestion
            key={index}
            index={index}
            area={project.area}
            request={request}
            onChange={(patch) => setRequest(index, patch)}
            onRemove={index > 0 ? () => change({ helpRequests: requests.filter((_, i) => i !== index) }) : undefined}
          />
        ))}
        {requests.length < LIMITS.helpRequests && requests[0].question.trim() && (
          <Button variant="ghost" className="about-step__add" onClick={() => change({ helpRequests: [...requests, EMPTY] })}>
            <Plus size={16} aria-hidden />
            Adicionar outra pergunta
          </Button>
        )}
        <p className="about-step__status" role="status">
          {asked === 0 ? (
            <>
              <MessageSquare size={16} aria-hidden />
              Sem perguntas: o projeto aparece como aberto a feedback geral.
            </>
          ) : (
            <>
              <Target size={16} aria-hidden />
              O card vai mostrar: {asked === 1 ? '1 pergunta específica' : '2 perguntas específicas'}.
            </>
          )}
        </p>
      </section>
    </div>
  )
}

function HelpQuestion({
  index,
  area,
  request,
  onChange,
  onRemove,
}: {
  index: number
  area: ShowcaseArea
  request: ShowcaseHelpRequest
  onChange: (patch: Partial<ShowcaseHelpRequest>) => void
  onRemove?: () => void
}) {
  const id = `showcase-question-${index}`
  const length = request.question.length
  const hasText = !!request.question.trim()

  return (
    <div className="about-step__question">
      <div className="about-step__question-head">
        <label htmlFor={id}>Pergunta {index + 1}</label>
        {length >= 100 && (
          <span className="about-step__count" data-near={length >= LIMITS.question - 10 || undefined}>
            {length}/{LIMITS.question}
          </span>
        )}
        {onRemove && (
          <Button variant="ghost" size="sm" onClick={onRemove}>
            Remover
          </Button>
        )}
      </div>
      <Input
        id={id}
        value={request.question}
        maxLength={LIMITS.question}
        placeholder={QUESTION_EXAMPLES[area]}
        onChange={(e) => onChange({ question: e.target.value })}
      />
      {/* Never blocks: it only nudges toward a question someone can answer. */}
      {isGenericQuestion(request.question) && (
        <p className="about-step__generic">Parece genérico. Diga onde ou o quê: uma tela, um trecho, uma decisão.</p>
      )}
      {hasText && (
        <>
          <label className="about-step__sub" htmlFor={`${id}-context`}>
            Contexto <small>opcional, só na página do projeto</small>
          </label>
          <Textarea
            id={`${id}-context`}
            rows={2}
            maxLength={LIMITS.context}
            value={request.context ?? ''}
            onChange={(e) => onChange({ context: e.target.value || null })}
          />
          <span className="about-step__sub" id={`${id}-topic`}>
            Assunto <small>opcional</small>
          </span>
          <ToggleGroup
            type="single"
            variant="chips"
            aria-labelledby={`${id}-topic`}
            value={request.topic ?? ''}
            onValueChange={(value) => onChange({ topic: value || null })}
          >
            {HELP_TOPICS[area].map((topic) => (
              <ToggleGroupItem key={topic} value={topic}>
                {topic}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </>
      )}
    </div>
  )
}
