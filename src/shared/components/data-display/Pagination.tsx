import { Fragment } from 'react'
import { ChevronLeft, ChevronRight, Ellipsis } from 'lucide-react'
import { Button } from '../ui/button'

export type PageRange = { total: number; pageSize: number; itemLabel: string; rowCount?: number }

type PaginationProps = {
  currentPage: number
  onPageChange: (page: number) => void
  disabled?: boolean
  hideSinglePage?: boolean
  label?: string
  hasPrevious?: boolean
  hasNext?: boolean
  range?: PageRange
}

function pageNumbers(page: number, last: number) {
  if (last <= 7) return Array.from({ length: last }, (_, index) => index + 1)
  const start = Math.max(2, Math.min(page - 1, last - 3))
  return [1, start, start + 1, start + 2, last]
}

export function Pagination({
  currentPage, onPageChange, disabled, range, hideSinglePage, label = 'Pagination',
  hasPrevious = currentPage > 1, hasNext,
}: PaginationProps) {
  const last = range && Math.ceil(range.total / range.pageSize)
  const next = hasNext ?? (last !== undefined && currentPage < last)
  const start = range ? (currentPage - 1) * range.pageSize : 0
  if (!hasPrevious && !next && (hideSinglePage || !range?.total)) return null

  return (
    <nav aria-label={label} className="@container/pager border-t bg-card text-[13px] text-muted-foreground tabular-nums">
      <div className="flex flex-col items-center justify-between gap-3 px-3 py-3 @2xl/pager:flex-row @2xl/pager:px-5">
        <p aria-live="polite">
          {range && range.rowCount !== 0 && start < range.total ? (
            <>Showing <strong className="font-semibold text-foreground">{(start + 1).toLocaleString()}–{Math.min(start + (range.rowCount ?? range.pageSize), range.total).toLocaleString()}</strong>
              {' '}of <strong className="font-semibold text-foreground">{range.total.toLocaleString()}</strong> {range.itemLabel}</>
          ) : <>Page <strong className="font-semibold text-foreground">{currentPage}</strong></>}
        </p>
        {hasPrevious || next ? (
          <div className="flex max-w-full items-center gap-1">
            <Button type="button" variant="outline" size="sm" className="h-8 gap-1 px-2" aria-label="Previous page"
              disabled={disabled || !hasPrevious} onClick={() => onPageChange(currentPage - 1)}>
              <ChevronLeft aria-hidden="true" /><span className="hidden @lg/pager:inline">Previous</span>
            </Button>
            {last !== undefined && last > 0 && currentPage <= last && (
              <>
                <div className="hidden items-center gap-1 @sm/pager:flex">
                  {pageNumbers(currentPage, last).map((number, index, pages) => (
                    <Fragment key={number}>
                      {number - pages[index - 1] > 1 && <Ellipsis aria-hidden="true" className="mx-1 size-4" />}
                      <Button type="button" size="icon" variant={number === currentPage ? 'default' : 'ghost'}
                        aria-current={number === currentPage ? 'page' : undefined} aria-label={'Page ' + number}
                        className="w-auto min-w-8 px-2 text-[13px]" disabled={disabled}
                        onClick={() => { if (currentPage !== number) onPageChange(number) }}>
                        {number}
                      </Button>
                    </Fragment>
                  ))}
                </div>
                <span className="px-2 @sm/pager:hidden">Page {currentPage} of {last}</span>
              </>
            )}
            <Button type="button" variant="outline" size="sm" className="h-8 gap-1 px-2" aria-label="Next page"
              disabled={disabled || !next} onClick={() => onPageChange(currentPage + 1)}>
              <span className="hidden @lg/pager:inline">Next</span><ChevronRight aria-hidden="true" />
            </Button>
          </div>
        ) : <span>Page {currentPage} of 1</span>}
      </div>
    </nav>
  )
}
