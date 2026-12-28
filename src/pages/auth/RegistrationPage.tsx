import { useEffect, useRef, useState, type FormEvent } from 'react'
import { CompanyFields } from '@/features/tenants/CompanyFields'
import { companySteps } from '@/features/tenants/applicationFields'
import { sendRegistrationCode, verifyRegistration } from '@/features/tenants/registration'
import { Icon } from '@/shared/components/Icon'
import { useFormErrors } from '@/shared/components/forms/useFormErrors'
import { TextField } from '@/shared/components/forms/TextField'
import { ApiError } from '@/shared/services/api/client'

const labels = [...companySteps.map(step => step.label), 'Verify']
const verifyStep = companySteps.length

export function RegistrationPage({ back }: { back: () => void }) {
  const [step, setStep] = useState(0)
  const [application, setApplication] = useState<Record<string, string>>({})
  const validation = useFormErrors()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const title = useRef<HTMLHeadingElement>(null)
  const verifying = step === verifyStep
  const lastDetails = step === verifyStep - 1

  useEffect(() => {
    title.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [step])

  function goBack() {
    setError('')
    validation.clear()
    if (step === 0) back()
    else setStep(step - 1)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    validation.clear()
    if (busy) return
    const data = new FormData(event.currentTarget)
    setError('')
    setBusy(true)
    try {
      if (verifying) {
        await verifyRegistration(application, String(data.get('verification_code')))
        setApplication({})
      } else {
        const fields = { ...application }
        data.forEach((value, key) => { fields[key] = String(value).trim() })
        if (lastDetails) await sendRegistrationCode(fields)
        setApplication(fields)
      }
      setStep(step + 1)
    } catch (cause) {
      const status = cause instanceof ApiError ? cause.status : 0
      const invalid = validation.capture(cause)
      const invalidStep = companySteps.findIndex(group => group.names.some(name => invalid[name]))
      if (invalidStep >= 0) {
        setStep(invalidStep)
        setError('Check the highlighted fields before continuing.')
      } else if (status === 429) setError('Too many requests. Wait before trying again.')
      else if (status === 400) setError(verifying
        ? 'Invalid or expired code. Check your email or request a new code.'
        : 'Check your company code, email addresses and time zone.')
      else if (status === 409) setError('Check the administrator address and company code, then request a new code.')
      else if (status === 503 && !verifying) setError('Verification email unavailable. Please try again later.')
      else setError('Registration could not be confirmed. Please try again later.')
    } finally {
      setBusy(false)
    }
  }

  if (step > verifyStep) return <section>
    <h1 ref={title} tabIndex={-1}>Application pending</h1>
    <p role="status">Your application is awaiting billing validation and provider approval.
      New administrators will receive a setup link after activation.</p>
    <button className="text-action" onClick={back}>Back to sign in</button>
  </section>

  return <section className="registration">
    <ol className="steps" aria-label="Registration progress">
      {labels.map((label, index) => <li key={label} aria-current={step === index ? 'step' : undefined}
        className={index < step ? 'complete' : undefined}>
        <span>{index < step ? <Icon name="check" /> : index + 1}</span>{label}
      </li>)}
    </ol>
    <h1 ref={title} tabIndex={-1}>{verifying ? 'Verify your email' : companySteps[step].title}</h1>
    <p>{verifying ? 'Enter the 12-character code sent to ' + application.admin_email + '. It expires in 10 minutes.'
      : companySteps[step].hint}</p>
    <form method="post" onSubmit={submit}>
      {companySteps.map(({ label, names }, index) =>
        <div key={label} hidden={step !== index}>
          <fieldset aria-label={label} disabled={busy || step !== index}>
            <CompanyFields errors={validation.errors} names={names} />
          </fieldset>
        </div>)}
      {verifying && <fieldset disabled={busy}>
        <TextField error={validation.errors.verification_code} id="verification_code" name="verification_code" label="Verification code"
          autoComplete="one-time-code" pattern="[a-fA-F0-9]{12}" maxLength={12} required />
      </fieldset>}
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={busy} type="submit">
        {busy ? 'Please wait…' : verifying ? 'Submit application' : lastDetails ? 'Send verification code' : 'Continue'}
        <Icon name="arrow" />
      </button>
    </form>
    <button className="text-action previous" disabled={busy} onClick={goBack}>
      <Icon name="back" />{verifying ? 'Edit details or request a new code' : step ? 'Previous step' : 'Back to sign in'}
    </button>
  </section>
}
