export const APPLICATION_STATUS_VALUES = ['pending', 'active', 'suspended', 'closed'] as const

export type ApplicationStatus = (typeof APPLICATION_STATUS_VALUES)[number]
export type StatusFilter = ApplicationStatus | ''
export type Decision = 'suspend' | 'reactivate'

export type Application = {
  id: string
  code: string
  name: string
  status: ApplicationStatus
  created_at?: string
  plan_valid?: boolean
}

export type ApplicationTotals = Record<ApplicationStatus, number>

export type ApplicationPage = {
  can_manage: boolean
  totals?: ApplicationTotals
  results: Application[]
  next: string | null
  previous: string | null
}

export type ApplicationQuery = {
  number: number
  search: string
  status: StatusFilter
}
