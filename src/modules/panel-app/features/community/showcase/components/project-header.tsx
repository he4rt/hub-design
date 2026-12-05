import { useTransition } from 'react'
import { Link } from 'react-router'
import { Bookmark, ChevronLeft, Code, ExternalLink, Eye, EyeOff, Pencil } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { formatDay } from '@/lib/dates'
import { useDb, type ShowcaseProject, type User } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { ReportButton } from '@/modules/panel-app/components/report-dialog'
import { saveShowcaseProject, setShowcaseShownOnProfile, unsaveShowcaseProject } from '../actions'
import { AREA_LABELS, areaDetail, projectLink } from '../lib/showcase'
import './project-header.css'

/**
 * The top of a project page: the way back, who made it, the area and its detail, the name, the
 * sentence and the main link. A GitHub repository reads in mono, like every GitHub reference; any
 * other link reads in the text font.
 */
export function ProjectHeader({
  project,
  author,
  viewerId,
  onError,
}: {
  project: ShowcaseProject
  author: User
  viewerId: string
  onError: (message: string) => void
}) {
  const link = projectLink(project)
  const detail = areaDetail(project)
  const meta = [author.name, AREA_LABELS[project.area], detail, project.commercial && 'Projeto comercial'].filter((part): part is string => !!part)

  return (
    <header className="project-header">
      <Link viewTransition to="/app/showcase" className="project-header__back">
        <ChevronLeft size={16} aria-hidden />
        Showcase
      </Link>
      <div className="project-header__main">
        <Avatar src={author.photoUrl} name={author.name} size="xl" className="project-header__photo" />
        <div className="project-header__text">
          <p className="project-header__meta">
            {meta.map((part, index) => (
              <span key={part} data-first={index === 0 || undefined}>
                {part}
              </span>
            ))}
          </p>
          <h1>{project.title}</h1>
          <p className="project-header__summary">{project.summary}</p>
          <p className="project-header__link">
            {link && (
              <a href={link.url} target="_blank" rel="noreferrer" data-github={project.github ? '' : undefined} title={link.url}>
                {project.github ? project.github.fullName : `${link.host}${new URL(link.url).pathname.replace(/\/$/, '')}`}
              </a>
            )}
            {project.publishedAt && <span>publicado em {formatDay(project.publishedAt)}</span>}
          </p>
        </div>
        <div className="project-header__actions">
          {link && (
            <Button variant="secondary" asChild>
              <a href={link.url} target="_blank" rel="noreferrer">
                {project.area === 'development' ? <Code size={16} aria-hidden /> : <ExternalLink size={16} aria-hidden />}
                {link.label}
              </a>
            </Button>
          )}
          {project.authorId === viewerId && project.publishedAt && (
            <Button variant="secondary" asChild>
              <Link viewTransition to={`/app/showcase/${project.slug}/edit`}>
                <Pencil size={16} aria-hidden />
                Editar projeto
              </Link>
            </Button>
          )}
          {project.authorId === viewerId && project.publishedAt && <ProfileButton project={project} viewerId={viewerId} onError={onError} />}
          <SaveButton projectId={project.id} viewerId={viewerId} onError={onError} />
          {project.authorId !== viewerId && <ReportButton targetType="showcase-project" targetId={project.id} userId={viewerId} />}
        </div>
      </div>
    </header>
  )
}

/** Only for the author: the project stays in the Showcase either way; this decides the profile. */
function ProfileButton({ project, viewerId, onError }: { project: ShowcaseProject; viewerId: string; onError: (message: string) => void }) {
  const [pending, start] = useTransition()
  return (
    <Button
      variant="secondary"
      loading={pending}
      onClick={() =>
        start(async () => {
          try {
            await setShowcaseShownOnProfile(viewerId, project.id, !project.shownOnProfile)
          } catch (error) {
            onError(errorMessage(error))
          }
        })
      }
    >
      {project.shownOnProfile ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
      {project.shownOnProfile ? 'Não mostrar no perfil' : 'Mostrar no perfil'}
    </Button>
  )
}

/** Salvar / Salvo: the member's own list of projects to come back to. */
function SaveButton({ projectId, viewerId, onError }: { projectId: string; viewerId: string; onError: (message: string) => void }) {
  const saved = useDb((state) => state.showcaseSaves.some((s) => s.userId === viewerId && s.projectId === projectId))
  const [pending, start] = useTransition()
  return (
    <Button
      variant="secondary"
      aria-pressed={saved}
      data-active={saved || undefined}
      className="project-header__save"
      loading={pending}
      onClick={() =>
        start(async () => {
          try {
            await (saved ? unsaveShowcaseProject : saveShowcaseProject)(viewerId, projectId)
          } catch (error) {
            onError(errorMessage(error))
          }
        })
      }
    >
      <Bookmark size={16} aria-hidden fill={saved ? 'currentColor' : 'none'} />
      {saved ? 'Salvo' : 'Salvar'}
    </Button>
  )
}
