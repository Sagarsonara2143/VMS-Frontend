import { useEffect, useRef, useState, type FormEvent } from 'react'
import { TextField } from '@/shared/components/forms/TextField'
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

function Catalog({ revise, update, checkout, busy }: {
  revise?: (plan: Plan) => void; update?: (plan: Plan) => void; checkout?: (plan: Plan) => void; busy: boolean
}) {
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Awaited<ReturnType<typeof listPlans>>>()
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    listPlans(page, controller.signal).then(
      result => { if (!controller.signal.aborted) setData(result) },
      cause => { if (!controller.signal.aborted) setError(errorText(cause)) },
    )
    return () => controller.abort()
  }, [page])
  function navigate(next: number) {
    setData(undefined)
    setPage(next)
  }
  if (error) return <p role="alert">{error}</p>
  if (!data) return <p role="status">Loading plans…</p>
  return <>
    {!data.results.length && <p>No plans yet. Create a plan under Plans and pricing.</p>}
    <div className="billing-grid">
      {data.results.map(plan => <div className="plan-card" key={plan.id}>
        <small>{plan.code}</small>
        <h3>{plan.name}</h3>
        <strong>{plan.currency} {plan.price} · {plan.cycle}</strong>
        <p>Branches · {plan.branch_limit}<br />Visits per month · {plan.monthly_visit_limit}</p>
        <p>{plan.modules.join(' · ')}</p>
        <p>{plan.employee_limit} employees · {plan.gate_limit} gates · {plan.storage_gb} GB</p>
        <p>{plan.grace_days} days of renewal grace</p>
        <small>{plan.is_available ? plan.is_visible ? 'Published' : 'Private' : 'Unavailable'}
          {plan.featured && ' · Featured'}</small>
        {update && <div className="plan-tools">
          <button disabled={busy} onClick={() => update({ ...plan, is_available: !plan.is_available })}>
            {plan.is_available ? 'Disable' : 'Enable'}</button>
          {plan.is_available && <>
            <button disabled={busy} onClick={() => update({ ...plan, is_visible: !plan.is_visible })}>
              {plan.is_visible ? 'Hide' : 'Publish'}</button>
            <button disabled={busy} onClick={() => update({ ...plan, featured: !plan.featured })}>
              {plan.featured ? 'Unfeature' : 'Feature'}</button>
            <button disabled={busy} onClick={() => revise?.(plan)}>Revise terms</button>
          </>}
        </div>}
        {checkout && plan.is_available && Number(plan.price) > 0 && <button className="primary" type="button" onClick={() => checkout(plan)}>
          Set up Stripe Checkout
        </button>}
      </div>)}
    </div>
    {page > 1 && <button className="text-action" onClick={() => navigate(page - 1)}>Previous plans</button>}
    {data.has_next && <button className="text-action" onClick={() => navigate(page + 1)}>More plans</button>}
  </>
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
    void run(async signal => {
      const plan = await createPlan({ ...Object.fromEntries(data), modules: data.getAll('modules'),
        is_visible: data.has('is_visible'), featured: data.has('featured') }, signal, source?.id)
      if (signal.aborted) return
      form.reset()
      setSource(undefined)
      if (editor.current) editor.current.open = false
      setRevision(current => current + 1)
      setNotice(plan.name + ' added to the catalog.')
    })
  }
  return <section className="billing-panel">

    <details ref={editor}>
      <summary>{source ? 'Revise ' + source.name : 'Create a plan'}</summary>
      {source && <p>Use a new code. Saving retires the old offer and keeps existing subscriber prices unchanged.</p>}
      <form key={source?.id ?? 'new'} onSubmit={submit}>
        <fieldset className="plan-form" disabled={busy}>
          <TextField id="plan-name" name="name" label="Plan name" defaultValue={source?.name} maxLength={100} required />
          <TextField id="plan-code" name="code" label="Code" placeholder="starter-monthly" maxLength={40} required />
          <TextField id="plan-price" name="price" label="Price per cycle" type="number" min="0.01" step="0.01" defaultValue={source?.price} required />
          <TextField id="currency" name="currency" label="Currency code" placeholder="INR" defaultValue={source?.currency} pattern="[A-Z]{3}" required />
          <label className="field">Billing cycle<select name="cycle" defaultValue={source?.cycle}><option value="monthly">Monthly</option><option value="annual">Annual</option></select></label>
          {(['branch_limit', 'monthly_visit_limit', 'employee_limit', 'gate_limit', 'storage_gb', 'grace_days'] as const)
            .map((field, index) => <TextField key={field} id={field} name={field} type="number" required
              label={['Branches', 'Visits per month', 'Employees', 'Gates', 'Storage (GB)', 'Renewal grace (days)'][index]}
              min={field === 'grace_days' ? 0 : 1} max={field === 'grace_days' ? 30 : 2147483647}
              defaultValue={source?.[field] ?? (field === 'grace_days' ? 3 : undefined)} />)}
          <div>
            <label className="enroll"><input type="checkbox" name="is_visible" defaultChecked={source?.is_visible ?? true} />Publish in registration</label>
            <label className="enroll"><input type="checkbox" name="featured" defaultChecked={source?.featured} />Featured plan</label>
          </div>
          <div role="group" aria-label="Included modules">Included modules
            {['visitors', 'appointments', 'reports'].map(item => <label className="enroll" key={item}>
              <input type="checkbox" name="modules" value={item} defaultChecked={source?.modules.includes(item)} />{item}
            </label>)}
          </div>
          <button className="primary">{busy ? 'Saving…' : source ? 'Save new terms' : 'Create plan'}</button>
          {source && <button className="text-action" type="button" onClick={() => setSource(undefined)}>Cancel revision</button>}
        </fieldset>
      </form>
    </details>
    {error && <p role="alert">{error}</p>}
    {notice && <p role="status">{notice}</p>}
    <Catalog key={revision} busy={busy} revise={plan => {
      setSource(plan)
      if (editor.current) {
        editor.current.open = true
        editor.current.scrollIntoView({ block: 'start' })
      }
    }} update={plan => void run(async signal => {
      await publish(plan, signal)
      if (!signal.aborted) {
        setRevision(value => value + 1)
        setNotice(plan.name + ' updated.')
      }
    })} />
  </section>
}

