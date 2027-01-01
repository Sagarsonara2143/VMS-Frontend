type FieldErrors = Record<string, string[]>

export function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function fieldErrors(value: unknown, prefix = '', depth = 0): FieldErrors {
  if (depth > 6) return {}
  if (typeof value === 'string') return { [prefix || 'non_field_errors']: [value] }
  if (Array.isArray(value) && value.every(item => typeof item === 'string')) {
    return { [prefix || 'non_field_errors']: value }
  }
  if (!isRecord(value) && !Array.isArray(value)) return {}
  return Object.fromEntries(Object.entries(value).flatMap(([key, child]) =>
    Object.entries(fieldErrors(child, prefix ? prefix + '.' + key : key, depth + 1))))
}

export class ApiError extends Error {
  readonly status: number
  readonly requestId: string | null
  readonly code: string
  readonly errors: FieldErrors
  readonly retryAfter: number | null

  constructor(status: number, requestId: string | null = null, body?: unknown, retryAfter?: string | null) {
    const failure = isRecord(body) && body.success === false && typeof body.message === 'string'
    const data = failure && isRecord(body.data) ? body.data : {}
    super(failure ? String(body.message) : 'Request failed')
    this.status = status
    const seconds = Number(retryAfter)
    this.retryAfter = Number.isSafeInteger(seconds) && seconds > 0 ? seconds : null
    this.requestId = requestId ?? (typeof data.request_id === 'string' ? data.request_id : null)
    this.code = typeof data.code === 'string' ? data.code : 'request_failed'
    const hasFields = (status === 400 && this.code === 'validation_error') ||
      (status === 409 && (this.code === 'company_code_taken' || this.code === 'conflict'))
    this.errors = hasFields ? fieldErrors(data.errors) : {}
  }
}

export function validationMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return ''
  return Object.entries(error.errors).flatMap(([path, messages]) => {
    const field = path.split('.').at(-1) ?? ''
    const name = field === 'non_field_errors' ? '' : field.replaceAll('_', ' ')
    const label = name ? name[0].toUpperCase() + name.slice(1) + ' — ' : ''
    return messages.map(message => label + message)
  }).join(' ')
}
