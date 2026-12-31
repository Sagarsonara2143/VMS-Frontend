import test from 'node:test'
import assert from 'node:assert/strict'
import { formatFileSize, validateFiles } from '../src/shared/components/forms/fileUpload.ts'

const limit = { accept: '.csv', maxBytes: 256 * 1024, maxFiles: 1 }
const csv = { name: 'employees.CSV', size: 2048, type: '' }

test('CSV file selection checks extensions, empty files and exact size limits', () => {
  assert.equal(validateFiles([csv], limit), '')
  assert.equal(validateFiles([{ ...csv, size: limit.maxBytes }], limit), '')
  assert.match(validateFiles([{ ...csv, name: 'employees.xlsx' }], limit), /Unsupported file type/)
  assert.match(validateFiles([{ ...csv, size: 0 }], limit), /not empty/)
  assert.match(validateFiles([{ ...csv, size: limit.maxBytes + 1 }], limit), /256 KiB/)
  assert.match(validateFiles([csv, csv], limit), /at most 1 file/)
})

test('shared attachment selection supports configured MIME types and multiple files', () => {
  const image = { name: 'photo.png', size: 1024, type: 'image/png' }
  const pdf = { name: 'document.pdf', size: 1024, type: 'application/pdf' }
  const options = { accept: 'image/*,application/pdf', maxBytes: 1024, maxFiles: 2 }
  assert.equal(validateFiles([image, pdf], options), '')
  assert.match(validateFiles([image, pdf, image], options), /at most 2 files/)
  assert.match(validateFiles([{ ...csv, size: 512 }], options), /Unsupported file type/)
})

test('file size labels distinguish bytes, KiB and MiB', () => {
  assert.equal(formatFileSize(100), '100 B')
  assert.equal(formatFileSize(256 * 1024), '256 KiB')
  assert.equal(formatFileSize(1024 * 1024), '1.0 MiB')
})
