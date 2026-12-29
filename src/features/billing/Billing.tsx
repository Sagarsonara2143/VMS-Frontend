import { useEffect, useRef, useState, type FormEvent } from 'react'
import { TextField } from '@/shared/components/forms/TextField'
import { Button } from '@/shared/components/ui/button'
import { ApiError, validationMessage } from '@/shared/services/api/client'
import { createPlan, getSubscription, issueCheckout, listPlans, publish, type Plan } from './client'

function errorText(error: unknown) {
  if (error instanceof ApiError && error.status === 403) return 'Billing access denied.'
  if (error instanceof ApiError && error.status === 409) return 'This code or subscription is already in use. Refresh to check the current terms.'
  return validationMessage(error) || 'Billing is unavailable. Refresh before retrying.'
}

function useBillingAction() {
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
  return { busy, error, run }
}

function Catalog({
  revise,
  update,
  checkout,
  busy,
}: {
  revise?: (plan: Plan) => void
  update?: (plan: Plan) => void
  checkout?: (plan: Plan) => void
  busy: boolean
}) {
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Awaited<ReturnType<typeof listPlans>>>()
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    listPlans(page, controller.signal).then(
      (result) => {
        if (!controller.signal.aborted) setData(result)
      },
      (cause) => {
        if (!controller.signal.aborted) setError(errorText(cause))
      },
    )
    return () => controller.abort()
  }, [page])

  function navigate(next: number) {
    setData(undefined)
    setPage(next)
  }

  if (error) return <p role="alert" className="rounded-lg bg-(--alert-bg) px-4 py-3 text-sm text-destructive">{error}</p>
  if (!data) return <p role="status" className="text-sm text-muted-foreground">Loading plans…</p>

  return (
    <div className="space-y-4">
      {!data.results.length && (
        <p className="text-sm text-muted-foreground">No plans yet. Create a plan under Plans and pricing.</p>
      )}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-4">
        {data.results.map((plan) => (
          <div key={plan.id} className="break-words rounded-xl bg-muted p-5">
            <small className="text-xs text-muted-foreground">{plan.code}</small>
            <h3 className="my-1.5 text-lg font-semibold text-foreground">{plan.name}</h3>
            <strong className="text-sm font-semibold text-foreground">
              {plan.currency} {plan.price} · {plan.cycle}
            </strong>
            <p className="mt-2 text-sm text-muted-foreground">
              Branches · {plan.branch_limit}
              <br />
              Visits per month · {plan.monthly_visit_limit}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{plan.modules.join(' · ')}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {plan.employee_limit} employees · {plan.gate_limit} gates · {plan.storage_gb} GB
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{plan.grace_days} days of renewal grace</p>
            <small className="mt-2 block text-xs text-muted-foreground">
              {plan.is_available ? (plan.is_visible ? 'Published' : 'Private') : 'Unavailable'}
              {plan.featured && ' · Featured'}
            </small>
            {update && (
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => update({ ...plan, is_available: !plan.is_available })}
                  className="rounded-lg border border-[#c0d7cf] bg-background px-3 py-1.5 text-xs font-medium text-primary hover:bg-accent disabled:opacity-50"
                >
                  {plan.is_available ? 'Disable' : 'Enable'}
                </button>
                {plan.is_available && (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => update({ ...plan, is_visible: !plan.is_visible })}
                      className="rounded-lg border border-[#c0d7cf] bg-background px-3 py-1.5 text-xs font-medium text-primary hover:bg-accent disabled:opacity-50"
                    >
                      {plan.is_visible ? 'Hide' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => update({ ...plan, featured: !plan.featured })}
                      className="rounded-lg border border-[#c0d7cf] bg-background px-3 py-1.5 text-xs font-medium text-primary hover:bg-accent disabled:opacity-50"
                    >
                      {plan.featured ? 'Unfeature' : 'Feature'}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => revise?.(plan)}
                      className="rounded-lg border border-[#c0d7cf] bg-background px-3 py-1.5 text-xs font-medium text-primary hover:bg-accent disabled:opacity-50"
                    >
                      Revise terms
                    </button>
                  </>
                )}
              </div>
            )}
            {checkout && plan.is_available && Number(plan.price) > 0 && (
              <Button
                type="button"
                onClick={() => checkout(plan)}
                className="mt-4 h-10 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Set up Stripe Checkout
              </Button>
            )}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-4">
        {page > 1 && (
          <button
            type="button"
            onClick={() => navigate(page - 1)}
            className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            Previous plans
          </button>
        )}
        {data.has_next && (
          <button
            type="button"
            onClick={() => navigate(page + 1)}
            className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            More plans
          </button>
        )}
      </div>
    </div>
  )
}

