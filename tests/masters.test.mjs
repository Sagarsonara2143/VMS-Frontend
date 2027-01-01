import { success } from './responses.mjs'
import { randomUUID } from 'node:crypto'
import assert from 'node:assert/strict'
import test from 'node:test'
import { list, listOptions, save, setAccess } from '../src/features/masters/api.ts'

test('company and branch lookups, scoped updates and denied access', async t => {
  const tenant = randomUUID()
  const branch = randomUUID()
  const row = { id: randomUUID(), name: 'Test', code: 'TEST', is_active: true }
  const signal = new AbortController().signal
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('csrf/')) return success({ csrf: randomUUID() })
    if (url.endsWith('refresh/')) return success({ refresh: randomUUID(), access: randomUUID() })
    if (url.endsWith('me/')) return success({ email: 'actor@example.org' })
    assert.ok(url.startsWith('/api/v1/tenants/' + tenant + '/'))
    if (url.includes('departments/')) {
      assert.ok(url.includes('branch_id=' + branch))
      assert.ok(url.includes('active=true'))
      return success({ results: [row], next: null, previous: null })
    }
    if (url.endsWith('access/')) return new Response(null, { status: 403 })
    assert.equal(options.method, 'PATCH')
    return success(row)
  })
  assert.deepEqual((await list(tenant, 'departments', 1, '', signal, true, branch)).results, [row])
  assert.deepEqual(await save(tenant, 'employees', row.id, { name: 'Test' }, signal), row)
  await assert.rejects(setAccess(tenant, branch, 'person@example.org', true, signal), { status: 403 })
})

test('form dropdown options include every page and keep the branch scope', async t => {
  const first = { id: 'one', name: 'First', code: 'FIRST', is_active: true }
  const second = { id: 'two', name: 'Second', code: 'SECOND', is_active: true }
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.endsWith('csrf/')) return success({ csrf: 'test' })
    if (url.endsWith('refresh/')) return success({ refresh: 'test', access: 'test' })
    const params = new URL(url, 'http://localhost').searchParams
    assert.equal(params.get('active'), 'true')
    assert.equal(params.get('branch_id'), 'branch-one')
    assert.equal(params.get('search'), '')
    return success(params.get('page') === '1'
      ? { results: [first], next: '/next', previous: null }
      : { results: [second], next: null, previous: '/previous' })
  })
  assert.deepEqual(await listOptions('tenant-one', 'departments', new AbortController().signal, 'branch-one'), [first, second])
  await assert.rejects(listOptions('tenant-one', 'departments', AbortSignal.abort()), { name: 'AbortError' })
})


test('branch capacity rejects another company and malformed counts', async t => {
  const company = randomUUID()
  let capacity = { tenant_id: company, active_count: 1, limit: 2 }
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.endsWith('csrf/')) return success({ csrf: 'test' })
    if (url.endsWith('refresh/')) return success({ access: 'test', refresh: 'test' })
    return success({ results: [], next: null, previous: null, branch_capacity: capacity })
  })
  const read = () => list(company, 'branches', 1, '', new AbortController().signal)
  assert.deepEqual((await read()).branch_capacity, capacity)
  for (const invalid of [
    { ...capacity, tenant_id: randomUUID() }, { ...capacity, active_count: -1 },
    { ...capacity, limit: 1.5 }, { ...capacity, limit: '2' },
  ]) {
    capacity = invalid
    await assert.rejects(read(), { status: 502 })
  }
})

test('master edits send only changed fields, including unchecked flags and cleared optional text', async () => {
  const { masterFields } = await import('../src/features/masters/fields.ts')
  const row = { id: 'row', name: 'Operations', code: 'OPS', is_active: true, grade: 'G1' }
  const data = new FormData()
  data.set('name', ' Operations ')
  data.set('code', 'OPS')
  data.set('is_active', 'on')
  data.set('grade', 'G1')
  assert.deepEqual(masterFields(data, 'designations', row), {})
  data.set('name', 'HR')
  assert.deepEqual(masterFields(data, 'designations', row), { name: 'HR' })
  data.delete('is_active')
  data.set('grade', '')
  assert.deepEqual(masterFields(data, 'designations', row), { name: 'HR', grade: '', is_active: false })
  const employee = new FormData()
  employee.set('is_active', 'on')
  assert.deepEqual(masterFields(employee, 'employees', { ...row, is_host: true }), { is_host: false })
})

test('employee capacity rejects another company and contradictory usage', async t => {
  const company = randomUUID()
  let capacity = { tenant_id: company, status: 'available', active_count: 1, limit: 2 }
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.endsWith('csrf/')) return success({ csrf: 'test' })
    if (url.endsWith('refresh/')) return success({ refresh: 'test', access: 'test' })
    return success({ results: [], next: null, previous: null, employee_capacity: capacity })
  })
  const read = () => list(company, 'employees', 1, '', new AbortController().signal)
  assert.deepEqual((await read()).employee_capacity, capacity)
  for (const invalid of [
    { ...capacity, tenant_id: randomUUID() }, { ...capacity, active_count: 2 },
    { ...capacity, status: 'unknown' }, { ...capacity, limit: -1 },
  ]) {
    capacity = invalid
    await assert.rejects(read(), { status: 502 })
  }
})
