import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { formatMonth } from '@/lib/dates'
import type { ShowcaseProject } from '@/mocks/db'
import './showcase-list.css'

/** The projects the member published in the Showcase, newest first; each row opens the project. */
export function ShowcaseList({ projects, empty }: { projects: ShowcaseProject[]; empty: string }) {
  if (projects.length === 0) return <p className="showcase-list__empty">{empty}</p>
  return (
    <ul className="showcase-list">
      {projects.map((project) => (
        <li key={project.id}>
          <Link to={`/app/showcase/${project.slug}`} className="showcase-list__row">
            {project.images[0] && <img src={project.images[0]} alt="" className="showcase-list__cover" />}
            <span className="showcase-list__body">
              <span className="showcase-list__title" title={project.title}>{project.title}</span>
              <span className="showcase-list__summary">{project.summary}</span>
              {project.tools.length > 0 && (
                <span className="showcase-list__tools">
                  {project.tools.slice(0, 4).map((tool) => (
                    <Badge key={tool}>{tool}</Badge>
                  ))}
                </span>
              )}
            </span>
            <span className="showcase-list__date">{formatMonth(project.publishedAt ?? project.createdAt)}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
