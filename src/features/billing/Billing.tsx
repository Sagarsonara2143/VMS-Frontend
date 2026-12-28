import { useEffect, useRef, useState, type FormEvent } from 'react'
import { TextField } from '@/shared/components/forms/TextField'
import { ApiError, validationMessage } from '@/shared/services/api/client'
import { createPlan, getSubscription, issueCheckout, listPlans, startTrial, type Plan } from './client'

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

function Catalog({ choose, checkout }: { choose?: (plan: Plan) => void; checkout?: (plan: Plan) => void }) {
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
        {plan.trial_days > 0 ? choose
          ? <button type="button" className="text-action" onClick={() => choose(plan)}>Select {plan.trial_days}-day trial</button>
          : <span>{plan.trial_days}-day trial</span>
          : <span>No trial</span>}
        {checkout && Number(plan.price) > 0 && <button className="primary" type="button" onClick={() => checkout(plan)}>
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
  const [revision, setRevision] = useState(0)
  const [notice, setNotice] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setNotice('')
    void run(async signal => {
      const plan = await createPlan({ ...Object.fromEntries(data), modules: data.getAll('modules') }, signal)
      if (signal.aborted) return
      form.reset()
      setRevision(current => current + 1)
      setNotice(plan.name + ' added to the catalog.')
    })
  }
  return <section className="billing-panel">

    <details>
      <summary>Create a plan</summary>
      <form onSubmit={submit}>
        <fieldset className="plan-form" disabled={busy}>
          <TextField id="plan-name" name="name" label="Plan name" maxLength={100} required />
          <TextField id="plan-code" name="code" label="Code" placeholder="starter-monthly" maxLength={40} required />
          <TextField id="plan-price" name="price" label="Price per cycle" type="number" min="0" step="0.01" required />
          <TextField id="currency" name="currency" label="Currency code" placeholder="INR" pattern="[A-Z]{3}" required />
          <label className="field">Billing cycle<select name="cycle"><option value="monthly">Monthly</option><option value="annual">Annual</option></select></label>
          <TextField id="trial-days" name="trial_days" label="Trial days (0 disables)" type="number" min="0" max="90" defaultValue="0" required />
          <TextField id="branch-limit" name="branch_limit" label="Branch limit" type="number" min="1" required />
          <TextField id="visit-limit" name="monthly_visit_limit" label="Monthly visit limit" type="number" min="1" required />
          <div role="group" aria-label="Included modules">Included modules
            {['visitors', 'appointments', 'reports'].map(item => <label className="enroll" key={item}>
              <input type="checkbox" name="modules" value={item} />{item}
            </label>)}
          </div>
          <button className="primary">{busy ? 'Saving…' : 'Create plan'}</button>
        </fieldset>
      </form>
    </details>
    {error && <p role="alert">{error}</p>}
    {notice && <p role="status">{notice}</p>}
    <Catalog key={revision} />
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
  const [selected, setSelected] = useState<Plan>()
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
    {info.starts_at && info.ends_at && <p>{new Date(info.starts_at).toLocaleString()} – {new Date(info.ends_at).toLocaleString()}</p>}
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
      <p>Generate a recurring Checkout link for {paid.name} at {paid.currency} {paid.price} ({paid.cycle})? Billing starts at checkout, including during a trial.</p>
      <button className="primary" disabled={busy} onClick={() => void run(async signal => {
        const response = await issueCheckout(id, paid.id, signal)
        if (!signal.aborted) setUrl(response.url)
      })}>Generate payment link</button>
      <button className="text-action" disabled={busy} onClick={() => setPaid(undefined)}>Cancel</button>
    </> : selected ? <>
      <p>Start the {selected.name} trial for {selected.trial_days} days now? Each application gets one trial. Approval is separate. No automatic charge.</p>
      <button disabled={busy} className="primary" onClick={() => void run(async signal => {
        await startTrial(id, selected.id, signal)
        if (!signal.aborted) refresh()
      })}>Start free trial</button>
      <button disabled={busy} className="text-action" onClick={() => setSelected(undefined)}>Cancel</button>
    </> : ((pending && info.status === 'pending') || (info.stripe_enabled === true && ['trial', 'expired', 'revoked'].includes(info.status))) &&
      <Catalog choose={pending && info.status === 'pending' ? setSelected : undefined}
        checkout={info.stripe_enabled === true ? setPaid : undefined} />}
    {error && <p role="alert">{error}</p>}
  </section>
}
