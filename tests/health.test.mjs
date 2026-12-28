import { success } from './responses.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import { checkHealth } from '../src/shared/services/api/health.ts'

const ok = () => success({ status: 'ok' })

test('checks live then ready through the same origin', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', ok)
  await checkHealth(new AbortController().signal)
  assert.deepEqual(fetch.mock.calls.map(call => call.arguments[0]), ['/health/live/', '/health/ready/'])
})

test('returns request reference on database outage and recovers on retry', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', ok)
  fetch.mock.mockImplementationOnce(() => new Response(null, {
    status: 503, headers: { 'X-Request-ID': 'test-id' },
  }), 1)
  await assert.rejects(checkHealth(new AbortController().signal), { status: 503, requestId: 'test-id' })
  await checkHealth(new AbortController().signal)
})

test('rejects an unexpected payload without continuing', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', () => success({}))
  await assert.rejects(checkHealth(new AbortController().signal), { status: 502 })
  assert.equal(fetch.mock.callCount(), 1)
})

test('handles a network failure', async (t) => {
  t.mock.method(globalThis, 'fetch', () => Promise.reject(new TypeError()))
  await assert.rejects(checkHealth(new AbortController().signal), { status: 0 })
})
