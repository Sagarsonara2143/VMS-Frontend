import { CustomerPortal } from '../CustomerPortal'

export function SubscriptionPage() {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h2 className="mb-2 text-lg font-semibold text-foreground">Subscription & billing</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Manage your company subscription through the Stripe customer portal.
      </p>
      <CustomerPortal />
    </div>
  )
}
