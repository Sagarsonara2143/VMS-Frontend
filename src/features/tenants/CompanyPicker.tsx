import { useEffect, useState } from 'react'
import { Icon } from '@/shared/components/Icon'
import { useTenant } from './context'
import { listCompanies, soleCompany } from './directory'
import { ApiError } from '@/shared/services/api/client'

type Page = Awaited<ReturnType<typeof listCompanies>>

export function CompanyPicker({ review }: { review?: () => void }) {
  const { selected, choose, pending, error } = useTenant()
  const [page, setPage] = useState<Page | null>(null)
  const [query, setQuery] = useState({ page: 1 })
  const [failure, setFailure] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    listCompanies(query.page, controller.signal).then(
      result => {
        if (controller.signal.aborted) return
        setPage(result)
        const only = soleCompany(result)
        if (only) choose(only.id)
      },
      (reason: unknown) => {
        if (!controller.signal.aborted) setFailure(reason instanceof ApiError && reason.status === 401
          ? 'Session expired. Sign out and sign in again.'
          : reason instanceof ApiError && reason.status === 503
            ? 'Company directory unavailable. Ask an administrator to check the tenant database setup.'
            : 'Company directory unavailable. Try again later.')
      },
    )
    return () => controller.abort()
  }, [query, choose])

  function load(number: number) {
    choose('')
    setFailure('')
    setPage(null)
    setQuery({ page: number })
  }

  return <div className="company-picker">
    {!page && !failure && <p role="status">Loading companies…</p>}
    {page && page.results.length === 0 && <div className="membership-empty">
      <Icon name="building" />
      <h2>No active memberships</h2>
      <p>Companies appear here when your account is a member of an active workspace.</p>
      {review && <button className="primary" onClick={review}>Review applications <Icon name="arrow" /></button>}
    </div>}
    {page && page.results.length > 0 && !soleCompany(page) && <>
      <label className="field">Company
        <select value={selected?.id ?? ''} onChange={event => choose(event.target.value)}>
          <option value="">Choose a company</option>
          {page.results.map(company => <option key={company.id} value={company.id}>
            {company.name} ({company.code})
          </option>)}
        </select>
      </label>
      {page.previous && <button className="text-action" onClick={() => load(query.page - 1)}>Previous</button>}
      {page.next && <button className="text-action" onClick={() => load(query.page + 1)}>Next</button>}
    </>}
    {pending && <p role="status">Checking access…</p>}
    {selected && <p role="status">Current company · {selected.name}</p>}
    {(failure || error) && <p role="alert">{failure || error}</p>}
    <button className="text-action" onClick={() => load(1)}>Reload companies</button>
  </div>
}
