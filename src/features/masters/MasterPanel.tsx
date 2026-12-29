import { useEffect, useRef, useState, type FormEvent } from 'react'
import { TextField } from '@/shared/components/forms/TextField'
import { Button } from '@/shared/components/ui/button'
import { ApiError, validationMessage } from '@/shared/services/api/client'
import { labels, list, save, setAccess, type Resource, type Row } from './api'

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
  const [page, setPage] = useState<Page | null>(null)
  const [search, setSearch] = useState('')
  const [value, setValue] = useState(initial ?? '')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(() => {
      list(company, resource, 1, search, controller.signal, true, branch).then(
        (result) => {
          if (!controller.signal.aborted) setPage(result)
        },
        () => {
          if (!controller.signal.aborted) setFailed(true)
        },
      )
    }, 200)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [company, resource, search, branch])

  return (
    <div className="space-y-2">
      <label className="grid min-w-0 gap-2 text-sm font-semibold text-foreground">
        Find {labels[resource].toLowerCase()}
        <input
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setValue('')
            change?.('')
            setFailed(false)
            setPage(null)
          }}
          className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal text-foreground shadow-xs"
        />
      </label>
      <select
        aria-label={labels[resource]}
        name={name}
        value={value}
        required
        onChange={(event) => {
          setValue(event.target.value)
          change?.(event.target.value)
        }}
        className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground shadow-xs"
      >
        <option value="">{failed ? 'Unavailable' : page ? 'Choose a record' : 'Loading…'}</option>
        {value && !page?.results.some((row) => row.id === value) && <option value={value}>Current selection</option>}
        {page?.results.map((row) => (
          <option key={row.id} value={row.id}>
            {row.name} · {row.code}
          </option>
        ))}
      </select>
      {page?.next && (
        <small className="block text-xs text-muted-foreground">
          Search by code to narrow the first 25 matches.
        </small>
      )}
    </div>
  )
}

function Editor({
  company,
  resource,
  row,
  busy,
  submit,
}: {
  company: string
  resource: Resource
  row: Row | null
  busy: boolean
  submit: (event: FormEvent<HTMLFormElement>) => void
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
  function choice(name: string, label: string, options: string[]) {
    return (
      <label className="grid min-w-0 gap-2 text-sm font-semibold text-foreground">
        {label}
        <select
          name={name}
          defaultValue={String(row?.[name] ?? '')}
          required
          className="h-12 w-full rounded-lg border border-border bg-background px-3 text-base font-normal text-foreground shadow-xs"
        >
          <option value="">Choose</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option === 'ho' ? 'Head office' : option}
            </option>
          ))}
        </select>
      </label>
    )
  }

  return (
    <form onSubmit={submit} className="pt-2">
      <fieldset disabled={busy} className="m-0 grid gap-4 border-0 p-0">
        <legend className="pb-1 text-base font-semibold text-foreground">
          {row ? 'Edit record' : 'New record'}
        </legend>
        {field('name', resource === 'employees' ? 'Full name' : 'Name', 150)}
        {field('code', 'Code', 64)}
        {resource === 'branches' && (
          <>
            {choice('kind', 'Location type', ['plant', 'office', 'warehouse', 'ho'])}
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
            {choice('status', 'Employment status', ['active', 'leave', 'resigned'])}
            <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
              <input type="checkbox" name="is_host" defaultChecked={Boolean(row?.is_host)} className="size-4 accent-primary" />
              Visitor host
            </label>
          </>
        )}
        {resource === 'gates' && (
          <>
            {choice('kind', 'Gate type', ['main', 'material', 'contractor'])}
            {choice('direction', 'Direction', ['entry', 'exit', 'both'])}
          </>
        )}
        <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
          <input type="checkbox" name="is_active" defaultChecked={row?.is_active ?? true} className="size-4 accent-primary" />
          Active
        </label>
        <Button
          type="submit"
          disabled={busy}
          className="h-11 w-fit rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Save
        </Button>
      </fieldset>
    </form>
  )
}

