import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useFormErrors } from '@/shared/components/forms/useFormErrors'
import { ApiError } from '@/shared/services/api/client'
import { companySteps } from '../applicationFields'
import { sendRegistrationCode, timeLeft, verifyRegistration } from '../registration'

export const REGISTRATION_LABELS = [...companySteps.map((step) => step.label), 'Verify']
export const VERIFY_STEP_INDEX = companySteps.length

export function useRegistration(onExit: () => void) {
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
  const titleRef = useRef<HTMLHeadingElement>(null)
  const submittingRef = useRef(false)

  const isVerifying = step === VERIFY_STEP_INDEX
  const isLastDetails = step === VERIFY_STEP_INDEX - 1

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [step])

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
    submittingRef.current = true
    setError('')
    setNotice('')
    setBusy(true)

    try {
      if (isVerifying) {
        const result = await verifyRegistration(application, String(data.get('verification_code') ?? ''))
        setToken(result.payment_token)
        setApplication({ code: (application.code ?? '').toLowerCase() })
      } else {
        const fields = { ...application }
        data.forEach((value, key) => {
          fields[key] = String(value).trim()
        })
        if (isLastDetails) await deliver(fields)
        setApplication(fields)
      }
      setStep((prev) => prev + 1)
    } catch (cause) {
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
    token,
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
