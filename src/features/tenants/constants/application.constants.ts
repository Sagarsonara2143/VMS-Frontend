import type { ApplicationStatus, Decision } from '../types/application.types.ts'

export const ALL_STATUS_FILTER_VALUE = '__all__'

export const APPLICATION_STATUS_FILTER_LABELS: Record<ApplicationStatus | '', string> = {
  '': 'All statuses',
  pending: 'Pending payment',
  active: 'Active',
  suspended: 'Suspended',
  closed: 'Closed',
}

export const APPLICATION_STATUS_BADGE_LABELS: Record<ApplicationStatus, string> = {
  pending: 'Pending payment',
  active: 'active',
  suspended: 'suspended',
  closed: 'closed',
}

export const DECISION_LABELS: Record<Decision, string> = {
  suspend: 'Suspend',
  reactivate: 'Reactivate',
}

export const BILLING_VALIDATION_LABELS = {
  validated: 'Validated',
  awaiting: 'Awaiting validation',
} as const
