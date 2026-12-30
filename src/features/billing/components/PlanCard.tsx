import type { ReactNode } from 'react'
import { Check, Minus, Star } from 'lucide-react'
import { Badge } from '@/shared/components/ui/badge'
import { cn } from '@/shared/utils/cn'
import type { Plan } from '../client'
import { formatPrice, limitKeys, limits, modules, statusOf } from '../plans'

function PlanLimits({ plan }: { plan: Plan }) {
  return (
    <dl className="grid grid-cols-1 overflow-hidden rounded-lg border bg-muted/40 text-xs @xs/card:grid-cols-2">
      {limitKeys.map((key) => (
        <div key={key} className="flex flex-wrap items-center justify-between gap-x-2 border-b px-3 py-2 last:border-b-0 @xs/card:odd:border-r @xs/card:nth-last-2:border-b-0">
          <dt className="text-muted-foreground">{limits[key]}</dt>
          <dd className="ml-auto font-semibold tabular-nums">
            {plan[key].toLocaleString()}
            {key === 'storage_gb' && ' GB'}
            {key === 'grace_days' && (plan[key] === 1 ? ' day' : ' days')}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function PlanFeatures({ plan }: { plan: Plan }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs" aria-label="Modules">
      {Object.entries(modules).map(([key, label]) => {
        const included = plan.modules.includes(key)
        const Icon = included ? Check : Minus
        return (
          <li key={key} className={cn('flex items-center gap-1.5', !included && 'text-muted-foreground')}>
            <Icon aria-hidden="true" strokeWidth={3} className={cn('size-4 rounded-full p-0.5',
              included ? 'bg-success-bg text-success' : 'bg-muted text-muted-foreground')} />
            {label}<span className="sr-only">{included ? ' included' : ' excluded'}</span>
          </li>
        )
      })}
    </ul>
  )
}

export function PlanCard({ plan, children }: { plan: Plan; children?: ReactNode }) {
  const status = statusOf(plan)
  return (
    <article className={cn('@container/card relative flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs',
      plan.featured && 'border-primary/50 before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:bg-primary')}>
      <div className="flex-1 space-y-4 p-4">
        <header className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold tracking-tight">{plan.name}</h3>
              {plan.featured && <Badge className="bg-primary/10 text-primary"><Star aria-hidden="true" />Featured</Badge>}
            </div>
            <p className="mt-0.5 font-mono text-xs text-muted-foreground">{plan.code}</p>
          </div>
          <Badge variant="secondary" className={cn(status === 'Published' && 'bg-success-bg text-success',
            status === 'Unavailable' && 'bg-destructive/10 text-destructive')}>
            <span className="size-1.5 rounded-full bg-current" />{status}
          </Badge>
        </header>
        <p className="flex flex-wrap items-baseline gap-1.5 text-xs text-muted-foreground">
          <strong className="text-2xl font-semibold tracking-tight text-foreground">{formatPrice(plan)}</strong>
          {plan.cycle === 'annual' ? '/year' : '/month'}
        </p>
        <PlanLimits plan={plan} />
        <PlanFeatures plan={plan} />
      </div>
      {children && <footer className="flex flex-wrap items-center gap-1.5 border-t px-3 py-2.5">{children}</footer>}
    </article>
  )
}
