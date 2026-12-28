import { Icon } from '@/shared/components/Icon'
import { SubscriptionPanel } from '@/features/billing/Billing'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ApiError, validationMessage } from '@/shared/services/api/client'
import { TextField } from '@/shared/components/forms/TextField'
import { actionFor, apply, decide, listApplications, statuses, type StatusFilter, type Decision } from './applications'

import { CompanyFields } from './CompanyFields'
import { fields } from './applicationFields'

const symbols = { '': 'grid', pending: 'clock', active: 'active', suspended: 'pause', closed: 'archive' } as const
const labels = { activate: 'Approve and activate', suspend: 'Suspend', reactivate: 'Reactivate' }

export function CompanyApplications({ email, platform = false, billing = false }: { email: string; platform?: boolean; billing?: boolean }) {
  const [review, setReview] = useState('')
  const [page, setPage] = useState<Awaited<ReturnType<typeof listApplications>> | null>(null)
  const [query, setQuery] = useState({ number: 1, search: '', status: '' as StatusFilter })
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState('')
  const register = useRef<HTMLDialogElement>(null)
  const write = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    listApplications(query.number, query.search, controller.signal, query.status).then(
      result => {
        if (controller.signal.aborted) return
        if (platform && !result.can_manage) {
          setFailed('Platform access changed. Sign in again.')
        } else setPage(result)
      },
      error => {
        if (controller.signal.aborted) return
        const reference = error instanceof ApiError && error.requestId ? ' Reference ' + error.requestId : ''
        setFailed((error instanceof ApiError && error.status === 503
          ? 'The directory service is unavailable. Check the database setup or retry.'
          : 'We couldn’t load your applications. Check your connection and retry.') + reference)
      },
    )
    return () => {
      controller.abort()
      write.current?.abort()
    }
  }, [query, platform])

  function load(number: number, search = query.search, status = query.status) {
    if (busy) return
    setPage(null)
    setFailed('')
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
      register.current?.close()
      load(1, target ? query.search : '', target ? query.status : '')
      setMessage(row.name + ' · ' + row.status)
    } catch (error) {
      if (controller.signal.aborted) return
      const status = error instanceof ApiError ? error.status : 0
      if (status === 403 || status === 401) {
        setPage(null)
        setFailed('Access changed. Sign in again.')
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
      {query.search && <p>Results for “{query.search}”</p>}
      <div className="status-cards" role="group" aria-label="Application status">
        {(['', ...statuses] as const).map(status => <button key={status} data-state={status} type="button"
          disabled={busy} aria-pressed={query.status === status}
          onClick={() => load(1, query.search, status)}>
          <span><Icon name={symbols[status]} /></span>{status || 'All applications'}
          <strong>{status ? page.totals?.[status] : Object.values(page.totals ?? {}).reduce((a, b) => a + b, 0)}</strong>
        </button>)}
      </div>
    </>}
    <div className="application-list">
    <div className="list-bar">
      <h2>{query.status ? query.status[0].toUpperCase() + query.status.slice(1) : 'All'} applications</h2>
      <button className="reload" type="button" title="Refresh applications" aria-label="Refresh applications"
        disabled={busy} onClick={() => load(query.number)}><Icon name="refresh" /></button>
      {page && <button className="primary add-company" disabled={busy} onClick={() => register.current?.showModal()}>
        <Icon name="plus" />Register company
      </button>}
    </div>
    {message && <p role="status">{message}</p>}
    {failed && <div className="directory-error">
      <p role="alert">{failed}</p>
      <button className="text-action" onClick={() => load(query.number)}>Try again</button>
    </div>}
    {!page && !failed && <p role="status">Loading applications…</p>}
    {page && <>
      <dialog ref={register} aria-labelledby="register-heading">
        <button className="reload" aria-label="Close" disabled={busy} onClick={() => register.current?.close()}><Icon name="close" /></button>
        <h2 id="register-heading">Register a company</h2>
        <p>Activation requires a validated billing plan and provider approval.</p>
        {message && <p role="alert">{message}</p>}
        <form onSubmit={submit}>
          <fieldset disabled={busy}>
            <CompanyFields email={page.can_manage ? undefined : email} locked={!page.can_manage} />
            <button className="primary">Submit application</button>
          </fieldset>
        </form>
      </dialog>
      <form className="application-search" onSubmit={event => {
        event.preventDefault()
        load(1, String(new FormData(event.currentTarget).get('search')).trim())
      }}>
        <label><Icon name="search" /><input id="search" name="search" aria-label="Company name or code" placeholder="Search by company name or code" disabled={busy} maxLength={100} defaultValue={query.search} /></label>
        <button className="primary" disabled={busy}>Search</button>
        {(query.search || query.status) && <button type="button" className="text-action" disabled={busy}
          onClick={() => load(1, '', '')}>Clear filters</button>}
      </form>
      {!page.results.length && <p className="empty-results">No applications match this view.</p>}
      {!!page.results.length && <div className="application-columns" aria-hidden="true">
        <span>Company</span><span>Submitted</span><span>Status</span><span>{page.can_manage && 'Billing'}</span><span />
      </div>}
      {page.results.map(row => {
        const action = actionFor(row)
        return <article key={row.id}>
          <div className="application-heading">
            <div className="company-name"><b>{row.name.slice(0, 1).toUpperCase()}</b><div><strong>{row.name}</strong><small>{row.code}</small></div></div>
            <span>{row.created_at ? new Date(row.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</span>
            <span className="application-status" data-status={row.status}>{row.status}</span>
            {page.can_manage && <>
              <span>{row.plan_valid ? 'Validated' : 'Awaiting validation'}</span>
              <button className="text-action review-action" aria-expanded={review === row.id} onClick={() => setReview(review === row.id ? '' : row.id)}>
                {review === row.id ? 'Close' : 'Review'}<Icon name={review === row.id ? 'close' : 'arrow'} />
              </button>
            </>}
          </div>
          {!page.can_manage && row.status === 'pending' && <p>Waiting for billing validation and provider approval.</p>}
          {page.can_manage && review === row.id && <div className="review-body">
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
          </div>}
        </article>
      })}
      {page.previous && <button className="text-action" disabled={busy} onClick={() => load(query.number - 1)}>Previous</button>}
      {page.next && <button className="text-action" disabled={busy} onClick={() => load(query.number + 1)}>Next</button>}
    </>}
    </div>
  </section>
}
