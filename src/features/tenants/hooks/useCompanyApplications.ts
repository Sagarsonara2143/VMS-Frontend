import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ApiError, validationMessage } from '@/shared/services/api/client'
import { decide, listApplications } from '../applications'
import type {
  ApplicationPage,
  ApplicationQuery,
  Decision,
  StatusFilter,
} from '../types/application.types'

export function useCompanyApplications(platform: boolean) {
  const [reviewId, setReviewId] = useState('')
  const [page, setPage] = useState<ApplicationPage | null>(null)
  const [query, setQuery] = useState<ApplicationQuery>({ number: 1, search: '', status: '', sort: 'recent' })
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState('')
  const writeRef = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    listApplications(query.number, query.search, controller.signal, query.status, query.sort).then(
      (result) => {
        if (controller.signal.aborted) return
        if (platform && !result.can_manage) {
          setFailed('Platform access changed. Sign in again.')
        } else {
          setPage(result)
        }
      },
      (error) => {
        if (controller.signal.aborted) return
        const reference =
          error instanceof ApiError && error.requestId ? ' Reference ' + error.requestId : ''
        setFailed(
          (error instanceof ApiError && error.status === 503
            ? 'The directory service is unavailable. Check the database setup or retry.'
            : 'We couldn’t load your applications. Check your connection and retry.') + reference,
        )
      },
    )
    return () => {
      controller.abort()
      writeRef.current?.abort()
    }
  }, [query, platform])

  function load(number: number, search = query.search, status: StatusFilter = query.status, sort = query.sort) {
    if (busy) return
    setPage(null)
    setFailed('')
    setMessage('')
    setReviewId('')
    setQuery({ number, search, status, sort })
  }

  function toggleReview(id: string) {
    setReviewId((current) => (current === id ? '' : id))
  }

  async function submitDecision(
    event: FormEvent<HTMLFormElement>,
    target: { id: string; action: Decision },
  ) {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    const controller = new AbortController()
    writeRef.current = controller
    setBusy(true)
    setMessage('')
    try {
      const row = await decide(
        target.id,
        target.action,
        String(data.get('reason') ?? '').trim(),
        controller.signal,
      )
      if (controller.signal.aborted) return
      setPage(null)
      setFailed('')
      setReviewId('')
      setQuery((prev) => ({ ...prev, number: 1 }))
      setMessage(`${row.name} · ${row.status}`)
    } catch (error) {
      if (controller.signal.aborted) return
      const status = error instanceof ApiError ? error.status : 0
      if (status === 403 || status === 401) {
        setPage(null)
        setFailed('Access changed. Sign in again.')
      }
      setMessage(
        validationMessage(error) ||
          (status === 409
            ? 'Check the plan, administrator and current status.'
            : status === 400
              ? 'Check all fields, including the company code and time zone.'
              : status === 429
                ? 'Too many requests. Try again later.'
                : 'Change not confirmed. Refresh before retrying.'),
      )
    } finally {
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  return {
    page,
    query,
    reviewId,
    message,
    busy,
    failed,
    isLoading: !page && !failed,
    load,
    toggleReview,
    submitDecision,
  }
}
