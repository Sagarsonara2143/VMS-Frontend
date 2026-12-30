import { useEffect, useState } from 'react'
import { ArrowRight, Building2 } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { ApiError } from '@/shared/services/api/client'
import { useTenant } from './context'
import { listCompanies, soleCompany } from './directory'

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
        if (!controller.signal.aborted) {
          setFailure(
            reason instanceof ApiError && reason.status === 401
              ? 'Session expired. Sign out and sign in again.'
              : reason instanceof ApiError && reason.status === 503
                ? 'Company directory unavailable. Ask an administrator to check the tenant database setup.'
                : 'Company directory unavailable. Try again later.',
          )
        }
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

  return (
    <div className="space-y-4 rounded-2xl border border-[#e0e6e9] bg-card p-6 shadow-[0_2px_5px_#0b334008]">
      {!page && !failure && (
        <p role="status" className="text-sm text-muted-foreground">
          Loading companies…
        </p>
      )}

      {page && page.results.length === 0 && (
        <div className="mx-auto my-6 max-w-md space-y-3 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-muted text-primary">
            <Building2 aria-hidden="true" className="size-7" />
          </span>
          <h2 className="text-xl font-semibold text-foreground">No active memberships</h2>
          <p className="text-sm text-muted-foreground">
            Companies appear here when your account is a member of an active workspace.
          </p>
          {review && (
            <Button
              type="button"
              onClick={review}
              className="mt-2 h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Review applications
              <ArrowRight aria-hidden="true" className="size-4" />
            </Button>
          )}
        </div>
      )}

      {page && page.results.length > 0 && !soleCompany(page) && (
        <div className="space-y-3">
          <label className="grid min-w-0 gap-2 text-sm font-semibold text-foreground">
            Company
            <select
              value={selected?.id ?? ''}
              onChange={(event) => choose(event.target.value)}
              className="h-12 w-full rounded-lg border border-border bg-background px-3 text-base font-normal text-foreground shadow-xs"
            >
              <option value="">Choose a company</option>
              {page.results.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name} ({company.code})
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap gap-4">
            {page.previous && (
              <button
                type="button"
                onClick={() => load(query.page - 1)}
                className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                Previous
              </button>
            )}
            {page.next && (
              <button
                type="button"
                onClick={() => load(query.page + 1)}
                className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                Next
              </button>
            )}
          </div>
        </div>
      )}

      {pending && (
        <p role="status" className="text-sm text-muted-foreground">
          Checking access…
        </p>
      )}
      {selected && (
        <p role="status" className="text-sm font-medium text-foreground">
          Current company · {selected.name}
        </p>
      )}
      {(failure || error) && (
        <p role="alert" className="rounded-lg bg-(--alert-bg) px-4 py-3 text-sm text-destructive">
          {failure || error}
        </p>
      )}
      <button
        type="button"
        onClick={() => load(1)}
        className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
      >
        Reload companies
      </button>
    </div>
  )
}
