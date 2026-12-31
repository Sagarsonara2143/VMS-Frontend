import { cn } from '@/shared/utils/cn'

export type StatusTone = 'pending' | 'active' | 'suspended' | 'closed'

const toneClasses: Record<StatusTone, string> = {
  pending: 'border-info/20 bg-info-bg text-info',
  active: 'border-success/20 bg-success-bg text-success',
  suspended: 'border-warning/20 bg-warning-bg text-warning',
  closed: 'border-border bg-muted text-muted-foreground',
}

export function StatusBadge({
  tone,
  label,
  className,
}: {
  tone: StatusTone
  label: string
  className?: string
}) {
  return (
    <span
      data-status={tone}
      className={cn(
        'inline-flex max-w-full w-fit items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium capitalize',
        toneClasses[tone],
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
      {label}
    </span>
  )
}
