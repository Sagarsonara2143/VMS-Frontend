import type { MetricTone } from '../types/metric.types'

export const METRIC_ICON_TONE_CLASSES: Record<MetricTone, string> = {
  info: 'bg-info-bg text-info ring-1 ring-info/15',
  warning: 'bg-warning-bg text-warning ring-1 ring-warning/15',
  success: 'bg-success-bg text-success ring-1 ring-success/15',
  danger: 'bg-danger-bg text-danger ring-1 ring-danger/15',
  neutral: 'bg-neutral-bg text-neutral ring-1 ring-neutral/15',
}

export const METRIC_ACTIVE_CARD_CLASSES =
  'border-primary/40 before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-primary'

export const METRIC_IDLE_CARD_CLASSES =
  'border-border hover:border-primary/40'
