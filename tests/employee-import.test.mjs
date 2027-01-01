import test from 'node:test'
import assert from 'node:assert/strict'
import { employeeImportColumns, employeeImportMaxBytes, importEmployees, isImportResult } from '../src/features/masters/employeeImport.ts'
import { success, failure } from './responses.mjs'
import { ApiError } from '../src/shared/services/api/errors.ts'

const partial = { total: 2, created: 1, rejected: 1, errors: [{ row: 3, errors: { code: ['Already in use.'] } }] }

test('employee import validates counts and row errors before presenting results', () => {
  assert.equal(isImportResult(partial), true)
  assert.equal(isImportResult({ total: 1, created: 1, rejected: 0, errors: [] }), true)
  for (const bad of [
    { ...partial, created: 2 }, { ...partial, rejected: -1 }, { ...partial, total: 101 },
    { ...partial, errors: [] }, { ...partial, errors: [{ row: 1, errors: { code: ['Invalid'] } }] },
    { ...partial, errors: [{ row: 2, errors: {} }] },
    { ...partial, errors: [{ row: 2, errors: { code: [42] } }] },
    { total: 2, created: 0, rejected: 2, errors: [partial.errors[0], partial.errors[0]] },
  ]) assert.equal(isImportResult(bad), false)
})

test('employee template contains code references and all existing employee fields', () => {
  assert.deepEqual(employeeImportColumns, ['name', 'code', 'branch_code', 'department_code', 'designation_code',
    'email', 'mobile', 'is_host', 'status', 'is_active'])
})

test('employee import uses its tenant route, bounded deadline and JSON contract', async t => {
  const deadlines = []
  t.mock.method(AbortSignal, 'timeout', value => { deadlines.push(value); return new AbortController().signal })
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('csrf/')) return success({ csrf: 'test' })
    if (url.endsWith('refresh/')) return success({ refresh: 'test', access: 'test' })
    assert.equal(url, '/api/v1/tenants/company-one/employees/import/')
    assert.equal(options.method, 'POST')
    assert.deepEqual(JSON.parse(options.body), { csv: 'fixture CSV' })
    assert.equal(options.headers['Content-Type'], 'application/json')
    assert.equal(options.timeoutMs, undefined)
    return success(partial)
  })
  assert.deepEqual(await importEmployees('company-one', 'fixture CSV', new AbortController().signal), partial)
  assert.ok(deadlines.includes(60000))
})

test('oversized employee imports never reach the API', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', () => { throw new Error('Unexpected API call') })
  await assert.rejects(importEmployees('company-one', 'x'.repeat(employeeImportMaxBytes + 1), new AbortController().signal), /256 KiB/)
  assert.equal(fetch.mock.callCount(), 0)
})

test('employee import does not retry permission denial or an ambiguous failure', async t => {
  for (const response of [() => failure(403, 'forbidden'), () => { throw new Error('Network interrupted') }]) {
    let writes = 0
    t.mock.method(globalThis, 'fetch', async url => {
      if (url.endsWith('csrf/')) return success({ csrf: 'test' })
      if (url.endsWith('refresh/')) return success({ refresh: 'test', access: 'test' })
      writes++
      return response()
    })
    await assert.rejects(importEmployees('company-one', 'fixture CSV', new AbortController().signal))
    assert.equal(writes, 1)
  }
})

test('CSV header errors retain the server guidance for inline file validation', async t => {
  let writes = 0
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.endsWith('csrf/')) return success({ csrf: 'test' })
    if (url.endsWith('refresh/')) return success({ refresh: 'test', access: 'test' })
    writes++
    return failure(400, 'validation_error', { csv: ['Missing columns: branch_code. Use the downloadable CSV template.'] })
  })
  await assert.rejects(importEmployees('company-one', 'invalid headers', new AbortController().signal), error => {
    assert.ok(error instanceof ApiError)
    assert.equal(error.status, 400)
    assert.match(error.errors.csv.join(' '), /Missing columns: branch_code/)
    return true
  })
  assert.equal(writes, 1)
})

test('an import rejected by authentication refreshes once and returns the processed result', async t => {
  const events = []
  let imports = 0
  const result = { total: 10, created: 9, rejected: 1,
    errors: [{ row: 11, errors: { status: ['"inactive" is not a valid choice.'] } }] }
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.endsWith('csrf/')) return success({ csrf: 'test' })
    if (url.endsWith('refresh/')) {
      events.push('refresh')
      return success({ refresh: 'test', access: 'test' })
    }
    events.push('import')
    imports += 1
    return imports === 1 ? failure(401, 'unauthorized') : success(result)
  })
  assert.deepEqual(await importEmployees('company-one', 'fixture CSV', new AbortController().signal), result)
  assert.equal(imports, 2)
  assert.deepEqual(events.slice(events.indexOf('import')), ['import', 'refresh', 'import'])
})

test('duplicate grouping preserves mixed and unknown errors without changing the API result', async () => {
  const { groupImportErrors } = await import('../src/features/masters/employeeImport.ts')
  const result = { total: 4, created: 0, rejected: 4, errors: [
    { row: 2, errors: { code: ['This employee code is already in use.'] } },
    { row: 3, errors: { code: ['This code appears more than once in the file.'], status: ['Invalid status'] } },
    { row: 4, errors: { code: ['This code appears more than once in the file.'] } },
    { row: 5, errors: { code: ['Unrecognized code problem'] } },
  ] }
  const before = structuredClone(result)
  assert.deepEqual(groupImportErrors(result), {
    existingRows: [2], repeatedRows: [3, 4], issues: [
      { row: 3, errors: { status: ['Invalid status'] } },
      { row: 5, errors: { code: ['Unrecognized code problem'] } },
    ],
  })
  assert.deepEqual(result, before)
})
