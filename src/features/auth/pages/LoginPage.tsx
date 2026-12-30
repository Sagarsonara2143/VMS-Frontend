import { LoginForm } from '../components/LoginForm'

type LoginPageProps = {
  onForgotPassword?: () => void
  onRegister?: () => void
}

export function LoginPage({ onForgotPassword, onRegister }: LoginPageProps) {
  return (
    <section
      className="mx-auto my-auto w-full max-w-[26.5rem] space-y-6"
      aria-labelledby="login-title"
    >
      <div className="space-y-2">
        <h1
          id="login-title"
          className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
        >
          Welcome back
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Sign in to your visitor management workspace.
        </p>
      </div>

      <LoginForm onForgotPassword={onForgotPassword} onRegister={onRegister} />
    </section>
  )
}
