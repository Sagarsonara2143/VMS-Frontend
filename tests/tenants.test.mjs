import { success } from './responses.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { listCompanies, selectCompany } from '../src/features/tenants/directory.ts'

test('only accepts the requested company and handles denied and aborted requests', async t => {
  const company = { id: randomUUID(), code: 'ABC', name: 'Example' }
  const access = randomUUID()
  let deny = false
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('csrf/')) return success({ csrf: randomUUID() })
    if (url.endsWith('refresh/')) return success({ access, refresh: randomUUID() })
    assert.equal(options.headers.Authorization, 'Bearer ' + access)
    if (url.endsWith('tenants/?page=1')) {
      return success({ results: [company], count: 1, next: null, previous: null })
    }
    return deny ? new Response(null, { status: 404 }) : success(company)
  })
  const { signal } = new AbortController()
  assert.deepEqual((await listCompanies(1, signal)).results, [company])
  assert.deepEqual(await selectCompany(company.id, signal), company)
  await assert.rejects(selectCompany(randomUUID(), signal), { status: 502 })
  await assert.rejects(selectCompany(company.id, AbortSignal.abort()), { name: 'AbortError' })
  deny = true
  await assert.rejects(selectCompany(company.id, signal), { status: 404 })
})

test('a refresh belonging to another account cannot load its company list', async t => {
  const { profile } = await import('../src/features/auth/session.ts')
  let switched = false
  let reads = 0
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.endsWith('csrf/')) return success({ csrf: randomUUID() })
    if (url.endsWith('refresh/')) return success({ refresh: randomUUID(), access: randomUUID() })
    if (url.endsWith('me/')) return success({ email: switched ? 'b@example.org' : 'a@example.org', can_manage_companies: false, can_manage_billing: false })
    reads++
    return new Response(null, { status: 401 })
  })
  await profile()
  switched = true
  await assert.rejects(listCompanies(1, new AbortController().signal), { status: 401 })
  assert.equal(reads, 1)
})
