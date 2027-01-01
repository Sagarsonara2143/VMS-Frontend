import { SearchForm } from '@/shared/components/forms/SearchForm'
import { SelectField } from '@/shared/components/forms/SelectField'
import { Pagination } from '@/shared/components/data-display/Pagination'
import { Info, Pencil, RefreshCw, ShieldCheck } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { PageActions } from '@/shared/components/PageActions'
import { DataTable, type DataColumn } from '@/shared/components/data-display/DataTable'
import { StatusBadge } from '@/shared/components/data-display/StatusBadge'
import { FormDialog, FormCheckbox } from '@/shared/components/forms/FormDialog'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { TextField } from '@/shared/components/forms/TextField'
import { Button } from '@/shared/components/ui/button'
import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/alert'
import { ApiError, validationMessage } from '@/shared/services/api/client'
import { ACCESS_ACTION_OPTIONS } from '@/shared/constants/access.constants'
import {
  BRANCH_KIND_OPTIONS,
  EMPLOYMENT_STATUS_OPTIONS,
  GATE_DIRECTION_OPTIONS,
  GATE_KIND_OPTIONS,
} from './constants/master.constants'
import { labels, list, listOptions, save, setAccess, type Resource, type Row } from './api'
import { EmployeeImportDialog, EmployeeImportSummary } from './EmployeeImportDialog'
import { groupImportErrors, type ImportResult } from './employeeImport'
import { masterFields } from './fields'

type Props = { company: string; grants: string[] }
type Page = Awaited<ReturnType<typeof list>>

function Lookup({
  company,
  resource,
  name,
  initial,
  initialLabel,
  branch,
  change,
}: {
  company: string
  resource: Resource
  name: string
  initial?: string
  initialLabel?: string
  branch?: string
  change?: (id: string) => void
}) {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [value, setValue] = useState(initial ?? '')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    async function read() {
      // Let StrictMode's immediate cleanup finish before starting a request.
      await Promise.resolve()
      if (controller.signal.aborted) return
      const result = await listOptions(company, resource, controller.signal, branch)
      if (!controller.signal.aborted) setRows(result)
    }
    void read().catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [company, resource, branch])

  const options = rows?.map(row => ({ value: row.id, label: row.name + ' · ' + row.code })) ?? []
  if (value && !options.some(option => option.value === value)) options.unshift({ value, label: initialLabel || 'Current selection' })

  return <div className="grid min-w-0 gap-2">
    {/* Stays enabled while loading. A disabled field would be left out of the submitted form. */}
    <SelectField label={resource === 'branches' ? 'Branch / plant' : labels[resource]} name={name} value={value} required options={options}
      placeholder={failed ? 'Unavailable' : !rows ? 'Loading…' : options.length ? 'Choose a record' : 'No active records'}
      onValueChange={next => { setValue(next); change?.(next) }} />
    {failed && <span role="alert" className="text-xs text-destructive">Records unavailable. Close and reopen the form to retry.</span>}
  </div>
}

