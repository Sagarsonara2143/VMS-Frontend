import {
  APPLICATION_STATUS_BADGE_LABELS,
  BILLING_VALIDATION_LABELS,
  DECISION_LABELS,
} from '../constants/application.constants.ts'
import type { Application } from '../types/application.types.ts'

export { DECISION_LABELS }

export function getCompanyInitial(name: string): string {
  return name.trim().slice(0, 1).toUpperCase() || '?'
}

export function formatSubmittedDate(createdAt?: string): string {
  if (!createdAt) return '—'
  const timestamp = Date.parse(createdAt)
  if (!Number.isFinite(timestamp)) return '—'
  return new Date(timestamp).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function getStatusLabel(status: Application['status']): string {
  return APPLICATION_STATUS_BADGE_LABELS[status]
}

export function getBillingValidationLabel(planValid?: boolean): string {
  return planValid ? BILLING_VALIDATION_LABELS.validated : BILLING_VALIDATION_LABELS.awaiting
}