function Records({ company, grants, resource }: Props & { resource: Resource }) {
  const [query, setQuery] = useState({ page: 1, search: '' })
  const [rows, setRows] = useState<Page | null>(null)
  const [editing, setEditing] = useState<Row | null | undefined>()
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

  return (
    <div className="space-y-4">
      {notice && (
        <p role="status" className="text-sm text-muted-foreground">
          {notice}
        </p>
      )}
      {editing !== undefined ? (
        <>
          <Editor company={company} resource={resource} row={editing} busy={busy} submit={submit} />
          <button
            type="button"
            disabled={busy}
            onClick={() => setEditing(undefined)}
            className="text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
          >
            Cancel
          </button>
        </>
      ) : (
        <div className="space-y-4">
          <form
            onSubmit={(event) => {
              event.preventDefault()
              load(1, String(new FormData(event.currentTarget).get('search')).trim())
            }}
            className="flex flex-wrap items-end gap-3"
          >
            <div className="min-w-0 flex-1">
              <TextField id="master-search" label="Find by name or code" name="search" maxLength={100} />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="h-12 text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
            >
              Search
            </button>
          </form>

          {rows && editable && (
            <button
              type="button"
              disabled={busy}
              onClick={() => setEditing(null)}
              className="text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
            >
              Add record
            </button>
          )}
          {!rows && !notice && <p className="text-sm text-muted-foreground">Loading…</p>}
          {rows && !rows.results.length && <p className="text-sm text-muted-foreground">No matching records.</p>}

          {rows?.results.map((row) => (
            <article key={row.id} className="space-y-2 break-words border-t border-border py-3">
              <strong className="text-sm font-semibold text-foreground">
                {row.name} · {row.code}
              </strong>
              <p className="text-sm text-muted-foreground">
                {row.is_active ? 'Active' : 'Inactive'} {row.is_host && '· Host'}
              </p>
              {editable && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setEditing(row)}
                  className="text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
                >
                  Edit
                </button>
              )}
              {admin && resource === 'branches' && grants.includes('roles.assign') && (
                <details className="pt-1">
                  <summary className="cursor-pointer text-sm font-semibold text-primary">Branch access</summary>
                  <form onSubmit={(event) => submit(event, row)} className="pt-3">
                    <fieldset disabled={busy} className="m-0 grid gap-3 border-0 p-0">
                      <TextField id={'branch-' + row.id} name="email" label="Member email" type="email" required />
                      <select
                        name="action"
                        aria-label="Access change"
                        required
                        defaultValue=""
                        className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground shadow-xs"
                      >
                        <option value="">Choose action</option>
                        <option value="grant">Grant</option>
                        <option value="revoke">Revoke</option>
                      </select>
                      <Button
                        type="submit"
                        disabled={busy}
                        className="h-10 w-fit rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                      >
                        Apply
                      </Button>
                    </fieldset>
                  </form>
                </details>
              )}
            </article>
          ))}

          <div className="flex flex-wrap gap-4">
            {rows?.previous && (
              <button
                type="button"
                disabled={busy}
                onClick={() => load(query.page - 1)}
                className="text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
              >
                Previous
              </button>
            )}
            {rows?.next && (
              <button
                type="button"
                disabled={busy}
                onClick={() => load(query.page + 1)}
                className="text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
              >
                Next
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export function MasterPanel(props: Props) {
  const [resource, setResource] = useState<Resource>('branches')
  return (
    <details className="space-y-4 break-words border-b border-border pb-4">
      <summary className="cursor-pointer text-sm font-semibold text-primary">Organization settings</summary>
      <label className="mt-3 grid min-w-0 gap-2 text-sm font-semibold text-foreground">
        Manage
        <select
          value={resource}
          onChange={(event) => setResource(event.target.value as Resource)}
          className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal text-foreground shadow-xs"
        >
          {Object.entries(labels).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-4">
        <Records key={resource} resource={resource} {...props} />
      </div>
    </details>
  )
}
