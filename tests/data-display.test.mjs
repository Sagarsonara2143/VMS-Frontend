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
  assert.match(html, /<aside[^>]*>.*Workspace navigation.*Reload companies.*<footer[^>]*>.*Sign out.*<\/aside>/s)
  assert.doesNotMatch(html, /Close navigation/)
  assert.match(html, /aria-label="Collapse sidebar"/)
  assert.match(html, /aria-label="Open navigation"[^>]*aria-controls="[^"]+"[^>]*aria-expanded="false"/)
  assert.match(html, /aria-label="Breadcrumb".*Company workspace.*aria-current="page"[^>]*>Billing/s)
  assert.match(html, /href="\/workspace\/applications"/)
  assert.doesNotMatch(html, /section=roles|section=branches/)
})

test('shared sidebar highlights nested platform routes and exactly one client section', async () => {
  const { MemoryRouter } = await import('react-router-dom')
  const { AppSidebar } = await server.ssrLoadModule('/src/shared/components/layout/AppSidebar.tsx')
  const { Building2 } = await import('lucide-react')
  const render = (route, navigation, activePath) => renderToStaticMarkup(
    createElement(MemoryRouter, { initialEntries: [route] }, createElement(AppSidebar, {
      collapsed: false, onToggle() {}, email: 'admin@example.test', roleLabel: 'Administrator',
      isBusy: false, onLogout() {}, navigation, activePath,
    })))
  const platform = render('/platform/companies/123', [
    { path: '/platform/companies', label: 'Companies', icon: Building2 },
    { path: '/platform/plans', label: 'Plans', icon: Building2 },
  ])
  assert.equal((platform.match(/aria-current="page"/g) ?? []).length, 1)
  const client = render('/workspace?section=branches', [
    { path: '/workspace', label: 'Overview', icon: Building2 },
    { path: '/workspace?section=branches', label: 'Branches', icon: Building2 },
  ], '/workspace?section=branches')
  assert.equal((client.match(/aria-current="page"/g) ?? []).length, 1)
  assert.match(client, /aria-current="page"[^>]*href="\/workspace\?section=branches"/)
})

test('drawer sidebar exposes close navigation and one account sign-out action', async () => {
  const { MemoryRouter } = await import('react-router-dom')
  const { AppSidebar } = await server.ssrLoadModule('/src/shared/components/layout/AppSidebar.tsx')
  const html = renderToStaticMarkup(createElement(MemoryRouter, {}, createElement(AppSidebar, {
    collapsed: false, onToggle() {}, onClose() {}, email: 'member@example.test', roleLabel: 'Company administrator',
    isBusy: false, onLogout() {}, navigation: [], workspaceLabel: 'Workspace navigation',
  })))
  assert.match(html, /aria-label="Close navigation"/)
  assert.equal((html.match(/aria-label="Sign out"/g) ?? []).length, 1)
  assert.match(html, /<footer[^>]*>.*member@example.test/s)
})

test('tenant directory pages provide consistent headings, named search and loading state', async () => {
  const { MasterPanel } = await server.ssrLoadModule('/src/features/masters/MasterPanel.tsx')
  const { labels } = await server.ssrLoadModule('/src/features/masters/api.ts')
  for (const [resource, title] of Object.entries(labels)) {
    const html = render(MasterPanel, { company: 'company-1', resource, grants: [], description: 'Acme · acme' })
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1)
    assert.ok(html.includes('>' + title + '</h1>'))
    assert.match(html, /Acme · acme/)
    assert.match(html, /role="search"/)
    assert.ok(html.includes('aria-label="Search ' + title.toLowerCase() + ' by name or code"'))
    assert.match(html, /role="status"[^>]*>Loading records…/)
    assert.doesNotMatch(html, /role="dialog"|Add record|Branch access/)
    assert.doesNotMatch(html, /<button[^>]*>Search<\/button>/)
  }
})

test('employee import action follows organization and branch permissions', async () => {
  const { MasterPanel } = await server.ssrLoadModule('/src/features/masters/MasterPanel.tsx')
  for (const grants of [['organization.manage'], ['organization.branch']]) {
    assert.match(render(MasterPanel, { company: 'fixture', resource: 'employees', grants }), /Import CSV/)
  }
  assert.doesNotMatch(render(MasterPanel, { company: 'fixture', resource: 'employees', grants: [] }), /Import CSV/)
  assert.doesNotMatch(render(MasterPanel, { company: 'fixture', resource: 'branches', grants: ['organization.manage'] }), /Import CSV/)
})

test('employee import summary displays server counts and actionable row errors', async () => {
  const { EmployeeImportSummary } = await server.ssrLoadModule('/src/features/masters/EmployeeImportDialog.tsx')
  const html = render(EmployeeImportSummary, { result: { total: 2, created: 1, rejected: 1,
    errors: [{ row: 3, errors: { branch_code: ['Choose an assigned branch.'] } }] } })
  assert.match(html, /1 created · 1 rejected · 2 total/)
  assert.match(html, /aria-label="Employee import errors"/)
  assert.match(html, /Choose an assigned branch\./)
  assert.match(html, /import only the corrected rows/)
})

