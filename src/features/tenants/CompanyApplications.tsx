import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ApiError, validationMessage } from '@/shared/services/api/client'
import { TextField } from '@/shared/components/forms/TextField'
import { actionFor, apply, decide, listApplications, type Decision } from './applications'

import { CompanyFields } from './CompanyFields'
import { fields } from './applicationFields'

const labels = { activate: 'Approve and activate', suspend: 'Suspend', reactivate: 'Reactivate' }

export function CompanyApplications({ email }: { email: string }) {
  const [page, setPage] = useState<Awaited<ReturnType<typeof listApplications>> | null>(null)
  const [query, setQuery] = useState({ number: 1, search: '' })
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const write = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    listApplications(query.number, query.search, controller.signal).then(
      result => { if (!controller.signal.aborted) setPage(result) },
      () => { if (!controller.signal.aborted) setFailed(true) },
    )
    return () => {
      controller.abort()
      write.current?.abort()
    }
  }, [query])

  function load(number: number, search = query.search) {
    setPage(null)
    setFailed(false)
    setMessage('')
    setQuery({ number, search })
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
      load(target ? query.number : 1, target ? query.search : '')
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
    <h2>Company applications</h2>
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
      <form onSubmit={event => {
        event.preventDefault()
        load(1, String(new FormData(event.currentTarget).get('search')).trim())
      }}>
        <TextField id="search" name="search" label="Company name or code" maxLength={100} defaultValue={query.search} />
        <button className="text-action" disabled={busy}>Search</button>
      </form>
      {!page.results.length && <p>No matching applications.</p>}
      {page.results.map(row => {
        const action = actionFor(row)
        return <article key={row.id}>
          <strong>{row.name} · {row.code}</strong>
          <p>{row.status}</p>
          {!page.can_manage && row.status === 'pending' && <p>Waiting for billing validation and provider approval.</p>}
          {page.can_manage && <details>
            <summary>Review application</summary>
            <dl>{fields.map(([key, label]) => <div key={key}>
              <dt>{label}</dt><dd>{String(Reflect.get(row, key) ?? '')}</dd>
            </div>)}</dl>
            <p>Date format · {String(Reflect.get(row, 'date_format') ?? '')}</p>
            <p>{row.plan_valid ? 'Plan validated' : 'Awaiting billing validation'}</p>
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
