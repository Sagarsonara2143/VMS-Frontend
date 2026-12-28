import { CheckoutReturn, CustomerPortal } from '@/features/billing/CustomerPortal'
import { PlansPanel } from '@/features/billing/Billing'
import { CompanyApplications } from '@/features/tenants/CompanyApplications'
import { RolePanel } from '@/features/roles/RolePanel'
import { useTenant } from '@/features/tenants/context'
import { TenantProvider } from '@/features/tenants/TenantProvider'
import { CompanyPicker } from '@/features/tenants/CompanyPicker'
import { useEffect, useState, type FormEvent } from 'react'
import { onSessionExpired, profile, signIn, signOut, verifyFactor, type Challenge } from '@/features/auth/session'
import { Icon } from '@/shared/components/Icon'
import { useFormErrors } from '@/shared/components/forms/useFormErrors'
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
  useEffect(() => {
    const screen = register ? 'Register your company' : recovery ? 'Account recovery' : 'Sign in'
    document.title = 'VMS · ' + screen
  }, [register, recovery])
  if (location.hash === '#billing/return' || location.hash === '#billing/cancel') {
    return <CheckoutReturn canceled={location.hash === '#billing/cancel'} />
  }
  if (register) return <RegistrationPage back={() => { location.hash = '' }} />
  return recovery ? <RecoveryPage back={() => setRecovery(false)} />
    : <SignIn openRegistration={() => { location.hash = 'register' }} openRecovery={() => setRecovery(true)} />
}

function SelectedRoles() {
  const { selected } = useTenant()
  return selected ? <RolePanel key={selected.id} company={selected.id} /> : null
}

function SignIn({ openRecovery, openRegistration }: { openRecovery: () => void; openRegistration: () => void }) {
  const [plans, setPlans] = useState(false)
  const [onboarding, setOnboarding] = useState(false)
  const [pending, setPending] = useState<Challenge | null>(null)
  const [codes, setCodes] = useState<string[]>([])
  const [identity, setIdentity] = useState<Awaited<ReturnType<typeof profile>> | null>(null)
  const email = identity?.email
  const provider = identity?.can_manage_companies === true

  useEffect(() => {
    if (!provider) return
    document.title = 'VMS · Platform administration'
    return () => { document.title = 'VMS · Sign in' }
  }, [provider])
  const validation = useFormErrors()
  const [busy, setBusy] = useState(true)
  const [message, setMessage] = useState('')
  const [logoutFailed, setLogoutFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [offline, setOffline] = useState(false)

  useEffect(() => onSessionExpired(() => {
    setIdentity(null)
    setPlans(false)
    setOnboarding(false)
    setPending(null)
    setCodes([])
    setMessage('Your session has expired. Sign in again.')
  }), [])

  useEffect(() => {
    let active = true
    profile().then(
      (user) => { if (active) setIdentity(user) },
      (error: unknown) => {
        if (active && !(error instanceof ApiError && error.status === 401)) setOffline(true)
      },
    ).finally(() => { if (active) setBusy(false) })
    return () => { active = false }
  }, [attempt])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    validation.clear()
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
        else setIdentity(await profile())
        return
      }
      const user = await signIn({
        email: String(fields.get('email')).trim(),
        password: String(fields.get('password')),
        enroll: fields.has('enroll'),
      })
      if ('challenge' in user) setPending(user)
      else setIdentity(user)
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0
      const invalid = validation.capture(error)
      if (invalid.email || invalid.password || invalid.code) setMessage('Check the highlighted fields.')
      else if (status === 429) setMessage('Too many attempts. Please wait before trying again.')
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
    setPlans(false)
    setOnboarding(false)
    setIdentity(null)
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
        <TextField error={validation.errors.code} id="code" name="code" label={pending.setup_key ? 'Six-digit code' : 'Authenticator or recovery code'}
          type="text" autoComplete="one-time-code" maxLength={32} required />
        <button className="primary" type="submit">Verify</button>
      </fieldset>
    </form>
    {message && <p role="alert">{message}</p>}
    <button className="text-action" disabled={busy} onClick={() => {
      setPending(null)
      validation.clear()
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

  const billing = identity?.can_manage_billing === true
  if (email && provider) return <section className="platform">
    <aside className="platform-bar">
      <div className="wordmark"><img src="/vms.svg" width="36" height="36" alt="" />VMS</div>
      <nav aria-label="Platform">
        <small>Workspace</small>
        <button aria-current={!plans && !onboarding ? 'page' : undefined}
          onClick={() => { setPlans(false); setOnboarding(false) }}><Icon name="grid" />Applications</button>
        {billing && <button aria-current={plans ? 'page' : undefined}
          onClick={() => { setOnboarding(false); setPlans(true) }}><Icon name="card" />Plans and pricing</button>}
        <button aria-current={onboarding ? 'page' : undefined}
          onClick={() => { setPlans(false); setOnboarding(true) }}><Icon name="building" />My companies</button>
      </nav>
      <footer>
        <div className="account"><b>{email.slice(0, 1).toUpperCase()}</b><div>Platform admin<small>{email}</small></div></div>
        <button disabled={busy} onClick={logout}><Icon name="exit" />Sign out</button>
      </footer>
    </aside>
    <div className="workspace">
    <header>Platform administration <span>/</span> <strong>{plans ? 'Billing' : onboarding ? 'Memberships' : 'Applications'}</strong></header>
    <h1>{plans ? 'Plans and pricing' : onboarding ? 'My companies' : 'Company applications'}</h1>
    <p>{plans ? 'Configure subscription terms, trials and usage limits.' : onboarding
      ? 'Choose a company to manage its workspace.' : 'Review registrations, confirm billing and manage company access.'}</p>
    {plans ? <PlansPanel /> : onboarding ? <TenantProvider key={email}>
      <CompanyPicker review={() => setOnboarding(false)} />
      <SelectedRoles />
    </TenantProvider> : <CompanyApplications key={email} email={email} platform billing={billing} />}
    </div>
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
    {email && <p><CustomerPortal /></p>}
    {logoutFailed && <p role="alert">{message}</p>}
    <button className="primary" disabled={busy} onClick={logout}>Sign out</button>
  </section>

  return (
    <section className="sign-in" aria-labelledby="login-title">
      <h1 id="login-title">Welcome back</h1>
      <p>Sign in to your visitor management workspace.</p>
      <form method="post" onSubmit={submit}>
        <fieldset disabled={busy}>
          <TextField error={validation.errors.email} id="email" name="email" type="email" label="Email address" maxLength={254}
            placeholder="you@company.com" autoComplete="username" required />
          <TextField error={validation.errors.password} id="password" name="password" type="password" label="Password"
            placeholder="Enter your password" autoComplete="current-password" required
            labelAction={<button type="button" className="text-action" onClick={openRecovery}>Forgot password?</button>} />
          <label className="enroll"><input type="checkbox" name="enroll" /> Set up my authenticator for the first time</label>
          <button className="primary" type="submit">{busy ? 'Please wait…' : 'Sign in'} <Icon name="arrow" /></button>
        </fieldset>
      </form>
      {message && <p role="alert">{message}</p>}
      <div className="login-actions">
        New to VMS? <button className="text-action" disabled={busy} onClick={openRegistration}>Register your company</button>
      </div>
    </section>
  )
}
