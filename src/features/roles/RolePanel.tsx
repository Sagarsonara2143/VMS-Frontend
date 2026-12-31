import { FormSelect } from '@/shared/components/forms/FormSelect'
import { Pagination } from '@/shared/components/data-display/Pagination'
import { UserRoundCog } from 'lucide-react'
import { DataTable } from '@/shared/components/data-display/DataTable'
import { PageActions } from '@/shared/components/PageActions'
import { FormCheckbox, FormDialog } from '@/shared/components/forms/FormDialog'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { TextField } from '@/shared/components/forms/TextField'
import { Button } from '@/shared/components/ui/button'
import { ApiError, validationMessage } from '@/shared/services/api/client'
import { assign, can, canAssign, capabilities, createRole, loadPermissions, loadRoles, type Permission } from './access'

export function RolePanel({ company }: { company: string }) {
  const [grants, setGrants] = useState<Permission[]>([])
  const [page, setPage] = useState<Awaited<ReturnType<typeof loadRoles>> | null>(null)
  const [query, setQuery] = useState({ number: 1 })
  const [notice, setNotice] = useState('')
  const [editor, setEditor] = useState<'create' | 'assign' | null>(null)
  const [busy, setBusy] = useState(false)
  const write = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    async function read() {
      const rights = await loadPermissions(company, signal)
      if (signal.aborted) return
      const rows = can(rights, 'roles.view')
        ? await loadRoles(company, query.number, signal) : null
      if (signal.aborted) return
      setGrants(rights)
      setPage(rows)
      if (!rows) setNotice('Role access is no longer available.')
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
        const codes = grants.filter((code) => data.has(code))
        if (!codes.length) {
          setNotice('Select a permission.')
          return
        }
        await createRole(company, String(data.get('name')).trim(), codes, signal)
      } else {
        const target = page.results.find((row) => row.id === data.get('role'))
        if (!target || !canAssign(grants, target)) return
        await assign(
          company,
          target.id,
          data.get('action') === 'grant' ? 'grant' : 'revoke',
          String(data.get('email')).trim(),
          signal,
        )
      }
      if (signal.aborted) return
      form.reset()
      setEditor(null)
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

  const assignable = page?.results.filter((item) => canAssign(grants, item)) ?? []

  return (
    <section aria-label="Company roles" className="min-w-0 space-y-4">
      {notice && (
        <p role="status" className="text-sm text-muted-foreground">
          {notice}
        </p>
      )}

      {!page && !notice && <p role="status" className="rounded-lg border bg-card p-6 text-center text-sm">Loading roles…</p>}
      {page && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-end gap-2">
            {assignable.length > 0 && <Button variant="outline" disabled={busy} onClick={() => { setNotice(''); setEditor('assign') }}><UserRoundCog />Manage member</Button>}
            <PageActions primary={can(grants, 'roles.create') ? { label: 'Create role', disabled: busy, onClick: () => { setNotice(''); setEditor('create') } } : undefined} />
          </div>
          <DataTable label="Company roles" rows={page.results} rowKey={row => row.id} empty="No roles found."
            columns={[
              { label: 'Role', render: row => <span className="font-semibold">{row.name}</span> },
              { label: 'Type', render: row => row.system_key ? 'System' : 'Custom' },
              { label: 'Permissions', render: row => row.permissions.map(code => capabilities[code]).join(', ') },
            ]}
            footer={<Pagination label="Role pages" currentPage={query.number} onPageChange={navigate}
              hasPrevious={!!page.previous} hasNext={!!page.next} disabled={busy} />} />

          {can(grants, 'roles.create') && <FormDialog open={editor === 'create'} onOpenChange={open => { if (!open) setEditor(null) }}
            title="Create custom role" description="Choose the permissions available to this role." busy={busy} error={notice}
            onSubmit={submit} submitLabel="Create role">
            <TextField id="role-name" name="name" label="Role name" maxLength={100} required />
            <div className="space-y-2 text-sm text-foreground">
              {grants.map(code => <FormCheckbox key={code} name={code} label={capabilities[code]} defaultChecked={code === 'roles.view'} />)}
            </div>
          </FormDialog>}
          {assignable.length > 0 && <FormDialog open={editor === 'assign'} onOpenChange={open => { if (!open) setEditor(null) }}
            title="Manage an existing member" description="Grant or revoke a company role for a member." busy={busy} error={notice}
            onSubmit={submit} submitLabel="Apply change">
            <TextField id="member-email" name="email" label="Member email" type="email" required />
            <label className="grid min-w-0 gap-2 text-sm font-semibold text-foreground">Role on this page
              <FormSelect name="role" label="Role on this page" required placeholder="Choose a role"
                options={assignable.map(row => ({ value: row.id, label: row.name }))} />
            </label>
            <label className="grid min-w-0 gap-2 text-sm font-semibold text-foreground">Action
              <FormSelect name="action" label="Action" required placeholder="Choose an action"
                options={[{ value: 'grant', label: 'Grant' }, { value: 'revoke', label: 'Revoke' }]} />
            </label>
          </FormDialog>}

        </div>
      )}
    </section>
  )
}
