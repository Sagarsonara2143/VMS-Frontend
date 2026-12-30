import { Archive, CheckCircle2, Clock, LayoutGrid, PauseCircle, type LucideIcon } from 'lucide-react'
import type { MetricTone } from '@/shared/types/metric.types'
import type { StatusFilter } from '../types/application.types'

export const APPLICATION_STATUS_META: Record<
  StatusFilter,
  {
    label: string
    icon: LucideIcon
    tone: MetricTone
    subtitle: string
  }
> = {
  '': {
    label: 'All applications',
    icon: LayoutGrid,
    tone: 'info',
    subtitle: 'Total organizations',
  },
  pending: {
    label: 'Pending',
    icon: Clock,
    tone: 'warning',
    subtitle: 'Awaiting checkout',
  },
  active: {
    label: 'Active',
    icon: CheckCircle2,
    tone: 'success',
    subtitle: 'Verified workspaces',
  },
  suspended: {
    label: 'Suspended',
    icon: PauseCircle,
    tone: 'danger',
    subtitle: 'Temporarily paused',
  },
  closed: {
    label: 'Closed',
    icon: Archive,
    tone: 'neutral',
    subtitle: 'Archived records',
  },
}
