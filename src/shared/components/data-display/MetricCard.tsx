import type { ReactNode } from 'react'
import { Skeleton } from '@/shared/components/ui/skeleton'
import {
  METRIC_ACTIVE_CARD_CLASSES,
  METRIC_ICON_TONE_CLASSES,
  METRIC_IDLE_CARD_CLASSES,
} from '@/shared/constants/metric.constants'
import type { MetricCardProps } from '@/shared/types/metric.types'
import { cn } from '@/shared/utils/cn'

export function MetricCard({
  label,
  value,
  icon: Icon,
  tone = 'info',
  active = false,
  disabled = false,
  subtitle,
  className,
  onClick,
}: MetricCardProps) {
  const interactive = Boolean(onClick)
  const cardClasses = cn(
    'group relative flex w-full flex-col items-start gap-1.5 rounded-2xl border p-4 text-left transition-all duration-150 sm:p-5',
    active ? METRIC_ACTIVE_CARD_CLASSES : METRIC_IDLE_CARD_CLASSES,
    interactive &&
      'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50',
    className,
  )

  const content = (
    <>
      <div className="flex w-full items-center justify-between gap-2">
        <span
          className={cn(
            'grid size-9 place-items-center rounded-xl transition-colors',
            active ? 'bg-white/15 text-metric-active-icon ring-1 ring-white/15' : METRIC_ICON_TONE_CLASSES[tone],
          )}
        >
          <Icon aria-hidden="true" className="size-4" />
        </span>
        {active && (
          <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-medium text-metric-active-strong">
            Selected
          </span>
        )}
      </div>

      <span
        className={cn(
          'mt-1.5 text-sm font-medium',
          active ? 'text-metric-active-strong' : 'text-muted-foreground',
        )}
      >
        {label}
      </span>

      <strong
        className={cn(
          'text-3xl leading-none font-semibold tracking-tight tabular-nums',
          active ? 'text-white' : 'text-foreground',
        )}
      >
        {value}
      </strong>

      {subtitle && (
        <span
          className={cn(
            'text-xs',
            active ? 'text-metric-active-muted' : 'text-muted-foreground',
          )}
        >
          {subtitle}
        </span>
      )}
    </>
  )

  if (onClick) {
    return (
      <button
        type="button"
        disabled={disabled}
        aria-pressed={active}
        onClick={onClick}
        className={cardClasses}
      >
        {content}
      </button>
    )
  }

  return <div className={cardClasses}>{content}</div>
}

export function MetricCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('space-y-3 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5', className)}>
      <Skeleton className="size-9 rounded-xl" />
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-8 w-12" />
    </div>
  )
}

export function MetricCardGrid({
  children,
  className,
  ...props
}: {
  children: ReactNode
  className?: string
  role?: string
  'aria-label'?: string
}) {
  return (
    <div
      className={cn('grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5', className)}
      {...props}
    >
      {children}
    </div>
  )
}
