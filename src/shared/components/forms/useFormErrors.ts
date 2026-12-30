import { useState } from 'react'
import { ApiError } from '../../services/api/errors'

export function useFormErrors() {
  const [errors, setErrors] = useState<Record<string, string>>({})
  function capture(error: unknown) {
    const entries = error instanceof ApiError ? Object.entries(error.errors) : []
    const fields = Object.fromEntries(entries.map(([key, messages]) =>
      [key.replace(/^application\./, ''), messages.join(' ')]))
    setErrors(fields)
    return fields
  }
  return { errors, setErrors, capture, clear: () => setErrors({}) }
}
