import { CalendarDays, History, Info, MessageSquareText, ShieldCheck, ShieldOff, TriangleAlert } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { Validator } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import './validator-suspension.css'

/** Suspension blocks validation work, not membership; only the staff can reinstate it. */
export function ValidatorSuspension({ suspension }: { suspension: NonNullable<Validator['suspension']> }) {
  return (
    <Card className="validator-suspension">
      <header className="validator-suspension__heading">
        <ShieldOff size={36} aria-hidden />
        <div>
          <h2>Validador suspenso</h2>
          <p>Sua atuação como validador está suspensa. Você continua fazendo parte do Hub.</p>
        </div>
      </header>

      <section className="validator-suspension__decision" aria-label="Detalhes da suspensão">
        <div className="validator-suspension__reason">
          <TriangleAlert size={24} aria-hidden />
          <div>
            <h3>Motivo da suspensão</h3>
            <p>{suspension.reason}</p>
          </div>
        </div>
        <dl className="validator-suspension__dates">
          <div>
            <dt><CalendarDays size={18} aria-hidden />Suspenso desde</dt>
            <dd>{formatDate(suspension.at)}</dd>
          </div>
          <div>
            <dt><ShieldCheck size={18} aria-hidden />Retorno à atuação</dt>
            <dd>Até reativação pela staff</dd>
          </div>
        </dl>
      </section>

      <section className="validator-suspension__guidance" aria-label="Orientações para retomar">
        <h3>Como se preparar para voltar</h3>
        <ul>
          <li><MessageSquareText size={22} aria-hidden /><div><h4>Reveja o retorno</h4><p>Considere o motivo informado pela staff e os pontos que precisam mudar.</p></div></li>
          <li><History size={22} aria-hidden /><div><h4>Preserve o foco no trabalho</h4><p>Use evidências do projeto, sugestões práticas e linguagem respeitosa.</p></div></li>
          <li><ShieldCheck size={22} aria-hidden /><div><h4>Aguarde a reativação</h4><p>O retorno depende da staff. Não há uma data de liberação automática.</p></div></li>
        </ul>
      </section>

      <footer className="validator-suspension__footer">
        <p><Info size={20} aria-hidden /><span>Você não recebe nem valida pedidos durante a suspensão. Os pedidos em aberto voltam à fila; as validações concluídas são preservadas.</span></p>
        <Button asChild><Link to="/app" viewTransition>Voltar ao início</Link></Button>
      </footer>
    </Card>
  )
}
