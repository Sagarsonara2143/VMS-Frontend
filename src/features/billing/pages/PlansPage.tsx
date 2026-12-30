import { PlansPanel } from '../Billing'

export function PlansPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-[clamp(1.8rem,2.5vw,2.55rem)] font-semibold leading-tight tracking-[-0.045em] text-foreground">
          Plans and pricing
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage published prices, modules and usage limits.
        </p>
      </div>
      <PlansPanel />
    </div>
  )
}
