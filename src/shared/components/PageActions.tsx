import { Download, Plus, Upload } from 'lucide-react'
import { Button } from './ui/button'

type Action = {
  onClick: () => void
  disabled?: boolean
}

type PageActionsProps = {
  csv?: Action & { scope: string; selectedCount?: number }
  primary?: Action & { label: string }
  importCsv?: Action
}

export function PageActions({ csv, primary, importCsv }: PageActionsProps) {
  if (!csv && !primary && !importCsv) return null

  return (
    <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
      {importCsv && <Button type="button" variant="outline" className="h-11 w-full sm:w-auto"
        disabled={importCsv.disabled} onClick={importCsv.onClick}><Upload aria-hidden="true" />Import CSV</Button>}
      {csv && (
        <Button
          type="button"
          variant="outline"
          className="h-11 w-full sm:w-auto"
          title={csv.scope}
          disabled={csv.disabled}
          onClick={csv.onClick}
        >
          <Download aria-hidden="true" />
          Export CSV{csv.selectedCount ? ' (' + csv.selectedCount + ')' : ''}
          <span className="sr-only"> · {csv.scope}</span>
        </Button>
      )}
      {primary && (
        <Button type="button" variant="primaryAction" disabled={primary.disabled} onClick={primary.onClick}>
          <Plus aria-hidden="true" className="size-4" />
          {primary.label}
        </Button>
      )}
    </div>
  )
}
