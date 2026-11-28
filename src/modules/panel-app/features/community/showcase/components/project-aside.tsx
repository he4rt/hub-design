import { Fragment, type ReactNode } from 'react'
import { ExternalLink, Link2, MessageSquare, Target } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useNow } from '@/hooks/use-now'
import { formatRelative } from '@/lib/dates'
import type { ShowcaseFeedback, ShowcaseProject } from '@/mocks/db'
import { ProviderIcon } from '@/modules/panel-app/components/provider-icon'
import { areaDetail, helpLabel, needsArticle, pageBlocks, projectLink, readingMinutes, SHOWCASE_KINDS, type SideBlock } from '../lib/showcase'
import './project-aside.css'

/**
 * Beside "Conhecer o projeto": what the author asked for, then where the work lives and its details,
 * by area. A repository pulled from GitHub shows what GitHub says about it instead of a plain link.
 */
export function ProjectAside({
  project,
  authorFirstName,
  feedbacks,
  onAnswer,
}: {
  project: ShowcaseProject
  authorFirstName: string
  /** The project's feedbacks, without the replies. */
  feedbacks: ShowcaseFeedback[]
  onAnswer: () => void
}) {
  const blocks: Record<SideBlock, ReactNode> = {
    help: <HelpRequestPanel project={project} authorFirstName={authorFirstName} feedbacks={feedbacks} onAnswer={onAnswer} />,
    general: <GeneralFeedbackPanel authorFirstName={authorFirstName} onAnswer={onAnswer} />,
    github: project.github && <GithubFacts github={project.github} />,
    'built-with': <BuiltWith tools={project.tools} languages={project.github?.languages ?? []} />,
    where: <WhereToSee project={project} />,
    details: <ProjectDetails project={project} />,
  }
  return pageBlocks(project).side.map((block) => <Fragment key={block}>{blocks[block]}</Fragment>)
}

/** How many feedbacks answer one question, said in words; none is the warning, with text. */
function coverage(count: number) {
  if (count === 0) return 'Ninguém respondeu ainda'
  return count === 1 ? '1 retorno sobre isso' : `${count} retornos sobre isso`
}

