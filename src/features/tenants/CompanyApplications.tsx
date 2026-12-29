import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Archive, ArrowRight, CheckCircle2, Clock, LayoutGrid, PauseCircle, RefreshCw, Search, X } from 'lucide-react'
import { SubscriptionPanel } from '@/features/billing/Billing'
import { StatusBadge } from '@/shared/components/data-display/StatusBadge'
import { TextField } from '@/shared/components/forms/TextField'
import { Button } from '@/shared/components/ui/button'
import { ApiError, validationMessage } from '@/shared/services/api/client'
import { cn } from '@/shared/utils/cn'
import { actionFor, decide, listApplications, statuses, type Decision, type StatusFilter } from './applications'
import { fields } from './applicationFields'

const statusIcons = {
  '': LayoutGrid,
  pending: Clock,
  active: CheckCircle2,
  suspended: PauseCircle,
  closed: Archive,
} as const

const statusIconTone = {
  '': 'bg-info-bg text-info',
  pending: 'bg-warning-bg text-warning',
  active: 'bg-success-bg text-success',
  suspended: 'bg-[#ffe8e5] text-[#b03931]',
  closed: 'bg-[#edeefa] text-[#5a5896]',
} as const

const labels = { suspend: 'Suspend', reactivate: 'Reactivate' }

