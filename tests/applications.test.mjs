import { success } from './responses.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { actionFor, decide } from '../src/features/tenants/applications.ts'
import { resetPassword } from '../src/features/auth/session.ts'

test('activation and reactivation wait for billing, suspension remains available', () => {
  assert.equal(actionFor({ status: 'pending' }), null)
  assert.equal(actionFor({ status: 'suspended', plan_valid: false }), null)
  assert.equal(actionFor({ status: 'pending', plan_valid: true }), 'activate')
  assert.equal(actionFor({ status: 'suspended', plan_valid: true }), 'reactivate')
  assert.equal(actionFor({ status: 'active', plan_valid: false }), 'suspend')
  assert.equal(actionFor({ status: 'closed', plan_valid: true }), null)
})

test('provider decision never sends plan evidence and never retries conflicts', async t => {
  let writes = 0
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('csrf/')) return success({ csrf: randomUUID() })
    if (url.endsWith('refresh/')) return success({ refresh: randomUUID(), access: randomUUID() })
    if (url.endsWith('me/')) return success({ email: 'person@example.org' })
    writes++
    assert.deepEqual(JSON.parse(options.body), { reason: 'Reviewed' })
    return new Response(null, { status: 409 })
  })
  await assert.rejects(decide(randomUUID(), 'activate', 'Reviewed', new AbortController().signal), { status: 409 })
  assert.equal(writes, 1)
})

test('invitation proof uses its own CSRF protected endpoint', async t => {
  const csrf = randomUUID()
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('csrf/')) return success({ csrf })
    assert.equal(url, '/api/v1/auth/accept-invitation/')
    assert.equal(options.headers['X-CSRFToken'], csrf)
    assert.equal('invitation' in JSON.parse(options.body), false)
    return success({})
  })
  await resetPassword({ invitation: true, uid: randomUUID(), token: randomUUID() }, randomUUID())
})

test('public registration uses CSRF without a login or session refresh', async t => {
  const { sendRegistrationCode, verifyRegistration } = await import('../src/features/tenants/registration.ts')
  const csrf = randomUUID()
  const application = { name: 'Example', admin_email: 'person@example.org' }
  const code = randomUUID().slice(-12)
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('csrf/')) return success({ csrf })
    assert.equal(options.headers['X-CSRFToken'], csrf)
    assert.equal(options.headers.Authorization, undefined)
    calls.push([url, JSON.parse(options.body)])
    return success(calls.length === 1 ? { accepted: true } : { status: 'pending' })
  })
  await sendRegistrationCode(application)
  await verifyRegistration(application, code)
  assert.deepEqual(calls, [
    ['/api/v1/tenants/registration/', application],
    ['/api/v1/tenants/registration/verify/', { application, verification_code: code }],
  ])
})

test('public registration never treats an active response as pending', async t => {
  const { verifyRegistration } = await import('../src/features/tenants/registration.ts')
  t.mock.method(globalThis, 'fetch', async url => success(
    url.endsWith('csrf/') ? { csrf: randomUUID() } : { status: 'active' }
  ))
  await assert.rejects(verifyRegistration({}, randomUUID()), { status: 502 })
})

test('company time zone uses the server list, resolves aliases and leaves unknown zones unselected', async t => {
  const { loadTimeZones, matchTimeZone, timeZoneLabel } = await import('../src/features/tenants/timeZones.ts')
  const zones = ['Asia/Kolkata', 'America/New_York', 'UTC']
  t.mock.method(globalThis, 'fetch', async url => {
    assert.equal(url, '/api/v1/tenants/time-zones/')
    return success({ timezones: zones })
  })
  assert.deepEqual(await loadTimeZones(new AbortController().signal), zones)
  assert.equal(matchTimeZone(zones, 'Asia/Calcutta'), 'Asia/Kolkata')
  assert.equal(matchTimeZone(zones, 'UTC'), 'UTC')
  assert.equal(matchTimeZone(zones, 'ABC'), '')
  assert.equal(timeZoneLabel('America/New_York'), 'New York (America)')
})

test('registration steps collect each required company field exactly once', async () => {
  const { companySteps, fields } = await import('../src/features/tenants/applicationFields.ts')
  const required = [...fields.map(([name]) => name), 'date_format']
  assert.deepEqual(companySteps.flatMap(step => step.names).sort(), required.sort())
})
