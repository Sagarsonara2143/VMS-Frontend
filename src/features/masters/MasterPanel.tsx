import { SearchForm } from '@/shared/components/forms/SearchForm'
import { SelectField } from '@/shared/components/forms/SelectField'
import { Pagination } from '@/shared/components/data-display/Pagination'
import { Pencil } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { PageActions } from '@/shared/components/PageActions'
import { DataTable, type DataColumn } from '@/shared/components/data-display/DataTable'
import { StatusBadge } from '@/shared/components/data-display/StatusBadge'
import { FormDialog, FormFields, FormActions, FormCheckbox } from '@/shared/components/forms/FormDialog'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { TextField } from '@/shared/components/forms/TextField'
import { Button } from '@/shared/components/ui/button'
import { ApiError, validationMessage } from '@/shared/services/api/client'
import { ACCESS_ACTION_OPTIONS } from '@/shared/constants/access.constants'
import {
  BRANCH_KIND_OPTIONS,
  EMPLOYMENT_STATUS_OPTIONS,
  GATE_DIRECTION_OPTIONS,
  GATE_KIND_OPTIONS,
} from './constants/master.constants'
import { labels, list, listOptions, save, setAccess, type Resource, type Row } from './api'
import { EmployeeImportDialog } from './EmployeeImportDialog'

type Props = { company: string; grants: string[] }
type Page = Awaited<ReturnType<typeof list>>

