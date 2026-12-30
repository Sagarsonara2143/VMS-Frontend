import { useEffect, useRef, useState } from 'react'
import { ApiError, validationMessage } from '@/shared/services/api/client'

export function errorText(error: unknown) {
  if (error instanceof ApiError && error.status === 403) return 'Billing access denied.'
  if (error instanceof ApiError && error.status === 409) return 'This code or subscription is already in use. Refresh to check the current terms.'
  return validationMessage(error) || 'Billing is unavailable. Refresh before retrying.'
}

export function useBillingAction() {
  const request = useRef<AbortController | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => () => request.current?.abort(), [])
  async function run(operation: (signal: AbortSignal) => Promise<void>) {
    if (request.current) return
    const controller = new AbortController()
    request.current = controller
    setBusy(true)
    setError('')
    try {
      await operation(controller.signal)
    } catch (cause) {
      if (!controller.signal.aborted) setError(errorText(cause))
    } finally {
      request.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
  }
  return { busy, error, run, clearError: () => setError('') }
}
