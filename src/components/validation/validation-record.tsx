import { Link } from 'react-router'
import { StateChip } from '@/components/state-chip'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { useDb, type Validation } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import { SCOPE_NOTICE, validationHistory } from '@/mocks/validation'
import './validation-record.css'

/** A validation shown whole: strengths and points to improve always together, never a grade. */
export function ValidationRecord({ validation, projectName, showHistory = true }: { validation: Validation; projectName?: string; showHistory?: boolean }) {
  const validations = useDb((s) => s.validations)
  const profilePublic = useDb((s) => s.users.find((u) => u.id === validation.memberId)?.published)
  const history = showHistory && profilePublic ? validationHistory(validations, validation) : []
  const employer = [validation.validator.jobTitle, validation.validator.company].filter(Boolean).join(' na ')
  const author = useDb((s) => s.users.find((u) => u.id === validation.validatorId))
  const profiles = useDb((s) => s.profiles)
  // The validator's public "Cursos e certificações" with a link to the certificate.
  const certificates = profiles.find((p) => p.userId === validation.validatorId)?.learnings.filter((l) => l.url && l.visibility === 'public') ?? []
  return (
    <article className="validation-record">
      <header className="validation-record__header">
        <div className="validation-record__who">
          <h3 className="validation-record__competency">{validation.competency}</h3>
          <p className="validation-record__muted">
            Registrada por{' '}
            {author?.published ? <Link to={`/members/${author.username}`}>{validation.validator.name}</Link> : validation.validator.name}
            {employer && `, ${employer}`}, em {formatDate(validation.recordedAt)}.
            {projectName && ` Projeto ${projectName}.`}
          </p>
          {certificates.length > 0 && (
            <p className="validation-record__muted">
              Certificações:{' '}
              {certificates.map((c, i) => (
                <span key={c.id}>
                  {i > 0 && ', '}
                  <a href={c.url ?? undefined} target="_blank" rel="noreferrer" className="validation-record__certificate">{c.title}</a>
                </span>
              ))}
            </p>
          )}
        </div>
        {validation.insufficientEvidence && <StateChip entity="validation" state="insufficient-evidence" />}
      </header>

      {validation.outcome && (
        <section className="validation-record__section validation-record__outcome">
          <h4>{validation.outcome === 'grow' ? 'Retorno para crescer' : 'Confirma a competência'}</h4>
          {validation.outcome === 'grow' && validation.growth && (
            <dl className="validation-record__growth">
              <div><dt>O que falta</dt><dd className="validation-record__text">{validation.growth.missing}</dd></div>
              <div><dt>O que praticar</dt><dd className="validation-record__text">{validation.growth.practice}</dd></div>
            </dl>
          )}
        </section>
      )}
      {validation.answer && (
        <section className="validation-record__section validation-record__answer">
          <h4>Resposta à dúvida</h4>
          <p className="validation-record__text">{validation.answer}</p>
        </section>
      )}
      <section className="validation-record__section">
        <h4>Contexto da análise</h4>
        <p className="validation-record__text">{validation.context}</p>
      </section>
      <section className="validation-record__section">
        <h4>Contribuição observada</h4>
        <p className="validation-record__text">{validation.contribution}</p>
      </section>

      <div className="validation-record__points">
        <section className="validation-record__section">
          <h4 data-tone="success">Pontos fortes</h4>
          <ul>
            {validation.strengths.map((p, i) => (
              <li key={i}>
                <p className="validation-record__text">{p.text}</p>
                <p className="validation-record__muted">
                  Evidência: <span className="validation-record__mono">{p.evidenceRef}</span>
                </p>
              </li>
            ))}
          </ul>
        </section>
        <section className="validation-record__section">
          <h4 data-tone="warning">Pontos de melhoria</h4>
          <ul>
            {validation.improvements.map((p, i) => (
              <li key={i}>
                <p className="validation-record__text">{p.text}</p>
                <p className="validation-record__muted">
                  Evidência: <span className="validation-record__mono">{p.evidenceRef}</span>
                </p>
                <p className="validation-record__text">Sugestão: {p.suggestion}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Only a conflict the validator declared and that did not stop the validation is worth a line. */}
      {validation.conflictOfInterest.declared && (
        <p className="validation-record__muted">Conflito de interesse: {validation.conflictOfInterest.description}</p>
      )}
      <p className="validation-record__scope">{SCOPE_NOTICE}</p>
      {history.length > 0 && (
        <Collapsible>
          <CollapsibleTrigger asChild>
            <Button variant="secondary" size="sm">Ver registro anterior</Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="validation-record__history">
            {history.map((previous) => <ValidationRecord key={previous.id} validation={previous} projectName={projectName} showHistory={false} />)}
          </CollapsibleContent>
        </Collapsible>
      )}
    </article>
  )
}
