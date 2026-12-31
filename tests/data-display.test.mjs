import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  resolve: { alias: { '@': process.cwd() + '/src' } },
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  optimizeDeps: { noDiscovery: true },
})
after(() => server.close())
const { DataTable } = await server.ssrLoadModule('/src/shared/components/data-display/DataTable.tsx')
const { Pagination } = await server.ssrLoadModule('/src/shared/components/data-display/Pagination.tsx')
const render = (component, props) => renderToStaticMarkup(createElement(component, props))
const range = { total: 1210, pageSize: 25, itemLabel: 'companies' }

test('numbered pagination keeps first, current and last pages in a bounded window', () => {
  const html = render(Pagination, { currentPage: 24, range })
  assert.match(html, /576–600/)
  assert.match(html, /aria-current="page" aria-label="Page 24"/)
  assert.match(html, /aria-label="Page 1"/)
  assert.match(html, /aria-label="Page 49"/)
  assert.doesNotMatch(html, /aria-label="Page 30"/)
})

test('pagination clamps the last range and disables the next action', () => {
  const html = render(Pagination, { currentPage: 3, range: { ...range, total: 53 } })
  assert.match(html, /51–53/)
  assert.match(html, /aria-label="Next page" disabled/)
})

test('unknown totals only show available navigation, single pages omit inactive controls', () => {
  const html = render(Pagination, { currentPage: 2, hasPrevious: true, hasNext: true })
  assert.match(html, /Previous page/)
  assert.match(html, /Next page/)
  assert.doesNotMatch(html, /Showing|Page 2 of/)
  assert.equal(render(Pagination, { currentPage: 1, hasNext: false }), '')
  assert.doesNotMatch(render(Pagination, { currentPage: 1, range: { ...range, total: 4 } }), /<button/)
})

test('table supports selected rows, expansion, empty results and an accessible label', () => {
  const props = {
    label: 'Companies', rows: [{ id: '1', name: 'Acme' }], rowKey: row => row.id,
    columns: [{ label: 'Name', render: row => row.name }],
    selection: { ids: ['1'], rowLabel: row => row.name },
    details: () => 'Review details',
  }
  const html = render(DataTable, props)
  assert.match(html, /aria-label="Companies"/)
  assert.match(html, /data-state="selected"/)
  assert.match(html, /Select Acme/)
  assert.match(html, /colSpan="2"/i)
  assert.match(html, /Review details/)
  assert.match(render(DataTable, { ...props, rows: [] }), /No records found/)
})

test('company pagination only appears when more than 20 results match', () => {
  const pager = (total, currentPage = 1) => render(Pagination, {
    currentPage, hideSinglePage: true, range: { ...range, total, pageSize: 20 },
  })
  for (const total of [0, 10, 20]) assert.equal(pager(total), '')
  assert.match(pager(21), /Next page/)
  assert.match(pager(21, 2), /Previous page/)
})

test('select field links its label, stays required and starts without a silent default', async () => {
  const { SelectField } = await server.ssrLoadModule('/src/shared/components/forms/SelectField.tsx')
  const html = render(SelectField, {
    id: 'action', name: 'action', label: 'Action', placeholder: 'Choose an action', required: true, defaultValue: '',
    options: [{ value: 'grant', label: 'Grant' }, { value: 'revoke', label: 'Revoke' }],
  })
  assert.match(html, /<label[^>]*for="action"[^>]*>Action/)
  assert.match(html, /<button[^>]*id="action"/)
  assert.match(html, /Choose an action/)
  const native = html.match(/<select[^>]*>.*?<\/select>/s)[0]
  assert.match(native, /required=""/)
  assert.match(native, /name="action"/)
  assert.match(native, /<option value=""/)
  assert.doesNotMatch(native, /grant/)
})

test('central breadcrumbs resolve detail names and known workspace routes', async () => {
  const { resolveBreadcrumbs } = await server.ssrLoadModule('/src/app/routes/breadcrumbs.ts')
  assert.deepEqual(resolveBreadcrumbs('/platform/companies/123', 'Acme'), [
    { label: 'Platform Admin', path: '/platform' },
    { label: 'Companies', path: '/platform/companies' },
    { label: 'Acme' },
  ])
  assert.equal(resolveBreadcrumbs('/workspace/subscription').at(-1).label, 'Billing')
  assert.equal(resolveBreadcrumbs('/platform/plans').at(-1).label, 'Plans & Pricing')
  assert.deepEqual(resolveBreadcrumbs('/unknown'), [])
})

test('tenant layout keeps account controls and routed navigation before company selection', async () => {
  const { MemoryRouter } = await import('react-router-dom')
  const { TenantLayout } = await server.ssrLoadModule('/src/layouts/TenantLayout.tsx')
  const { AuthContext } = await server.ssrLoadModule('/src/features/auth/context/AuthContext.ts')
  const html = renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: ['/workspace/subscription'] },
    createElement(AuthContext.Provider, { value: { identity: { email: 'member@example.test' } } },
      createElement(TenantLayout))))
  assert.match(html, /<aside[^>]*>.*Workspace navigation.*<footer>.*Reload companies.*Sign out.*<\/aside>/s)
  assert.match(html, /<dialog.*Close navigation/s)
  assert.match(html, /aria-label="Open navigation"/)
  assert.match(html, /aria-label="Breadcrumb".*Company workspace.*aria-current="page"[^>]*>Billing/s)
  assert.match(html, /href="\/workspace\/applications"/)
  assert.doesNotMatch(html, /section=roles|section=branches/)
})
