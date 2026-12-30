import { CalendarDays, CheckCircle2, CreditCard, Info, RefreshCw } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import { useEffect, useState } from 'react'
import { Button } from '@/shared/components/ui/button'
import { getSubscription, issueCheckout, type Plan } from './client'
import { errorText, useBillingAction } from './hooks/useBillingAction'
import { PlanGrid } from './components/PlanGrid'
import { usePlans } from './hooks/usePlans'

function Catalog({ busy, checkout }: { busy: boolean; checkout: (plan: Plan) => void }) {
  const [page, setPage] = useState(1)
  const catalog = usePlans(page)
  return (
    <div className="@container space-y-4">
      <div>
        <h3 className="text-base font-semibold">Choose a subscription</h3>
        <p className="mt-1 text-sm text-muted-foreground">Compare available plans, then generate a payment link for this company.</p>
      </div>
    <PlanGrid {...catalog} page={page} navigate={setPage} disabled={busy}>
      {(plan) => plan.is_available && Number(plan.price) > 0 && (
        <Button type="button" variant="primaryAction" disabled={busy} onClick={() => checkout(plan)}className="w-full">Choose this plan</Button>
      )}
    </PlanGrid>
    </div>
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
    <section className="@container overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><CreditCard aria-hidden="true" className="size-5" /></span>
          <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">Current subscription</p>
          <h3 className="text-base font-semibold text-foreground">{info.plan_code || 'No plan assigned'}</h3>
          </div>
        </div>
        <div className="flex items-center gap-2">
        <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium capitalize',
          info.status === 'active' ? 'bg-success-bg text-success' : 'bg-warning-bg text-warning')}>
          <span className="size-1.5 rounded-full bg-current" />
          {info.status}
        </span>
        <Button type="button" variant="outline" size="sm" onClick={refresh} disabled={busy} className="gap-1.5">
          <RefreshCw aria-hidden="true" className="size-3.5" />Refresh
        </Button>
        </div>
      </div>
      <div className="space-y-4 p-5">
      {(info.paid_through || info.ends_at) && (
        <dl className="grid gap-4 sm:grid-cols-2">
          {info.paid_through && (
            <div className="space-y-2 rounded-lg border border-border/60 bg-muted/30 p-4">
              <CalendarDays aria-hidden="true" className="size-4 text-muted-foreground" />
              <dt className="text-xs text-muted-foreground">Paid through</dt>
              <dd className="text-sm font-medium tabular-nums">{new Date(info.paid_through).toLocaleDateString()}</dd>
            </div>
          )}
          {info.ends_at && (
            <div className="space-y-2 rounded-lg border border-border/60 bg-muted/30 p-4">
              <CalendarDays aria-hidden="true" className="size-4 text-muted-foreground" />
              <dt className="text-xs text-muted-foreground">Access deadline</dt>
              <dd className="text-sm font-medium tabular-nums">{new Date(info.ends_at).toLocaleString()}</dd>
            </div>
          )}
        </dl>
      )}
      {info.stripe_enabled && (
        <p className="flex items-start gap-2 rounded-lg bg-muted/60 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
          <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />Stripe test mode · Payments can take up to a minute to appear. Refresh after checkout.
        </p>
      )}
      {info.status === 'grace' && (
        <p className="text-sm text-muted-foreground">
          Renewal overdue. Access ends at the deadline unless payment is confirmed.
        </p>
      )}
      {info.status === 'active' && (
        <p className="flex items-start gap-2 rounded-lg bg-success-bg/50 p-3 text-sm text-success">
          <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />Paid access is confirmed. Customers can manage their subscription through Stripe.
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
              variant="primaryAction"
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
      </div>
    </section>
  )
}
