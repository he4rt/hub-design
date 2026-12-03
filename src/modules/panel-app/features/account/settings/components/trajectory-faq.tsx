import { useState } from 'react'
import { Link } from 'react-router'
import { CircleHelp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tooltip, TooltipProvider } from '@/components/ui/tooltip'
import './trajectory-faq.css'

const LABEL = 'Dúvidas sobre a trajetória'

/** The questions members ask about the Trajetória tab, behind a small help button next to its intro. */
export function TrajectoryFaq() {
  const [open, setOpen] = useState(false)
  const [tip, setTip] = useState(false)
  return (
    <TooltipProvider delayDuration={300}>
      <Popover open={open} onOpenChange={setOpen}>
        <Tooltip label={LABEL} open={tip && !open} onOpenChange={setTip}>
          <PopoverTrigger asChild>
            <Button type="button" variant="ghost" size="sm" className="trajectory-faq__trigger" aria-label={LABEL}>
              <CircleHelp size={16} aria-hidden />
            </Button>
          </PopoverTrigger>
        </Tooltip>
        <PopoverContent align="start" aria-label={LABEL} className="trajectory-faq">
          <dl className="trajectory-faq__list">
            <div>
              <dt>Quem vê cada registro?</dt>
              <dd>Todo registro começa privado. Em cada um, você escolhe: só você, a comunidade (membros logados) ou o público.</dd>
            </div>
            <div>
              <dt>Por que não dá para adicionar um projeto meu?</dt>
              <dd>
                A trajetória mostra o que o Hub consegue conferir: suas entregas nos squads. Projeto de fora vai para o{' '}
                <Link to="/app/showcase" className="trajectory-faq__link" onClick={() => setOpen(false)}>Showcase</Link>.
              </dd>
            </div>
            <div>
              <dt>E meus cursos e certificados?</dt>
              <dd>Entram em Cursos e certificações, com o link do certificado. Aparecem como declarados por você.</dd>
            </div>
            <div>
              <dt>Como escondo um projeto de squad?</dt>
              <dd>No card Squads, desligue o projeto. O histórico do squad não muda.</dd>
            </div>
          </dl>
        </PopoverContent>
      </Popover>
    </TooltipProvider>
  )
}
