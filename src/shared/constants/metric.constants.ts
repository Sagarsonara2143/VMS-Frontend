import type { MetricTone } from '../types/metric.types'

export const METRIC_ICON_TONE_CLASSES: Record<MetricTone, string> = {
  info: 'bg-info-bg text-info ring-1 ring-info/15',
  warning: 'bg-warning-bg text-warning ring-1 ring-warning/15',
  success: 'bg-success-bg text-success ring-1 ring-success/15',
  danger: 'bg-[#ffe8e5] text-[#b03931] ring-1 ring-[#b03931]/15',
  neutral: 'bg-[#edeefa] text-[#5a5896] ring-1 ring-[#5a5896]/15',
}

export const METRIC_ACTIVE_CARD_CLASSES =
  'border-primary/40 before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-primary'

export const METRIC_IDLE_CARD_CLASSES =
  'border-border hover:border-primary/40'
