import { cn } from '@/shared/utils/cn'
import { SearchInput } from '@/shared/components/forms/SearchInput'
import { RefreshCw, X } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { ApplicationStatusFilter } from './ApplicationStatusFilter'
import type { StatusFilter } from '../types/application.types'

type ApplicationFiltersProps = {
  search: string
  status: StatusFilter
  busy: boolean
  isLoading: boolean
  onSearch: (value: string) => void
  onStatusChange: (status: StatusFilter) => void
  onRefresh: () => void
  onClear: () => void
}

export function ApplicationFilters({
  search,
  status,
  busy,
  isLoading,
  onSearch,
  onStatusChange,
  onRefresh,
  onClear,
}: ApplicationFiltersProps) {
  const hasFilters = Boolean(search || status)

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          onSearch(String(new FormData(event.currentTarget).get('search') ?? '').trim())
        }}
        className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center"
      >
        <SearchInput
          key={search}
          id="search"
          name="search"
          aria-label="Company name or code"
          placeholder="Search by company name or code"
          disabled={busy}
          maxLength={100}
          defaultValue={search}
          containerClassName="sm:flex-1 sm:max-w-sm"
        />
        <Button
          type="submit"
          variant="outline"
          disabled={busy}
          className="h-11 rounded-md border-primary/25 bg-accent/60 px-5 py-2 text-sm font-semibold text-primary shadow-2xs transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground"
        >
          Search
        </Button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <ApplicationStatusFilter value={status} onValueChange={onStatusChange} disabled={busy} />

        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busy}
            onClick={onClear}
            className="h-11 gap-1.5 rounded-md border border-border/80 bg-muted/50 px-4 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/30 hover:bg-accent/50 hover:text-primary"
          >
            <X aria-hidden="true" className="size-3.5" />
            Clear filters
          </Button>
        )}

        <Button
          type="button"
          variant="outline"
          size="icon"
          title="Refresh applications"
          aria-label="Refresh applications"
          disabled={busy || isLoading}
          onClick={onRefresh}
          className="ml-auto size-10 shrink-0 rounded-md border-border bg-background shadow-2xs transition-colors hover:border-primary/35 hover:bg-accent/50 hover:text-primary sm:ml-0"
        >
          <RefreshCw
            aria-hidden="true"
            className={cn('size-4', isLoading && 'animate-spin')}
          />
        </Button>
      </div>
    </div>
  )
}
