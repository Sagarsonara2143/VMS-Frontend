import { randomUUID } from 'node:crypto'
import assert from 'node:assert/strict'
import test from 'node:test'
import { failure, success } from './responses.mjs'
import { ApiError, requestJson, validationMessage } from '../src/shared/services/api/client.ts'
import { authenticatedGet, authenticatedPost, onSessionExpired, signIn, signOut } from '../src/features/auth/session.ts'

const user = { email: 'actor@example.org', can_manage_companies: false, can_manage_billing: false }
const login = { email: user.email, password: randomUUID() }
const signal = new AbortController().signal
const accepts = data => data?.ok === true

test('nested field errors keep the request id and malformed successes are rejected', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () =>
    failure(400, 'validation_error', { application: { contact_email: ['Enter a valid email address.'] } }))
  await assert.rejects(requestJson('test/', accepts, signal), error => {
    assert.ok(error instanceof ApiError)
    assert.equal(error.requestId, 'test-reference')
    assert.equal(error.status, 400)
    assert.equal(validationMessage(error), 'Contact email — Enter a valid email address.')
    return true
  })
  for (const invalid of [{ ok: true }, { success: false, message: 'Bad', data: { ok: true } }]) {
    fetch.mock.mockImplementationOnce(async () => Response.json(invalid))
    await assert.rejects(requestJson('test/', accepts, signal), { status: 502 })
  }
})

test('expired parallel reads and a rejected write share one rotation and retry once', async t => {
  const first = randomUUID()
  const second = randomUUID()
  let rotations = 0
  let writes = 0
  let denied = false
  let expired = 0
  const stop = onSessionExpired(() => { expired++ })
  t.after(stop)
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('csrf/')) return success({ csrf: randomUUID() })
    if (url.endsWith('login/')) return success({ access: first, refresh: randomUUID() })
    if (url.endsWith('refresh/')) {
      rotations++
      assert.deepEqual(JSON.parse(options.body), {})
      return denied ? failure(401, 'unauthorized') : success({ access: second, refresh: randomUUID() })
    }
    if (url.endsWith('me/')) return success(user)
    if (options.method === 'PATCH') writes++
    if (denied || options.headers.Authorization === 'Bearer ' + first) return failure(401, 'unauthorized')
    assert.equal(options.headers.Authorization, 'Bearer ' + second)
    return success({ ok: true })
  })
  await signIn(login)
  const read = () => authenticatedGet('tenants/', accepts, signal)
  await Promise.all([read(), read(), authenticatedPost('tenants/', {}, accepts, signal, 'PATCH')])
  assert.equal(writes, 2)
  assert.equal(rotations, 1)
  denied = true
  await assert.rejects(read(), { status: 401 })
  assert.equal(rotations, 2)
  assert.equal(expired, 1)
})

test('ambiguous failures never cause a second write', async t => {
  let writes = 0
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.endsWith('csrf/')) return success({ csrf: randomUUID() })
    if (url.endsWith('login/')) return success({ access: randomUUID(), refresh: randomUUID() })
    if (url.endsWith('me/')) return success(user)
    if (url.endsWith('logout/')) return success({})
    writes++
    throw new TypeError('network unavailable')
  })
  await signIn(login)
  await assert.rejects(authenticatedPost('tenants/', {}, accepts, signal), { status: 0 })
  assert.equal(writes, 1)
  await signOut()
})


test('master conflicts preserve safe plan errors without displaying raw exception messages', () => {
  const message = 'The plan limit for active records of this type has been reached.'
  const error = new ApiError(409, null, {
    success: false, message: 'Conflict',
    data: { code: 'conflict', errors: { non_field_errors: [message] } },
  })
  assert.equal(validationMessage(error), message)
  assert.equal(validationMessage(new ApiError(409, null, {
    success: false, message: 'private database exception', data: { code: 'conflict', errors: {} },
  })), '')
})
