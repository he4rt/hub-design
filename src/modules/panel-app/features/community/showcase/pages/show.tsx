import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { useDebugActions } from '@/debug/use-debug-actions'
import { db, useDb } from '@/mocks/db'
import { FlowStepper } from '@/modules/panel-app/components/flow-stepper'
import { useAccount } from '@/modules/panel-app/hooks/use-account'
import { deleteShowcaseFeedback, setShowcaseShownOnProfile, voteShowcaseFeedback } from '../actions'
import { ContributeStep } from '../components/contribute-step'
import { ContributionsStep } from '../components/contributions-step'
import { KnowStep } from '../components/know-step'
import { ProjectHeader } from '../components/project-header'
import './show.css'

/** The steps of a project page, by the name they take in the URL (`?etapa=`). */
const STEPS = ['conhecer', 'contribuicoes', 'contribuir'] as const
type StepName = (typeof STEPS)[number]

/**
 * The page of a published project: who made it and what it is on top, then three steps. Conhecer
 * shows the project, Contribuições what the community said, Contribuir the form to say something.
 * The structure is the same in every area; what fills it comes from what the author presented.
 */
export default function ShowcaseShow() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const account = useAccount()
  const [params, setParams] = useSearchParams()
  const project = useDb((state) => state.showcaseProjects.find((p) => p.slug === slug && p.publishedAt))
  const author = useDb((state) => state.users.find((u) => u.id === project?.authorId))
  const allFeedbacks = useDb((state) => state.showcaseFeedbacks)
  const [error, setError] = useState<string | null>(null)
  // The feedback being written, kept while the member reads the other steps.
  const [draft, setDraft] = useState('')
  const [published, setPublished] = useState(false)
  const requested = params.get('etapa') as StepName | null
  const step: StepName = requested && STEPS.includes(requested) ? requested : 'conhecer'

  function goTo(next: StepName) {
    setPublished(false)
    setParams(next === 'conhecer' ? {} : { etapa: next }, { preventScrollReset: false })
  }

  useDebugActions('Projeto do Showcase', [
    { label: 'Abrir Fila Zero', description: 'GitHub, duas perguntas e retornos.', run: () => navigate('/app/showcase/fila-zero') },
    { label: 'Abrir o artigo', description: 'Conteúdo com o leitor de .md.', run: () => navigate('/app/showcase/filas-no-laravel-sem-misterio') },
    { label: 'Abrir projeto sem retornos', description: 'Design, uma pergunta.', run: () => navigate('/app/showcase/biblioteca-de-bolso') },
    { label: 'Abrir feedback geral', description: 'Sem perguntas.', run: () => navigate('/app/showcase/identidade-do-meetup-front-end-bh') },
    { label: 'Abrir link manual', description: 'Desenvolvimento fora do GitHub.', run: () => navigate('/app/showcase/acessa-form') },
    { label: 'Ver contribuições da Fila Zero', run: () => navigate('/app/showcase/fila-zero?etapa=contribuicoes') },
    { label: 'Pergunta sem retornos', description: 'Filtro em amarelo.', run: () => navigate('/app/showcase/fila-zero?etapa=contribuicoes&pergunta=sp1-q2') },
    { label: 'Contribuições vazias', run: () => navigate('/app/showcase/biblioteca-de-bolso?etapa=contribuicoes') },
    {
      label: 'Marcar “Útil” no próprio retorno (erro esperado)',
      run: () => voteShowcaseFeedback(db.get().session?.userId ?? '', db.get().showcaseFeedbacks.find((f) => f.authorId === db.get().session?.userId && !f.parentId)?.id ?? 'nenhum'),
    },
    {
      label: 'Não mostrar no perfil o projeto de outra pessoa (erro esperado)',
      run: () => setShowcaseShownOnProfile(db.get().session?.userId ?? '', db.get().showcaseProjects.find((p) => p.publishedAt && p.authorId !== db.get().session?.userId)?.id ?? 'nenhum', false),
    },
    {
      label: 'Apagar retorno de outra pessoa (erro esperado)',
      run: () => deleteShowcaseFeedback(db.get().session?.userId ?? '', db.get().showcaseFeedbacks.find((f) => f.authorId !== db.get().session?.userId)?.id ?? 'nenhum'),
    },
    {
      label: 'Preencher retorno citando a 1ª pergunta',
      run: () => {
        const question = project?.helpRequests[0]?.question
        setDraft(`${question ? `> ${question}\n\n` : ''}### Pontos positivos\n\nO fluxo principal ficou claro e rápido.\n`)
        goTo('contribuir')
      },
    },
    {
      label: 'Retorno barrado pela moderação (erro esperado)',
      run: () => {
        setDraft('Que ideia de imbecil.')
        goTo('contribuir')
      },
    },
    { label: 'Abrir projeto inexistente', run: () => navigate('/app/showcase/nao-existe') },
  ])

  if (!project || !author || !account) {
    return (
      <div className="showcase-show">
        <div className="showcase-show__missing">
          <h1>Projeto não encontrado</h1>
          <p>Ele pode ter saído do Showcase, ou o endereço está diferente.</p>
          <Link viewTransition to="/app/showcase">
            Voltar ao Showcase
          </Link>
        </div>
      </div>
    )
  }

  const feedbacks = allFeedbacks.filter((f) => f.projectId === project.id && f.parentId === null)
  const authorFirstName = author.name.split(' ')[0]
  const count = feedbacks.length

  return (
    <div className="showcase-show">
      <ProjectHeader project={project} author={author} viewerId={account.id} onError={setError} />
      <FormMessage tone="error">{error}</FormMessage>
      <FlowStepper
        label="Etapas do projeto"
        open
        step={STEPS.indexOf(step) + 1}
        steps={[
          { label: 'Conhecer o projeto', hint: 'Contexto e demonstrações' },
          { label: 'Contribuições', hint: count === 0 ? 'Nenhum retorno ainda' : `${count} ${count === 1 ? 'retorno' : 'retornos'} e conversas` },
          { label: 'Contribuir', hint: 'Escreva o seu retorno' },
        ]}
        onSelect={(number) => goTo(STEPS[number - 1])}
      />
      {step === 'conhecer' && (
        <KnowStep
          project={project}
          authorFirstName={authorFirstName}
          feedbacks={feedbacks}
          onContributions={() => goTo('contribuicoes')}
          onContribute={() => goTo('contribuir')}
        />
      )}
      {step === 'contribuicoes' && (
        <ContributionsStep
          project={project}
          authorFirstName={authorFirstName}
          viewerId={account.id}
          published={published}
          onKnow={() => goTo('conhecer')}
          onContribute={() => goTo('contribuir')}
        />
      )}
      {step === 'contribuir' && (
        <ContributeStep
          project={project}
          authorFirstName={authorFirstName}
          viewerId={account.id}
          body={draft}
          onBodyChange={setDraft}
          onContributions={() => goTo('contribuicoes')}
          onPublished={() => {
            setDraft('')
            goTo('contribuicoes')
            setPublished(true)
          }}
        />
      )}
    </div>
  )
}
