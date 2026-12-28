import { useEffect, useState } from 'react'
import { ApiError } from '@/shared/services/api/client'
import { Icon } from '@/shared/components/Icon'
import { offers, pay, type Plan } from './client'
import './ChoosePlan.css'

function problem(cause: unknown) {
  if (cause instanceof ApiError) {
    if (cause.status === 404) return 'This link has expired. Verify your email again with the same company code.'
    if (cause.status === 409) return 'Your registration or checkout changed. Check your email for setup instructions or reload the plans.'
    if (cause.status === 429) return 'Please wait a few minutes before trying again.'
  }
  return 'Billing is temporarily unavailable. Your registration is saved. Retry from your email.'
}

export function ChoosePlan({ token }: { token: string }) {
  const [page, setPage] = useState(1)
  const [retry, setRetry] = useState(0)
  const [data, setData] = useState<Awaited<ReturnType<typeof offers>>>()
  const [selected, setSelected] = useState<Plan>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    offers(token, page).then(result => {
      if (active) {
        setData(result)
        setSelected(result.results[0])
      }
    }, cause => { if (active) setError(problem(cause)) })
    return () => { active = false }
  }, [token, page, retry])

  function load(next: number) {
    setData(undefined)
    setSelected(undefined)
    setError('')
    setPage(next)
    setRetry(value => value + 1)
  }

  async function checkout() {
    if (!selected || busy) return
    setBusy(true)
    setError('')
    try {
      const { url } = await pay(token, selected.id)
      location.assign(url)
    } catch (cause) {
      setBusy(false)
      setError(problem(cause))
    }
  }

  return <section className="offer-sheet">
    <span className="offer-kicker"><Icon name="check" /> Email verified · Pending payment</span>
    <h1>Choose your plan</h1>
    <p>Pay securely with Stripe. Your workspace activates automatically once payment is confirmed.</p>
    {!data && !error && <p role="status">Loading available plans…</p>}
    {data && !data.results.length && <p role="status">No plans are available right now. Your registration is saved.</p>}
    <fieldset disabled={busy} aria-label="Subscription plans">
      {data?.results.map(plan => <label className="offer" key={plan.id}>
        <input type="radio" name="plan" checked={plan.id === selected?.id} onChange={() => setSelected(plan)} />
        <span><strong>{plan.name}</strong>{plan.featured && <small>Recommended</small>}</span>
        <span className="offer-price">{plan.currency} {plan.price} <em>/ {plan.cycle === 'annual' ? 'year' : 'month'}</em></span>
        <span className="offer-detail">{plan.branch_limit} branches · {plan.employee_limit} employees · {plan.gate_limit} gates
          <br />{plan.monthly_visit_limit.toLocaleString()} visits per month · {plan.storage_gb} GB storage</span>
        <span className="offer-modules">{plan.modules.join('   /   ')}</span>
      </label>)}
    </fieldset>
    {page > 1 && <button disabled={busy} className="text-action" onClick={() => load(page - 1)}>Previous</button>}
    {data?.has_next && <button disabled={busy} className="text-action" onClick={() => load(page + 1)}>More plans</button>}
    {error && <p role="alert">{error}</p>}
    {(error || data?.results.length === 0) && <button className="text-action" onClick={() => load(1)}>Reload plans</button>}
    {selected && <>
      <button className="primary" disabled={busy} onClick={checkout}>
        {busy ? 'Opening Stripe…' : 'Continue to Stripe'} <Icon name="arrow" />
      </button>
      <p className="offer-note">Renews {selected.cycle} until cancelled. We’ll email your password setup link after payment.</p>
    </>}
    <a href="/" className="text-action">Finish later</a>
  </section>
}
