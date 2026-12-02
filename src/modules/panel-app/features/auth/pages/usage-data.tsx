import { Link, useNavigate } from 'react-router'
import { useDebugActions } from '@/debug/use-debug-actions'
import './usage-data.css'

/** Usage-data collection notice, linked from the "Li e aceito" checkbox of the sign-up. */
export default function UsageData() {
  const navigate = useNavigate()
  useDebugActions('Aviso de coleta', [{ label: 'Abrir o cadastro', run: () => navigate('/app/register') }])

  return (
    <article className="auth-form usage-data">
      <h1>Aviso de coleta de dados de uso</h1>
      <p>
        Este aviso descreve como o He4rt Hub coleta e utiliza dados de uso da plataforma. A coleta começa no primeiro
        acesso e tem como única finalidade melhorar o Hub.
      </p>

      <h2>1. Ferramentas utilizadas</h2>
      <ul>
        <li>
          <strong>PostHog:</strong> registra eventos de uso, como a criação de conta, a entrada em um squad e a
          publicação no Feed.
        </li>
        <li>
          <strong>Microsoft Clarity:</strong> registra mapas de calor e o percurso de navegação nas páginas.
        </li>
      </ul>

      <h2>2. Proteção dos dados</h2>
      <p>
        Os dados pessoais são mascarados, e o conteúdo digitado nos campos não aparece nas gravações de sessão. Nenhuma
        informação do perfil é compartilhada com empresas sem o consentimento do membro.
      </p>

      <h2>3. Direitos do titular</h2>
      <p>
        O tratamento de dados segue a Lei Geral de Proteção de Dados (LGPD). O membro pode solicitar acesso, correção ou
        exclusão dos seus dados a qualquer momento pelo <a href="mailto:he4rtdevs@gmail.com">e-mail da He4rt</a>. As
        solicitações são respondidas em até 15 dias.
      </p>

      <h2>4. Idade mínima</h2>
      <p>
        O He4rt Hub está disponível a partir de 18 anos. Quando a data de nascimento informada no cadastro indica idade
        menor, a conta não é criada e nenhum dado digitado é armazenado.
      </p>

      <p className="auth-form__footer">
        <Link to="/app/register">Voltar para o cadastro</Link>
      </p>
    </article>
  )
}
