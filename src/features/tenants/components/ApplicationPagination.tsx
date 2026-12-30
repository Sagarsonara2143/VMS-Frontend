import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'

type ApplicationPaginationProps = {
  currentPage: number
  hasPrevious: boolean
  hasNext: boolean
  disabled: boolean
  onPageChange: (page: number) => void
}

export function ApplicationPagination({
  currentPage,
  hasPrevious,
  hasNext,
  disabled,
  onPageChange,
}: ApplicationPaginationProps) {
  if (!hasPrevious && !hasNext) return null

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 sm:px-6">
      <span className="text-xs font-medium text-muted-foreground tabular-nums">
        Page {currentPage}
      </span>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || !hasPrevious}
          onClick={() => onPageChange(currentPage - 1)}
          className="h-9 gap-1.5 rounded-xl border-border bg-background px-4 py-2 text-xs font-semibold shadow-2xs transition-colors hover:border-primary/35 hover:bg-accent/40 hover:text-primary"
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
          Previous
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || !hasNext}
          onClick={() => onPageChange(currentPage + 1)}
          className="h-9 gap-1.5 rounded-xl border-border bg-background px-4 py-2 text-xs font-semibold shadow-2xs transition-colors hover:border-primary/35 hover:bg-accent/40 hover:text-primary"
        >
          Next
          <ChevronRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </div>
  )
}