export function PlansPanel() {
  const { busy, error, run } = useBillingAction()
  const editor = useRef<HTMLDetailsElement>(null)
  const [source, setSource] = useState<Plan>()
  const [revision, setRevision] = useState(0)
  const [notice, setNotice] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setNotice('')
    void run(async (signal) => {
      const plan = await createPlan(
        {
          ...Object.fromEntries(data),
          modules: data.getAll('modules'),
          is_visible: data.has('is_visible'),
          featured: data.has('featured'),
        },
        signal,
        source?.id,
      )
      if (signal.aborted) return
      form.reset()
      setSource(undefined)
      if (editor.current) editor.current.open = false
      setRevision((current) => current + 1)
      setNotice(plan.name + ' added to the catalog.')
    })
  }

  return (
    <section className="space-y-5 rounded-2xl border border-[#e0e6e9] bg-card p-4 shadow-[0_2px_5px_#0b334008] sm:p-5">
      <details ref={editor}>
        <summary className="cursor-pointer text-sm font-semibold text-primary">
          {source ? 'Revise ' + source.name : 'Create a plan'}
        </summary>
        {source && (
          <p className="mt-2 text-sm text-muted-foreground">
            Use a new code. Saving retires the old offer and keeps existing subscriber prices unchanged.
          </p>
        )}
        <form key={source?.id ?? 'new'} onSubmit={submit} className="mt-4">
          <fieldset
            disabled={busy}
            className="m-0 grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-4 border-0 p-0"
          >
            <TextField id="plan-name" name="name" label="Plan name" defaultValue={source?.name} maxLength={100} required />
            <TextField id="plan-code" name="code" label="Code" placeholder="starter-monthly" maxLength={40} required />
            <TextField id="plan-price" name="price" label="Price per cycle" type="number" min="0.01" step="0.01" defaultValue={source?.price} required />
            <TextField id="currency" name="currency" label="Currency code" placeholder="INR" defaultValue={source?.currency} pattern="[A-Z]{3}" required />
            <label className="grid min-w-0 gap-2 text-sm font-semibold text-foreground">
              Billing cycle
              <select
                name="cycle"
                defaultValue={source?.cycle}
                className="h-12 w-full rounded-lg border border-border bg-background px-3 text-base font-normal text-foreground shadow-xs"
              >
                <option value="monthly">Monthly</option>
                <option value="annual">Annual</option>
              </select>
            </label>
            {(['branch_limit', 'monthly_visit_limit', 'employee_limit', 'gate_limit', 'storage_gb', 'grace_days'] as const).map(
              (field, index) => (
                <TextField
                  key={field}
                  id={field}
                  name={field}
                  type="number"
                  required
                  label={['Branches', 'Visits per month', 'Employees', 'Gates', 'Storage (GB)', 'Renewal grace (days)'][index]}
                  min={field === 'grace_days' ? 0 : 1}
                  max={field === 'grace_days' ? 30 : 2147483647}
                  defaultValue={source?.[field] ?? (field === 'grace_days' ? 3 : undefined)}
                />
              ),
            )}
            <div className="space-y-2 text-sm text-muted-foreground">
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" name="is_visible" defaultChecked={source?.is_visible ?? true} className="size-4 accent-primary" />
                Publish in registration
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" name="featured" defaultChecked={source?.featured} className="size-4 accent-primary" />
                Featured plan
              </label>
            </div>
            <div role="group" aria-label="Included modules" className="space-y-2 text-sm text-foreground">
              <span className="font-semibold">Included modules</span>
              {['visitors', 'appointments', 'reports'].map((item) => (
                <label key={item} className="flex cursor-pointer items-center gap-2 capitalize text-muted-foreground">
                  <input type="checkbox" name="modules" value={item} defaultChecked={source?.modules.includes(item)} className="size-4 accent-primary" />
                  {item}
                </label>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3 self-end">
              <Button
                type="submit"
                disabled={busy}
                className="h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                {busy ? 'Saving…' : source ? 'Save new terms' : 'Create plan'}
              </Button>
              {source && (
                <button
                  type="button"
                  onClick={() => setSource(undefined)}
                  className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Cancel revision
                </button>
              )}
            </div>
          </fieldset>
        </form>
      </details>

      {error && <p role="alert" className="rounded-lg bg-(--alert-bg) px-4 py-3 text-sm text-destructive">{error}</p>}
      {notice && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}

      <Catalog
        key={revision}
        busy={busy}
        revise={(plan) => {
          setSource(plan)
          if (editor.current) {
            editor.current.open = true
            editor.current.scrollIntoView({ block: 'start' })
          }
        }}
        update={(plan) =>
          void run(async (signal) => {
            await publish(plan, signal)
            if (!signal.aborted) {
              setRevision((value) => value + 1)
              setNotice(plan.name + ' updated.')
            }
          })
        }
      />
    </section>
  )
}

export function SubscriptionPanel({
  id,
  pending,
  refresh,
}: {
  id: string
  pending: boolean
  refresh: () => void
}) {
  const [info, setInfo] = useState<Awaited<ReturnType<typeof getSubscription>>>()
  const [failure, setFailure] = useState('')
  const [paid, setPaid] = useState<Plan>()
  const [url, setUrl] = useState('')
  const [copied, setCopied] = useState('')
  const { busy, error, run } = useBillingAction()

  useEffect(() => {
    const controller = new AbortController()
    getSubscription(id, controller.signal).then(
      (result) => {
        if (!controller.signal.aborted) setInfo(result)
      },
      (cause) => {
        if (!controller.signal.aborted) setFailure(errorText(cause))
      },
    )
    return () => controller.abort()
  }, [id])

  if (failure) return <p role="alert" className="rounded-lg bg-(--alert-bg) px-4 py-3 text-sm text-destructive">{failure}</p>
  if (!info) return <p role="status" className="text-sm text-muted-foreground">Checking subscription…</p>

  return (
    <section className="my-4 space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5">
      <strong className="text-sm font-semibold text-foreground">
        Subscription · {info.status} {info.plan_code}
      </strong>
      {info.stripe_enabled && (
        <p className="text-sm text-muted-foreground">
          Stripe test mode · Payments can take up to a minute to appear. Refresh after checkout.
        </p>
      )}
      {info.paid_through && (
        <p className="text-sm text-muted-foreground">
          Paid through {new Date(info.paid_through).toLocaleDateString()}
        </p>
      )}
      {info.ends_at && (
        <p className="text-sm text-muted-foreground">
          Access deadline · {new Date(info.ends_at).toLocaleString()}
        </p>
      )}
      {info.status === 'grace' && (
        <p className="text-sm text-muted-foreground">
          Renewal overdue. Access ends at the deadline unless payment is confirmed.
        </p>
      )}
      {info.status === 'active' && (
        <p className="text-sm text-muted-foreground">
          Paid access is confirmed. Customers can manage their subscription through Stripe.
        </p>
      )}

      {url ? (
        <div className="flex flex-wrap items-baseline gap-4">
          <p className="basis-full text-sm text-muted-foreground">
            Share this private Checkout link only with the authorized payer. Payment confirmation is separate.
          </p>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground no-underline hover:bg-primary/90"
          >
            Open Stripe Checkout ↗
          </a>
          <button
            type="button"
            onClick={() =>
              void navigator.clipboard.writeText(url).then(
                () => setCopied('Link copied'),
                () => setCopied('Copy the link from the Open Stripe Checkout button.'),
              )
            }
            className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            Copy link
          </button>
          <span role="status" className="text-sm text-muted-foreground">
            {copied}
          </span>
          <button
            type="button"
            onClick={refresh}
            className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            Refresh payment status
          </button>
        </div>
      ) : paid ? (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Generate a recurring Checkout link for {paid.name} at {paid.currency} {paid.price} ({paid.cycle})? Billing starts at checkout.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Button
              type="button"
              disabled={busy}
              onClick={() =>
                void run(async (signal) => {
                  const response = await issueCheckout(id, paid.id, signal)
                  if (!signal.aborted) setUrl(response.url)
                })
              }
              className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Generate payment link
            </Button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setPaid(undefined)}
              className="text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        info.stripe_enabled &&
        (pending || ['expired', 'revoked'].includes(info.status)) && (
          <Catalog busy={busy} checkout={setPaid} />
        )
      )}

      {error && <p role="alert" className="rounded-lg bg-(--alert-bg) px-4 py-3 text-sm text-destructive">{error}</p>}
    </section>
  )
}
