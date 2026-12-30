import type { MetricTone } from '../types/metric.types'

export const METRIC_ICON_TONE_CLASSES: Record<MetricTone, string> = {
  info: 'bg-info-bg text-info ring-1 ring-info/15',
  warning: 'bg-warning-bg text-warning ring-1 ring-warning/15',
  success: 'bg-success-bg text-success ring-1 ring-success/15',
  danger: 'bg-[#ffe8e5] text-[#b03931] ring-1 ring-[#b03931]/15',
  neutral: 'bg-[#edeefa] text-[#5a5896] ring-1 ring-[#5a5896]/15',
}

export const METRIC_ACTIVE_CARD_CLASSES =
  'border-[#15574a] bg-[linear-gradient(135deg,#135b51_0%,#0e3a3d_100%)] text-[#caede2] shadow-md ring-1 ring-[#15574a]/20'

export const METRIC_IDLE_CARD_CLASSES =
  'border-border bg-card text-muted-foreground shadow-xs hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md'
