import { validateRegistrationStep } from '@/shared/validation/registration.validation'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useFormErrors } from '@/shared/components/forms/useFormErrors'
import { ApiError } from '@/shared/services/api/client'
import { fields, companySteps } from '@/features/tenants/applicationFields'
import { checkCompanyCode, sendRegistrationCode, timeLeft, verifyRegistration } from '@/features/tenants/registration'

export const REGISTRATION_LABELS = [...companySteps.map((step) => step.label), 'Verify']
export const VERIFY_STEP_INDEX = companySteps.length

export function useRegistration(onExit: () => void) {
  const focusCode = useRef(false)
  const timer = useRef<number | undefined>(undefined)
  const pending = useRef<{ code: string; check: ReturnType<typeof checkCompanyCode> } | null>(null)
  const [taken, setTaken] = useState('')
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
  const titleRef = useRef<HTMLHeadingElement>(null)
  const submittingRef = useRef(false)

  const isVerifying = step === VERIFY_STEP_INDEX
  const isLastDetails = step === VERIFY_STEP_INDEX - 1

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true })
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
  const ticking = isVerifying && (expiry.seconds > 0 || cooldown.seconds > 0)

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

  async function handleResend() {
    if (busy || resending || cooldown.seconds > 0) return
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

  function handleBack() {
    setNotice('')
    setError('')
    validation.clear()
    if (step === 0) onExit()
    else setStep((prev) => prev - 1)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || resending || submittingRef.current || (isVerifying && !expiry.seconds)) return
    validation.clear()

    const data = new FormData(event.currentTarget)
    const fieldErrors = validateRegistrationStep(data,
      isVerifying ? ['verification_code'] : companySteps[step].names,
      Object.fromEntries(fields.map(([key, , max]) => [key, max])))
    if (Object.keys(fieldErrors).length) {
      validation.setErrors(fieldErrors)
      document.getElementsByName(Object.keys(fieldErrors)[0])[0]?.focus()
      return
    }
    submittingRef.current = true
    setError('')
    setNotice('')
    setBusy(true)

    try {
      if (isVerifying) {
        await verifyRegistration(application, String(data.get('verification_code') ?? ''))
        setApplication({ admin_email: application.admin_email })
      } else {
        const fields = { ...application }
        data.forEach((value, key) => {
          fields[key] = String(value).trim()
        })
        if (step === 0) {
          window.clearTimeout(timer.current)
          const current = pending.current
          pending.current = null
          await (current?.code === fields.code ? current.check : checkCompanyCode(fields.code))
          setTaken('')
        }
        if (isLastDetails) await deliver(fields)
        setApplication(fields)
      }
      setStep((prev) => prev + 1)
    } catch (cause) {
      if (showDuplicate(cause, step === 0 ? String(data.get('code')).trim() : application.code)) return
      const status = cause instanceof ApiError ? cause.status : 0
      const invalid = validation.capture(cause)
      const invalidStep = companySteps.findIndex((group) => group.names.some((name) => invalid[name]))
      if (invalidStep >= 0) {
        setStep(invalidStep)
        setError('Check the highlighted fields before continuing.')
      } else if (status === 429) {
        const wait = cause instanceof ApiError && cause.retryAfter
        setError(wait ? 'Please try again in ' + wait + ' seconds.' : 'Too many requests. Wait before trying again.')
      } else if (invalid.verification_code) {
        return
      } else if (status === 400) {
        setError(
          isVerifying
            ? 'Invalid or expired code. Check your email or request a new code.'
            : 'Check your company code, email addresses and time zone.',
        )
      } else if (status === 409) {
        setError('This email or company code is already registered. Resume payment from your email or sign in.')
      } else if (status === 503 && !isVerifying) {
        setError('Verification email unavailable. Please try again later.')
      } else {
        setError('Registration could not be confirmed. Please try again later.')
      }
    } finally {
      submittingRef.current = false
      setBusy(false)
    }
  }

  return {
    codeChanged,
    taken,
    isVerified: step > VERIFY_STEP_INDEX,
    step,
    application,
    errors: validation.errors,
    busy,
    resending,
    error,
    notice,
    expiresAt,
    expiry,
    cooldown,
    isVerifying,
    isLastDetails,
    titleRef,
    handleSubmit,
    handleResend,
    handleBack,
  }
}
