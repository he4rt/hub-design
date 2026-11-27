import { useState } from 'react'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useActionRunner } from '@/hooks/use-action-runner'
import type { User } from '@/mocks/db'
import { githubHandle } from '@/mocks/squads'
import { ProviderIcon } from '@/modules/panel-app/components/provider-icon'
import { listShowcaseRepositories } from '../actions'
import { importedRepository } from '../lib/showcase'
import './github-source.css'

type Repository = Awaited<ReturnType<typeof listShowcaseRepositories>>[number]

/**
 * Desenvolvimento: pull the project from GitHub. Every member enters the app with GitHub linked, so the
 * button lists the repositories of that account. "Meu código não está no GitHub" leaves the card for
 * the plain link field.
 */
export function GithubSource({
  link,
  account,
  onImport,
  onManual,
}: {
  link: string
  account: User
  onImport: (fullName: string) => Promise<void>
  onManual: () => void
}) {
  const [open, setOpen] = useState(false)
  const [repositories, setRepositories] = useState<Repository[] | null>(null)
  const listing = useActionRunner()
  const importing = useActionRunner()
  const imported = importedRepository(link, account)

  function pick() {
    setOpen(true)
    if (!repositories) listing.run(async () => setRepositories(await listShowcaseRepositories(account.id)))
  }

  return (
    <div className="github-source" data-imported={imported ? '' : undefined}>
      <span className="github-source__mark">
        <ProviderIcon provider="github" />
      </span>
      <div className="github-source__text">
        <p className="github-source__title">
          {imported ? 'Puxado do GitHub' : 'Puxe tudo do GitHub'}
          <span className="draft-field__rule" aria-hidden />
          <span className="draft-field__note">{imported ? 'sincronizado' : 'recomendado'}</span>
        </p>
        {imported ? (
          <p className="github-source__repository" title={imported}>
            {imported}
          </p>
        ) : (
          <p>Nome, linguagens e README entram sozinhos. Só repositórios públicos em que você é dono ou colaborador.</p>
        )}
      </div>
      <div className="github-source__actions">
        {/* Secondary: the screen's one primary action is the step's Próximo. */}
        <Button variant="secondary" onClick={pick}>
          {imported ? 'Trocar repositório' : 'Escolher repositório'}
        </Button>
        <button type="button" className="github-source__manual" onClick={onManual}>
          Meu código não está no GitHub
        </button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          title="Escolha o repositório"
          description={`Repositórios públicos de @${githubHandle(account)}.`}
          className="github-source__dialog"
        >
          {listing.pending && !repositories && <p className="github-source__empty">Lendo seus repositórios…</p>}
          {repositories?.length === 0 && <p className="github-source__empty">Nenhum repositório público nesta conta.</p>}
          <ul className="github-source__list">
            {repositories?.map((repository) => (
              <li key={repository.fullName}>
                <button
                  type="button"
                  aria-pressed={repository.fullName === imported}
                  disabled={importing.pending}
                  onClick={() => importing.run(() => onImport(repository.fullName), () => setOpen(false))}
                >
                  <strong>{repository.name}</strong>
                  <code title={repository.fullName}>{repository.fullName}</code>
                  {repository.description && <span>{repository.description}</span>}
                </button>
              </li>
            ))}
          </ul>
          <FormMessage tone="error">{listing.error ?? importing.error}</FormMessage>
        </DialogContent>
      </Dialog>
    </div>
  )
}
