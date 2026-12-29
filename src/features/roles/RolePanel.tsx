import { useEffect, useRef, useState, type FormEvent } from 'react'
import { MasterPanel } from '@/features/masters/MasterPanel'
import { TextField } from '@/shared/components/forms/TextField'
import { Button } from '@/shared/components/ui/button'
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
      const rows = query.number && can(rights, 'roles.view') ? await loadRoles(company, query.number, signal) : null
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
    <section aria-label="Company roles" className="space-y-4 rounded-2xl border border-[#e0e6e9] bg-card p-6 shadow-[0_2px_5px_#0b334008]">
      {(can(grants, 'organization.manage') || can(grants, 'organization.branch')) && (
        <MasterPanel company={company} grants={grants} />
      )}

      {can(grants, 'roles.view') && (
        <button
          type="button"
          disabled={busy}
          onClick={() => navigate(query.number ? 0 : 1)}
          className="text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
        >
          {query.number ? 'Close roles' : 'Company roles'}
        </button>
      )}

      {notice && (
        <p role="status" className="text-sm text-muted-foreground">
          {notice}
        </p>
      )}

      {page && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Roles</h2>
          {!page.results.length && <p className="text-sm text-muted-foreground">No roles found.</p>}
          {page.results.map((row) => (
            <article key={row.id} className="break-words border-t border-border py-4">
              <strong className="text-sm font-semibold text-foreground">{row.name}</strong>
              {row.system_key && <span className="text-xs text-muted-foreground"> · System</span>}
              <p className="mt-1 text-sm text-muted-foreground">
                {row.permissions.map((code) => capabilities[code]).join(', ')}
              </p>
            </article>
          ))}

          <div className="flex flex-wrap gap-4">
            {page.previous && (
              <button
                type="button"
                disabled={busy}
                onClick={() => navigate(query.number - 1)}
                className="text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
              >
                Previous
              </button>
            )}
            {page.next && (
              <button
                type="button"
                disabled={busy}
                onClick={() => navigate(query.number + 1)}
                className="text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
              >
                Next
              </button>
            )}
          </div>

          {can(grants, 'roles.create') && (
            <form onSubmit={submit} className="border-t border-border pt-4">
              <fieldset disabled={busy} className="m-0 grid gap-4 border-0 p-0">
                <legend className="pb-2 text-base font-bold text-foreground">Create custom role</legend>
                <TextField id="role-name" name="name" label="Role name" maxLength={100} required />
                <div className="space-y-2 text-sm text-foreground">
                  {grants.map((code) => (
                    <label key={code} className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        name={code}
                        defaultChecked={code === 'roles.view'}
                        className="size-4 accent-primary"
                      />
                      {capabilities[code]}
                    </label>
                  ))}
                </div>
                <Button
                  type="submit"
                  disabled={busy}
                  className="h-11 w-fit rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  Create role
                </Button>
              </fieldset>
            </form>
          )}

          {assignable.length > 0 && (
            <form onSubmit={submit} className="border-t border-border pt-4">
              <fieldset disabled={busy} className="m-0 grid gap-4 border-0 p-0">
                <legend className="pb-2 text-base font-bold text-foreground">Manage an existing member</legend>
                <TextField id="member-email" name="email" label="Member email" type="email" required />
                <label className="grid min-w-0 gap-2 text-sm font-semibold text-foreground">
                  Role on this page
                  <select
                    name="role"
                    required
                    defaultValue=""
                    className="h-12 w-full rounded-lg border border-border bg-background px-3 text-base font-normal text-foreground shadow-xs"
                  >
                    <option value="" disabled>
                      Choose a role
                    </option>
                    {assignable.map((row) => (
                      <option key={row.id} value={row.id}>
                        {row.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid min-w-0 gap-2 text-sm font-semibold text-foreground">
                  Action
                  <select
                    name="action"
                    required
                    defaultValue=""
                    className="h-12 w-full rounded-lg border border-border bg-background px-3 text-base font-normal text-foreground shadow-xs"
                  >
                    <option value="" disabled>
                      Choose an action
                    </option>
                    <option value="grant">Grant</option>
                    <option value="revoke">Revoke</option>
                  </select>
                </label>
                <Button
                  type="submit"
                  disabled={busy}
                  className="h-11 w-fit rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  Apply change
                </Button>
              </fieldset>
            </form>
          )}
        </div>
      )}
    </section>
  )
}