test('fully rejected employee imports explain setup requirements and how to retry', async () => {
  const { EmployeeImportSummary } = await server.ssrLoadModule('/src/features/masters/EmployeeImportDialog.tsx')
  const html = render(EmployeeImportSummary, { result: { total: 1, created: 0, rejected: 1,
    errors: [{ row: 2, errors: { branch_code: ['Unavailable'], department_code: ['Unavailable'], designation_code: ['Unavailable'] } }] } })
  assert.match(html, /Import result/)
  assert.match(html, /Review the details/)
  assert.match(html, /Create an active branch/)
  assert.match(html, /Create an active department inside that branch/)
  assert.match(html, /Create an active designation/)
})

test('result action is an enabled button callback rather than another import submission', async () => {
  const { FormActions } = await server.ssrLoadModule('/src/shared/components/forms/FormDialog.tsx')
  let resets = 0
  const props = { submitLabel: 'Import corrected CSV', onPrimaryAction: () => { resets++ }, onCancel() {} }
  const html = render(FormActions, props)
  assert.match(html, /Import corrected CSV/)
  assert.doesNotMatch(html, /type="submit"|disabled=""/)
  FormActions(props).props.children.at(-1).props.onClick()
  assert.equal(resets, 1)
})

test('shared file uploader provides browse, replace, remove and inline error controls', async () => {
  const { FileUploader } = await server.ssrLoadModule('/src/shared/components/forms/FileUploader.tsx')
  const props = { id: 'employee-file', label: 'Employee CSV file', accept: '.csv', maxBytes: 262144, onFilesChange() {} }
  const empty = render(FileUploader, { ...props, files: [] })
  assert.match(empty, /Drag and drop your file here/)
  assert.match(empty, /Choose file/)
  const selected = render(FileUploader, { ...props, files: [new File(['fixture'], 'employees.csv')], error: 'Missing columns: code.' })
  assert.match(selected, /Replace file/)
  assert.match(selected, /aria-label="Remove employees.csv"/)
  assert.match(selected, /aria-describedby="employee-file-error"/)
  assert.match(selected, /role="alert"[^>]*>Missing columns: code\./)
  assert.doesNotMatch(selected, /Uploaded/)
})

test('shared search has no submit button and explains single-character searches', async () => {
  const { SearchForm } = await server.ssrLoadModule('/src/shared/components/forms/SearchForm.tsx')
  const html = render(SearchForm, { value: 'a', appliedValue: '', onValueChange() {}, onSearch() {}, 'aria-label': 'Search records' })
  assert.match(html, /role="search"/)
  assert.match(html, /aria-label="Search records"/)
  assert.match(html, /Type another character or press Enter to search/)
  assert.doesNotMatch(html, /<button/)
})

test('shared form actions disable cancel and submit while saving', async () => {
  const { FormActions } = await server.ssrLoadModule('/src/shared/components/forms/FormDialog.tsx')
  const html = render(FormActions, { busy: true, submitLabel: 'Save record', onCancel() {} })
  assert.match(html, /type="button"[^>]*disabled=""/)
  assert.match(html, /type="submit"[^>]*disabled=""/)
  assert.match(html, /Saving…/)
  const ready = render(FormActions, { submitLabel: 'Send invitation', onCancel() {} })
  assert.match(ready, /Send invitation/)
  assert.doesNotMatch(ready, /disabled=""/)
})

test('shared form fields preserve native checkbox values and validation associations', async () => {
  const { FormFields, FormCheckbox } = await server.ssrLoadModule('/src/shared/components/forms/FormDialog.tsx')
  const { TextField } = await server.ssrLoadModule('/src/shared/components/forms/TextField.tsx')
  const html = render(FormFields, { disabled: true, children: [
    createElement(FormCheckbox, { key: 'active', name: 'is_active', label: 'Active', defaultChecked: true }),
    createElement(TextField, { key: 'name', id: 'record-name', name: 'name', label: 'Name', error: 'Name is required.' }),
  ] })
  assert.match(html, /<fieldset[^>]*disabled=""/)
  assert.match(html, /name="is_active"[^>]*checked=""/)
  assert.match(html, /aria-describedby="record-name-error"/)
  assert.match(html, /id="record-name-error"[^>]*>Name is required\./)
})

test('tenant billing page uses a page heading and the shared card presentation', async () => {
  const { SubscriptionPage } = await server.ssrLoadModule('/src/features/billing/pages/SubscriptionPage.tsx')
  const html = render(SubscriptionPage, {})
  assert.match(html, /<h1[^>]*>Subscription and billing<\/h1>/)
  assert.match(html, /data-slot="card"/)
  assert.match(html, /Customer portal/)
})

