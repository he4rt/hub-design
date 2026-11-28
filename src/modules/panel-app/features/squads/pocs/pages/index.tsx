import { Link, useNavigate, useSearchParams } from 'react-router'
import { PageHeader } from '@/components/page-header'
import { Card, CardHeader } from '@/components/ui/card'
import { useDebugActions } from '@/debug/use-debug-actions'
import '../../squads/components/squad-page.css'
import './index.css'

/*
 * Index of the squad POCs by role, so each screen opens directly in a given state, without going through
 * the whole flow. Every link carries the scenario in the URL.
 */

type Screen = { to: string; title: string; text: string }

const ROLES: { key: string; role: string; text: string; screens: Screen[]; next?: string[] }[] = [
  {
    key: 'staff',
    role: 'Staff',
    text: 'Cria o squad, aloca o capitão e define o piso dos critérios.',
    screens: [
      { to: '/app/squads/crest-poc?tela=staff', title: 'Criar squad', text: 'Nome, brasão e capitão.' },
      { to: '/admin/squads/contestation-poc', title: 'Revisar contestação', text: 'Só o critério apontado, em 3 dias.' },
      { to: '/admin/squads/contestation-poc?cenario=prazo-hoje', title: 'Contestação: prazo vence hoje', text: 'O projeto espera a decisão.' },
      { to: '/admin/squads/contestation-poc?cenario=lugar-preenchido', title: 'Contestação: lugar já preenchido', text: 'Se Ana tem razão, abre um lugar a mais.' },
      { to: '/admin/squads/contestation-poc?cenario=decidida-razao', title: 'Contestação decidida: Ana tem razão', text: 'Volta para o capitão.' },
      { to: '/admin/squads/contestation-poc?cenario=decidida-mantida', title: 'Contestação decidida: mantida', text: 'Pode se candidatar de novo.' },
      { to: '/admin/squads/staff-poc?cenario=piso', title: 'Piso dos critérios', text: 'Único para todos os squads, conferido pelo Hub.' },
      { to: '/admin/squads/staff-poc?cenario=sucessao', title: 'Sucessão sem maioria', text: 'A staff aloca o capitão.' },
      { to: '/admin/squads/staff-poc?cenario=squad-vazio', title: 'Squad vazio', text: 'Fila e ofertas pausadas até alocar.' },
      { to: '/admin/squads/staff-poc?cenario=historico', title: 'Histórico do capitão', text: 'Contestações e retornos; só a staff vê.' },
      { to: '/admin/squads/staff-poc?cenario=encerramento', title: 'Aprovar o encerramento', text: 'O capitão pede, a staff aprova.' },
      { to: '/admin/squads/staff-poc?cenario=extensao', title: 'Terceira extensão', text: 'A staff aprova ou recusa.' },
      { to: '/admin/squads/staff-poc?cenario=retornos', title: 'Retornos de um projeto', text: 'O motivo que cada pessoa leu.' },
      { to: '/admin/squads/requests-poc', title: 'Pedidos', text: 'A fila das decisões que esperam a staff.' },
      { to: '/admin/squads/rules-poc', title: 'Regras dos squads', text: 'Prazos e limites; só o super admin muda.' },
      { to: '/admin/squads/rules-poc?como=admin', title: 'Regras dos squads: staff', text: 'Só leitura para quem não é super admin.' },
    ],
    next: ['Recusar o pedido de encerramento (regra em aberto)'],
  },
  {
    key: 'capitao',
    role: 'Capitão',
    text: 'Cria o projeto, confere candidaturas e cuida do squad.',
    screens: [
      { to: '/app/squads/my-squad-poc?visao=capitao', title: 'Meu squad', text: 'Lugares, subcapitão, prazo e log.' },
      { to: '/app/squads/my-squad-poc?visao=capitao&cenario=sem-resposta', title: 'Meu squad: membro sem resposta', text: '5 dias sem responder ao aviso de atividade.' },
      { to: '/app/squads/my-squad-poc?visao=capitao&cenario=sem-subcapitao', title: 'Meu squad: sem subcapitão', text: 'Ninguém se indicou; o capitão convida.' },
      { to: '/app/squads/my-squad-poc?visao=capitao&cenario=prazo', title: 'Meu squad: duas extensões usadas', text: 'Pedir a terceira à staff.' },
      { to: '/app/squads/my-squad-poc?visao=capitao&cenario=prazo-pedido', title: 'Terceira extensão: pedido enviado', text: 'Esperando a staff.' },
      { to: '/app/squads/my-squad-poc?visao=capitao&cenario=prazo-estendido', title: 'Terceira extensão: aprovada', text: 'O log registra.' },
      { to: '/app/squads/my-squad-poc?visao=capitao&cenario=prazo-recusado', title: 'Terceira extensão: recusada', text: 'A previsão continua.' },
      { to: '/app/squads/my-squad-poc?visao=capitao&cenario=encerramento-pedido', title: 'Encerramento pedido', text: 'Espera a aprovação da staff.' },
      { to: '/app/squads/my-squad-poc?visao=capitao&cenario=encerrado', title: 'Projeto encerrado', text: 'Aprovado pela staff; caminho para o próximo.' },
      { to: '/app/squads/project-poc', title: 'Novo projeto', text: 'Lugares, critérios, janela e duração prevista.' },
      { to: '/app/squads/project-poc?modelo=cheio', title: 'Novo projeto: squad com 8 pessoas', text: 'O limite de lugares.' },
      { to: '/app/squads/admission-poc?cenario=capitao-conferir', title: 'Conferir candidaturas', text: 'Critério por critério, com retorno.' },
      { to: '/app/squads/admission-poc?cenario=capitao-todos-com-retorno', title: 'Todos com retorno', text: 'Lista de espera e começar o projeto.' },
      { to: '/app/squads/seats-poc?cenario=lugar-abriu', title: 'Lugar abriu', text: 'O Hub indica a primeira da lista; você confere em 2 dias.' },
      { to: '/app/squads/seats-poc?cenario=transferencia', title: 'Alguém se transferiu', text: 'O lugar volta para a lista de espera.' },
      { to: '/app/squads/seats-poc?cenario=contestacao-antes', title: 'Contestação aceita, antes do início', text: 'A candidatura volta para você.' },
      { to: '/app/squads/seats-poc?cenario=contestacao-depois', title: 'Contestação aceita, lugar preenchido', text: 'Um lugar a mais, só para ela.' },
      { to: '/app/squads/seats-poc?cenario=convite', title: 'Convite do GitHub', text: 'Um reenvio só.' },
      { to: '/app/squads/seats-poc?cenario=convite-desistiu', title: 'Convite: a pessoa desistiu', text: 'Liberar o lugar antes do prazo.' },
      { to: '/app/squads/seats-poc?cenario=lugares', title: 'Ajustar lugares', text: 'Nunca abaixo dos ocupados e reservados.' },
      { to: '/app/squads/seats-poc?cenario=criterios', title: 'Mudar critérios', text: 'Nova versão e aviso a quem se candidatou.' },
      { to: '/app/squads/seats-poc?cenario=criterios-oferta', title: 'Critérios travados', text: 'Oferta da função em andamento.' },
      { to: '/app/squads/seats-poc?cenario=full-stack', title: 'Full-stack no lugar de Front-end', text: 'Lista de Front-end vazia; conferir pelos critérios do lugar.' },
      { to: '/app/squads/seats-poc?cenario=desistencia', title: 'Desistência com lugar reservado', text: 'A próxima da lista, com 3 dias cheios.' },
      { to: '/app/squads/seats-poc?cenario=ofertas-juntas', title: 'Dois lugares ao mesmo tempo', text: 'As ofertas saem juntas.' },
      { to: '/app/squads/my-squad-poc?visao=capitao&cenario=novo-capitao', title: 'Você assumiu como capitão', text: 'O squad elege um subcapitão novo.' },
      { to: '/app/squads/crest-poc?tela=capitao', title: 'Trocar o brasão', text: 'Forma, símbolo e cor.' },
    ],
  },
  {
    key: 'membro',
    role: 'Membro',
    text: 'Se candidata, recebe retorno e participa do squad.',
    screens: [
      { to: '/app/squads/admission-poc?cenario=projeto', title: 'Página do projeto', text: 'Lugares, critérios e como a admissão funciona.' },
      { to: '/app/squads/admission-poc?cenario=candidatura', title: 'Candidatura', text: 'Função principal e segunda opção.' },
      { to: '/app/squads/admission-poc?cenario=sem-piso', title: 'Candidatura sem o piso', text: 'Sem teste de entrada, não segue.' },
      { to: '/app/squads/admission-poc?cenario=membro-lugar-reservado', title: 'Lugar reservado', text: '3 dias para confirmar.' },
      { to: '/app/squads/admission-poc?cenario=membro-lista-de-espera', title: 'Na lista de espera', text: 'Faltou lugar, não algo em você.' },
      { to: '/app/squads/admission-poc?cenario=membro-ainda-nao-atende', title: 'Ainda não atende', text: 'Retorno e contestação.' },
      { to: '/app/squads/admission-poc?cenario=membro-prazo-perdido', title: 'Prazo perdido', text: 'Volta ao fim da lista de espera.' },
      { to: '/app/squads/admission-poc?cenario=membro-convite-github', title: 'Convite do GitHub', text: 'Um reenvio, ou avisar que não vai.' },
      { to: '/app/squads/my-squad-poc?visao=membro&cenario=inatividade', title: 'Aviso de atividade', text: 'Continuar ou sair; sem pausa.' },
      { to: '/app/squads/my-squad-poc?visao=membro&cenario=sem-subcapitao', title: 'Quero ser subcapitão', text: 'Indicação voluntária.' },
      { to: '/app/squads/my-squad-poc?visao=membro&cenario=votacao', title: 'Votar no subcapitão', text: 'Sim ou não, sem placar.' },
      { to: '/app/squads/my-squad-poc?visao=membro&cenario=saida', title: 'Capitão avisou a saída', text: 'O subcapitão assume.' },
      { to: '/app/squads/my-squad-poc?visao=membro&cenario=saida-sem-subcapitao', title: 'Saída sem subcapitão', text: 'Quem quiser se indica para capitão.' },
      { to: '/app/squads/member-poc?cenario=criterios', title: 'Critérios mudaram', text: 'A candidatura continua; manter ou retirar.' },
      { to: '/app/squads/member-poc?cenario=nova-candidatura', title: 'Nova candidatura', text: 'O que mudou no critério que faltou.' },
      { to: '/app/squads/member-poc?cenario=transferencia', title: 'Transferência', text: 'Uma candidatura de transferência por vez.' },
      { to: '/app/squads/member-poc?cenario=transferencia-oferta', title: 'Transferência: lugar oferecido', text: 'Confirmar sai do squad atual.' },
      { to: '/app/squads/member-poc?cenario=encerrado', title: 'Projeto encerrado', text: 'A candidatura se encerra sem recusa.' },
      { to: '/app/squads/member-poc?cenario=projeto-novo', title: 'Projeto novo no squad', text: 'Aviso sem confirmação.' },
      { to: '/app/squads/member-poc?cenario=varias-candidaturas', title: 'Várias candidaturas', text: 'Confirmar uma encerra as outras, sem recusa.' },
      { to: '/app/squads/member-poc?cenario=segunda-opcao', title: 'Oferta pela segunda opção', text: 'Não atendeu à principal; vale a segunda.' },
      { to: '/app/squads/member-poc?cenario=full-stack', title: 'Full-stack em lugar de Front-end', text: 'A função passa a ser a do lugar.' },
      { to: '/app/squads/member-poc?cenario=deixar-subcapitao', title: 'Deixar de ser subcapitão', text: 'Sem sair do squad.' },
    ],
  },
]

