import { Archive, Building2, CircleCheckBig, CirclePause, Clock3 } from 'lucide-react'
import type { ApplicationTotals, StatusFilter } from '@/features/tenants/applications'
import { MetricCard, MetricCardGrid } from '@/shared/components/data-display/MetricCard'

const cards = [
  ['', 'Total companies', Building2, 'success'],
  ['active', 'Active clients', CircleCheckBig, 'success'],
  ['pending', 'Onboarding', Clock3, 'warning'],
  ['suspended', 'Suspended', CirclePause, 'neutral'],
  ['closed', 'Closed', Archive, 'info'],
] as const

type Props = {
  totals?: ApplicationTotals
  status: StatusFilter
  disabled: boolean
  select: (status: StatusFilter) => void
}

export function CompanySummary({ totals, status, disabled, select }: Props) {
  return (
    <MetricCardGrid className="grid-cols-2 sm:grid-cols-2 xl:grid-cols-2 @3xl:grid-cols-5 @5xl:gap-4" role="group" aria-label="Filter companies by status">
      {cards.map(([key, label, Icon, tone]) => (
        <MetricCard key={key} disabled={disabled} active={key === status}
          label={label} icon={Icon} tone={tone}
          onClick={() => select(key === status ? '' : key)}
          className="first:col-span-2 @3xl:first:col-span-1"
          value={totals ? (key ? totals[key] : Object.values(totals).reduce((sum, value) => sum + value, 0)).toLocaleString() : '—'} />
      ))}
    </MetricCardGrid>
  )
}
