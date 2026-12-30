import { useState, type FormEvent } from 'react'
import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/shared/components/ui/alert'
import { Button } from '@/shared/components/ui/button'
import { TextField } from '@/shared/components/forms/TextField'
import { useFormErrors } from '@/shared/components/forms/useFormErrors'
import { ApiError } from '@/shared/services/api/client'
import { clearResetProof, getResetProof } from '../resetLink'
import { forgotPassword, resetPassword } from '../session'

export function RecoveryPage({ back }: { back: () => void }) {
  const resetProof = getResetProof()
  const validation = useFormErrors()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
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
        setDone(
          resetProof.invitation
            ? 'Account ready. Sign in with your new password.'
            : 'Password changed. Sign in with your new password.',
        )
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

  return (
    <section className="mx-auto my-auto w-full max-w-[26.5rem] space-y-5">
      <h1 className="text-3xl font-semibold tracking-tight text-foreground">
        {resetProof?.invitation ? 'Set up your account' : 'Password recovery'}
      </h1>
      {done ? (
        <p role="status" className="text-sm leading-relaxed text-muted-foreground">
          {done}
        </p>
      ) : (
        <form method="post" onSubmit={submit}>
          <fieldset disabled={busy} className="m-0 grid min-w-0 gap-5 border-0 p-0">
            {resetProof ? (
              <>
                <TextField
                  error={validation.errors.new_password}
                  id="new_password"
                  name="new_password"
                  label="New password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={1024}
                  required
                />
                <TextField
                  id="confirm"
                  name="confirm"
                  label="Confirm password"
                  type="password"
                  autoComplete="new-password"
                  required
                />
              </>
            ) : (
              <TextField
                error={validation.errors.email}
                id="email"
                name="email"
                label="Email address"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
              />
            )}
            <Button
              type="submit"
              disabled={busy}
              className="h-12 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              {resetProof?.invitation ? 'Accept invitation' : resetProof ? 'Change password' : 'Send reset link'}
            </Button>
          </fieldset>
        </form>
      )}
      {error && (
        <Alert variant="destructive" className="border-destructive/20 bg-(--alert-bg)">
          <AlertCircle aria-hidden="true" className="size-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          clearResetProof()
          back()
        }}
        className="text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
      >
        Back to sign in
      </button>
    </section>
  )
}