export function SubscriptionPanel({ id, pending, refresh }: {
  id: string; pending: boolean; refresh: () => void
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
      result => { if (!controller.signal.aborted) setInfo(result) },
      cause => { if (!controller.signal.aborted) setFailure(errorText(cause)) },
    )
    return () => controller.abort()
  }, [id])
  if (failure) return <p role="alert">{failure}</p>
  if (!info) return <p role="status">Checking subscription…</p>
  return <section className="billing-panel">
    <strong>Subscription · {info.status} {info.plan_code}</strong>
    {info.stripe_enabled && <p>Stripe test mode · Payments can take up to a minute to appear. Refresh after checkout.</p>}
    {info.paid_through && <p>Paid through {new Date(info.paid_through).toLocaleDateString()}</p>}
    {info.ends_at && <p>Access deadline · {new Date(info.ends_at).toLocaleString()}</p>}
    {info.status === 'grace' && <p>Renewal overdue. Access ends at the deadline unless payment is confirmed.</p>}
    {info.status === 'active' && <p>Paid access is confirmed. Customers can manage their subscription through Stripe.</p>}
    {url ? <div className="checkout-links">
      <p>Share this private Checkout link only with the authorized payer. Payment confirmation is separate.</p>
      <a className="primary" href={url} target="_blank" rel="noreferrer">Open Stripe Checkout ↗</a>
      <button className="text-action" onClick={() => void navigator.clipboard.writeText(url).then(
        () => setCopied('Link copied'), () => setCopied('Copy the link from the Open Stripe Checkout button.')
      )}>Copy link</button>
      <span role="status">{copied}</span>
      <button className="text-action" onClick={refresh}>Refresh payment status</button>
    </div> : paid ? <>
      <p>Generate a recurring Checkout link for {paid.name} at {paid.currency} {paid.price} ({paid.cycle})? Billing starts at checkout.</p>
      <button className="primary" disabled={busy} onClick={() => void run(async signal => {
        const response = await issueCheckout(id, paid.id, signal)
        if (!signal.aborted) setUrl(response.url)
      })}>Generate payment link</button>
      <button className="text-action" disabled={busy} onClick={() => setPaid(undefined)}>Cancel</button>
    </> : info.stripe_enabled && (pending || ['expired', 'revoked'].includes(info.status)) &&
      <Catalog busy={busy} checkout={setPaid} />}
    {error && <p role="alert">{error}</p>}
  </section>
}
