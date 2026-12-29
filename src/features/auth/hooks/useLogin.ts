import { useRef, type FormEvent } from 'react'
import { useFormErrors } from '@/shared/components/forms/useFormErrors'
import { ApiError } from '@/shared/services/api/client'
import { useAuth } from './useAuth'

export function useLogin() {
  const { signIn, isBusy, isLoading, message, setMessage, clearMessage } = useAuth()
  const validation = useFormErrors()
  const submittingRef = useRef(false)
  const disabled = isLoading || isBusy

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (disabled || submittingRef.current) return
    validation.clear()
    clearMessage()

    const fields = new FormData(event.currentTarget)
    const email = String(fields.get('email') ?? '').trim()
    const password = String(fields.get('password') ?? '')
    const enroll = fields.has('enroll')

    submittingRef.current = true
    try {
      await signIn({ email, password, enroll })
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0
      const invalid = validation.capture(error)
      if (invalid.email || invalid.password || invalid.code) {
        setMessage('Check the highlighted fields.')
      } else if (status === 429) {
        setMessage('Too many attempts. Please wait before trying again.')
      } else if (status === 503) {
        setMessage('Authenticator unavailable. Contact your administrator.')
      } else if (status === 401 || status === 400) {
        setMessage('Check your email and password.')
      } else {
        setMessage('Sign-in is unavailable. Please try again.')
      }
    } finally {
      submittingRef.current = false
    }
  }

  return {
    handleSubmit,
    errors: validation.errors,
    errorMessage: message,
    isBusy: disabled,
  }
}