test('shared company metrics retain total counts, selected filters and disabled actions', async () => {
  const { CompanySummary } = await server.ssrLoadModule('/src/features/platform/components/CompanySummary.tsx')
  const selected = []
  const props = { totals: { active: 12, pending: 3, suspended: 1, closed: 0 }, status: 'active', disabled: false, select: value => selected.push(value) }
  const html = render(CompanySummary, props)
  assert.equal((html.match(/<button\b/g) ?? []).length, 5)
  assert.equal((html.match(/aria-pressed="true"/g) ?? []).length, 1)
  assert.match(html, />16<\/strong>/)
  const cards = CompanySummary(props).props.children
  cards.find(card => card.props.label === 'Active clients').props.onClick()
  cards.find(card => card.props.label === 'Onboarding').props.onClick()
  assert.deepEqual(selected, ['', 'pending'])
  assert.equal((render(CompanySummary, { ...props, disabled: true }).match(/disabled=""/g) ?? []).length, 5)
})

test('shared status badges expose labels and copy chips have named controls and live feedback', async () => {
  const { StatusBadge } = await server.ssrLoadModule('/src/shared/components/data-display/StatusBadge.tsx')
  const { CopyChip } = await server.ssrLoadModule('/src/shared/components/data-display/CopyChip.tsx')
  assert.match(render(StatusBadge, { tone: 'active', label: 'Validated' }), /data-status="active"[^>]*>.*Validated/s)
  const html = render(CopyChip, { value: 'acme', label: 'company code' })
  assert.match(html, /aria-label="Copy company code"/)
  assert.match(html, /role="status"/)
  assert.match(html, />acme<\/span>/)
})

test('employee import directory guidance is collapsed until needed and remains accessible', async () => {
  const { EmployeeImportDirectory } = await server.ssrLoadModule('/src/features/masters/EmployeeImportDirectory.tsx')
  const html = render(EmployeeImportDirectory, { company: 'fixture', openDirectory() {} })
  assert.match(html, /<details[^>]*>/)
  assert.doesNotMatch(html, /<details[^>]*\bopen/)
  assert.match(html, /<summary[^>]*>Branch, department and designation codes<\/summary>/)
  assert.match(html, /Before importing employees/)
  assert.match(html, /Checking active directory records/)
})

test('partial import identifies CSV row 11 as one rejected row and explains employment status', async () => {
  const { EmployeeImportSummary } = await server.ssrLoadModule('/src/features/masters/EmployeeImportDialog.tsx')
  const html = render(EmployeeImportSummary, { result: { total: 10, created: 9, rejected: 1,
    errors: [{ row: 11, errors: { status: ['"inactive" is not a valid choice.'] } }] } })
  assert.match(html, /Import result/)
  assert.match(html, /9 created · 1 rejected · 10 total/)
  assert.match(html, /Row 11/)
  assert.doesNotMatch(html, /<details[^>]*\bopen/)
  assert.match(html, /active, leave or resigned/)
  assert.match(html, /false in the is_active column/)
  assert.match(html, /import only the corrected rows/)
})

test('reimported employees show one duplicate summary and retain unrelated row corrections', async () => {
  const { EmployeeImportSummary } = await server.ssrLoadModule('/src/features/masters/EmployeeImportDialog.tsx')
  const html = render(EmployeeImportSummary, { result: { total: 3, created: 0, rejected: 3, errors: [
    { row: 2, errors: { code: ['This employee code is already in use.'] } },
    { row: 3, errors: { code: ['This employee code is already in use.'] } },
    { row: 4, errors: { status: ['Invalid status'] } },
  ] } })
  assert.match(html, /Import result/)
  assert.match(html, /2 already exist/)
  assert.match(html, /kept unchanged/)
  assert.match(html, /use Edit/i)
  assert.match(html, /Already exist: 2, 3/)
  assert.match(html, /Row 4/)
  assert.match(html, /Invalid status/)
  assert.doesNotMatch(html, /This employee code is already in use|No employees were created/)
})

test('import result keeps correction details collapsed and presents only a short overview', async () => {
  const { EmployeeImportSummary } = await server.ssrLoadModule('/src/features/masters/EmployeeImportDialog.tsx')
  const html = render(EmployeeImportSummary, { result: { total: 2, created: 0, rejected: 2, errors: [
    { row: 2, errors: { code: ['This employee code is already in use.'] } },
    { row: 3, errors: { status: ['Invalid status'] } },
  ] } })
  const overview = html.split('<details')[0]
  assert.match(overview, /0 added.*1 already exist.*1.*row needs.*attention/s)
  assert.doesNotMatch(overview, /Invalid status|CSV row|Employment status|created ·|<table|data-slot="alert"/)
  assert.match(html, /View details/)
  assert.doesNotMatch(html, /<details[^>]*\bopen/)
  assert.match(html, /Invalid status/)
})
