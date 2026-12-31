import { cn } from '@/shared/utils/cn'
import { SearchForm } from '@/shared/components/forms/SearchForm'
import { useState } from 'react'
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
  const [draft, setDraft] = useState(search)
  const hasFilters = Boolean(search || status)

  return (
    <div className="@container flex flex-wrap items-center gap-3">
      <SearchForm id="search" name="search" aria-label="Company name or code" placeholder="Search by company name or code"
        maxLength={100} disabled={busy} value={draft} appliedValue={search} onValueChange={setDraft} onSearch={onSearch} />

      <div className="flex flex-wrap items-center gap-2">
        <ApplicationStatusFilter value={status} onValueChange={onStatusChange} disabled={busy} />

        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busy}
            onClick={() => { setDraft(''); onClear() }}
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
