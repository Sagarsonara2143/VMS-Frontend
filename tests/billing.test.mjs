import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { success } from './responses.mjs'
import { getSubscription, listPlans, startTrial } from '../src/features/billing/client.ts'

test('trial sends only a plan id and accepts server dates', async t => {
  const application = randomUUID()
  const plan = randomUUID()
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('csrf/')) return success({ csrf: randomUUID() })
    if (url.endsWith('refresh/')) return success({ refresh: randomUUID(), access: randomUUID() })
    assert.equal(url, '/api/v1/billing/subscriptions/' + application + '/')
    assert.deepEqual(JSON.parse(options.body), { plan_id: plan })
    return success({ status: 'trial', starts_at: '2026-01-01T00:00:00Z', ends_at: '2026-01-08T00:00:00Z', plan_code: 'basic' })
  })
  assert.equal((await startTrial(application, plan, new AbortController().signal)).status, 'trial')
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
