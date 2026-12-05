import { useActionState, useState, useTransition } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useDebugActions } from '@/debug/use-debug-actions'
import { slugify } from '@/lib/text'
import { newId, useDb, type PendingSocialSignUp } from '@/mocks/db'
import { errorMessage, MockError } from '@/mocks/mock-action'
import { useAccount } from '@/modules/panel-app/hooks/use-account'
import { PASSWORD_MIN_LENGTH } from '@/modules/panel-app/lib/password'
import { cancelSocialSignUp, needsOnboarding, providerLabel, register, UNDERAGE_FIELD } from '../actions'
import { SocialLogin } from '../components/social-login'
import { useRedirectTarget } from '../hooks/use-redirect-target'
import './register.css'

/** The account screen of the sign-up. Also finishes a social login of a new e-mail. */
export default function Register() {
  const account = useAccount()
  const redirectTo = useRedirectTarget()
  const pendingSocial = useDb((state) => state.pendingSocialSignUp)
  if (account) return <Navigate to={!needsOnboarding(account) ? redirectTo : '/app/onboarding'} replace />
  return (
    <RegisterForm
      key={pendingSocial?.email ?? 'email'}
      pendingSocial={pendingSocial}
      redirectTo={redirectTo}
    />
  )
}

type Result = { error: string; field?: string } | null

function isoDate(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10)
}

const YEAR_MS = 365.25 * 24 * 60 * 60 * 1000

