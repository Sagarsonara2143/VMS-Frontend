import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { success } from './responses.mjs'
import { getSubscription, listPlans, pay } from '../src/features/billing/client.ts'

test('self-service checkout uses CSRF and sends only the signed capability and plan', async t => {
  const token = randomUUID()
  const plan = randomUUID()
  const csrf = randomUUID()
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('csrf/')) return success({ csrf })
    assert.equal(url, '/api/v1/billing/checkout/')
    assert.equal(options.headers['X-CSRFToken'], csrf)
    assert.deepEqual(JSON.parse(options.body), { payment_token: token, plan_id: plan })
    return success({ url: 'https://checkout.stripe.com/c/pay/demo' })
  })
  assert.equal((await pay(token, plan)).url, 'https://checkout.stripe.com/c/pay/demo')
})

test('malformed catalog and unknown subscription states fail closed', async t => {
  t.mock.method(globalThis, 'fetch', async () => success({ results: [{}], has_next: false, status: 'approved' }))
  const { signal } = new AbortController()
  await assert.rejects(listPlans(1, signal), { status: 502 })
  await assert.rejects(getSubscription(randomUUID(), signal), { status: 502 })
})

test('customer links cannot navigate outside the approved Stripe hosts', async () => {
  const { stripeLink } = await import('../src/features/billing/client.ts')
  assert.equal(stripeLink({ url: 'https://checkout.stripe.com/c/pay/test' }), true)
  assert.equal(stripeLink({ url: 'https://billing.stripe.com/p/login/test_example' }, true), true)
  for (const url of ['http://checkout.stripe.com/', 'https://checkout.stripe.com.example.org',
    'https://checkout.stripe.com@invalid.example', 'javascript:void(0)', 'https://billing.stripe.com/']) {
    assert.equal(stripeLink({ url }), false)
    assert.equal(stripeLink({ url }, true), false)
  }
})

test('a reserved annual checkout takes precedence over monthly plans', async () => {
  const { resumeSelection } = await import('../src/features/billing/client.ts')
  const monthly = { id: randomUUID(), cycle: 'monthly' }
  const annual = { id: randomUUID(), cycle: 'annual' }
  const catalog = { results: [monthly, annual], has_next: false }
  assert.deepEqual(resumeSelection({ ...catalog, reserved_plan_id: annual.id }), { selected: annual, cycle: 'annual' })
  assert.deepEqual(resumeSelection(catalog), { selected: monthly, cycle: 'monthly' })
  assert.throws(() => resumeSelection({ ...catalog, reserved_plan_id: randomUUID() }))
})
