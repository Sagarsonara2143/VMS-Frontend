import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { failure, success } from './responses.mjs'
import { createPlan, issueCheckout, publish } from '../src/features/billing/client.ts'
import { filterPlans, planFields, plansCsv, readCatalog } from '../src/features/billing/plans.ts'

const server = await createServer({
  configFile: false,
  resolve: { alias: { '@': process.cwd() + '/src' } },
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  optimizeDeps: { noDiscovery: true },
})
after(() => server.close())
const component = (name) => server.ssrLoadModule('/src/features/billing/components/' + name + '.tsx')
const { PlanGrid } = await component('PlanGrid')
const { PlanFields } = await component('PlanFormDialog')
const { PlanActions } = await component('PlanActions')
const render = (view, props) => renderToStaticMarkup(createElement(view, props))
const plan = {
  id: 'p1', name: 'Basic', code: 'basic', currency: 'INR', price: '999.00', cycle: 'monthly',
  is_visible: true, is_available: true, featured: true, modules: ['visitors'],
  branch_limit: 2, employee_limit: 30, monthly_visit_limit: 500, gate_limit: 1, storage_gb: 10, grace_days: 3,
}
const annual = { ...plan, id: 'p2', name: 'Annual', code: 'annual', cycle: 'annual' }
const { signal } = new AbortController()

function mockBilling(t, respond) {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('csrf/')) return success({ csrf: 'test' })
    if (url.endsWith('refresh/')) return success({ access: 'test', refresh: 'test' })
    return respond(url, options)
  })
}

test('cards render terms, availability and accessible module labels', () => {
  const html = render(PlanGrid, { plans: [plan, { ...annual, is_visible: false }], page: 1, children: () => null })
  for (const label of ['Basic', 'Featured', 'Published', 'Private', '/year', '/month', '10 GB', '3 days',
    'Visitors', ' included', ' excluded', 'Monthly visits']) assert.ok(html.includes(label), label)
  const disabled = render(PlanGrid, { plans: [{ ...plan, is_available: false }], page: 1, children: () => null })
  assert.match(disabled, /Unavailable/)
})

test('admin plans use compact management cards and show a single-page range', async () => {
  const html = render(PlanGrid, { variant: 'admin', plans: [plan, annual], page: 1,
    range: { total: 2, pageSize: 6, itemLabel: 'plans' },
    children: row => createElement(PlanActions, { plan: row, busy: false, revise() {}, update() {} }) })
  for (const label of ['Basic', 'Annual', 'Featured', 'Published', 'Branches', 'Renewal grace', 'Revise terms', 'Unfeature', 'Disable']) {
    assert.ok(html.includes(label), label)
  }
  assert.match(html, /<footer[^>]*>.*Revise terms/s)
  assert.match(html, /Showing.*1–2.*of.*2.*plans/s)
  assert.match(html, /Page 1 of 1/)
  assert.doesNotMatch(html, /Featured plan|subscription for your organization/)
})

test('default plan cards retain the existing subscription presentation', async () => {
  const { PlanCard } = await component('PlanCard')
  const html = render(PlanCard, { plan, children: createElement('button', {}, 'Select Basic') })
  assert.match(html, /Featured plan/)
  assert.match(html, /Monthly.*subscription for your organization/s)
  assert.match(html, /Select Basic/)
  assert.doesNotMatch(html, /Revise terms|<footer/)
})

test('loading, empty cycle, empty catalog and retry states are distinct', () => {
  assert.match(render(PlanGrid, {}), /Loading plans/)
  assert.match(render(PlanGrid, { plans: [] }), /No plans available/)
  assert.match(render(PlanGrid, { plans: [], empty: 'No annual plans' }), /No annual plans/)
  assert.match(render(PlanGrid, { failure: 'Unavailable' }), /role="alert".*Retry/)
})

