import { useEffect, useRef, useState, type FormEvent } from 'react'
import { CompanyFields } from '@/features/tenants/CompanyFields'
import { sendRegistrationCode, verifyRegistration } from '@/features/tenants/registration'
import { TextField } from '@/shared/components/forms/TextField'
import { ApiError } from '@/shared/services/api/client'

type Step = 'details' | 'verify' | 'pending'

export function RegistrationPage({ back }: { back: () => void }) {
  const [step, setStep] = useState<Step>('details')
  const [application, setApplication] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => { title.current?.focus() }, [step])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      if (step === 'details') {
        const fields: Record<string, string> = {}
        data.forEach((value, key) => { fields[key] = String(value).trim() })
        await sendRegistrationCode(fields)
        setApplication(fields)
        setStep('verify')
      } else {
        await verifyRegistration(application, String(data.get('verification_code')))
        setStep('pending')
        setApplication({})
      }
    } catch (cause) {
      const status = cause instanceof ApiError ? cause.status : 0
      if (status === 429) setError('Too many requests. Wait before trying again.')
      else if (status === 400) setError(step === 'details'
        ? 'Check your company code, email addresses and time zone.'
        : 'Invalid or expired code. Check your email or request a new code.')
      else if (status === 409) setError('Check the administrator address and company code, then request a new code.')
      else if (status === 503 && step === 'details') setError('Verification email unavailable. Please try again later.')
      else setError('Registration could not be confirmed. Please try again later.')
    } finally {
      setBusy(false)
    }
  }

  return <section className="applications registration">
    <h1 ref={title} tabIndex={-1}>{step === 'details' ? 'Register your company'
      : step === 'verify' ? 'Verify your email' : 'Application pending'}</h1>
    {step === 'pending' ? <p role="status">
      Your application is awaiting billing validation and provider approval.
      New administrators will receive a setup link after activation.
    </p> : <>
      <form method="post" onSubmit={submit}>
        <div hidden={step !== 'details'}>
          <p>We’ll send a verification code to the initial administrator. Company access requires a validated plan and provider approval.</p>
          <fieldset disabled={busy || step !== 'details'}>
            <CompanyFields />
            <button className="primary">{busy ? 'Sending…' : 'Send verification code'}</button>
          </fieldset>
        </div>
        {step === 'verify' && <>
          <p>Enter the 12-character code sent to {application.admin_email}. It expires in 10 minutes.</p>
          <fieldset disabled={busy}>
            <TextField id="verification_code" name="verification_code" label="Verification code"
              autoComplete="one-time-code" pattern="[a-fA-F0-9]{12}" maxLength={12} required />
            <button className="primary">{busy ? 'Submitting…' : 'Submit application'}</button>
          </fieldset>
          <button className="text-action" type="button" disabled={busy} onClick={() => {
            setError('')
            setStep('details')
          }}>Edit details or request a new code</button>
        </>}
      </form>
      {error && <p role="alert">{error}</p>}
    </>}
    <button className="text-action" disabled={busy} onClick={back}>Back to sign in</button>
  </section>
}
