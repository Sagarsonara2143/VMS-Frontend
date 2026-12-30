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
    <PlanGrid {...catalog} page={page} navigate={setPage} disabled={busy}>
      {(plan) => plan.is_available && Number(plan.price) > 0 && (
        <Button type="button" variant="primaryAction" disabled={busy} onClick={() => checkout(plan)}>Set up Stripe Checkout</Button>
      )}
    </PlanGrid>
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
    </section>
  )
}
