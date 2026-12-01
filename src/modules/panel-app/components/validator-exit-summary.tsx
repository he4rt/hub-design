import { Heart, History, Layers, LogOut, ShieldOff } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatDate } from '@/mocks/squads'
import './validator-exit-summary.css'

/** Leaving ends the role, not the member's contribution or access to the community. */
export function ValidatorExitSummary({ decidedAt }: { decidedAt: string }) {
  return (
    <Card className="validator-exit-summary">
      <header className="validator-exit-summary__heading">
        <LogOut size={28} aria-hidden />
        <div><h2>Sua participação como validador foi encerrada</h2><p>Saída aprovada pela staff em {formatDate(decidedAt)}.</p></div>
      </header>
      <ul className="validator-exit-summary__changes">
        <li><Layers size={20} aria-hidden /><div><h3>Pedidos devolvidos à fila</h3><p>Os pedidos oferecidos e em andamento ficam disponíveis para outros validadores.</p></div></li>
        <li><ShieldOff size={20} aria-hidden /><div><h3>Atuação de validador encerrada</h3><p>Você deixa de receber pedidos e de acessar a fila. A identificação de validador não aparece mais no perfil.</p></div></li>
        <li><History size={20} aria-hidden /><div><h3>Contribuições preservadas</h3><p>As validações que você registrou continuam no histórico, com sua autoria.</p></div></li>
      </ul>
      <footer className="validator-exit-summary__footer">
        <Heart size={24} aria-hidden />
        <div><h3>Obrigado por ajudar outros membros a crescer.</h3><p>Você continua fazendo parte do Hub. Quando quiser voltar a validar, envie uma nova candidatura para análise da staff.</p></div>
        <Button asChild><Link to="/app/validation/validator-application" viewTransition>Continuar</Link></Button>
      </footer>
    </Card>
  )
}
