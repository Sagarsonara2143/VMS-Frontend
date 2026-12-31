import { Pagination, type PageRange } from '@/shared/components/data-display/Pagination'
import type { ReactNode } from 'react'
import { Layers, RefreshCw } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Skeleton } from '@/shared/components/ui/skeleton'
import type { Plan } from '../client'
import { PlanCard } from './PlanCard'
import { AdminPlanCard } from './AdminPlanCard'

const grid = 'grid min-w-0 gap-4 @3xl:grid-cols-2'

type Props = {
  variant?: 'default' | 'admin'
  plans?: Plan[]
  failure?: string
  empty?: string
  range?: PageRange
  hasNext?: boolean
  page: number
  disabled: boolean
  retry: () => void
  navigate: (page: number) => void
  children: (plan: Plan) => ReactNode
}

export function PlanGrid({ plans, failure, empty, retry, range, hasNext, page, navigate, disabled, children, variant = 'default' }: Props) {
  const Card = variant === 'admin' ? AdminPlanCard : PlanCard
  if (failure) return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg border bg-card p-4 text-sm">
      <span className="text-destructive">{failure}</span>
      <Button type="button" size="sm" variant="outline" onClick={retry}><RefreshCw />Retry</Button>
    </div>
  )
  if (!plans) return (
    <div className={grid} role="status">
      <span className="sr-only">Loading plans…</span>
      {[1, 2].map((id) => (
        <div key={id} className="space-y-4 rounded-xl border bg-card p-4">
          <Skeleton className="h-9 w-2/5" />
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-25" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-8" />
        </div>
      ))}
    </div>
  )
  return (
    <>
      {plans.length ? (
        <div className={grid}>
          {plans.map((plan) => <Card key={plan.id} plan={plan}>{children(plan)}</Card>)}
        </div>
      ) : (
        <div role="status" className="rounded-xl border border-dashed bg-card px-4 py-9 text-center text-sm text-muted-foreground">
          <Layers className="mx-auto mb-2 size-5" aria-hidden="true" />
          {empty ?? 'No plans available. Create a plan under Plans and pricing.'}
        </div>
      )}
      <Pagination hideSinglePage={variant !== 'admin'} label="Plan pages" currentPage={page} onPageChange={navigate} range={range}
        hasPrevious={page > 1} hasNext={hasNext} disabled={disabled} />
    </>
  )
}
