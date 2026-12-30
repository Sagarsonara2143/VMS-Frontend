import { PlansPanel } from '../PlansPanel'

export function PlansPage() {
  return (
    <div className="@container min-w-0 space-y-4">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Plans and pricing</h1>
        <p className="text-sm text-muted-foreground">Manage subscription prices, usage limits and registration visibility.</p>
      </header>
      <PlansPanel />
    </div>
  )
}
