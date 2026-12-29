import { ResumePayment } from '@/features/tenants/ResumePayment'
import { ChoosePlan } from '@/features/billing/ChoosePlan'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { CompanyFields } from '@/features/tenants/CompanyFields'
import { companySteps } from '@/features/tenants/applicationFields'
import { checkCompanyCode, sendRegistrationCode, timeLeft, verifyRegistration } from '@/features/tenants/registration'
import { Icon } from '@/shared/components/Icon'
import { useFormErrors } from '@/shared/components/forms/useFormErrors'
import { TextField } from '@/shared/components/forms/TextField'
import { ApiError } from '@/shared/services/api/client'

const labels = [...companySteps.map(step => step.label), 'Verify']
const verifyStep = companySteps.length

export function RegistrationPage({ back }: { back: () => void }) {
  const focusCode = useRef(false)
  const timer = useRef<number | undefined>(undefined)
  const pending = useRef<{ code: string; check: ReturnType<typeof checkCompanyCode> } | null>(null)
  const [taken, setTaken] = useState('')
  const [token, setToken] = useState('')
  const [step, setStep] = useState(0)
  const [application, setApplication] = useState<Record<string, string>>({})
  const validation = useFormErrors()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [expiresAt, setExpiresAt] = useState(0)
  const [resendAt, setResendAt] = useState(0)
  const [now, setNow] = useState(Date.now)
  const [resending, setResending] = useState(false)
  const [notice, setNotice] = useState('')
  const title = useRef<HTMLHeadingElement>(null)
  const verifying = step === verifyStep
  const lastDetails = step === verifyStep - 1

  useEffect(() => {
    title.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [step])

  useEffect(() => () => {
    window.clearTimeout(timer.current)
    pending.current = null
  }, [])

  useEffect(() => {
    if (focusCode.current && step === 0 && !busy && !resending) {
      focusCode.current = false
      document.getElementById('code')?.focus()
    }
  }, [step, validation.errors.code, busy, resending])

  function codeChanged(value: string) {
    const code = value.trim()
    window.clearTimeout(timer.current)
    pending.current = null
    setTaken('')
    setError('')
    validation.clear()
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(code)) return
    timer.current = window.setTimeout(async () => {
      const check = checkCompanyCode(code)
      pending.current = { code, check }
      try {
        await check
      } catch (cause) {
        if (pending.current?.check === check && cause instanceof ApiError && cause.code === 'company_code_taken') {
          setTaken(code)
          validation.capture(cause)
        }
      } finally {
        if (pending.current?.check === check) pending.current = null
      }
    }, 450)
  }

  function showDuplicate(cause: unknown, code: string) {
    if (!(cause instanceof ApiError) || cause.code !== 'company_code_taken') return false
    focusCode.current = true
    validation.capture(cause)
    setTaken(code)
    setStep(0)
    return true
  }

  const expiry = timeLeft(expiresAt, now)
  const cooldown = timeLeft(resendAt, now)
  const ticking = verifying && (expiry.seconds > 0 || cooldown.seconds > 0)

  useEffect(() => {
    if (!ticking) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [ticking])

  async function deliver(fields: Record<string, string>) {
    const delivery = await sendRegistrationCode(fields)
    const received = Date.now()
    setNow(received)
    setExpiresAt(received + delivery.expires_in * 1000)
    setResendAt(received + delivery.resend_after * 1000)
  }

  async function resend() {
    if (busy || resending || cooldown.seconds) return
    setResending(true)
    validation.clear()
    setError('')
    setNotice('')
    try {
      await deliver(application)
      setNotice('A new code was sent. Use the latest email.')
    } catch (cause) {
      if (showDuplicate(cause, application.code)) return
      if (cause instanceof ApiError && cause.status === 429) {
        const received = Date.now()
        setNow(received)
        if (cause.retryAfter) setResendAt(received + cause.retryAfter * 1000)
        setError('Please wait before requesting another code.')
      } else {
        setError('We could not confirm delivery. Check your inbox before trying again.')
      }
    } finally {
      setResending(false)
    }
  }

  function goBack() {
    setNotice('')
    setError('')
    validation.clear()
    if (step === 0) back()
    else setStep(step - 1)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    validation.clear()
    if (busy || resending || (verifying && !expiry.seconds)) return
    const data = new FormData(event.currentTarget)
    setError('')
    setNotice('')
    setBusy(true)
    try {
      if (verifying) {
        const result = await verifyRegistration(application, String(data.get('verification_code')))
        setToken(result.payment_token)
        setApplication({ code: application.code.toLowerCase() })
      } else {
        const fields = { ...application }
        data.forEach((value, key) => { fields[key] = String(value).trim() })
        if (step === 0) {
          window.clearTimeout(timer.current)
          const current = pending.current
          pending.current = null
          await (current?.code === fields.code ? current.check : checkCompanyCode(fields.code))
          setTaken('')
        }
        if (lastDetails) await deliver(fields)
        setApplication(fields)
      }
      setStep(step + 1)
    } catch (cause) {
      if (showDuplicate(cause, step === 0 ? String(data.get('code')).trim() : application.code)) return
      const status = cause instanceof ApiError ? cause.status : 0
      const invalid = validation.capture(cause)
      const invalidStep = companySteps.findIndex(group => group.names.some(name => invalid[name]))
      if (invalidStep >= 0) {
        setStep(invalidStep)
        setError('Check the highlighted fields before continuing.')
      } else if (status === 429) {
        const wait = cause instanceof ApiError && cause.retryAfter
        setError(wait ? 'Please try again in ' + wait + ' seconds.' : 'Too many requests. Wait before trying again.')
      } else if (invalid.verification_code) return
      else if (status === 400) setError(verifying
        ? 'Invalid or expired code. Check your email or request a new code.'
        : 'Check your company code, email addresses and time zone.')
      else if (status === 409) setError('This administrator email cannot be used for a new company. Sign in or resume a pending payment.')
      else if (step === 0) setError('We couldn’t check the company code. Try again before continuing.')
      else if (status === 503 && !verifying) setError('Verification email unavailable. Please try again later.')
      else setError('Registration could not be confirmed. Please try again later.')
    } finally {
      setBusy(false)
    }
  }

  if (token) return <ChoosePlan token={token} />

  return <section className="registration">
    <ol className="steps" aria-label="Registration progress">
      {labels.map((label, index) => <li key={label} aria-current={step === index ? 'step' : undefined}
        className={index < step ? 'complete' : undefined}>
        <span>{index < step ? <Icon name="check" /> : index + 1}</span>{label}
      </li>)}
    </ol>
    <h1 ref={title} tabIndex={-1}>{verifying ? 'Verify your email' : companySteps[step].title}</h1>
    <p>{verifying ? 'Enter the 12-character code sent to ' + application.admin_email + '.'
      : companySteps[step].hint}</p>
    <form method="post" onSubmit={submit}>
      {companySteps.map(({ label, names }, index) =>
        <div key={label} hidden={step !== index}>
          <fieldset aria-label={label} disabled={busy || step !== index}>
            <CompanyFields onCodeChange={codeChanged} errors={validation.errors} names={names} />
          </fieldset>
        </div>)}
      {verifying && <>
        <fieldset disabled={busy || resending || !expiry.seconds}>
          <TextField key={expiresAt} error={validation.errors.verification_code}
            id="verification_code" name="verification_code" label="Verification code"
            autoComplete="one-time-code" spellCheck={false} pattern="[a-fA-F0-9]{12}" maxLength={12} required />
        </fieldset>
        <div className="verification-actions">
          {expiry.seconds > 0
            ? <span role="timer">Expires in {expiry.label}</span>
            : <span role="status">Code expired. Request a new one.</span>}
          <button type="button" className="text-action" disabled={busy || resending || cooldown.seconds > 0}
            onClick={resend}>
            {resending ? 'Sending…' : cooldown.seconds ? 'Resend in ' + cooldown.label : 'Resend code'}
          </button>
        </div>
        {notice && <p role="status">{notice}</p>}
      </>}
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={busy || resending || (verifying && !expiry.seconds)} type="submit">
        {busy ? 'Please wait…' : verifying ? 'Continue to plans' : lastDetails ? 'Send verification code' : 'Continue'}
        <Icon name="arrow" />
      </button>
    </form>
    {step === 0 && taken && <ResumePayment code={taken} />}
    <button className="text-action previous" disabled={busy || resending} onClick={goBack}>
      <Icon name="back" />{verifying ? 'Edit contact details' : step ? 'Previous step' : 'Back to sign in'}
    </button>
  </section>
}
