import { ListFilter } from 'lucide-react'
import { FilterSelect } from '@/shared/components/forms/FilterSelect'
import { APPLICATION_STATUS_FILTER_LABELS } from '../constants/application.constants'
import type { StatusFilter } from '../types/application.types'

const statusMarkers = {
  '': 'border border-muted-foreground',
  pending: 'bg-blue-600',
  active: 'bg-emerald-600',
  suspended: 'bg-amber-500',
  closed: 'bg-slate-500',
} satisfies Record<StatusFilter, string>

type Props = {
  value: StatusFilter
  onValueChange: (status: StatusFilter) => void
  disabled: boolean
}

export function ApplicationStatusFilter(props: Props) {
  return (
    <FilterSelect {...props} label="Filter by status" icon={ListFilter}
      options={APPLICATION_STATUS_FILTER_LABELS} markerColors={statusMarkers} className="w-48" />
  )
}
