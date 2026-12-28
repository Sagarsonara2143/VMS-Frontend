import { MasterPanel } from '@/features/masters/MasterPanel'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { TextField } from '@/shared/components/forms/TextField'
import { ApiError, validationMessage } from '@/shared/services/api/client'
import { assign, can, canAssign, capabilities, createRole, loadPermissions, loadRoles, type Permission } from './access'

export function RolePanel({ company }: { company: string }) {
  const [grants, setGrants] = useState<Permission[]>([])
  const [page, setPage] = useState<Awaited<ReturnType<typeof loadRoles>> | null>(null)
  const [query, setQuery] = useState({ number: 0 })
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const write = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    async function read() {
      const rights = await loadPermissions(company, signal)
      if (signal.aborted) return
      const rows = query.number && can(rights, 'roles.view')
        ? await loadRoles(company, query.number, signal) : null
      if (signal.aborted) return
      setGrants(rights)
      setPage(rows)
      if (query.number && !rows) setNotice('Role access is no longer available.')
    }
    read().catch(() => {
      if (!signal.aborted) {
        setGrants([])
        setPage(null)
        setNotice('Unable to verify permissions. Reload the company list.')
      }
    })
    return () => {
      controller.abort()
      write.current?.abort()
    }
  }, [company, query])

  function navigate(number: number) {
    setPage(null)
    setNotice('')
    setQuery({ number })
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !page) return
    const form = event.currentTarget
    const data = new FormData(form)
    const controller = new AbortController()
    write.current = controller
    const { signal } = controller
    setBusy(true)
    setNotice('')
    try {
      if (data.has('name')) {
        const codes = grants.filter(code => data.has(code))
        if (!codes.length) {
          setNotice('Select a permission.')
          return
        }
        await createRole(company, String(data.get('name')).trim(), codes, signal)
      } else {
        const target = page.results.find(row => row.id === data.get('role'))
        if (!target || !canAssign(grants, target)) return
        await assign(company, target.id, data.get('action') === 'grant' ? 'grant' : 'revoke',
          String(data.get('email')).trim(), signal)
      }
      if (signal.aborted) return
      form.reset()
      navigate(data.has('name') ? 1 : query.number)
      setNotice(data.has('name') ? 'Role created.' : 'Assignment updated.')
    } catch (error) {
      if (signal.aborted) return
      const status = error instanceof ApiError ? error.status : 0
      if (status === 403 || status === 401) {
        setGrants([])
        setPage(null)
        setNotice('Access denied. Reload your company.')
      } else if (status === 400) setNotice(validationMessage(error) || 'Check the submitted fields.')
      else if (status === 429) setNotice('Too many requests. Try again later.')
      else if (status === 409) setNotice('This role name is already in use.')
      else if (status === 404) setNotice('Role or member unavailable.')
      else setNotice('Could not confirm the change. Check the details before retrying.')
    } finally {
      if (!signal.aborted) setBusy(false)
    }
  }

  const assignable = page?.results.filter(item => canAssign(grants, item)) ?? []
  return <section className="roles" aria-label="Company roles">
    {(can(grants, 'organization.manage') || can(grants, 'organization.branch')) &&
      <MasterPanel company={company} grants={grants} />}
    {can(grants, 'roles.view') && <button className="text-action" disabled={busy}
      onClick={() => navigate(query.number ? 0 : 1)}>{query.number ? 'Close roles' : 'Company roles'}</button>}
    {notice && <p role="status">{notice}</p>}
    {page && <>
      <h2>Roles</h2>
      {!page.results.length && <p>No roles found.</p>}
      {page.results.map(row => <article key={row.id}>
        <strong>{row.name}</strong>{row.system_key && ' · System'}
        <p>{row.permissions.map(code => capabilities[code]).join(', ')}</p>
      </article>)}
      {page.previous && <button className="text-action" disabled={busy} onClick={() => navigate(query.number - 1)}>Previous</button>}
      {page.next && <button className="text-action" disabled={busy} onClick={() => navigate(query.number + 1)}>Next</button>}
      {(can(grants, 'organization.manage') || can(grants, 'organization.branch')) &&
      <MasterPanel company={company} grants={grants} />}
    {can(grants, 'roles.create') && <form onSubmit={submit}>
        <fieldset disabled={busy}>
          <legend>Create custom role</legend>
          <TextField id="role-name" name="name" label="Role name" maxLength={100} required />
          {grants.map(code => <label key={code}><input type="checkbox" name={code}
            defaultChecked={code === 'roles.view'} /> {capabilities[code]}</label>)}
          <button className="primary">Create role</button>
        </fieldset>
      </form>}
      {assignable.length > 0 && <form onSubmit={submit}>
        <fieldset disabled={busy}>
          <legend>Manage an existing member</legend>
          <TextField id="member-email" name="email" label="Member email" type="email" required />
          <label className="field">Role on this page<select name="role" required defaultValue="">
            <option value="" disabled>Choose a role</option>
            {assignable.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}
          </select></label>
          <label className="field">Action<select name="action" required defaultValue="">
            <option value="" disabled>Choose an action</option>
            <option value="grant">Grant</option><option value="revoke">Revoke</option>
          </select></label>
          <button className="primary">Apply change</button>
        </fieldset>
      </form>}
    </>}
  </section>
}
