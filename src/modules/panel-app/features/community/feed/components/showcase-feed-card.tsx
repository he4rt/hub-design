import { Presentation } from 'lucide-react'
import { Link } from 'react-router'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useNow } from '@/hooks/use-now'
import { formatFullDate, formatRelative } from '@/lib/feed-post'
import type { ShowcaseProject, User } from '@/mocks/db'
import './post-card.css'
import './showcase-feed-card.css'

/**
 * A Showcase project its author chose to share in the Feed: who published it, its title, its
 * sentence and cover, and the way to the project. No reactions or comments here: the feedback
 * lives in the Showcase.
 */
export function ShowcaseFeedCard({ project, author }: { project: ShowcaseProject; author: User | undefined }) {
  const now = useNow()
  const name = author?.name ?? 'Membro'
  const profilePath = author ? `/members/${author.username}` : null
  const at = project.publishedAt ?? project.createdAt
  const href = `/app/showcase/${project.slug}`
  return (
    <Card className="post-card showcase-feed-card">
      <header className="post-card__header">
        {profilePath ? (
          <Link to={profilePath} className="post-card__avatar" aria-hidden tabIndex={-1}>
            <Avatar src={author?.photoUrl ?? null} name={name} />
          </Link>
        ) : (
          <Avatar src={null} name={name} />
        )}
        <div className="post-card__author">
          <div className="post-card__name">
            {profilePath ? <Link to={profilePath} title={`Ver o perfil de ${name}`}>{name}</Link> : <strong>{name}</strong>}
            <p className="post-card__meta">
              <time dateTime={at} title={formatFullDate(at)}>
                {formatRelative(at, now)}
              </time>
            </p>
          </div>
        </div>
      </header>
      <p className="post-card__context">
        <Presentation size={16} aria-hidden />
        <span>Apresentou um projeto no Showcase</span>
      </p>
      <Link to={href} className="showcase-feed-card__project">
        {project.images[0] && <img src={project.images[0]} alt="" loading="lazy" />}
        <div>
          <h3 title={project.title}>{project.title}</h3>
          <p>{project.summary}</p>
        </div>
      </Link>
      <footer className="showcase-feed-card__footer">
        <Button asChild variant="secondary" size="sm">
          <Link to={href}>Ver e dar retorno</Link>
        </Button>
      </footer>
    </Card>
  )
}
