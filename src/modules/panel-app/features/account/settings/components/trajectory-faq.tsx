import { Link } from 'react-router'
import { HelpPopover } from '@/components/ui/help-popover'
import { HelpLink } from '@/modules/panel-app/components/help-link'

/** The questions members ask about the Trajetória tab, behind the help button next to its intro. */
export function TrajectoryFaq() {
  return (
    <HelpPopover
      label="Dúvidas sobre a trajetória"
      items={[
        { question: 'Quem vê cada registro?', answer: 'Todo registro começa privado. Em cada um, você escolhe: só você, a comunidade (membros logados) ou o público.' },
        {
          question: 'Por que não dá para adicionar um projeto meu?',
          answer: (
            <>
              A trajetória mostra o que o Hub consegue conferir: suas entregas nos squads. Projeto de fora vai para o{' '}
              <Link to="/app/showcase">Showcase</Link>.
            </>
          ),
        },
        { question: 'E meus cursos e certificados?', answer: 'Entram em Cursos e certificações, com o link do certificado. Aparecem como declarados por você.' },
        { question: 'Posso esconder um projeto de squad?', answer: 'Não: a participação em squad faz parte da sua trajetória e aparece sempre no perfil publicado. Quem não quer aparecer deixa o perfil não publicado e aparece como "Um membro".' },
      ]}
    >
      <HelpLink question="perf-trajetoria" />
    </HelpPopover>
  )
}
