import { useRef, type FormEvent } from 'react'
import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/shared/components/ui/alert'
import { Button } from '@/shared/components/ui/button'
import { useFormErrors } from '@/shared/components/forms/useFormErrors'
import { TextField } from '@/shared/components/forms/TextField'
import { ApiError } from '@/shared/services/api/client'
import { useAuth } from '../hooks/useAuth'

export function VerifyMfaPage() {
  const { pendingChallenge, verifyMfa, cancelChallenge, isBusy, message, setMessage, clearMessage } = useAuth()
  const validation = useFormErrors()
  const submittingRef = useRef(false)

  if (!pendingChallenge) return null

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isBusy || submittingRef.current) return
    validation.clear()
    clearMessage()

    const code = String(new FormData(event.currentTarget).get('code') ?? '').trim()
    submittingRef.current = true
    try {
      await verifyMfa(code)
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0
      const invalid = validation.capture(error)
      if (invalid.code) {
        setMessage('Check the highlighted fields.')
      } else if (status === 429) {
        setMessage('Too many attempts. Please wait before trying again.')
      } else if (status === 503) {
        setMessage('Authenticator unavailable. Contact your administrator.')
      } else {
        setMessage('Verification failed. Check the code or restart sign-in.')
      }
    } finally {
      submittingRef.current = false
    }
  }

  return (
    <section className="mx-auto my-auto w-full max-w-[26.5rem] space-y-5" aria-labelledby="mfa-title">
      <div className="space-y-2">
        <h1 id="mfa-title" className="text-3xl font-semibold tracking-tight text-foreground">
          Verify sign-in
        </h1>
        {pendingChallenge.setup_key && (
          <p className="text-sm leading-relaxed text-muted-foreground">
            Enter this setup key in your authenticator app using time-based codes.
            <code className="mt-2 block break-all rounded-lg bg-muted p-3 font-mono text-sm leading-relaxed text-foreground">
              {pendingChallenge.setup_key}
            </code>
          </p>
        )}
      </div>

      <form method="post" onSubmit={handleSubmit}>
        <fieldset disabled={isBusy} className="m-0 grid min-w-0 gap-5 border-0 p-0">
          <TextField
            error={validation.errors.code}
            id="code"
            name="code"
            label={pendingChallenge.setup_key ? 'Six-digit code' : 'Authenticator or recovery code'}
            type="text"
            autoComplete="one-time-code"
            maxLength={32}
            required
          />
          <Button
            type="submit"
            disabled={isBusy}
            className="h-12 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            {isBusy ? 'Verifying…' : 'Verify'}
          </Button>
        </fieldset>
      </form>

      {message && (
        <Alert variant="destructive" className="border-destructive/20 bg-(--alert-bg)">
          <AlertCircle aria-hidden="true" className="size-4" />
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      <button
        type="button"
        disabled={isBusy}
        onClick={() => {
          validation.clear()
          cancelChallenge()
        }}
        className="text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
      >
        Restart sign-in
      </button>
    </section>
  )
}
