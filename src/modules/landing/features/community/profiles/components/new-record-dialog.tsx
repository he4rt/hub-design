import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import './new-record-dialog.css'

/** What the member can add by hand; each opens its form in Editar perfil. */
const OPTIONS = [
  { collection: 'knowledge', label: 'Competência', hint: 'Algo que você já sabe, com o nível.' },
  { collection: 'learnings', label: 'Curso ou certificação', hint: 'Um curso, da Basement ou de fora, um certificado ou um estudo.' },
  { collection: 'experiences', label: 'Experiência', hint: 'Um trabalho fora do Hub.' },
  { collection: 'articles', label: 'Artigo', hint: 'Um texto seu publicado no dev.to.' },
]

/**
 * "Novo registro", only for the owner: what the Hub does not record by itself. Squad work,
 * deliveries and validations enter the trajectory on their own.
 */
export function NewRecordDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="primary">
          <Plus size={16} aria-hidden />
          Novo registro
        </Button>
      </DialogTrigger>
      <DialogContent
        title="Novo registro"
        description="O que você quer registrar na trajetória?"
        footer={
          <>
            <span className="new-record-dialog__note">Entregas nos squads e validações entram sozinhas. Projeto de fora vai para o Showcase.</span>
            <DialogClose asChild>
              <Button variant="secondary">Cancelar</Button>
            </DialogClose>
          </>
        }
      >
        <ul className="new-record-dialog__list">
          {OPTIONS.map((option) => (
            <li key={option.collection}>
              <Link viewTransition to={`/app/settings/profile?aba=trajetoria&novo=${option.collection}`} className="new-record-dialog__item">
                <strong>{option.label}</strong>
                <span>{option.hint}</span>
              </Link>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  )
}
