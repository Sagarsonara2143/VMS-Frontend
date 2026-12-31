import test from 'node:test'
import assert from 'node:assert/strict'
import { serializeCsv, downloadCsv } from '../src/shared/utils/csv.ts'

test('CSV exports quote cells, preserve lines and neutralize spreadsheet formulas', () => {
  assert.equal(serializeCsv([['Name', 'Notes'], ['a,"b"', 'line\nbreak'], [' =SUM(A1)', -10]]),
    '"Name","Notes"\r\n"a,""b""","line\nbreak"\r\n"\' =SUM(A1)","\'-10"')
})

test('CSV downloads include UTF-8 BOM and release their object URL even if the click fails', async t => {
  const released = []
  let blob
  t.mock.method(URL, 'createObjectURL', value => { blob = value; return 'blob:test' })
  t.mock.method(URL, 'revokeObjectURL', value => released.push(value))
  t.mock.method(globalThis, 'setTimeout', callback => { callback(); return 1 })
  const link = { click() { throw new Error('blocked') } }
  const original = Object.getOwnPropertyDescriptor(globalThis, 'document')
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { createElement: () => link } })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'document', original)
    else delete globalThis.document
  })
  assert.throws(() => downloadCsv('export.csv', 'name\r\n'), /blocked/)
  assert.equal(link.download, 'export.csv')
  assert.equal(link.href, 'blob:test')
  assert.equal(blob.type, 'text/csv;charset=utf-8')
  assert.deepEqual([...new Uint8Array(await blob.arrayBuffer()).slice(0, 3)], [239, 187, 191])
  assert.deepEqual(released, ['blob:test'])
})
