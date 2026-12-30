import { cn } from '@/shared/utils/cn'

export type StatusTone = 'pending' | 'active' | 'suspended' | 'closed'

const toneClasses: Record<StatusTone, string> = {
  pending: 'bg-warning-bg text-warning',
  active: 'bg-success-bg text-success',
  suspended: 'bg-[#ffe8e5] text-[#b03931]',
  closed: 'bg-[#edeefa] text-[#5a5896]',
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
        'inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize',
        toneClasses[tone],
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  )
}