function Editor({
  company,
  resource,
  row,
}: {
  company: string
  resource: Resource
  row: Row | null
}) {
  const [branch, setBranch] = useState(String(row?.branch_id ?? ''))
  function field(name: string, label: string, length: number, type = 'text') {
    return (
      <TextField
        id={'master-' + name}
        name={name}
        label={label}
        type={type}
        defaultValue={String(row?.[name] ?? '')}
        maxLength={length}
        required={name !== 'grade'}
      />
    )
  }
  function choice(name: string, label: string, options: readonly { value: string; label: string }[]) {
    return (
      <SelectField name={name} label={label} options={options} placeholder="Choose" required
        defaultValue={String(row?.[name] ?? '')} />
    )
  }

  return (
    <>
        <legend className="sr-only">
          {row ? 'Edit record' : 'New record'}
        </legend>
        {field('name', resource === 'employees' ? 'Full name' : 'Name', 150)}
        {field('code', 'Code', 64)}
        {resource === 'branches' && (
          <>
            {choice('kind', 'Location type', BRANCH_KIND_OPTIONS)}
            {field('address', 'Address', 300)}
          </>
        )}
        {resource === 'designations' && field('grade', 'Grade (optional)', 50)}
        {row && resource === 'departments' && <div className="grid gap-2">
          <TextField id="master-branch" label="Branch / plant" value={String(row.branch_name || 'Current branch') + (row.branch_code ? ' · ' + row.branch_code : '')} readOnly />
          <p className="text-xs text-muted-foreground">The branch / plant is fixed when this department is created.</p>
        </div>}
        {resource !== 'branches' && resource !== 'designations' && !(row && resource === 'departments') && (
          <Lookup company={company} resource="branches" name="branch_id" initial={branch}
            initialLabel={row?.branch_name ? String(row.branch_name) + (row.branch_code ? ' · ' + row.branch_code : '') : undefined} change={setBranch} />
        )}
        {resource === 'employees' && (
          <>
            {branch && (
              <Lookup
                key={branch}
                company={company}
                resource="departments"
                name="department_id"
                branch={branch}
                initial={branch === row?.branch_id ? String(row?.department_id) : ''}
              />
            )}
            <Lookup company={company} resource="designations" name="designation_id" initial={String(row?.designation_id ?? '')} />
            {field('email', 'Work email', 254, 'email')}
            {field('mobile', 'Mobile', 32, 'tel')}
            {choice('status', 'Employment status', EMPLOYMENT_STATUS_OPTIONS)}
            <FormCheckbox name="is_host" label="Visitor host" defaultChecked={Boolean(row?.is_host)} />
          </>
        )}
        {resource === 'gates' && (
          <>
            {choice('kind', 'Gate type', GATE_KIND_OPTIONS)}
            {choice('direction', 'Direction', GATE_DIRECTION_OPTIONS)}
          </>
        )}
        <FormCheckbox name="is_active" label="Active" defaultChecked={row?.is_active ?? true} />
    </>
  )
}

