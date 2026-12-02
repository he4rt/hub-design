import { Award, CircleCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { Project } from '@/mocks/db'
import { LEVEL_LABELS } from '@/mocks/squads'
import './project-summary.css'

/**
 * What every project carries from its creation: goal, acceptance and evaluation criteria, stack and level.
 * `part` splits it for a page that puts something between the two: `intro` is the goal with the stack and
 * level, `details` the criteria and the GitHub references, `criteria` the criteria alone.
 */
export function ProjectSummary({ project, part }: { project: Project; part?: 'intro' | 'details' | 'criteria' }) {
  const intro = !part || part === 'intro'
  const details = part !== 'intro'
  return (
    <div className="project-summary">
      {intro && <p className="project-summary__goal">{project.goal}</p>}
      {intro && (
        <ul className="project-summary__tags" aria-label="Stack e nível esperado">
          {project.stack.map((tech) => (
            <li key={tech}>
              <Badge>{tech}</Badge>
            </li>
          ))}
          {project.expectedLevel.map((level) => (
            <li key={level}>
              <Badge>{LEVEL_LABELS[level]}</Badge>
            </li>
          ))}
        </ul>
      )}
      {details && (
        <div className="project-summary__criteria">
          <section>
            <h3>Critérios de aceite</h3>
            <p className="project-summary__hint">O que o projeto precisa cumprir até o fim.</p>
            <ul className="project-summary__list">
              {project.acceptanceCriteria.map((c) => (
                <li key={c.id}>
                  <CircleCheck size={16} aria-hidden className="project-summary__icon" />
                  <span>{c.text}</span>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h3>Critérios de avaliação</h3>
            <p className="project-summary__hint">Onde o seu trabalho pode ser validado.</p>
            <ul className="project-summary__list">
              {project.evaluationCriteria.map((c) => (
                <li key={c.id}>
                  <Award size={16} aria-hidden className="project-summary__icon" />
                  <span>
                    <strong>{c.competency}</strong>
                    <span className="project-summary__muted">{c.description}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
      {details && part !== 'criteria' && project.repository && (
        <section className="project-summary__github">
          <h3>No GitHub</h3>
          <dl>
            <div>
              <dt>Repositório</dt>
              <dd>
                <a
                  href={project.repository.url}
                  target="_blank"
                  rel="noreferrer"
                  className="project-summary__ref"
                  title={project.repository.fullName}
                >
                  {project.repository.fullName}
                </a>
              </dd>
            </div>
            {project.board && (
              <div>
                <dt>Board</dt>
                <dd>
                  <a href={project.board.url} target="_blank" rel="noreferrer">
                    Quadro de tarefas do projeto
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </section>
      )}
    </div>
  )
}