function RegisterForm({
  pendingSocial,
  redirectTo,
}: {
  pendingSocial: PendingSocialSignUp | null
  redirectTo: string
}) {
  const navigate = useNavigate()
  const { search } = useLocation()
  const [name, setName] = useState(pendingSocial?.name ?? '')
  const [email, setEmail] = useState('')
  // null follows the name until the member types a username.
  const [usernameInput, setUsernameInput] = useState<string | null>(null)
  const [password, setPassword] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [accepted, setAccepted] = useState(false)
  const [cancelling, startCancel] = useTransition()
  const username = usernameInput ?? slugify(name)

  const [result, submit, pending] = useActionState(async (): Promise<Result> => {
    try {
      await register({ name, email, username, password, birthDate, acceptedTerms: accepted })
      navigate(`/app/onboarding${search}`)
      return null
    } catch (e) {
      return { error: errorMessage(e), field: e instanceof MockError ? e.field : undefined }
    }
  }, null)

  function fillValid() {
    const id = newId()
    setName('Nova Pessoa')
    setEmail(`nova.${id}@he4rt.dev`)
    setUsernameInput(`nova-pessoa-${id}`)
    setPassword('senha-segura')
    setBirthDate('2000-05-20')
    setAccepted(true)
  }

  useDebugActions('Criar conta', [
    { label: 'Preencher dados válidos', run: fillValid },
    {
      label: 'Menor de 18 (erro esperado no campo)',
      run: () => {
        fillValid()
        setBirthDate(isoDate(Date.now() - 16 * YEAR_MS))
      },
    },
    {
      label: 'Sem aceitar os termos (erro esperado)',
      run: () => {
        fillValid()
        setAccepted(false)
      },
    },
    {
      label: 'Usuário já em uso (erro esperado)',
      run: () => {
        fillValid()
        setUsernameInput('ana-souza')
      },
    },
    {
      label: 'E-mail já cadastrado (erro esperado)',
      run: () => {
        fillValid()
        setEmail('carla@basement.dev')
      },
    },
  ])

  // Every refusal with a field shows under that field; the underage one belongs to the birth date.
  const errorField = result?.field === UNDERAGE_FIELD ? 'birthDate' : result?.field
  const errorFor = (field: string) => (errorField === field ? result?.error : undefined)
  const invalid = (field: string) => (errorField === field ? true : undefined)
  const describedBy = (field: string, hint?: string) =>
    [hint, errorField === field ? `${field}-error` : undefined].filter(Boolean).join(' ') || undefined
  const formError = result && !errorField ? result.error : undefined

  return (
    <div className="auth-form">
      <h1>Criar conta</h1>

      {pendingSocial ? (
        <Callout
          className="register__social"
          action={
            <Button
            type="button"
            variant="ghost"
            size="sm"
            loading={cancelling}
            onClick={() => startCancel(() => cancelSocialSignUp())}
          >
              Usar outro jeito
            </Button>
          }
        >
          Continuando com o {providerLabel(pendingSocial.provider)}. Faltam alguns dados.
        </Callout>
      ) : (
        <>
          <SocialLogin verb="Cadastrar" redirectTo={redirectTo} />
          <p className="auth-form__divider">ou com e-mail e senha</p>
        </>
      )}

      <form action={submit} className="auth-form">
        <div className="auth-form__field">
          <Label htmlFor="name">Nome</Label>
          <Input
            id="name"
            autoComplete="name"
            required
            value={name}
            aria-invalid={invalid('name')}
            aria-describedby={describedBy('name')}
            onChange={(e) => setName(e.target.value)}
          />
          <FieldError field="name">{errorFor('name')}</FieldError>
        </div>
        <div className="auth-form__field">
          <Label htmlFor="username">Usuário</Label>
          <Input
            id="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            value={username}
            aria-invalid={invalid('username')}
            aria-describedby={describedBy('username', 'username-hint')}
            onChange={(e) => setUsernameInput(e.target.value.toLowerCase())}
          />
          <p id="username-hint" className="auth-form__hint register__readonly" title={`/members/${username}`}>
            Link do perfil: /members/{username || '…'}
          </p>
          <FieldError field="username">{errorFor('username')}</FieldError>
        </div>
        <div className="auth-form__field">
          <Label htmlFor="email">E-mail</Label>
          {pendingSocial ? (
            <p id="email" className="register__readonly" title={pendingSocial.email}>
              {pendingSocial.email}
            </p>
          ) : (
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              aria-invalid={invalid('email')}
              aria-describedby={describedBy('email')}
              onChange={(e) => setEmail(e.target.value)}
            />
          )}
          <FieldError field="email">{errorFor('email')}</FieldError>
        </div>
        {!pendingSocial && (
          <div className="auth-form__field">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              required
              value={password}
              aria-invalid={invalid('password')}
              aria-describedby={describedBy('password', 'password-hint')}
              onChange={(e) => setPassword(e.target.value)}
            />
            <p id="password-hint" className="auth-form__hint">
              Pelo menos {PASSWORD_MIN_LENGTH} caracteres.
            </p>
            <FieldError field="password">{errorFor('password')}</FieldError>
          </div>
        )}
        <div className="auth-form__field">
          <Label htmlFor="birth-date">Data de nascimento</Label>
          <Input
            id="birth-date"
            type="date"
            autoComplete="bday"
            required
            value={birthDate}
            aria-invalid={invalid('birthDate')}
            aria-describedby={describedBy('birthDate')}
            onChange={(e) => setBirthDate(e.target.value)}
          />
          <FieldError field="birthDate">{errorFor('birthDate')}</FieldError>
        </div>
        <div className="auth-form__field">
          <div className="register__consent">
            <Checkbox
              id="usage-notice"
              checked={accepted}
              aria-invalid={invalid('acceptedTerms')}
              aria-describedby={describedBy('acceptedTerms')}
              onCheckedChange={(checked) => setAccepted(checked === true)}
            />
            <p>
              <Label htmlFor="usage-notice">Li e aceito</Label> os{' '}
              <Link to="/app/terms" target="_blank" rel="noopener">
                termos de uso
              </Link>{' '}
              e o{' '}
              <Link to="/app/usage-data" target="_blank" rel="noopener">
                aviso de coleta de dados de uso
              </Link>
              .
            </p>
          </div>
          <FieldError field="acceptedTerms">{errorFor('acceptedTerms')}</FieldError>
        </div>
        {/* Only a refusal without a field (a failed request) is said above the button. */}
        {formError && <FormMessage tone="error">{formError}</FormMessage>}
        <Button type="submit" loading={pending}>
          Criar conta
        </Button>
      </form>
      <p className="auth-form__footer">
        Já tem conta? <Link to={`/app/login${search}`}>Entrar</Link>
      </p>
    </div>
  )
}

/** The refusal of one field, right under it. Rendered only when there is one, so no empty line is left. */
function FieldError({ field, children }: { field: string; children?: string }) {
  if (!children) return null
  return (
    <FormMessage id={`${field}-error`} tone="error">
      {children}
    </FormMessage>
  )
}