export function CompanyApplications({ platform = false, billing = false }: { platform?: boolean; billing?: boolean }) {
  const [review, setReview] = useState('')
  const [page, setPage] = useState<Awaited<ReturnType<typeof listApplications>> | null>(null)
  const [query, setQuery] = useState({ number: 1, search: '', status: '' as StatusFilter })
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState('')
  const write = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    listApplications(query.number, query.search, controller.signal, query.status).then(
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
        const reference = error instanceof ApiError && error.requestId ? ' Reference ' + error.requestId : ''
        setFailed(
          (error instanceof ApiError && error.status === 503
            ? 'The directory service is unavailable. Check the database setup or retry.'
            : 'We couldn’t load your applications. Check your connection and retry.') + reference,
        )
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

  async function submit(event: FormEvent<HTMLFormElement>, target: { id: string; action: Decision }) {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    const controller = new AbortController()
    write.current = controller
    setBusy(true)
    setMessage('')
    try {
      const row = await decide(target.id, target.action, String(data.get('reason')).trim(), controller.signal)
      if (controller.signal.aborted) return
      load(1)
      setMessage(row.name + ' · ' + row.status)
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

  return (
    <section className="space-y-6 break-words">
      {!platform && <h2 className="text-xl font-semibold tracking-tight text-foreground">Company applications</h2>}

      {page?.can_manage && page.totals && (
        <div className="space-y-3">
          {query.search && <p className="text-sm text-muted-foreground">Results for “{query.search}”</p>}
          <div
            role="group"
            aria-label="Application status"
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
          >
            {(['', ...statuses] as const).map((status, index) => {
              const IconComp = statusIcons[status]
              const active = query.status === status
              const count = status
                ? page.totals?.[status]
                : Object.values(page.totals ?? {}).reduce((a, b) => a + b, 0)
              return (
                <button
                  key={status}
                  type="button"
                  disabled={busy}
                  aria-pressed={active}
                  onClick={() => load(1, query.search, status)}
                  className={cn(
                    'flex flex-col items-start gap-1 rounded-2xl border p-4 text-left text-sm font-medium capitalize shadow-[0_2px_5px_#0b334008] transition-colors disabled:opacity-50',
                    index === 0 && 'max-sm:col-span-2',
                    active
                      ? 'border-[#15574a] bg-[linear-gradient(130deg,#135b51,#103d40)] text-[#caede2]'
                      : 'border-[#e0e6e9] bg-card text-[#52656d] hover:border-[#76a99c]',
                  )}
                >
                  <span
                    className={cn(
                      'mb-1.5 grid size-9 place-items-center rounded-xl',
                      active ? 'bg-white/15 text-[#bbf6d1]' : statusIconTone[status],
                    )}
                  >
                    <IconComp aria-hidden="true" className="size-4" />
                  </span>
                  <span>{status || 'All applications'}</span>
                  <strong
                    className={cn(
                      'text-3xl leading-tight tracking-tight',
                      active ? 'text-white' : 'text-foreground',
                    )}
                  >
                    {count}
                  </strong>
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#e0e6e9] bg-card shadow-[0_2px_5px_#0b334008]">
        <div className="flex flex-wrap items-center gap-3 px-4 pt-5 pb-4 sm:px-6">
          <h2 className="mr-auto text-lg font-semibold tracking-tight text-foreground">
            {query.status ? query.status[0].toUpperCase() + query.status.slice(1) : 'All'} applications
          </h2>
          <button
            type="button"
            title="Refresh applications"
            aria-label="Refresh applications"
            disabled={busy}
            onClick={() => load(query.number)}
            className="grid size-10 place-items-center rounded-xl border border-[#dce4e6] bg-background text-muted-foreground transition-colors hover:bg-muted disabled:opacity-50"
          >
            <RefreshCw aria-hidden="true" className="size-4" />
          </button>
        </div>

        {message && (
          <p role="status" className="px-4 pb-3 text-sm text-muted-foreground sm:px-6">
            {message}
          </p>
        )}

        {failed && (
          <div className="space-y-2 px-4 pb-4 sm:px-6">
            <p role="alert" className="rounded-lg bg-(--alert-bg) px-4 py-3 text-sm text-destructive">
              {failed}
            </p>
            <button
              type="button"
              onClick={() => load(query.number)}
              className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        {!page && !failed && (
          <p role="status" className="px-4 pb-5 text-sm text-muted-foreground sm:px-6">
            Loading applications…
          </p>
        )}

        {page && (
          <>
            <form
              onSubmit={(event) => {
                event.preventDefault()
                load(1, String(new FormData(event.currentTarget).get('search')).trim())
              }}
              className="flex flex-wrap items-center gap-3 px-4 pb-5 sm:px-6"
            >
              <label className="flex w-full items-center gap-2 rounded-xl border border-[#dce4e6] px-3 py-2 text-muted-foreground focus-within:outline-2 focus-within:outline-ring sm:w-96">
                <Search aria-hidden="true" className="size-4 shrink-0" />
                <input
                  id="search"
                  name="search"
                  aria-label="Company name or code"
                  placeholder="Search by company name or code"
                  disabled={busy}
                  maxLength={100}
                  defaultValue={query.search}
                  className="min-w-0 flex-1 border-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
              </label>
              <Button
                type="submit"
                disabled={busy}
                className="h-10 rounded-xl bg-[#edf5f2] px-4 text-sm font-semibold text-primary shadow-none hover:bg-[#dcefe7]"
              >
                Search
              </Button>
              {(query.search || query.status) && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => load(1, '', '')}
                  className="text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
                >
                  Clear filters
                </button>
              )}
            </form>

            {!page.results.length && (
              <p className="px-4 pb-6 text-sm text-muted-foreground sm:px-6">No applications match this view.</p>
            )}

            {!!page.results.length && (
              <div
                aria-hidden="true"
                className={cn(
                  'hidden items-center gap-3 border-t border-[#edf1f3] bg-[#f7f9fb] px-6 py-3 text-xs font-semibold text-[#64747b]',
                  platform && 'md:grid md:grid-cols-[1.55fr_1fr_1fr_1.25fr_5.3rem]',
                )}
              >
                <span>Company</span>
                <span>Submitted</span>
                <span>Status</span>
                <span>{page.can_manage && 'Billing'}</span>
                <span />
              </div>
            )}

            {page.results.map((row) => {
              const action = actionFor(row)
              const expanded = review === row.id
              return (
                <article key={row.id} className="border-t border-[#e7ecef]">
                  <div
                    className={cn(
                      'grid items-center gap-3 px-4 py-4 text-sm text-[#51646b] sm:px-6',
                      platform
                        ? 'grid-cols-2 md:grid-cols-[1.55fr_1fr_1fr_1.25fr_5.3rem]'
                        : 'grid-cols-2',
                    )}
                  >
                    <div className="col-span-2 flex items-center gap-3 md:col-span-1">
                      <b className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#e6f2ef] text-sm font-semibold text-[#145447]">
                        {row.name.slice(0, 1).toUpperCase()}
                      </b>
                      <div className="min-w-0">
                        <strong className="block truncate font-semibold text-foreground">{row.name}</strong>
                        <small className="block truncate text-xs text-muted-foreground">{row.code}</small>
                      </div>
                    </div>
                    <span>
                      {row.created_at
                        ? new Date(row.created_at).toLocaleDateString(undefined, {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
                    </span>
                    <StatusBadge
                      tone={row.status}
                      label={row.status === 'pending' ? 'Pending payment' : row.status}
                      className="max-md:justify-self-end"
                    />
                    {page.can_manage && (
                      <>
                        <span>{row.plan_valid ? 'Validated' : 'Awaiting validation'}</span>
                        <button
                          type="button"
                          aria-expanded={expanded}
                          onClick={() => setReview(expanded ? '' : row.id)}
                          className="inline-flex items-center gap-1 justify-self-end text-sm font-semibold text-primary underline-offset-4 hover:underline"
                        >
                          {expanded ? 'Close' : 'Review'}
                          {expanded ? (
                            <X aria-hidden="true" className="size-4" />
                          ) : (
                            <ArrowRight aria-hidden="true" className="size-4" />
                          )}
                        </button>
                      </>
                    )}
                  </div>

                  {!page.can_manage && row.status === 'pending' && (
                    <p className="px-4 pb-4 text-sm text-muted-foreground sm:px-6">
                      Pending payment. Use the link in your registration email.
                    </p>
                  )}

                  {page.can_manage && expanded && (
                    <div className="mx-3 mb-4 space-y-4 rounded-2xl bg-[#f6f9fa] p-4 sm:mx-4 sm:p-5">
                      <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-3">
                        {fields.map(([key, label]) => (
                          <div key={key}>
                            <dt className="text-xs text-muted-foreground">{label}</dt>
                            <dd className="mt-0.5 text-sm text-foreground">
                              {String(Reflect.get(row, key) ?? '')}
                            </dd>
                          </div>
                        ))}
                      </dl>
                      <p className="text-sm text-muted-foreground">
                        Date format · {String(Reflect.get(row, 'date_format') ?? '')}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {row.plan_valid ? 'Plan validated' : 'Awaiting billing validation'}
                      </p>

                      {billing && expanded && (
                        <SubscriptionPanel
                          id={row.id}
                          pending={row.status === 'pending'}
                          refresh={() => load(query.number)}
                        />
                      )}

                      {!action && !row.plan_valid && row.status !== 'closed' && (
                        <p className="text-sm text-muted-foreground">
                          A confirmed subscription activates a new company automatically.
                        </p>
                      )}

                      {action && (
                        <form onSubmit={(event) => submit(event, { id: row.id, action })} className="max-w-xl">
                          <fieldset disabled={busy} className="m-0 grid gap-4 border-0 p-0">
                            <TextField id={'reason-' + row.id} name="reason" label="Decision reason" maxLength={300} required />
                            <Button
                              type="submit"
                              disabled={busy}
                              className="h-11 w-fit rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                            >
                              {labels[action]}
                            </Button>
                          </fieldset>
                        </form>
                      )}
                    </div>
                  )}
                </article>
              )
            })}

            {(page.previous || page.next) && (
              <div className="flex flex-wrap gap-4 border-t border-[#e7ecef] px-4 py-3 sm:px-6">
                {page.previous && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => load(query.number - 1)}
                    className="text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
                  >
                    Previous
                  </button>
                )}
                {page.next && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => load(query.number + 1)}
                    className="text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
                  >
                    Next
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
