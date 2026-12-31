import { PageHeader } from '@/shared/components/PageHeader'
import { SearchForm } from '@/shared/components/forms/SearchForm'
import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { useAuth } from '@/features/auth/hooks/useAuth'
import type { StatusFilter } from '@/features/tenants/applications'
import { ApplicationStatusFilter } from '@/features/tenants/components/ApplicationStatusFilter'
import { useCompanyApplications } from '@/features/tenants/hooks/useCompanyApplications'
import { PageActions } from '@/shared/components/PageActions'
import { Button } from '@/shared/components/ui/button'
import { exportCompanies } from '../companyDirectory'
import { CompanySummary } from '../components/CompanySummary'
import { CompanyDirectory } from '../components/CompanyDirectory'
import { InviteCompanyDialog } from '../components/InviteCompanyDialog'

export function CompaniesPage() {
  const { identity } = useAuth()
  return <Directory key={identity?.email} />
}

function Directory() {
  const { isProvider } = useAuth()
  const [inviteOpen, setInviteOpen] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const search = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState('')
  const term = draft.trim()
  const directory = useCompanyApplications(true)
  const { query, page, busy, failed, message, isLoading, load } = directory
  const disabled = busy || isLoading
  const rows = page?.results ?? []
  const checked = rows.filter((row) => selected.includes(row.id))

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !inviteOpen) {
        event.preventDefault()
        search.current?.focus()
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [inviteOpen])

  function change(number: number, term = query.search, status = query.status) {
    setSelected([])
    load(number, term, status)
  }

  const filter = (status: StatusFilter) => change(1, term, status)
  return (
    <div className="@container min-w-0 space-y-4">
      <PageHeader title="Companies"
        description="Manage client organizations, billing and access across your network."
        actions={
        <PageActions
          csv={{
            scope: checked.length ? 'Export selected companies' : 'Export current page',
            selectedCount: checked.length,
            disabled: !rows.length || busy,
            onClick: () => exportCompanies(checked.length ? checked : rows),
          }}
          primary={isProvider ? { label: 'Invite Company', onClick: () => setInviteOpen(true) } : undefined}
        />
      } />
      <CompanySummary totals={page?.totals} status={query.status} disabled={disabled} select={filter} />
      <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
        <SearchForm ref={search} maxLength={100} disabled={busy} value={draft} appliedValue={query.search}
          onValueChange={setDraft} onSearch={term => { if (term !== query.search || query.number !== 1 || failed) change(1, term) }}
          aria-label="Search companies by name or code" aria-keyshortcuts="Meta+k Control+k" placeholder="Search by company name or code" />
        {(query.status || query.search) && (
          <Button variant="ghost" className="h-11 text-xs text-primary" onClick={() => { setDraft(''); change(1, '', '') }} disabled={disabled}>
            <X />Clear filters
          </Button>
        )}
        <div className="ml-auto">
          <ApplicationStatusFilter value={query.status} onValueChange={filter} disabled={disabled} />
        </div>
      </div>
      {failed && <p role="alert" className="text-sm text-destructive">{failed}</p>}
      {message && <p role="status" className="text-sm">{message}</p>}
      {isLoading && <p role="status" className="rounded-lg border bg-white p-6 text-center text-sm">Loading companies…</p>}
      {page && <CompanyDirectory directory={directory} rows={rows} selected={checked.map(row => row.id)}
        select={setSelected} navigate={change} />}
      {isProvider && (
        <InviteCompanyDialog open={inviteOpen} onOpenChange={setInviteOpen} />
      )}
    </div>
  )
}
