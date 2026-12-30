import { RefreshCw, Search, X } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select'
import { cn } from '@/shared/utils/cn'
import {
  ALL_STATUS_FILTER_VALUE,
  APPLICATION_STATUS_FILTER_LABELS,
} from '../constants/application.constants'
import { APPLICATION_STATUS_VALUES, type StatusFilter } from '../types/application.types'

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
        <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-input bg-background px-3 text-muted-foreground shadow-2xs transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20 sm:max-w-sm">
          <Search aria-hidden="true" className="size-4 shrink-0" />
          <input
            key={search}
            id="search"
            name="search"
            aria-label="Company name or code"
            placeholder="Search by company name or code"
            disabled={busy}
            maxLength={100}
            defaultValue={search}
            className="min-w-0 flex-1 border-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>
        <Button
          type="submit"
          variant="outline"
          disabled={busy}
          className="h-10 rounded-xl border-primary/25 bg-accent/60 px-5 py-2 text-sm font-semibold text-primary shadow-2xs transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground"
        >
          Search
        </Button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={status || ALL_STATUS_FILTER_VALUE}
          onValueChange={(value) =>
            onStatusChange(value === ALL_STATUS_FILTER_VALUE ? '' : (value as StatusFilter))
          }
          disabled={busy}
        >
          <SelectTrigger aria-label="Filter by status" className="h-10 w-full min-w-[10.5rem] bg-background sm:w-44">
            <SelectValue placeholder={APPLICATION_STATUS_FILTER_LABELS['']} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_STATUS_FILTER_VALUE}>
              {APPLICATION_STATUS_FILTER_LABELS['']}
            </SelectItem>
            {APPLICATION_STATUS_VALUES.map((item) => (
              <SelectItem key={item} value={item}>
                {APPLICATION_STATUS_FILTER_LABELS[item]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busy}
            onClick={onClear}
            className="h-10 gap-1.5 rounded-xl border border-border/80 bg-muted/50 px-4 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/30 hover:bg-accent/50 hover:text-primary"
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
          className="ml-auto size-10 shrink-0 rounded-xl border-border bg-background shadow-2xs transition-colors hover:border-primary/35 hover:bg-accent/50 hover:text-primary sm:ml-0"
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
