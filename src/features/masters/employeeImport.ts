import { authenticatedPost } from '../auth/session.ts'
import { isRecord } from '../../shared/services/api/errors.ts'
import { downloadCsv } from '../../shared/utils/csv.ts'
import { IMPORT_EXISTING_CODE_MESSAGE, IMPORT_REPEATED_CODE_MESSAGE } from './constants/master.constants.ts'

export const employeeImportMaxRows = 100
export const importDirectoryResources = ['branches', 'departments', 'designations'] as const
export type ImportDirectoryResource = typeof importDirectoryResources[number]
export const employeeImportMaxBytes = 256 * 1024
const employeeImportTimeoutMs = 60000
export const employeeImportColumns = [
  'name', 'code', 'branch_code', 'department_code', 'designation_code',
  'email', 'mobile', 'is_host', 'status', 'is_active',
] as const

export type ImportError = { row: number; errors: Record<string, string[]> }
export type ImportResult = { total: number; created: number; rejected: number; errors: ImportError[] }

/** Group known duplicate reasons while preserving every other field error. */
export function groupImportErrors(result: ImportResult) {
  const existingRows: number[] = []
  const repeatedRows: number[] = []
  const issues: ImportError[] = []
  for (const row of result.errors) {
    if (row.errors.code?.includes(IMPORT_EXISTING_CODE_MESSAGE)) existingRows.push(row.row)
    if (row.errors.code?.includes(IMPORT_REPEATED_CODE_MESSAGE)) repeatedRows.push(row.row)
    const errors = Object.fromEntries(Object.entries(row.errors).flatMap(([field, messages]) => {
      const remaining = field === 'code' ? messages.filter(message =>
        message !== IMPORT_EXISTING_CODE_MESSAGE && message !== IMPORT_REPEATED_CODE_MESSAGE) : messages
      return remaining.length ? [[field, remaining]] : []
    }))
    if (Object.keys(errors).length) issues.push({ row: row.row, errors })
  }
  return { existingRows, repeatedRows, issues }
}

export function isImportResult(value: unknown): value is ImportResult {
  if (!isRecord(value) || !Number.isInteger(value.total) || typeof value.total !== 'number' ||
      value.total < 1 || value.total > employeeImportMaxRows || !Number.isInteger(value.created) ||
      typeof value.created !== 'number' || value.created < 0 || !Number.isInteger(value.rejected) ||
      typeof value.rejected !== 'number' || value.rejected < 0 || value.created + value.rejected !== value.total ||
      !Array.isArray(value.errors) || value.errors.length !== value.rejected) return false
  const rows = new Set<number>()
  return value.errors.every((item: unknown) => {
    if (!isRecord(item) || typeof item.row !== 'number' || !Number.isInteger(item.row) || item.row < 2 ||
        rows.has(item.row) || !isRecord(item.errors) || !Object.keys(item.errors).length ||
        !Object.values(item.errors).every(messages => Array.isArray(messages) && messages.length > 0 &&
          messages.every(message => typeof message === 'string' && message.length > 0))) return false
    rows.add(item.row)
    return true
  })
}

export function importEmployees(company: string, csv: string, signal: AbortSignal): Promise<ImportResult> {
  if (new TextEncoder().encode(csv).length > employeeImportMaxBytes) {
    return Promise.reject(new Error('Choose a CSV file no larger than 256 KiB.'))
  }
  return authenticatedPost('tenants/' + encodeURIComponent(company) + '/employees/import/',
    { csv }, isImportResult, signal, 'POST', employeeImportTimeoutMs)
}

export function downloadEmployeeTemplate() {
  downloadCsv('vms-employee-import.csv', employeeImportColumns.join(',') + '\r\n')
}