function Lookup({
  company,
  resource,
  name,
  initial,
  branch,
  change,
}: {
  company: string
  resource: Resource
  name: string
  initial?: string
  branch?: string
  change?: (id: string) => void
}) {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [value, setValue] = useState(initial ?? '')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    listOptions(company, resource, controller.signal, branch).then(
      result => { if (!controller.signal.aborted) setRows(result) },
      () => { if (!controller.signal.aborted) setFailed(true) },
    )
    return () => controller.abort()
  }, [company, resource, branch])

  const options = rows?.map(row => ({ value: row.id, label: row.name + ' · ' + row.code })) ?? []
  if (value && !options.some(option => option.value === value)) options.unshift({ value, label: 'Current selection' })

  return <div className="grid min-w-0 gap-2">
    {/* Stays enabled while loading. A disabled field would be left out of the submitted form. */}
    <SelectField label={labels[resource]} name={name} value={value} required options={options}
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
        {resource !== 'branches' && resource !== 'designations' && !(row && resource === 'departments') && (
          <Lookup company={company} resource="branches" name="branch_id" initial={branch} change={setBranch} />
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
  const [importOpen, setImportOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const write = useRef<AbortController | null>(null)
  const admin = grants.includes('organization.manage')
  const editable = admin || resource === 'employees' || resource === 'gates'

  useEffect(() => {
    const controller = new AbortController()
    list(company, resource, query.page, query.search, controller.signal).then(
      (page) => {
        if (!controller.signal.aborted) setRows(page)
      },
      () => {
        if (!controller.signal.aborted) setNotice('Records unavailable. Check access and database setup.')
      },
    )
    return () => {
      controller.abort()
      write.current?.abort()
    }
  }, [company, resource, query])

  function load(page: number, search = query.search) {
    setRows(null)
    setEditing(undefined)
    setNotice('')
    setQuery({ page, search })
  }

  /** Pass a row to edit, null for a new record, or undefined to close. Drops the last message, so no form opens with an old error. */
  function showEditor(target: Row | null | undefined) {
    setNotice('')
    setEditing(target)
  }

  async function submit(event: FormEvent<HTMLFormElement>, target?: Row) {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    const controller = new AbortController()
    write.current = controller
    setBusy(true)
    setNotice('')
    try {
      if (target) {
        await setAccess(company, target.id, String(data.get('email')), data.get('action') === 'grant', controller.signal)
      } else {
        const fields: Record<string, unknown> = {}
        data.forEach((value, name) => {
          fields[name] = String(value).trim()
        })
        fields.is_active = data.has('is_active')
        if (resource === 'employees') fields.is_host = data.has('is_host')
        await save(company, resource, editing?.id, fields, controller.signal)
      }
      if (!controller.signal.aborted) {
        load(1)
        setNotice('Changes saved.')
      }
    } catch (error) {
      if (controller.signal.aborted) return
      const status = error instanceof ApiError ? error.status : 0
      if (status === 401 || status === 403) {
        setEditing(undefined)
        setRows(null)
        setNotice('Access denied. Reload the company.')
      } else if (status === 400) setNotice(validationMessage(error) || 'Check the submitted fields.')
      else if (status === 429) setNotice('Too many requests. Try again later.')
      else if (status === 409) setNotice('Check for duplicate codes or dependent records.')
      else if (status === 404) setNotice('Member or related record unavailable in this branch.')
      else setNotice('Could not confirm the change. Check the fields and try again.')
    } finally {
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  const columns: DataColumn<Row>[] = [
    { label: 'Name', render: row => <span className="font-semibold text-foreground">{row.name}</span> },
    { label: 'Code', render: row => <span className="text-muted-foreground">{row.code}</span> },
    { label: 'Status', render: row => <StatusBadge tone={row.is_active ? 'active' : 'closed'} label={row.is_active ? 'Active' : 'Inactive'} /> },
    ...(resource === 'employees' ? [{ label: 'Visitor host', render: (row: Row) => row.is_host ? 'Yes' : 'No' }] : []),
    ...(editable ? [{ label: 'Actions', align: 'right' as const, render: (row: Row) =>
      <Button variant="ghost" size="sm" disabled={busy} onClick={() => showEditor(row)} aria-label={'Edit ' + row.name}>
        <Pencil aria-hidden="true" />Edit
      </Button> }] : []),
  ]

  return <div className="@container min-w-0 space-y-4">
    <PageHeader title={labels[resource]} description={description ?? 'Manage your organization directory and access.'}
      actions={<PageActions
        importCsv={resource === 'employees' && (admin || grants.includes('organization.branch'))
          ? { disabled: busy || editing !== undefined, onClick: () => setImportOpen(true) } : undefined}
        primary={editable && rows ? { label: 'Add record', disabled: busy || importOpen, onClick: () => showEditor(null) } : undefined} />} />
    <div className="flex flex-wrap items-center gap-2">
      <SearchForm id="master-search" name="search" maxLength={100} disabled={busy || editing !== undefined || importOpen}
        value={draft} appliedValue={query.search} onValueChange={setDraft} onSearch={term => load(1, term)}
        aria-label={'Search ' + labels[resource].toLowerCase() + ' by name or code'} placeholder="Search by name or code" />
    </div>
    {notice && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}
    {!rows && !notice && <p role="status" className="rounded-lg border bg-card p-6 text-center text-sm">Loading records…</p>}
    {rows && <DataTable label={labels[resource]} rows={rows.results} rowKey={row => row.id} columns={columns}
      empty="No matching records."
      details={admin && resource === 'branches' && grants.includes('roles.assign') ? row => (
        <details className="pt-1">
          <summary className="cursor-pointer text-sm font-semibold text-primary">Branch access</summary>
          <form onSubmit={event => submit(event, row)} className="pt-3">
            <FormFields disabled={busy}>
              <TextField id={'branch-' + row.id} name="email" label="Member email" type="email" required />
              <SelectField name="action" label="Access change" required defaultValue="" placeholder="Choose action"
                options={ACCESS_ACTION_OPTIONS} />
              <FormActions busy={busy} submitLabel="Apply" />
            </FormFields>
          </form>
        </details>
      ) : undefined}
      footer={<Pagination label="Record pages" currentPage={query.page} onPageChange={load}
        hasPrevious={!!rows.previous} hasNext={!!rows.next} disabled={busy} />} />}
    <FormDialog open={editing !== undefined} onOpenChange={open => { if (!open) showEditor(undefined) }}
      title={editing ? 'Edit record' : 'Add record'} description={labels[resource] + ' · Complete the record details below.'}
      busy={busy} error={notice && notice !== 'Changes saved.' ? notice : undefined}
      onSubmit={submit} submitLabel="Save record">
      {editing !== undefined && <Editor key={editing?.id ?? 'new'} company={company} resource={resource} row={editing} />}
    </FormDialog>
    {importOpen && <EmployeeImportDialog company={company} close={() => setImportOpen(false)} imported={() => load(1)} />}
  </div>
}
