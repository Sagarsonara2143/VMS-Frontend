import type { ReactNode } from 'react'
import { Check, Layers, Minus, Star, Zap } from 'lucide-react'
import { Badge } from '@/shared/components/ui/badge'
import { cn } from '@/shared/utils/cn'
import type { Plan } from '../client'
import { formatPrice, limitKeys, limits, modules, statusOf } from '../plans'

function PlanLimits({ plan }: { plan: Plan }) {
  return (
    <dl className="grid grid-cols-1 gap-3 text-sm">
      {limitKeys.map((key) => (
        <div key={key} className="flex items-start gap-2.5">
          <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" /><dt className="flex-1 text-muted-foreground">{limits[key]}</dt>
          <dd className="font-medium tabular-nums">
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
    <ul className="flex flex-col gap-3 text-sm" aria-label="Modules">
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
    <article className={cn('@container/card relative flex h-full min-h-[32rem] min-w-0 flex-col overflow-visible rounded-2xl border bg-card text-card-foreground shadow-xs',
      plan.featured && 'border-primary bg-gradient-to-b from-primary/5 to-card')}>
      {plan.featured && (
        <span className="absolute -top-3 right-4 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-sm">
          <Star aria-hidden="true" className="size-3.5" />Featured plan
        </span>
      )}
      <div className="flex-1 space-y-5 p-6">
        <div className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary">{plan.featured ? <Zap aria-hidden="true" className="size-6" /> : <Layers aria-hidden="true" className="size-6" />}</div>
        <header className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-semibold tracking-tight">{plan.name}</h3>

            </div>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {plan.cycle === 'annual' ? 'Annual' : 'Monthly'} subscription for your organization.
            </p>
            <p className="mt-1 font-mono text-[11px] text-muted-foreground">{plan.code}</p>
          </div>
          <Badge variant="secondary" className={cn(status === 'Published' && 'bg-success-bg text-success',
            status === 'Unavailable' && 'bg-destructive/10 text-destructive')}>
            <span className="size-1.5 rounded-full bg-current" />{status}
          </Badge>
        </header>
        <p className="flex flex-wrap items-baseline gap-1.5 text-xs text-muted-foreground">
          <strong className="text-3xl font-semibold tracking-tight text-foreground">{formatPrice(plan)}</strong>
          {plan.cycle === 'annual' ? '/year' : '/month'}
        </p>
        {children && <div className="flex flex-wrap gap-2">{children}</div>}
        <PlanLimits plan={plan} />
        <PlanFeatures plan={plan} />
      </div>

    </article>
  )
}
