import {
  MetricCard,
  MetricCardGrid,
  MetricCardSkeleton,
} from '@/shared/components/data-display/MetricCard'
import { APPLICATION_STATUS_META } from '../constants/applicationStats.constants'
import {
  APPLICATION_STATUS_VALUES,
  type ApplicationTotals,
  type StatusFilter,
} from '../types/application.types'

type ApplicationStatsProps = {
  totals?: ApplicationTotals
  activeStatus: StatusFilter
  busy: boolean
  isLoading: boolean
  onSelect: (status: StatusFilter) => void
}

const STAT_KEYS: readonly StatusFilter[] = ['', ...APPLICATION_STATUS_VALUES]

export function ApplicationStats({
  totals,
  activeStatus,
  busy,
  isLoading,
  onSelect,
}: ApplicationStatsProps) {
  if (isLoading && !totals) {
    return (
      <MetricCardGrid aria-label="Loading application statistics">
        {STAT_KEYS.map((status, index) => (
          <MetricCardSkeleton
            key={status || 'all'}
            className={index === 0 ? 'max-sm:col-span-2' : undefined}
          />
        ))}
      </MetricCardGrid>
    )
  }

  if (!totals) return null

  const totalCount = Object.values(totals).reduce((sum, count) => sum + count, 0)

  return (
    <MetricCardGrid role="group" aria-label="Application status">
      {STAT_KEYS.map((status, index) => {
        const meta = APPLICATION_STATUS_META[status]
        const count = status ? totals[status] : totalCount

        return (
          <MetricCard
            key={status || 'all'}
            label={meta.label}
            value={count}
            icon={meta.icon}
            tone={meta.tone}
            subtitle={meta.subtitle}
            active={activeStatus === status}
            disabled={busy}
            className={index === 0 ? 'max-sm:col-span-2' : undefined}
            onClick={() => onSelect(status)}
          />
        )
      })}
    </MetricCardGrid>
  )
}
