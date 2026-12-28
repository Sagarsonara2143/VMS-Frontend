import { useState, type FormEvent } from 'react'
import { forgotPassword, resetPassword } from '@/features/auth/session'
import { ApiError } from '@/shared/services/api/client'
import { clearResetProof, getResetProof } from '@/features/auth/resetLink'
import { useFormErrors } from '@/shared/components/forms/useFormErrors'
import { TextField } from '@/shared/components/forms/TextField'

export function RecoveryPage({ back }: { back: () => void }) {
  const resetProof = getResetProof()
  const validation = useFormErrors()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    validation.clear()
    const fields = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      if (resetProof) {
        const next = String(fields.get('new_password'))
        if (next !== fields.get('confirm')) {
          setError('Passwords must match.')
          return
        }
        await resetPassword(resetProof, next)
        clearResetProof()
        setDone(resetProof.invitation ? 'Account ready. Sign in with your new password.' : 'Password changed. Sign in with your new password.')
      } else {
        await forgotPassword(String(fields.get('email')).trim())
        setDone('If the account is eligible, check your inbox for a reset link.')
      }
    } catch (reason) {
      const status = reason instanceof ApiError ? reason.status : 0
      const invalid = validation.capture(reason)
      if (invalid.email || invalid.new_password) setError('Check the highlighted fields.')
      else if (status === 429) setError('Too many attempts. Try again later.')
      else if (status === 400 && resetProof) setError('Choose a stronger password or request a fresh link.')
      else setError('Unable to process your request. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return <section>
    <h1>{resetProof?.invitation ? 'Set up your account' : 'Password recovery'}</h1>
    {done ? <p role="status">{done}</p> : <form method="post" onSubmit={submit}>
      <fieldset disabled={busy}>
        {resetProof ? <>
          <TextField error={validation.errors.new_password} id="new_password" name="new_password" label="New password" type="password"
            autoComplete="new-password" minLength={8} maxLength={1024} required />
          <TextField id="confirm" name="confirm" label="Confirm password" type="password"
            autoComplete="new-password" required />
        </> : <TextField error={validation.errors.email} id="email" name="email" label="Email address" type="email"
          autoComplete="email" required maxLength={254} />}
        <button className="primary" type="submit">{resetProof?.invitation ? 'Accept invitation' : resetProof ? 'Change password' : 'Send reset link'}</button>
      </fieldset>
    </form>}
    {error && <p role="alert">{error}</p>}
    <button className="text-action" disabled={busy} onClick={() => {
      clearResetProof()
      back()
    }}>Back to sign in</button>
  </section>
}
