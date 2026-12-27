import { apiConfig } from '../../../config/env.config.ts'

export class ApiError extends Error {
  readonly status: number
  readonly requestId: string | null

  constructor(status: number, requestId: string | null = null) {
    super('Request failed')
    this.status = status
    this.requestId = requestId
  }
}

export async function requestJson<T>(
  path: string,
  validate: (value: unknown) => value is T,
  signal: AbortSignal,
  options: Pick<RequestInit, "method" | "headers" | "body"> = {},
): Promise<T> {
  const url = path.startsWith('/health/') ? path : apiConfig.base + path
  const deadline = AbortSignal.timeout(apiConfig.timeoutMs)
  try {
    const response = await fetch(url, {
      ...options,
      credentials: 'same-origin',
      headers: { Accept: 'application/json', ...options.headers },
      signal: AbortSignal.any([signal, deadline]),
      cache: 'no-store',
      redirect: 'error',
    })
    const id = response.headers.get('X-Request-ID')
    if (!response.ok) throw new ApiError(response.status, id)
    const body: unknown = response.status === 204 ? null : await response.json()
    if (!validate(body)) throw new ApiError(502, id)
    return body
  } catch (error) {
    if (signal.aborted || error instanceof ApiError) throw error
    throw new ApiError(deadline.aborted ? 408 : 0)
  }
}

export const getJson = requestJson

export function browserPost<T>(
  path: string,
  validate: (value: unknown) => value is T,
  body?: Record<string, unknown>,
): Promise<T> {
  const run = async () => {
    const signal = new AbortController().signal
    const { csrf } = await requestJson('auth/csrf/', (value): value is { csrf: string } =>
      !!value && typeof value === 'object' && 'csrf' in value &&
      typeof value.csrf === 'string' && value.csrf.length > 0, signal)
    return requestJson(path, validate, signal, {
      method: 'POST',
      headers: { 'X-CSRFToken': csrf, 'Content-Type': 'application/json' },
      body: JSON.stringify(body ?? {}),
    })
  }
  return globalThis.navigator?.locks
    ? navigator.locks.request('vms-session', run)
    : run()
}
