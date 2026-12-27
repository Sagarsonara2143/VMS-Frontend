import { useEffect, useState, type FormEvent } from 'react'
import { profile, signIn, signOut } from '@/features/auth/session'
import { TextField } from '@/shared/components/forms/TextField'
import { ApiError } from '@/shared/services/api/client'

export function LoginPage() {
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
      const user = await signIn({
        email: String(fields.get('email')).trim(),
        password: String(fields.get('password')),
      })
      setEmail(user.email)
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0
      if (status === 429) setMessage('Too many attempts. Please wait before trying again.')
      else if (status === 401 || status === 400) setMessage('Check your email and password.')
      else setMessage('Sign-in is unavailable. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function logout() {
    setBusy(true)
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
          <button className="primary" type="submit">{busy ? 'Please wait…' : 'Sign in'}</button>
        </fieldset>
      </form>
      {message && <p role="alert">{message}</p>}
    </section>
  )
}
