import { useEffect, useState } from 'react'
import { ArrowRight, CheckCircle2, Clock, CreditCard, Mail, RefreshCw } from 'lucide-react'
import { Alert, AlertDescription } from '@/shared/components/ui/alert'
import { Button } from '@/shared/components/ui/button'
import { ApiError } from '@/shared/services/api/client'
import { offers, pay, type Plan } from './client'

function problem(cause: unknown) {
  if (cause instanceof ApiError) {
    if (cause.status === 404) return 'We couldn’t open checkout. Try the latest payment link in your email.'
    if (cause.status === 409) return 'Your registration or checkout changed. Check your email for setup instructions or reload the plans.'
    if (cause.status === 429) return 'Please wait a few minutes before trying again.'
  }
  return 'Billing is temporarily unavailable. Your registration is saved. Retry from your email.'
}

export function ChoosePlan({ token, justVerified = false }: { token: string; justVerified?: boolean }) {
  const [page, setPage] = useState(1)
  const [retry, setRetry] = useState(0)
  const [data, setData] = useState<Awaited<ReturnType<typeof offers>>>()
  const [selected, setSelected] = useState<Plan>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    offers(token, page).then(
      (result) => {
        if (active) {
          setData(result)
          setSelected(result.results[0])
        }
      },
      (cause) => {
        if (!active) return
        if (cause instanceof ApiError && cause.status === 404) {
          setError(
            justVerified
              ? 'We couldn’t load plans yet. Try again or continue later from the payment link in your email.'
              : 'Open the latest payment link in your email. If it has expired, verify again using the same company code.',
          )
        } else if (cause instanceof ApiError && [409, 429].includes(cause.status)) {
          setError(problem(cause))
        } else {
          setError('We couldn’t load plans right now. Try again or use the payment link in your email later.')
        }
      },
    )
    return () => {
      active = false
    }
  }, [token, page, retry, justVerified])

  function load(next: number) {
    setData(undefined)
    setSelected(undefined)
    setError('')
    setPage(next)
    setRetry((value) => value + 1)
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

  if (!data?.results.length) {
    const loading = !data && !error
    return (
      <section className="mx-auto my-auto w-full max-w-[36rem] space-y-5">
        <span className="grid size-16 place-items-center rounded-full bg-success-bg text-primary">
          {justVerified ? (
            <CheckCircle2 aria-hidden="true" className="size-9" />
          ) : (
            <CreditCard aria-hidden="true" className="size-9" />
          )}
        </span>
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            {justVerified ? 'Email verified' : 'Continue your setup'}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {justVerified && 'Your registration is saved. '}
            Choose a plan and complete payment to activate your workspace.
          </p>
        </div>
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-[#d8ebe4] bg-[#f2f8f6] p-4 text-sm leading-relaxed text-[#254b45]"
        >
          {loading ? (
            <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
          ) : (
            <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
          )}
          <span>
            {loading
              ? 'Loading plans…'
              : error || 'No plans are available yet. Use the payment link in your email to check back later.'}
          </span>
        </div>
        <Button
          type="button"
          disabled={loading}
          onClick={() => load(1)}
          className="h-12 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          Try again
        </Button>
        <a
          href="/"
          className="mx-auto block w-fit p-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          Finish later
        </a>
      </section>
    )
  }

  return (
    <section className="mx-auto my-auto w-full max-w-[36rem] space-y-5">
      <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
        <CheckCircle2 aria-hidden="true" className="size-4" />
        Email verified
      </span>
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Choose your plan</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Pay securely with Stripe. Your workspace activates automatically once payment is confirmed.
        </p>
      </div>

      <fieldset disabled={busy} aria-label="Subscription plans" className="m-0 grid min-w-0 gap-3.5 border-0 p-0">
        {data.results.map((plan) => (
          <label
            key={plan.id}
            className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 overflow-hidden break-words rounded-2xl border border-[#ccdcd9] p-5 transition-colors has-[:checked]:border-primary has-[:checked]:bg-[linear-gradient(120deg,#f4fff9,#edf8f5)] has-[:checked]:shadow-[0_0_0_1px_var(--vms-primary),0_8px_24px_#16493c0c] focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-primary sm:grid-cols-[auto_minmax(0,1fr)_auto]"
          >
            <input
              type="radio"
              name="plan"
              checked={plan.id === selected?.id}
              onChange={() => setSelected(plan)}
              className="size-4 accent-primary"
            />
            <span>
              <strong className="block text-lg text-foreground">{plan.name}</strong>
              {plan.featured && (
                <small className="mt-1 inline-block rounded-full bg-[#c7f5db] px-2.5 py-0.5 text-xs font-medium text-[#0b493c]">
                  Recommended
                </small>
              )}
            </span>
            <span className="col-start-2 font-bold text-foreground sm:col-start-auto">
              {plan.currency} {plan.price}{' '}
              <em className="text-xs font-normal not-italic text-muted-foreground">
                / {plan.cycle === 'annual' ? 'year' : 'month'}
              </em>
            </span>
            <span className="col-start-2 -col-end-1 text-sm leading-relaxed text-muted-foreground">
              {plan.branch_limit} branches · {plan.employee_limit} employees · {plan.gate_limit} gates
              <br />
              {plan.monthly_visit_limit.toLocaleString()} visits per month · {plan.storage_gb} GB storage
            </span>
            <span className="col-start-2 -col-end-1 text-sm font-semibold capitalize text-primary">
              {plan.modules.join('   /   ')}
            </span>
          </label>
        ))}
      </fieldset>

      <div className="flex flex-wrap gap-4">
        {page > 1 && (
          <button
            type="button"
            disabled={busy}
            onClick={() => load(page - 1)}
            className="text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
          >
            Previous
          </button>
        )}
        {data.has_next && (
          <button
            type="button"
            disabled={busy}
            onClick={() => load(page + 1)}
            className="text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
          >
            More plans
          </button>
        )}
      </div>

      {error && (
        <div className="space-y-2">
          <Alert variant="destructive" className="border-destructive/20 bg-(--alert-bg)">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <button
            type="button"
            onClick={() => load(1)}
            className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            Reload plans
          </button>
        </div>
      )}

      {selected && (
        <div className="space-y-2">
          <Button
            type="button"
            disabled={busy}
            onClick={checkout}
            className="h-12 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            {busy ? 'Opening Stripe…' : 'Continue to Stripe'}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Renews {selected.cycle} until cancelled. We’ll email your password setup link after payment.
          </p>
        </div>
      )}

      <a
        href="/"
        className="mx-auto block w-fit p-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
      >
        Finish later
      </a>
    </section>
  )
}