export default function Index() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  // ?papel=capitao shows one role only, so each role gets its own portal to review.
  const only = ROLES.find((r) => r.key === params.get('papel'))
  const roles = only ? [only] : ROLES
  useDebugActions('POCs dos squads', [
    { label: 'Meu squad como capitão', run: () => navigate('/app/squads/my-squad-poc?visao=capitao') },
    { label: 'Meu squad como membro, votação', run: () => navigate('/app/squads/my-squad-poc?visao=membro&cenario=votacao') },
  ])
  return (
    <div className="squad-page pocs">
      <PageHeader
        title={only ? `POCs dos squads: ${only.role}` : 'POCs dos squads'}
        description="Cada tela abre direto no estado, sem passar pelo processo. As da staff ficam no /admin, com login de staff. Dados de exemplo; nada é gravado."
      />
      {only && (
        <Link to="/app/squads/pocs" className="pocs__link">
          Ver todos os papéis
        </Link>
      )}
      <div className="pocs__roles" data-single={only ? '' : undefined}>
        {roles.map((r) => (
          <Card key={r.role}>
            <CardHeader>
              <h2>{r.role}</h2>
            </CardHeader>
            <p className="squad-page__muted">{r.text}</p>
            <ul className="pocs__list">
              {r.screens.map((screen) => (
                <li key={screen.to}>
                  <Link to={screen.to} className="pocs__link">
                    {screen.title}
                  </Link>
                  <span className="squad-page__muted">{screen.text}</span>
                </li>
              ))}
            </ul>
            {r.next && (
              <>
                <h3 className="pocs__subtitle">Ainda sem tela</h3>
                <ul className="pocs__list">
                  {r.next.map((n) => (
                    <li key={n} className="squad-page__muted">
                      {n}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>
        ))}
      </div>
    </div>
  )
}
