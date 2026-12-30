
import { useEffect, useRef, useState } from 'react'
import { Search, RefreshCw, X } from 'lucide-react'

import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select'
import { cn } from '@/shared/utils/cn'

import type { StatusFilter } from '../applications'

type ApplicationFiltersProps = {
  search: string
  status: StatusFilter
  busy: boolean
  isLoading: boolean
  onSearch: (search: string) => void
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
  const [value, setValue] = useState(search)
  const searchCallback = useRef(onSearch)

  useEffect(() => {
    searchCallback.current = onSearch
  }, [onSearch])

  // Synchronize external search changes
  useEffect(() => {
    setValue(search)
  }, [search])

  // Debounced search
  useEffect(() => {
    const nextSearch = value.trim()

    if (busy || isLoading || nextSearch === search) {
      return
    }

    const timeout = window.setTimeout(() => {
      searchCallback.current(nextSearch)
    }, 400)

    return () => window.clearTimeout(timeout)
  }, [value, search, busy, isLoading])

  return (
    <div className="flex flex-wrap items-center gap-2">

      {/* Compact search */}
      <div className="relative w-full sm:w-64">

        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />

        <Input
          type="search"
          name="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Search companies..."
          aria-label="Search by company name or code"
          maxLength={100}
          disabled={busy}
          className="h-9 rounded-md bg-background pl-9 pr-8 text-sm shadow-none [&::-webkit-search-cancel-button]:appearance-none"
        />

        {value && (
          <button
            type="button"
            aria-label="Clear search"
            disabled={busy}
            onClick={() => setValue('')}
            className="absolute right-2 top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        )}

      </div>

      {/* Status and refresh */}
      <div className="flex w-full items-center gap-2 sm:ml-auto sm:w-auto">

        <Select
          value={status || 'all'}
          disabled={busy || isLoading}
          onValueChange={(value) =>
            onStatusChange(
              value === 'all'
                ? ''
                : (value as StatusFilter),
            )
          }
        >
          <SelectTrigger
            aria-label="Filter by status"
            className="h-9 flex-1 rounded-md bg-background text-sm shadow-none sm:w-36"
          >
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>

        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled={busy || isLoading}
          onClick={onRefresh}
          aria-label="Refresh companies"
          title="Refresh companies"
          className="size-9 shrink-0 rounded-md shadow-none"
        >
          <RefreshCw
            aria-hidden="true"
            className={cn(
              'size-4',
              isLoading && 'animate-spin',
            )}
          />
        </Button>

        {(search || status) && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busy || isLoading}
            onClick={() => {
              setValue('')
              onClear()
            }}
            className="h-9 px-2 text-xs text-muted-foreground"
          >
            Reset
          </Button>
        )}

      </div>
    </div>
  )
}