function HelpRequestPanel({
  project,
  authorFirstName,
  feedbacks,
  onAnswer,
}: {
  project: ShowcaseProject
  authorFirstName: string
  feedbacks: ShowcaseFeedback[]
  onAnswer: () => void
}) {
  return (
    <section className="project-aside__help" aria-labelledby="project-aside-help">
      <h2 id="project-aside-help">
        <Target size={18} aria-hidden />O que {authorFirstName} quer avaliar
      </h2>
      <ol>
        {project.helpRequests.map((request, index) => {
          const count = feedbacks.filter((f) => f.questionIds.includes(request.id)).length
          return (
            <li key={request.id}>
              <span className="project-aside__number" aria-hidden>
                {index + 1}
              </span>
              <div>
                <Badge variant="comp">{helpLabel(request, index)}</Badge>
                <p className="project-aside__question">{request.question}</p>
                {request.context && <p className="project-aside__context">{request.context}</p>}
                <p className="project-aside__coverage" data-none={count === 0 || undefined}>
                  <span aria-hidden />
                  {coverage(count)}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
      <Button onClick={onAnswer}>Responder a esses pontos</Button>
    </section>
  )
}

function GeneralFeedbackPanel({ authorFirstName, onAnswer }: { authorFirstName: string; onAnswer: () => void }) {
  return (
    <Card className="project-aside__card project-aside__general" aria-labelledby="project-aside-general">
      <h2 id="project-aside-general">
        <MessageSquare size={18} aria-hidden />
        Aberto a feedback geral
      </h2>
      <p>
        {authorFirstName} não fez perguntas específicas. Conte o que funcionou, o que travou ou uma ideia que teve ao conhecer o
        projeto.
      </p>
      <Button onClick={onAnswer}>Dar um retorno</Button>
    </Card>
  )
}

/** A side card: a quiet title, then its content. */
function SideCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="project-aside__card">
      <h2 className="project-aside__title">{title}</h2>
      {children}
    </Card>
  )
}

/** A link out, as a row with its own border: icon, title, what it is, and the external arrow. */
function LinkRow({ href, icon, title, caption, mono = false }: { href: string; icon: ReactNode; title: ReactNode; caption: ReactNode; mono?: boolean }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="project-aside__link" data-mono={mono || undefined}>
      <span className="project-aside__link-icon">{icon}</span>
      <span className="project-aside__link-text">
        <strong>{title}</strong>
        <span>{caption}</span>
      </span>
      <ExternalLink size={16} aria-hidden />
    </a>
  )
}

function GithubFacts({ github }: { github: NonNullable<ShowcaseProject['github']> }) {
  const now = useNow()
  return (
    <SideCard title="No GitHub">
      <LinkRow
        href={`https://github.com/${github.fullName}`}
        icon={<ProviderIcon provider="github" />}
        title={github.fullName}
        mono
        caption={
          <span className="project-aside__status" data-archived={github.archived || undefined}>
            <span aria-hidden />
            {github.archived ? 'Arquivado' : 'Ativo'}
          </span>
        }
      />
      <dl className="project-aside__facts">
        <div>
          <dt>Último commit</dt>
          <dd>{formatRelative(github.pushedAt, now)}</dd>
        </div>
        <div>
          <dt>Issues abertas</dt>
          <dd>{github.openIssues}</dd>
        </div>
        <div>
          <dt>Licença</dt>
          <dd>{github.license ?? 'Nenhuma'}</dd>
        </div>
      </dl>
    </SideCard>
  )
}

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="project-aside__chips">
      {items.map((item) => (
        <li key={item}>
          <Badge variant="neutral" mono>
            {item}
          </Badge>
        </li>
      ))}
    </ul>
  )
}

function BuiltWith({ tools, languages }: { tools: string[]; languages: string[] }) {
  if (!tools.length && !languages.length) return null
  return (
    <SideCard title="Feito com">
      {tools.length > 0 && <Chips items={tools} />}
      {languages.length > 0 && <p className="project-aside__note">Linguagens do repositório: {languages.join(', ')}</p>}
    </SideCard>
  )
}

function WhereToSee({ project }: { project: ShowcaseProject }) {
  const link = projectLink(project)
  if (!link) return null
  return (
    <SideCard title="Onde ver">
      <LinkRow
        href={link.url}
        icon={<Link2 size={18} aria-hidden />}
        title={link.where}
        caption={needsArticle(project) ? `${link.host}, versão original` : link.host}
      />
    </SideCard>
  )
}

function ProjectDetails({ project }: { project: ShowcaseProject }) {
  const rows: [string, string][] = []
  const kind = project.kind ? SHOWCASE_KINDS[project.area]?.[project.kind] : null
  if (project.area === 'design' && kind) rows.push(['Tipo de trabalho', kind])
  if (project.area === 'content' && kind) rows.push(['Formato', kind])
  if (project.area === 'content' && project.article) rows.push(['Leitura', `${readingMinutes(project.article.markdown)} min`])
  if (project.area === 'data' && project.dataSource) rows.push(['Fonte dos dados', project.dataSource])
  if (project.area === 'data' && areaDetail(project)) rows.push(['Tipo', areaDetail(project)!])
  if (project.area === 'other' && project.areaName) rows.push(['Área', project.areaName])
  if (!rows.length && !project.tools.length) return null
  return (
    <SideCard title="Detalhes">
      {rows.length > 0 && (
        <dl className="project-aside__rows">
          {rows.map(([term, value]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd title={value}>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {project.tools.length > 0 && (
        <div className="project-aside__tools">
          <p className="project-aside__title">{project.area === 'content' ? 'Assuntos' : 'Ferramentas'}</p>
          <Chips items={project.tools} />
        </div>
      )}
    </SideCard>
  )
}
