import type { Application } from '@/features/tenants/applications'
import { downloadCsv, serializeCsv } from '@/shared/utils/csv'
import { APPLICATION_STATUS_FILTER_LABELS } from '@/features/tenants/constants/application.constants'
import { getBillingValidationLabel } from '@/features/tenants/utils/applicationPresentation.ts'

export const columns = ['Company code', 'Industry', 'Registered', 'Billing status', 'Status'] as const
export type Column = typeof columns[number]

export function exportCompanies(rows: Application[]) {
  const records = [
    ['Company', ...columns],
    ...rows.map((row) => [row.name, row.code, row.industry ?? '', row.created_at ?? '',
      getBillingValidationLabel(row.plan_valid), APPLICATION_STATUS_FILTER_LABELS[row.status]]),
  ]
  downloadCsv('vms-companies.csv', serializeCsv(records))
}
