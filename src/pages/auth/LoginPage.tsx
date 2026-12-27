import { CompanyApplications } from '@/features/tenants/CompanyApplications'
import { RolePanel } from '@/features/roles/RolePanel'
import { useTenant } from '@/features/tenants/context'
import { TenantProvider } from '@/features/tenants/TenantProvider'
import { CompanyPicker } from '@/features/tenants/CompanyPicker'
import { useEffect, useState, type FormEvent } from 'react'
import { profile, signIn, signOut, verifyFactor, type Challenge } from '@/features/auth/session'
import { TextField } from '@/shared/components/forms/TextField'
import { ApiError } from '@/shared/services/api/client'

import { getResetProof } from '@/features/auth/resetLink'
import { RegistrationPage } from './RegistrationPage'
import { RecoveryPage } from './RecoveryPage'

export function LoginPage() {
  const [recovery, setRecovery] = useState(Boolean(getResetProof()))
  const [register, setRegister] = useState(location.hash === '#register')
  useEffect(() => {
    const navigate = () => setRegister(location.hash === '#register')
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  if (register) return <RegistrationPage back={() => { location.hash = '' }} />
  return recovery ? <RecoveryPage back={() => setRecovery(false)} />
    : <SignIn openRegistration={() => { location.hash = 'register' }} openRecovery={() => setRecovery(true)} />
}

function SelectedRoles() {
  const { selected } = useTenant()
  return selected ? <RolePanel key={selected.id} company={selected.id} /> : null
}

function SignIn({ openRecovery, openRegistration }: { openRecovery: () => void; openRegistration: () => void }) {
  const [onboarding, setOnboarding] = useState(false)
  const [pending, setPending] = useState<Challenge | null>(null)
  const [codes, setCodes] = useState<string[]>([])
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(true)
  const [message, setMessage] = useState('')
  const [logoutFailed, setLogoutFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    let active = true
    profile().then(
      (user) => { if (active) setEmail(user.email) },
      (error: unknown) => {
        if (active && !(error instanceof ApiError && error.status === 401)) setOffline(true)
      },
    ).finally(() => { if (active) setBusy(false) })
    return () => { active = false }
  }, [attempt])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const fields = new FormData(form)
    setBusy(true)
    setMessage('')
    try {
      if (pending) {
        const backup = await verifyFactor(pending.challenge, String(fields.get('code')).trim())
        setPending(null)
        if (backup.length) setCodes(backup)
        else setEmail((await profile()).email)
        return
      }
      const user = await signIn({
        email: String(fields.get('email')).trim(),
        password: String(fields.get('password')),
        enroll: fields.has('enroll'),
      })
      if ('challenge' in user) setPending(user)
      else setEmail(user.email)
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0
      if (status === 429) setMessage('Too many attempts. Please wait before trying again.')
      else if (status === 503) setMessage('Authenticator unavailable. Contact your administrator.')
      else if (pending) setMessage('Verification failed. Check the code or restart sign-in.')
      else if (status === 401 || status === 400) setMessage('Check your email and password.')
      else setMessage('Sign-in is unavailable. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function logout() {
    setBusy(true)
    setOnboarding(false)
    setEmail('')
    setLogoutFailed(true)
    try {
      await signOut()
      setLogoutFailed(false)
    } catch {
      setMessage('Sign-out could not be confirmed. Retry before leaving this device.')
    } finally {
      setBusy(false)
    }
  }

  if (codes.length) return <section>
    <h1>Save recovery codes</h1>
    <p>Store these privately. Each works once and this list will not appear again.</p>
    <ul className="backup-codes">{codes.map(code => <li key={code}>{code}</li>)}</ul>
    <button className="primary" onClick={() => {
      setCodes([])
      setBusy(true)
      setAttempt(previous => previous + 1)
    }}>I saved my codes</button>
  </section>

  if (pending) return <section>
    <h1>Verify sign-in</h1>
    {pending.setup_key && <p>Enter this setup key in your authenticator app using time-based codes.
      <code className="setup-key">{pending.setup_key}</code></p>}
    <form method="post" onSubmit={submit}>
      <fieldset disabled={busy}>
        <TextField id="code" name="code" label={pending.setup_key ? 'Six-digit code' : 'Authenticator or recovery code'}
          type="text" autoComplete="one-time-code" maxLength={32} required />
        <button className="primary" type="submit">Verify</button>
      </fieldset>
    </form>
    {message && <p role="alert">{message}</p>}
    <button className="text-action" disabled={busy} onClick={() => {
      setPending(null)
      setMessage('')
    }}>Restart sign-in</button>
  </section>

  if (offline) return <section>
    <h1>Session unavailable</h1>
    <p>Check your connection and retry.</p>
    <button className="primary" onClick={() => {
      setOffline(false)
      setBusy(true)
      setAttempt(attempt + 1)
    }}>Retry session</button>
  </section>

  if (email || logoutFailed) return <section>
    <h1>{email ? 'Signed in' : 'Sign out'}</h1>
    {email && <p>{email}</p>}
    {email && <button className="text-action" onClick={() => setOnboarding(!onboarding)}>
      {onboarding ? 'Back to companies' : 'Company applications'}
    </button>}
    {email && onboarding && <CompanyApplications key={email} email={email} />}
    {email && !onboarding && <TenantProvider key={email}>
      <CompanyPicker />
      <SelectedRoles />
    </TenantProvider>}
    {logoutFailed && <p role="alert">{message}</p>}
    <button className="primary" disabled={busy} onClick={logout}>Sign out</button>
  </section>

  return (
    <section aria-labelledby="login-title">
      <h1 id="login-title">Sign in</h1>
      <p>Use the email linked to your VMS account.</p>
      <form method="post" onSubmit={submit}>
        <fieldset disabled={busy}>
          <TextField id="email" name="email" type="email" label="Email address" maxLength={254}
            autoComplete="username" required />
          <TextField id="password" name="password" type="password" label="Password"
            autoComplete="current-password" required />
          <label><input type="checkbox" name="enroll" /> Set up an authenticator for the first time</label>
          <button className="primary" type="submit">{busy ? 'Please wait…' : 'Sign in'}</button>
        </fieldset>
      </form>
      <div className="login-actions">
        <button className="text-action" disabled={busy} onClick={openRecovery}>Forgot password?</button>
        <button className="text-action" disabled={busy} onClick={openRegistration}>Register your company</button>
      </div>
      {message && <p role="alert">{message}</p>}
    </section>
  )
}
