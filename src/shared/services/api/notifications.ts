import toast from 'react-hot-toast'
import { API_ERROR_MESSAGES } from '../../constants/api-notifications.constants.ts'
import { ApiError, isRecord } from './errors.ts'

type Notification = { tone: 'success' | 'error' | 'info'; message: string }

function silent(path: string) {
  return path.startsWith('/health/') || /^auth\/(csrf|refresh|me)\//.test(path)
}

export function successNotification(path: string, method: string, data: unknown): Notification | null {
  if (silent(path) || method === 'GET' || method === 'HEAD' || path.startsWith('billing/offers/')) return null
  if (/\/employees\/import\/$/.test(path) && isRecord(data) &&
      typeof data.created === 'number' && typeof data.rejected === 'number') {
    return {
      tone: data.created === 0 ? 'error' : data.rejected ? 'info' : 'success',
      message: data.created === 0 ? 'No new employees added. Review the import result.'
        : `${data.created} ${data.created === 1 ? 'employee' : 'employees'} added.${data.rejected ? ` ${data.rejected} rejected; review the import result.` : ''}`,
    }
  }
  if (/billing\/checkout\//.test(path)) return { tone: 'success', message: 'Checkout is ready. Continue to payment.' }
  return { tone: 'success', message: method === 'PATCH' ? 'Changes saved.' : 'Request completed.' }
}

export function errorNotification(path: string, error: unknown): Notification | null {
  if (silent(path) || (error instanceof Error && error.name === 'AbortError')) return null
  return { tone: 'error', message: API_ERROR_MESSAGES[error instanceof ApiError ? error.status : 0]
    ?? 'The request could not be completed. Review the page for details.' }
}

function show(path: string, method: string, notification: Notification | null) {
  if (!notification || typeof window === 'undefined') return
  // Reuse IDs for repeated failures without displaying URLs, identifiers or server exception text.
  const options = { id: notification.tone === 'error'
    ? `api:error:${notification.message}` : `api:${method}:${path.split('?')[0]}` }
  if (notification.tone === 'success') toast.success(notification.message, options)
  else if (notification.tone === 'error') toast.error(notification.message, options)
  else toast(notification.message, options)
}

export async function withApiNotifications<T>(path: string, method: string, operation: () => Promise<T>, signal?: AbortSignal) {
  try {
    const result = await operation()
    if (!signal?.aborted) show(path, method, successNotification(path, method, result))
    return result
  } catch (error) {
    if (!signal?.aborted) show(path, method, errorNotification(path, error))
    throw error
  }
}
