import test from 'node:test'
import assert from 'node:assert/strict'
import toast from 'react-hot-toast'
import { ApiError, browserPost, requestJson } from '../src/shared/services/api/client.ts'
import { authenticatedPost } from '../src/features/auth/session.ts'
import { errorNotification, successNotification } from '../src/shared/services/api/notifications.ts'
import { success, failure } from './responses.mjs'

function notifications(t) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window')
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {} })
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'window', previous)
    else delete globalThis.window
  })
  return {
    success: t.mock.method(toast, 'success', () => 'test-success'),
    error: t.mock.method(toast, 'error', () => 'test-error'),
  }
}
const accepts = data => data?.ok === true
const signal = () => new AbortController().signal

test('notification messages distinguish imports, writes, reads and checkout without exposing raw details', () => {
  assert.equal(successNotification('tenants/company/branches/', 'GET', {}), null)
  assert.equal(successNotification('auth/refresh/', 'POST', {}), null)
  assert.equal(successNotification('/health/live/', 'GET', {}), null)
  assert.equal(successNotification('billing/offers/', 'POST', {}), null)
  assert.equal(successNotification('tenants/company/branches/id/', 'PATCH', {}).message, 'Changes saved.')
  assert.equal(successNotification('tenants/company/employees/import/', 'POST', { created: 9, rejected: 1 }).tone, 'info')
  assert.equal(successNotification('tenants/company/employees/import/', 'POST', { created: 0, rejected: 10 }).tone, 'error')
  assert.equal(successNotification('tenants/company/employees/import/', 'POST', { created: 1, rejected: 0 }).message, '1 employee added.')
  assert.match(successNotification('billing/checkout/company/', 'POST', {}).message, /Continue to payment/)
  const notice = errorNotification('record/', new ApiError(500, null, { success: false, message: 'private exception with secret', data: {} }))
  assert.doesNotMatch(notice.message, /private|secret/)
  assert.equal(errorNotification('record/', new DOMException('Aborted', 'AbortError')), null)
})

test('validated public writes notify once while successful reads stay quiet', async t => {
  const shown = notifications(t)
  t.mock.method(globalThis, 'fetch', async () => success({ ok: true }))
  await requestJson('records/', accepts, signal())
  assert.equal(shown.success.mock.callCount(), 0)
  await requestJson('records/id/', accepts, signal(), { method: 'PATCH', body: '{}' })
  assert.equal(shown.success.mock.callCount(), 1)
  assert.equal(shown.error.mock.callCount(), 0)
})

test('API failures notify once and retain their original rejection for inline handling', async t => {
  const shown = notifications(t)
  t.mock.method(globalThis, 'fetch', async () => failure(403, 'forbidden'))
  await assert.rejects(requestJson('records/', accepts, signal()), { status: 403 })
  await assert.rejects(requestJson('other-records/', accepts, signal()), { status: 403 })
  assert.equal(shown.error.mock.callCount(), 2)
  assert.equal(shown.error.mock.calls[0].arguments[1].id, shown.error.mock.calls[1].arguments[1].id)
  assert.equal(shown.success.mock.callCount(), 0)
})

test('aborted requests and background checks do not show errors', async t => {
  const shown = notifications(t)
  t.mock.method(globalThis, 'fetch', async () => { throw new DOMException('Aborted', 'AbortError') })
  await assert.rejects(requestJson('records/', accepts, AbortSignal.abort()))
  t.mock.method(globalThis, 'fetch', async () => failure(503, 'service_unavailable'))
  await assert.rejects(requestJson('/health/live/', accepts, signal()))
  assert.equal(shown.error.mock.callCount(), 0)
})

test('malformed success is an error notification, never a save confirmation', async t => {
  const shown = notifications(t)
  t.mock.method(globalThis, 'fetch', async () => success({ wrong: true }))
  await assert.rejects(requestJson('records/', accepts, signal(), { method: 'POST' }), { status: 502 })
  assert.equal(shown.error.mock.callCount(), 1)
  assert.equal(shown.success.mock.callCount(), 0)
})

test('public POST reports CSRF preparation failures against the action once', async t => {
  const shown = notifications(t)
  t.mock.method(globalThis, 'fetch', async () => failure(403, 'forbidden'))
  await assert.rejects(browserPost('auth/login/', accepts, {}), { status: 403 })
  assert.equal(shown.error.mock.callCount(), 1)
})

test('authentication recovery emits one final write success and no temporary 401 error', async t => {
  const shown = notifications(t)
  let writes = 0
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.endsWith('csrf/')) return success({ csrf: 'test' })
    if (url.endsWith('refresh/')) return success({ refresh: 'test', access: 'test' })
    writes += 1
    return writes === 1 ? failure(401, 'unauthorized') : success({ ok: true })
  })
  await authenticatedPost('tenants/company/branches/', {}, accepts, signal())
  assert.equal(writes, 2)
  assert.equal(shown.success.mock.callCount(), 1)
  assert.equal(shown.error.mock.callCount(), 0)
})

test('authenticated permission failure notifies once and is never retried', async t => {
  const shown = notifications(t)
  let writes = 0
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.endsWith('csrf/')) return success({ csrf: 'test' })
    if (url.endsWith('refresh/')) return success({ refresh: 'test', access: 'test' })
    writes += 1
    return failure(403, 'forbidden')
  })
  await assert.rejects(authenticatedPost('tenants/company/branches/', {}, accepts, signal()), { status: 403 })
  assert.equal(writes, 1)
  assert.equal(shown.error.mock.callCount(), 1)
  assert.equal(shown.success.mock.callCount(), 0)
})