test('create defaults to selected cycle, revision keeps terms and leaves code blank', () => {
  const create = render(PlanFields, { cycle: 'annual' })
  assert.match(create, />Annual<\/span>/)
  const revision = render(PlanFields, { source: plan, cycle: 'annual' })
  assert.match(revision, /value="Basic"/)
  assert.match(revision, /value="999.00"/)
  assert.match(revision, />Monthly<\/span>/)
  assert.match(revision, /New plan code/)
  assert.doesNotMatch(revision, /value="basic"/)
  assert.match(revision, /name="modules" checked="" value="visitors"/)
  assert.match(revision, /max="30"/)
})

test('validation requires modules and a distinct valid code, retains checkbox values', () => {
  const data = new FormData()
  data.set('code', 'Basic Plan')
  assert.throws(() => planFields(data), /module/)
  data.append('modules', 'visitors')
  data.append('modules', 'reports')
  assert.throws(() => planFields(data), /lowercase/)
  data.set('code', plan.code)
  assert.throws(() => planFields(data, plan), /new code/)
  data.set('code', 'basic-2')
  data.set('is_visible', 'on')
  assert.deepEqual(planFields(data, plan), {
    modules: ['visitors', 'reports'], is_visible: true, featured: false, code: 'basic-2',
  })
})

test('filter and export cover later API pages and escape spreadsheet cells', async t => {
  mockBilling(t, (url) => {
    const first = url.endsWith('page=1')
    return success({ results: first ? [plan] : [annual], has_next: first })
  })
  const { results } = await readCatalog(signal)
  assert.deepEqual(filterPlans(results, 'monthly'), [plan])
  const selected = filterPlans(results, 'annual')
  assert.deepEqual(selected, [annual])
  assert.doesNotMatch(plansCsv(selected), /Basic/)
  assert.ok(plansCsv([{ ...annual, name: '=a,"b"' }]).includes(`"'=a,""b"""`))
  assert.deepEqual((await readCatalog(signal, 1)).results, [plan])
})

test('catalog rejects failed pages and cancelled requests without partial data', async t => {
  mockBilling(t, url => url.endsWith('page=1') ? success({ results: [plan], has_next: true }) : failure(503, 'service_unavailable'))
  await assert.rejects(readCatalog(signal), { status: 503 })
  await assert.rejects(readCatalog(AbortSignal.abort()), { name: 'AbortError' })
})

test('publish, hide, feature, unfeature, enable and disable preserve unrelated flags', async t => {
  const calls = []
  mockBilling(t, (url, options) => {
    assert.equal(url, '/api/v1/billing/plans/p1/')
    assert.equal(options.method, 'PATCH')
    calls.push(JSON.parse(options.body))
    return success(plan)
  })
  for (const key of ['is_visible', 'featured', 'is_available']) {
    for (const current of [true, false]) {
      const row = { ...plan, [key]: current }
      let changed
      const actions = PlanActions({ plan: row, busy: false, update: next => { changed = next } })
      const buttons = actions.props.children.filter(Boolean)
      const button = buttons.at({ is_visible: 1, featured: 2, is_available: -1 }[key])
      button.props.onClick()
      await publish(changed, signal)
      assert.deepEqual(calls.at(-1), { is_visible: true, is_available: true, featured: true, [key]: !current })
    }
  }
})

test('creation, revision and staff Stripe checkout retain distinct endpoints', async t => {
  const calls = []
  mockBilling(t, (url, options) => {
    calls.push([url, options.method, JSON.parse(options.body)])
    return success(url.includes('/checkout/') ? { url: 'https://checkout.stripe.com/c/pay/demo' } : plan)
  })
  await createPlan({ code: 'basic' }, signal)
  await createPlan({ code: 'basic-2' }, signal, plan.id)
  await issueCheckout('application', plan.id, signal)
  assert.deepEqual(calls, [
    ['/api/v1/billing/plans/', 'POST', { code: 'basic' }],
    ['/api/v1/billing/plans/p1/', 'POST', { code: 'basic-2' }],
    ['/api/v1/billing/checkout/application/', 'POST', { plan_id: 'p1' }],
  ])
})
