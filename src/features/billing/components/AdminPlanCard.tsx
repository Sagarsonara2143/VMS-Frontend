import type { ReactNode } from 'react'
import { Check, Minus, Star } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import type { Plan } from '../client'
import { formatPrice, limitKeys, limits, modules, statusOf } from '../plans'

export function AdminPlanCard({ plan, children }: { plan: Plan; children?: ReactNode }) {
  const status = statusOf(plan)
  return <article className={cn('@container/admin-plan relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xs',
    plan.featured && 'border-primary/40 before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:bg-primary')}>
    <div className="flex-1 space-y-4 p-4">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="break-words text-sm font-semibold tracking-tight">{plan.name}</h3>
            {plan.featured && <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
              <Star aria-hidden="true" className="size-3" />Featured
            </span>}
          </div>
          <p className="break-all font-mono text-[11px] text-muted-foreground">{plan.code}</p>
        </div>
        <span className={cn('inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground',
          status === 'Published' && 'bg-success-bg text-success', status === 'Unavailable' && 'bg-destructive/10 text-destructive')}>
          <span aria-hidden="true" className="size-1 rounded-full bg-current" />{status}
        </span>
      </header>
      <p className="flex flex-wrap items-baseline gap-1.5 text-xs text-muted-foreground">
        <strong className="text-2xl font-semibold tracking-tight text-foreground">{formatPrice(plan)}</strong>{plan.cycle === 'annual' ? '/year' : '/month'}
      </p>
      <dl className="grid grid-cols-1 overflow-hidden rounded-lg border border-border bg-muted/20 @sm/admin-plan:grid-cols-2">
        {limitKeys.map((key, index) => <div key={key} className={cn('flex min-w-0 items-center justify-between gap-2 px-2.5 py-2 text-[11px]',
          index % 2 === 1 && '@sm/admin-plan:border-l', index < limitKeys.length - 1 && 'border-b',
          index >= limitKeys.length - 2 && '@sm/admin-plan:border-b-0')}>
          <dt className="text-muted-foreground">{limits[key]}</dt>
          <dd className="shrink-0 font-semibold tabular-nums">{plan[key].toLocaleString()}{key === 'storage_gb' ? ' GB' : key === 'grace_days' ? plan[key] === 1 ? ' day' : ' days' : ''}</dd>
        </div>)}
      </dl>
      <ul aria-label="Modules" className="flex flex-wrap gap-x-4 gap-y-2 text-[11px]">
        {Object.entries(modules).map(([key, label]) => {
          const included = plan.modules.includes(key)
          const Icon = included ? Check : Minus
          return <li key={key} className={cn('flex items-center gap-1.5', !included && 'text-muted-foreground')}>
            <Icon aria-hidden="true" className={cn('size-3.5 rounded-full p-0.5', included ? 'bg-success-bg text-success' : 'bg-muted text-muted-foreground')} />
            {label}<span className="sr-only">{included ? ' included' : ' excluded'}</span>
          </li>
        })}
      </ul>
    </div>
    {children && <footer className="flex flex-wrap items-center gap-1 border-t border-border px-2 py-2 [&_button]:h-7 [&_button]:px-2 [&_button]:text-[11px] [&_svg]:size-3.5">{children}</footer>}
  </article>
}
