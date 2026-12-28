import { SubscriptionPanel } from '@/features/billing/Billing'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ApiError, validationMessage } from '@/shared/services/api/client'
import { TextField } from '@/shared/components/forms/TextField'
import { actionFor, apply, decide, listApplications, statuses, type StatusFilter, type Decision } from './applications'

import { CompanyFields } from './CompanyFields'
import { fields } from './applicationFields'

const labels = { activate: 'Approve and activate', suspend: 'Suspend', reactivate: 'Reactivate' }

export function CompanyApplications({ email, platform = false, billing = false }: { email: string; platform?: boolean; billing?: boolean }) {
  const [review, setReview] = useState('')
  const [page, setPage] = useState<Awaited<ReturnType<typeof listApplications>> | null>(null)
  const [query, setQuery] = useState({ number: 1, search: '', status: '' as StatusFilter })
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const write = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    listApplications(query.number, query.search, controller.signal, query.status).then(
      result => {
        if (controller.signal.aborted) return
        if (platform && !result.can_manage) {
          setFailed(true)
          setMessage('Platform access changed. Sign in again.')
        } else setPage(result)
      },
      () => { if (!controller.signal.aborted) setFailed(true) },
    )
    return () => {
      controller.abort()
      write.current?.abort()
    }
  }, [query, platform])

  function load(number: number, search = query.search, status = query.status) {
    if (busy) return
    setPage(null)
    setFailed(false)
    setMessage('')
    setQuery({ number, search, status })
  }

  async function submit(event: FormEvent<HTMLFormElement>, target?: { id: string; action: Decision }) {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    const controller = new AbortController()
    write.current = controller
    setBusy(true)
    setMessage('')
    try {
      const payload: Record<string, string> = {}
      data.forEach((value, key) => { payload[key] = String(value).trim() })
      const row = target
        ? await decide(target.id, target.action, payload.reason, controller.signal)
        : await apply(payload, controller.signal)
      if (controller.signal.aborted) return
      load(1, target ? query.search : '', target ? query.status : '')
      setMessage(row.name + ' · ' + row.status)
    } catch (error) {
      if (controller.signal.aborted) return
      const status = error instanceof ApiError ? error.status : 0
      if (status === 403 || status === 401) {
        setPage(null)
        setFailed(true)
      }
      setMessage(validationMessage(error) || (status === 409
        ? target ? 'Check the plan, administrator and current status.' : 'Company code is already reserved.'
        : status === 400 ? 'Check all fields, including the company code and time zone.'
        : status === 429 ? 'Too many requests. Try again later.' : 'Change not confirmed. Refresh before retrying.'))
    } finally {
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  return <section className="applications">
    {!platform && <h2>Company applications</h2>}
    {page?.can_manage && page.totals && <>
      <p>Review registrations and manage company access. Select a status to filter{query.search && ' matches for “' + query.search + '”'}.</p>
      <div className="status-cards" role="group" aria-label="Application status">
        {(['', ...statuses] as const).map(status => <button key={status} type="button"
          disabled={busy} aria-pressed={query.status === status}
          onClick={() => load(1, query.search, status)}>
          {status || 'All applications'}
          <strong>{status ? page.totals?.[status] : Object.values(page.totals ?? {}).reduce((a, b) => a + b, 0)}</strong>
        </button>)}
      </div>
    </>}
    {message && <p role="status">{message}</p>}
    {failed && <p role="alert">Application list unavailable.</p>}
    {!page && !failed && <p role="status">Loading applications…</p>}
    <button className="text-action" disabled={busy} onClick={() => load(query.number)}>Refresh</button>
    {page && <>
      <details>
        <summary>Register a company</summary>
        <p>Activation requires a validated billing plan and provider approval.</p>
        <form onSubmit={submit}>
          <fieldset disabled={busy}>
            <CompanyFields email={page.can_manage ? undefined : email} locked={!page.can_manage} />
            <button className="primary">Submit application</button>
          </fieldset>
        </form>
      </details>
      <form className="application-search" onSubmit={event => {
        event.preventDefault()
        load(1, String(new FormData(event.currentTarget).get('search')).trim())
      }}>
        <TextField id="search" name="search" label="Company name or code" disabled={busy} maxLength={100} defaultValue={query.search} />
        <button className="primary" disabled={busy}>Search</button>
        {(query.search || query.status) && <button type="button" className="text-action" disabled={busy}
          onClick={() => load(1, '', '')}>Clear filters</button>}
      </form>
      {!page.results.length && <p>No matching applications.</p>}
      {page.results.map(row => {
        const action = actionFor(row)
        return <article key={row.id}>
          <div className="application-heading">
            <strong>{row.name}</strong><span>{row.code}</span>
            <span className="application-status" data-status={row.status}>{row.status}</span>
          </div>
          {!page.can_manage && row.status === 'pending' && <p>Waiting for billing validation and provider approval.</p>}
          {page.can_manage && <details open={review === row.id} onToggle={event => {
            if (event.currentTarget.open) setReview(row.id)
            else setReview(previous => previous === row.id ? '' : previous)
          }}>
            <summary>Review application</summary>
            <dl>{fields.map(([key, label]) => <div key={key}>
              <dt>{label}</dt><dd>{String(Reflect.get(row, key) ?? '')}</dd>
            </div>)}</dl>
            <p>Date format · {String(Reflect.get(row, 'date_format') ?? '')}</p>
            <p>{row.plan_valid ? 'Plan validated' : 'Awaiting billing validation'}</p>
            {billing && review === row.id && <SubscriptionPanel id={row.id} pending={row.status === 'pending'}
              refresh={() => load(query.number)} />}
            {!action && !row.plan_valid && row.status !== 'closed' &&
              <p>Activation requires a current plan from billing. Refresh after validation.</p>}
            {action && <form onSubmit={event => submit(event, { id: row.id, action })}>
              <fieldset disabled={busy}>
                <TextField id={'reason-' + row.id} name="reason" label="Decision reason" maxLength={300} required />
                <button className="primary">{labels[action]}</button>
              </fieldset>
            </form>}
          </details>}
        </article>
      })}
      {page.previous && <button className="text-action" disabled={busy} onClick={() => load(query.number - 1)}>Previous</button>}
      {page.next && <button className="text-action" disabled={busy} onClick={() => load(query.number + 1)}>Next</button>}
    </>}
  </section>
}
