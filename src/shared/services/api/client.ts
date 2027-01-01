import { apiConfig } from '../../../config/env.config.ts'

import { ApiError, isRecord } from './errors.ts'
import { withApiNotifications } from './notifications.ts'

export { ApiError, validationMessage } from './errors.ts'

export function isEmptyData(value: unknown): value is Record<string, never> {
  return isRecord(value) && Object.keys(value).length === 0
}

export async function requestJson<T>(
  path: string,
  validate: (value: unknown) => value is T,
  signal: AbortSignal,
  options: Pick<RequestInit, "method" | "headers" | "body"> & { timeoutMs?: number; notification?: boolean } = {},
): Promise<T> {
  if (options.notification !== false) {
    return withApiNotifications(path, options.method ?? 'GET',
      () => requestJson(path, validate, signal, { ...options, notification: false }), signal)
  }
  const url = path.startsWith('/health/') ? path : apiConfig.base + path
  const { timeoutMs = apiConfig.timeoutMs, method, body: payload, headers } = options
  const deadline = AbortSignal.timeout(timeoutMs)
  try {
    const response = await fetch(url, {
      method,
      body: payload,
      credentials: 'same-origin',
      headers: { Accept: 'application/json', ...headers },
      signal: AbortSignal.any([signal, deadline]),
      cache: 'no-store',
      redirect: 'error',
    })
    const id = response.headers.get('X-Request-ID')
    const body: unknown = await response.json().catch(() => undefined)
    if (!response.ok) throw new ApiError(response.status, id, body, response.headers.get('Retry-After'))
    if (!isRecord(body) || body.success !== true || typeof body.message !== 'string' ||
        !validate(body.data)) throw new ApiError(502, id)
    return body.data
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
      notification: false,
      method: 'POST',
      headers: { 'X-CSRFToken': csrf, 'Content-Type': 'application/json' },
      body: JSON.stringify(body ?? {}),
    })
  }
  return withApiNotifications(path, 'POST', () => globalThis.navigator?.locks
    ? navigator.locks.request('vms-session', run)
    : run())
}
