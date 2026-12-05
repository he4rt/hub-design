import { Field } from '@/components/field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import './project-brief-fields.css'

/** One item of the definition of done; `rowId` is the client's own stable key. */
export type DoneItem = { rowId: string; text: string }

/**
 * What the staff checks on a project besides its goal (04/12): for whom it serves and who benefits, its scope, and the
 * general definition of done, which holds for every task (each task adds its own "Pronto quando" on the board).
 * The captain's form and the staff's use the same fields.
 */
export function ProjectBriefFields({
  audience,
  onAudience,
  scope,
  onScope,
  done,
  onDone,
}: {
  audience: string
  onAudience: (value: string) => void
  scope: string
  onScope: (value: string) => void
  done: DoneItem[]
  onDone: (items: DoneItem[]) => void
}) {
  return (
    <>
      <Field id="audience" label="Para quem serve e quem se beneficia" hint="Quem usa o projeto e quem ganha com ele.">
        <Textarea id="audience" value={audience} onChange={(e) => onAudience(e.target.value)} />
      </Field>
      <Field id="scope" label="Escopo" hint="O que entra e o que fica de fora.">
        <Textarea id="scope" value={scope} onChange={(e) => onScope(e.target.value)} />
      </Field>
      <div className="project-brief__done" role="group" aria-labelledby="done-label">
        <span id="done-label" className="project-brief__label">Definição de pronto</span>
        <p className="project-brief__muted">Vale para toda tarefa do projeto: nenhuma vai para Feito sem isto. Cada tarefa ainda tem o seu &quot;Pronto quando&quot;.</p>
        {done.map((item, i) => (
          <div key={item.rowId} className="project-brief__row">
            <Input aria-label={`Item ${i + 1} da definição de pronto`} value={item.text} onChange={(e) => onDone(done.map((x) => (x.rowId === item.rowId ? { ...x, text: e.target.value } : x)))} />
            {done.length > 1 && (
              <Button type="button" variant="ghost" size="sm" onClick={() => onDone(done.filter((x) => x.rowId !== item.rowId))}>
                Remover
              </Button>
            )}
          </div>
        ))}
        <div>
          <Button type="button" variant="secondary" size="sm" onClick={() => onDone([...done, { rowId: crypto.randomUUID(), text: '' }])}>
            Adicionar item
          </Button>
        </div>
      </div>
    </>
  )
}
