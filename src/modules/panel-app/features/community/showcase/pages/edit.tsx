import { useActionState, useState, useTransition } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ChevronLeft, TriangleAlert } from 'lucide-react'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useDb, type ShowcaseProject } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { useAccount } from '@/modules/panel-app/hooks/use-account'
import { deleteShowcaseProject, updateShowcaseProject } from '../actions'
import { LIMITS } from '../lib/showcase'
import './edit.css'

/**
 * Editar projeto: the author changes what they presented (name, sentence, link, about, tools, commercial mark) and
 * can delete it. Editing keeps the place in the gallery. Only the author reaches it; anyone else sees "not found".
 */
export default function ShowcaseEdit() {
  const { slug } = useParams()
  const account = useAccount()
  const project = useDb((state) => state.showcaseProjects.find((p) => p.slug === slug && p.publishedAt && !p.deletedAt))
  if (!project || !account || project.authorId !== account.id) {
    return (
      <div className="showcase-edit">
        <h1>Projeto não encontrado</h1>
        <p className="showcase-edit__muted">Ele pode ter saído do Showcase, ou só quem publicou edita.</p>
        <Link viewTransition to="/app/showcase">
          Voltar ao Showcase
        </Link>
      </div>
    )
  }
  // Another project resets the form.
  return <EditForm key={project.id} project={project} />
}

type Result = { tone: 'success' | 'error'; text: string } | null

function EditForm({ project }: { project: ShowcaseProject }) {
  const navigate = useNavigate()
  const [title, setTitle] = useState(project.title)
  const [summary, setSummary] = useState(project.summary)
  const [link, setLink] = useState(project.link)
  const [about, setAbout] = useState(project.about)
  const [tools, setTools] = useState(project.tools.join(', '))
  const [commercial, setCommercial] = useState(project.commercial)
  const [confirming, setConfirming] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleting, startDeleting] = useTransition()

  const [result, save, saving] = useActionState(async (): Promise<Result> => {
    try {
      await updateShowcaseProject(project.authorId, project.id, {
        title,
        summary,
        link,
        about,
        tools: tools.split(',').map((t) => t.trim()).filter(Boolean),
        commercial,
      })
      return { tone: 'success', text: 'Projeto atualizado. Ele segue no mesmo lugar da galeria.' }
    } catch (e) {
      return { tone: 'error', text: errorMessage(e) }
    }
  }, null)

  function remove() {
    startDeleting(async () => {
      try {
        await deleteShowcaseProject(project.authorId, project.id)
        navigate('/app/showcase')
      } catch (e) {
        setDeleteError(errorMessage(e))
      }
    })
  }

  useDebugActions('Editar projeto do Showcase', [
    { label: 'Nome acima de 50 caracteres (erro esperado)', run: () => setTitle('N'.repeat(LIMITS.title + 5)) },
    { label: 'Esvaziar o nome (erro esperado)', run: () => setTitle('') },
    { label: 'Abrir a exclusão', run: () => setConfirming(true) },
  ])

  return (
    <div className="showcase-edit">
      <Link viewTransition to={`/app/showcase/${project.slug}`} className="showcase-edit__back">
        <ChevronLeft size={16} aria-hidden />
        {project.title}
      </Link>
      <h1>Editar projeto</h1>
      <p className="showcase-edit__muted">A área, as imagens e as perguntas ficam como você apresentou. Os retornos continuam no projeto.</p>
      <form action={save} className="showcase-edit__form">
        <Field id="edit-title" label="Nome" hint={`Até ${LIMITS.title} caracteres.`}>
          <Input id="edit-title" value={title} maxLength={LIMITS.title + 10} disabled={saving} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <Field id="edit-summary" label="Frase que diz o que é" hint={`Até ${LIMITS.summary} caracteres.`}>
          <Input id="edit-summary" value={summary} maxLength={LIMITS.summary + 20} disabled={saving} onChange={(e) => setSummary(e.target.value)} />
        </Field>
        <Field id="edit-link" label="Link do projeto">
          <Input id="edit-link" type="url" inputMode="url" value={link} disabled={saving} onChange={(e) => setLink(e.target.value)} />
        </Field>
        <Field id="edit-about" label="Sobre o projeto" hint="Markdown.">
          <Textarea id="edit-about" rows={10} value={about} disabled={saving} onChange={(e) => setAbout(e.target.value)} />
        </Field>
        <Field id="edit-tools" label="Ferramentas" hint="Separe por vírgula.">
          <Input id="edit-tools" value={tools} disabled={saving} onChange={(e) => setTools(e.target.value)} />
        </Field>
        <div className="showcase-edit__switch">
          <label htmlFor="edit-commercial">É um projeto comercial</label>
          <Switch id="edit-commercial" checked={commercial} disabled={saving} onCheckedChange={setCommercial} />
        </div>
        <FormMessage tone={result?.tone ?? 'success'}>{result?.text}</FormMessage>
        <div className="showcase-edit__actions">
          <Button asChild variant="secondary">
            <Link viewTransition to={`/app/showcase/${project.slug}`}>
              Voltar ao projeto
            </Link>
          </Button>
          <Button type="submit" loading={saving}>
            Salvar alterações
          </Button>
        </div>
      </form>
      <section className="showcase-edit__danger" aria-labelledby="edit-delete-title">
        <h2 id="edit-delete-title">Excluir projeto</h2>
        <p className="showcase-edit__muted">Ele sai do Showcase, do seu perfil e do Feed. Os retornos ficam arquivados e ninguém os vê.</p>
        <Button variant="danger" onClick={() => setConfirming(true)}>
          Excluir projeto
        </Button>
      </section>
      <Dialog open={confirming} onOpenChange={(open) => !deleting && setConfirming(open)}>
        <DialogContent
          title="Excluir este projeto?"
          description={`“${project.title}” sai do Showcase, do seu perfil e do Feed. Os retornos ficam arquivados e ninguém os vê.`}
          footer={
            <>
              <DialogClose asChild>
                <Button variant="secondary" disabled={deleting}>
                  Cancelar
                </Button>
              </DialogClose>
              <Button variant="danger" loading={deleting} onClick={remove}>
                Excluir projeto
              </Button>
            </>
          }
        >
          <Callout variant="warning" icon={<TriangleAlert size={16} aria-hidden />}>
            Não dá para desfazer. Para mostrar o projeto de novo, publique-o outra vez.
          </Callout>
          <FormMessage tone="error">{deleteError}</FormMessage>
        </DialogContent>
      </Dialog>
    </div>
  )
}
