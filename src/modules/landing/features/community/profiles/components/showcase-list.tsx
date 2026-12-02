import { Link, useSearchParams } from 'react-router'
import { ExternalLink } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { formatMonth } from '@/lib/dates'
import { AREA_LABELS } from '@/lib/showcase-areas'
import type { ShowcaseArea, ShowcaseProject } from '@/mocks/db'
import './showcase-list.css'

/**
 * The projects the member published in the Showcase, newest first, filtered by area like the
 * Trajetória's types. The title opens the project's page; "Abrir" goes straight to where the work lives.
 */
export function ShowcaseList({ projects, empty }: { projects: ShowcaseProject[]; empty: string }) {
  const [params, setParams] = useSearchParams()
  if (projects.length === 0) return <p className="showcase-list__empty">{empty}</p>
  // Only the areas the member has published in; the filter shows from two projects on.
  const areas = (Object.keys(AREA_LABELS) as ShowcaseArea[]).filter((area) => projects.some((p) => p.area === area))
  const selected = areas.find((area) => area === params.get('area')) ?? 'all'
  const shown = selected === 'all' ? projects : projects.filter((p) => p.area === selected)
  return (
    <section className="showcase-list" aria-label="Showcase">
      {projects.length > 1 && (
        <div className="showcase-list__toolbar">
          <ToggleGroup
            type="single"
            variant="chips"
            value={selected}
            aria-label="Áreas"
            onValueChange={(next) =>
              next &&
              setParams(
                (current) => {
                  const result = new URLSearchParams(current)
                  if (next === 'all') result.delete('area')
                  else result.set('area', next)
                  return result
                },
                { replace: true, preventScrollReset: true },
              )
            }
          >
            <ToggleGroupItem value="all">Tudo</ToggleGroupItem>
            {areas.map((area) => (
              <ToggleGroupItem key={area} value={area}>
                {AREA_LABELS[area]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      )}
      <ul className="showcase-list__rows">
        {shown.map((project) => (
          <li key={project.id} className="showcase-list__row">
            {project.images[0] ? (
              <img src={project.images[0]} alt="" className="showcase-list__cover" />
            ) : (
              <span className="showcase-list__cover" aria-hidden />
            )}
            <span className="showcase-list__body">
              <span className="showcase-list__meta">
                {AREA_LABELS[project.area]}, {formatMonth(project.publishedAt ?? project.createdAt)}
              </span>
              {/* The title's link covers the row, so the whole row opens the project's page. */}
              <Link to={`/app/showcase/${project.slug}`} className="showcase-list__title" title={project.title}>
                {project.title}
              </Link>
              <span className="showcase-list__summary">{project.summary}</span>
              {project.tools.length > 0 && (
                <span className="showcase-list__tools">
                  {project.tools.slice(0, 4).map((tool) => (
                    <Badge key={tool}>{tool}</Badge>
                  ))}
                </span>
              )}
            </span>
            {project.link && (
              <Button asChild variant="secondary" size="sm" className="showcase-list__open">
                <a href={project.link} target="_blank" rel="noreferrer" title={project.link}>
                  <ExternalLink size={14} aria-hidden />
                  Abrir
                </a>
              </Button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
