import { Archive, Building2, CircleCheckBig, CirclePause, Clock3 } from 'lucide-react'
import type { ApplicationTotals, StatusFilter } from '@/features/tenants/applications'
import { cn } from '@/shared/utils/cn'

const cards = [
  ['', 'Total companies', Building2, 'bg-emerald-100 text-emerald-800'],
  ['active', 'Active clients', CircleCheckBig, 'bg-teal-100 text-teal-800'],
  ['pending', 'Onboarding', Clock3, 'bg-amber-100 text-amber-800'],
  ['suspended', 'Suspended', CirclePause, 'bg-violet-100 text-violet-700'],
  ['closed', 'Closed', Archive, 'bg-slate-100 text-slate-600'],
] as const

type Props = {
  totals?: ApplicationTotals
  status: StatusFilter
  disabled: boolean
  select: (status: StatusFilter) => void
}

export function CompanySummary({ totals, status, disabled, select }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3 @3xl:grid-cols-5 @5xl:gap-4" role="group" aria-label="Filter companies by status">
      {cards.map(([key, label, Icon, color]) => (
        <button type="button" key={key} disabled={disabled} aria-pressed={key === status}
          onClick={() => select(key === status ? '' : key)}
          className="relative overflow-hidden rounded-lg border border-slate-200 bg-white p-4 text-left shadow-xs transition-colors hover:border-emerald-400 aria-pressed:before:absolute aria-pressed:before:inset-x-0 aria-pressed:before:top-0 aria-pressed:before:h-1 aria-pressed:before:bg-emerald-600 first:col-span-2 @3xl:first:col-span-1">
          <span className={cn('grid size-9 place-items-center rounded-md', color)}><Icon aria-hidden="true" className="size-5" /></span>
          <span className="mt-3 block text-xs font-medium text-slate-600">{label}</span>
          <strong className="mt-1 block text-2xl leading-7 font-semibold tracking-tight tabular-nums">
            {totals ? (key ? totals[key] : Object.values(totals).reduce((sum, value) => sum + value, 0)).toLocaleString() : '—'}
          </strong>
        </button>
      ))}
    </div>
  )
}
