import { Link, useNavigate } from 'react-router'
import { useDebugActions } from '@/debug/use-debug-actions'
import './terms.css'

/**
 * Terms of use, linked from the sign-up checkbox. The text is the model the staff approved, with the open
 * points decided on 02/12/2026. It still needs a legal review before going live.
 */
export default function Terms() {
  const navigate = useNavigate()
  useDebugActions('Termos de uso', [{ label: 'Abrir o cadastro', run: () => navigate('/app/register') }])

  return (
    <article className="auth-form terms">
      <h1>Termos de uso</h1>

      <h2>1. Sobre o He4rt Hub</h2>
      <p>
        O He4rt Hub é a plataforma da comunidade He4rt Developers para registrar a trajetória de cada pessoa em
        tecnologia: o que aprendeu, os projetos de que participou e as validações que recebeu da comunidade. O uso é
        gratuito. O Hub não vende cursos nem vagas.
      </p>

      <h2>2. Cadastro</h2>
      <p>
        O cadastro é permitido a partir de 18 anos. Quando a data de nascimento informada indica idade menor, a conta
        não é criada e nenhum dado digitado é armazenado. A participação em squads exige uma conta do GitHub vinculada.
      </p>

      <h2>3. Conteúdo público</h2>
      <p>O Hub é uma plataforma aberta. Sem login, qualquer pessoa pode acessar:</p>
      <ul>
        <li>o perfil público do membro, quando publicado por ele. Todo perfil começa privado;</li>
        <li>as páginas dos squads e dos projetos, com o registro das entregas;</li>
        <li>o Mural da He4rt, com comunicados e eventos.</li>
      </ul>
      <p>
        O membro decide o que aparece no seu perfil público. Cada validação permanece privada até ser publicada
        individualmente, e cada publicação do Feed só aparece no perfil por escolha do autor. Participar de squads,
        validar, candidatar-se e editar o perfil exigem login.
      </p>

      <h2>4. Registros permanentes</h2>
      <p>
        Os projetos dos squads ficam nos repositórios da organização He4rt no GitHub. Quem contribuiu recebe crédito no
        README, nos arquivos que assinou e na divulgação do projeto. O log do squad é permanente.
      </p>
      <p>
        A validação não é certificado, nota nem indicação de contratação. Ela avalia um trabalho entregue, em uma
        competência. A validação não pode ser apagada; uma correção gera um novo registro.
      </p>
      <p>Progresso, conquistas e XP são calculados pela plataforma e não podem ser alterados manualmente.</p>
      <p>
        Quando uma conta é excluída, as contribuições nos squads permanecem no log, e as validações dadas ou recebidas
        permanecem sem o nome do titular da conta.
      </p>

      <h2>5. Dados pessoais</h2>
      <p>
        O tratamento de dados segue a Lei Geral de Proteção de Dados (LGPD). O membro pode solicitar acesso, correção ou
        exclusão dos seus dados pelo <a href="mailto:he4rtdevs@gmail.com">e-mail da He4rt</a>. As solicitações são
        respondidas em até 15 dias.
      </p>
      <p>
        Nenhuma informação do perfil, do histórico ou das validações é compartilhada com empresas sem o consentimento do
        membro. O consentimento pode ser revogado a qualquer momento para o que ainda não foi enviado.
      </p>
      <p>
        O Hub coleta dados de uso para melhorar a plataforma, conforme o{' '}
        <Link to="/app/usage-data">aviso de coleta de dados de uso</Link>.
      </p>

      <h2>6. Conduta</h2>
      <p>
        Aplica-se ao Hub o{' '}
        <a href="https://github.com/he4rt/.github/blob/main/CODE_OF_CONDUCT.md" target="_blank" rel="noreferrer">
          código de conduta da He4rt
        </a>
        , o mesmo dos demais canais da comunidade. Conteúdo ofensivo não é permitido. A moderação é feita por pessoas,
        com apoio de moderação automática.
      </p>
      <p>
        O descumprimento do código de conduta resulta em advertência. Em caso de reincidência, a conta pode ser
        suspensa e, em casos graves ou repetidos, excluída.
      </p>
      <p>
        No Showcase, o membro só publica projetos dos quais participou de forma legítima e que tem autorização para
        apresentar. Projetos comerciais são permitidos com a marcação de projeto comercial; links e chamadas de venda,
        não.
      </p>

      <h2>7. Alterações nos termos</h2>
      <p>
        Alterações nestes termos são comunicadas no Hub antes de entrarem em vigor. Para continuar usando a conta, o
        membro precisa aceitar a nova versão.
      </p>

      <p className="auth-form__footer">
        <Link to="/app/register">Voltar para o cadastro</Link>
      </p>
    </article>
  )
}
