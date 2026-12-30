import type { LucideIcon } from 'lucide-react'

export type MetricTone = 'info' | 'warning' | 'success' | 'danger' | 'neutral'

export type MetricCardProps = {
  label: string
  value: number | string
  icon: LucideIcon
  tone?: MetricTone
  active?: boolean
  disabled?: boolean
  subtitle?: string
  className?: string
  onClick?: () => void
}
