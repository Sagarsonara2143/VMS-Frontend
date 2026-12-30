import type { Application } from '@/features/tenants/applications'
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
  const csv = records.map((record) => record.map((value) => {
    const text = /^\s*[=+@-]/.test(value) ? "'" + value : value
    return '"' + text.replaceAll('"', '""') + '"'
  }).join(',')).join('\r\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
  link.download = 'vms-companies.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
