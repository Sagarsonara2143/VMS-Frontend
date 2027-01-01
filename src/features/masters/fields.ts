import type { Resource, Row } from './api.ts'

/** Build writable form fields; edits contain only values different from the saved row. */
export function masterFields(data: FormData, resource: Resource, original?: Row | null) {
  const fields: Record<string, string | boolean> = {}
  data.forEach((value, name) => { fields[name] = String(value).trim() })
  fields.is_active = data.has('is_active')
  if (resource === 'employees') fields.is_host = data.has('is_host')
  if (!original) return fields
  return Object.fromEntries(Object.entries(fields).filter(([name, value]) => value !== (original[name] ?? '')))
}