export function MasterPanel({ company, grants, resource, description }: Props & { resource: Resource; description?: string }) {
  const [query, setQuery] = useState({ page: 1, search: '' })
  const [draft, setDraft] = useState('')
  const [rows, setRows] = useState<Page | null>(null)
  const [editing, setEditing] = useState<Row | null | undefined>()
  const [accessBranch, setAccessBranch] = useState<Row | null>(null)
  const [importOpen, setImportOpen] = useState(false)
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const write = useRef<AbortController | null>(null)
  const admin = grants.includes('organization.manage')
  const canManageAccess = admin && resource === 'branches' && grants.includes('roles.assign')
  const editable = admin || resource === 'employees' || resource === 'gates'
  const checkBranchCapacity = admin && resource === 'branches'
  const branchCapacity = rows?.branch_capacity
  const branchLimitReached = branchCapacity?.limit !== null && branchCapacity?.limit !== undefined && branchCapacity.active_count >= branchCapacity.limit
  const branchCreationBlocked = checkBranchCapacity && (!branchCapacity || branchCapacity.limit === null || branchLimitReached)
  const checkEmployeeCapacity = resource === 'employees' && (admin || grants.includes('organization.branch'))
  const employeeCapacity = rows?.employee_capacity
  const groupedImportResult = importResult ? groupImportErrors(importResult) : null
  const employeeCreationBlocked = checkEmployeeCapacity && employeeCapacity?.status !== 'available'
  const checkGateCapacity = resource === 'gates' && (admin || grants.includes('organization.branch'))
  const gateCapacity = rows?.gate_capacity
  const gateCreationBlocked = checkGateCapacity && gateCapacity?.status !== 'available'

  useEffect(() => {
    const controller = new AbortController()
    async function read() {
      await Promise.resolve()
      if (controller.signal.aborted) return
      const page = await list(company, resource, query.page, query.search, controller.signal)
      if (!controller.signal.aborted) setRows(page)
    }
    void read().catch(() => {
      if (!controller.signal.aborted) setNotice('Records unavailable. Check access and database setup.')
    })
    return () => {
      controller.abort()
      write.current?.abort()
    }
  }, [company, resource, query])

  function load(page: number, search = query.search) {
    setRows(null)
    setEditing(undefined)
    setAccessBranch(null)
    setImportResult(null)
    setNotice('')
    setQuery({ page, search })
  }

  /** Pass a row to edit, null for a new record, or undefined to close. Drops the last message, so no form opens with an old error. */
  function showEditor(target: Row | null | undefined) {
    if (target === null && (branchCreationBlocked || employeeCreationBlocked || gateCreationBlocked)) return
    setNotice('')
    setEditing(target)
  }

  function showAccess(target: Row | null) {
    setNotice('')
    setAccessBranch(target)
  }

  function showImport() {
    if (employeeCreationBlocked || busy || editing !== undefined) return
    setImportOpen(true)
  }

  async function submit(event: FormEvent<HTMLFormElement>, target?: Row) {
    event.preventDefault()
    if (busy || write.current) return
    const data = new FormData(event.currentTarget)
    const controller = new AbortController()
    write.current = controller
    setBusy(true)
    setNotice('')
    try {
      if (target) {
        await setAccess(company, target.id, String(data.get('email')), data.get('action') === 'grant', controller.signal)
      } else {
        const fields = masterFields(data, resource, editing)
        if (editing && !Object.keys(fields).length) {
          showEditor(undefined)
          setNotice('No changes to save.')
          return
        }
        await save(company, resource, editing?.id, fields, controller.signal)
      }
      if (!controller.signal.aborted) {
        load(1)
        setNotice('')
      }
    } catch (error) {
      if (controller.signal.aborted) return
      const status = error instanceof ApiError ? error.status : 0
      if (status === 401 || status === 403) {
        setEditing(undefined)
        setAccessBranch(null)
        setRows(null)
        setNotice('Access denied. Reload the company.')
      } else if (status === 400) setNotice(validationMessage(error) || 'Check the submitted fields.')
      else if (status === 429) setNotice('Too many requests. Try again later.')
      else if (status === 409) setNotice(validationMessage(error) || 'The change conflicts with the current records or plan limits. Reload and check the current state.')
      else if (status === 404) setNotice('Member or related record unavailable in this branch.')
      else setNotice('Could not confirm the change. Check the fields and try again.')
    } finally {
      if (write.current === controller) write.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  const columns: DataColumn<Row>[] = [
    { label: 'Name', render: row => <span className="font-semibold text-foreground">{row.name}</span> },
    { label: 'Code', render: row => <span className="text-muted-foreground">{row.code}</span> },
    ...(['departments', 'employees', 'gates'].includes(resource) ? [{ label: 'Branch / plant', render: (row: Row) =>
      <span>{row.branch_name ? row.branch_name + (row.branch_code ? ' · ' + row.branch_code : '') : 'Branch unavailable'}</span> }] : []),
    ...(resource === 'branches' ? [
      { label: 'Location type', render: (row: Row) => BRANCH_KIND_OPTIONS.find(option => option.value === row.kind)?.label ?? '—' },
      { label: 'Address', render: (row: Row) => <span className="block max-w-sm whitespace-pre-line [overflow-wrap:anywhere]">{row.address || '—'}</span> },
    ] : []),
    { label: 'Status', render: row => <StatusBadge tone={row.is_active ? 'active' : 'closed'} label={row.is_active ? 'Active' : 'Inactive'} /> },
    ...(resource === 'employees' ? [{ label: 'Visitor host', render: (row: Row) => row.is_host ? 'Yes' : 'No' }] : []),
    ...(editable ? [{ label: 'Actions', align: 'right' as const, render: (row: Row) =>
      <div className="flex flex-wrap justify-end gap-2">
      <Button variant="outline" size="icon-sm" disabled={busy} onClick={() => showEditor(row)} aria-label={'Edit ' + row.name} title="Edit">
        <Pencil aria-hidden="true" />
      </Button>
      {canManageAccess && <Button variant="outline" size="icon-sm" disabled={busy} onClick={() => showAccess(row)} aria-label={'Branch access for ' + row.name} title="Branch access">
        <ShieldCheck aria-hidden="true" />
      </Button>}
      </div> }] : []),
  ]

  return <div className="@container min-w-0 space-y-4">
    <PageHeader title={labels[resource]} description={description ?? 'Manage your organization directory and access.'}
      actions={<PageActions
        importCsv={resource === 'employees' && (admin || grants.includes('organization.branch'))
          ? { disabled: busy || editing !== undefined || employeeCreationBlocked, onClick: showImport } : undefined}
        primary={editable && (rows || checkBranchCapacity || checkEmployeeCapacity || checkGateCapacity) ? { label: resource === 'branches' ? 'Add branch' : resource === 'employees' ? 'Add employee' : resource === 'gates' ? 'Add gate' : 'Add record', disabled: busy || importOpen || branchCreationBlocked || employeeCreationBlocked || gateCreationBlocked, onClick: () => showEditor(null) } : undefined} />} />
    {checkGateCapacity && rows && <Alert role="status">
      <Info aria-hidden="true" />
      <AlertDescription>
        {!gateCapacity ? 'Unable to check your gate allowance. Refresh to try again.'
          : gateCapacity.status === 'plan_required' ? 'An active plan is required to add gates. Contact your administrator.'
          : gateCapacity.status === 'limit_reached' ? 'Gate limit reached. Deactivate an unused gate or upgrade your plan.'
          : gateCapacity.active_count !== undefined && gateCapacity.limit !== undefined ? `${gateCapacity.active_count} of ${gateCapacity.limit} active gates used.`
          : 'Your plan has space for another gate.'}
        <Button type="button" variant="link" size="sm" disabled={busy || editing !== undefined} onClick={() => load(query.page)}>
          <RefreshCw aria-hidden="true" />Refresh
        </Button>
      </AlertDescription>
    </Alert>}
    {checkEmployeeCapacity && rows && <Alert role="status">
      <Info aria-hidden="true" />
      <AlertTitle>{!employeeCapacity ? 'Employee capacity unavailable' : employeeCapacity.status === 'plan_required' ? 'A valid plan is required' : employeeCapacity.status === 'limit_reached' ? 'Employee limit reached' : 'Employee usage'}</AlertTitle>
      <AlertDescription>
        {employeeCapacity?.active_count !== undefined && employeeCapacity.limit !== null && employeeCapacity.limit !== undefined && <p>{employeeCapacity.active_count} of {employeeCapacity.limit} active employees used.</p>}
        {!employeeCapacity ? 'Unable to check your employee allowance. Refresh to try again.'
          : employeeCapacity.status === 'plan_required' ? 'Your company has no valid paid employee allowance. Contact your administrator to review the subscription.'
          : employeeCapacity.status === 'limit_reached' ? 'Your plan’s employee limit has been reached. Adding employees and importing CSV files are paused. Deactivate an unused employee record or contact your administrator to upgrade the plan.'
          : 'Add employees or import a CSV within your remaining allowance.'}
        <Button type="button" variant="link" size="sm" disabled={busy || importOpen || editing !== undefined} onClick={() => load(query.page)}>
          <RefreshCw aria-hidden="true" />Refresh usage
        </Button>
      </AlertDescription>
    </Alert>}
    {checkBranchCapacity && rows && <Alert role="status">
      <Info aria-hidden="true" />
      <AlertTitle>{!branchCapacity ? 'Branch capacity unavailable' : branchCapacity.limit === null ? 'A valid plan is required' : branchLimitReached ? 'Branch limit reached' : 'Branch usage'}</AlertTitle>
      <AlertDescription>
        {!branchCapacity ? 'Unable to check your branch allowance. Refresh to try again.'
          : branchCapacity.limit === null ? 'Your company has no valid paid branch allowance. Contact your administrator to review the subscription before adding a branch.'
          : <>{branchCapacity.active_count} of {branchCapacity.limit} active branches used.
            {branchLimitReached && ' Your plan’s branch limit has been reached. Deactivate an unused branch or contact your administrator to upgrade the plan.'}</>}
        <Button type="button" variant="link" size="sm" disabled={busy || editing !== undefined || accessBranch !== null} onClick={() => load(query.page)}>
          <RefreshCw aria-hidden="true" />Refresh usage
        </Button>
      </AlertDescription>
    </Alert>}
    <div className="flex flex-wrap items-center gap-2">
      <SearchForm id="master-search" name="search" maxLength={100} disabled={busy || editing !== undefined || accessBranch !== null || importOpen}
        value={draft} appliedValue={query.search} onValueChange={setDraft} onSearch={term => load(1, term)}
        aria-label={'Search ' + labels[resource].toLowerCase() + ' by name or code'} placeholder="Search by name or code" />
    </div>
    {notice && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}
    {importResult && resource === 'employees' && <section aria-label="Employee import result" className="space-y-2 rounded-lg border border-border bg-card p-4">
      <EmployeeImportSummary result={importResult} />
      <div className="flex flex-wrap gap-2">
        {importResult.rejected > 0 && (!!groupedImportResult?.issues.length || !!groupedImportResult?.repeatedRows.length) && <Button type="button" variant="outline" size="sm" disabled={busy || employeeCreationBlocked} onClick={showImport}>Import corrected CSV</Button>}
        <Button type="button" variant="ghost" size="sm" aria-label="Dismiss import result" onClick={() => setImportResult(null)}>Dismiss</Button>
      </div>
    </section>}
    {!rows && !notice && <p role="status" className="rounded-lg border bg-card p-6 text-center text-sm">Loading records…</p>}
    {rows && <DataTable label={labels[resource]} rows={rows.results} rowKey={row => row.id} columns={columns}
      empty="No matching records."
      footer={<Pagination label="Record pages" currentPage={query.page} onPageChange={load}
        hasPrevious={!!rows.previous} hasNext={!!rows.next} disabled={busy} />} />}
    <FormDialog open={editing !== undefined} onOpenChange={open => { if (!open) showEditor(undefined) }}
      title={editing ? 'Edit record' : 'Add record'} description={labels[resource] + ' · Complete the record details below.'}
      busy={busy} error={notice || undefined}
      onSubmit={submit} submitLabel="Save record">
      {editing !== undefined && <Editor key={editing?.id ?? 'new'} company={company} resource={resource} row={editing} />}
    </FormDialog>
    <FormDialog open={accessBranch !== null} onOpenChange={open => { if (!open) showAccess(null) }}
      title="Branch access" description={accessBranch ? accessBranch.name + ' · Grant or revoke member access to this branch.' : 'Manage member access to a branch.'}
      busy={busy} error={notice || undefined}
      onSubmit={event => { if (accessBranch) return submit(event, accessBranch) }} submitLabel="Apply">
      {accessBranch && <div key={accessBranch.id} className="grid min-w-0 gap-4">
        <TextField id={'branch-' + accessBranch.id} name="email" label="Member email" type="email" required />
        <SelectField name="action" label="Access change" required defaultValue="" placeholder="Choose action"
          options={ACCESS_ACTION_OPTIONS} />
      </div>}
    </FormDialog>
    {importOpen && <EmployeeImportDialog company={company} close={() => setImportOpen(false)} imported={result => {
      setImportOpen(false)
      load(1)
      setImportResult(result)
    }} />}
  </div>
}
