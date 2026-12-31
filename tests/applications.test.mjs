import { success } from './responses.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { actionFor, decide } from '../src/features/tenants/applications.ts'
import { resetPassword } from '../src/features/auth/session.ts'

test('automatic activation and paid reactivation, suspension remains available', () => {
  assert.equal(actionFor({ status: 'pending' }), null)
  assert.equal(actionFor({ status: 'suspended', plan_valid: false }), null)
  assert.equal(actionFor({ status: 'pending', plan_valid: true }), null)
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
  await assert.rejects(decide(randomUUID(), 'suspend', 'Reviewed', new AbortController().signal), { status: 409 })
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
  const code = '000042'
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('csrf/')) return success({ csrf })
    assert.equal(options.headers['X-CSRFToken'], csrf)
    assert.equal(options.headers.Authorization, undefined)
    calls.push([url, JSON.parse(options.body)])
    return success(calls.length === 1 ? { accepted: true, expires_in: 600, resend_after: 60 } : { status: 'pending_payment', payment_token: randomUUID() })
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
  await assert.rejects(verifyRegistration({}, '123456'), { status: 502 })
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

test('registration waits use server deadlines and never show negative seconds', async () => {
  const { timeLeft } = await import('../src/features/tenants/registration.ts')
  assert.deepEqual(timeLeft(600000, 0), { seconds: 600, label: '10:00' })
  assert.deepEqual(timeLeft(60000, 59500), { seconds: 1, label: '0:01' })
  assert.deepEqual(timeLeft(60000, 130000), { seconds: 0, label: '0:00' })
})

test('registration respects retry headers and rejects malformed delivery times', async t => {
  const { sendRegistrationCode } = await import('../src/features/tenants/registration.ts')
  let attempts = 0
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.endsWith('csrf/')) return success({ csrf: randomUUID() })
    if (++attempts === 1) return new Response(null, { status: 429, headers: { 'Retry-After': '37' } })
    return success({ accepted: true, expires_in: -1, resend_after: 0 })
  })
  await assert.rejects(sendRegistrationCode({}), { status: 429, retryAfter: 37 })
  await assert.rejects(sendRegistrationCode({}), { status: 502 })
  assert.equal(attempts, 2)
})

test('provider filters use server totals and reject malformed counts', async t => {
  const { listApplications } = await import('../src/features/tenants/applications.ts')
  const totals = { pending: 5, active: 2, suspended: 1, closed: 0 }
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.endsWith('csrf/')) return success({ csrf: randomUUID() })
    if (url.endsWith('refresh/')) return success({ refresh: randomUUID(), access: randomUUID() })
    if (url.endsWith('me/')) return success({ email: 'person@example.org' })
    const query = new URL(url, 'https://example.org').searchParams
    assert.equal(query.get('sort'), 'name')
    assert.equal(query.get('status'), 'pending')
    assert.equal(query.get('search'), 'A & B')
    assert.equal(query.get('page'), '2')
    return success({ can_manage: true, totals, results: [], next: null, previous: null })
  })
  const load = () => listApplications(2, 'A & B', new AbortController().signal, 'pending', 'name')
  assert.deepEqual((await load()).totals, totals)
  totals.pending = -1
  await assert.rejects(load(), { status: 502 })
})

test('company code conflict is inline and sends no contact information', async t => {
  const { checkCompanyCode } = await import('../src/features/tenants/registration.ts')
  const csrf = randomUUID()
  const message = 'This company code is already in use. Choose a different code.'
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('csrf/')) return success({ csrf })
    assert.equal(options.headers['X-CSRFToken'], csrf)
    assert.equal(url, '/api/v1/tenants/registration/check-code/')
    assert.deepEqual(JSON.parse(options.body), { code: 'EXAMPLE' })
    return Response.json({ success: false, message, data: {
      code: 'company_code_taken', errors: { code: [message] },
    } }, { status: 409 })
  })
  await assert.rejects(checkCompanyCode(' EXAMPLE '), {
    status: 409, code: 'company_code_taken', errors: { code: [message] },
  })
})

test('only a positive availability response allows continuing', async t => {
  const { checkCompanyCode } = await import('../src/features/tenants/registration.ts')
  let available = false
  t.mock.method(globalThis, 'fetch', async url =>
    success(url.endsWith('csrf/') ? { csrf: randomUUID() } : { available }))
  await assert.rejects(checkCompanyCode('EXAMPLE'), { status: 502 })
  available = true
  assert.deepEqual(await checkCompanyCode('EXAMPLE'), { available: true })
})

test('registration and invitations share name and code validation', async () => {
  const { companyError } = await import('../src/shared/validation/company.ts')
  const { validateRegistrationStep } = await import('../src/shared/validation/registration.validation.ts')
  const fields = new FormData()
  fields.set('name', 'A')
  fields.set('code', 'not valid')
  fields.set('verification_code', '000042')
  assert.deepEqual(validateRegistrationStep(fields, ['name', 'code', 'verification_code'], { name: 200, code: 64 }), {
    name: companyError('name', 'A'),
    code: companyError('code', 'not valid'),
  })
  assert.equal(companyError('code', 'Example_A-1'), undefined)
  fields.set('verification_code', '12abcd')
  assert.ok(validateRegistrationStep(fields, ['verification_code'], {}).verification_code)
})
