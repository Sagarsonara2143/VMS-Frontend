import { cn } from '@/shared/utils/cn'

export type StatusTone = 'pending' | 'active' | 'suspended' | 'closed'

const toneClasses: Record<StatusTone, string> = {
  pending: 'border-blue-200 bg-blue-50 text-blue-800',
  active: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  suspended: 'border-amber-200 bg-amber-50 text-amber-800',
  closed: 'border-slate-200 bg-slate-50 text-slate-600',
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
