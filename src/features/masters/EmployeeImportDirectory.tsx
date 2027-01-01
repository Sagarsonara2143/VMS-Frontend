import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { labels, list } from './api'
import { importDirectoryResources, type ImportDirectoryResource } from './employeeImport'

type Directory = Record<ImportDirectoryResource, Awaited<ReturnType<typeof list>>>

export function EmployeeImportSetup({ openDirectory }: { openDirectory?: (resource: ImportDirectoryResource) => void }) {
  return <div className="space-y-3 rounded-lg border border-border bg-muted/40 p-4 text-sm">
    <p className="font-semibold">Before importing employees</p>
    <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
      <li>Create an active branch and note its code.</li>
      <li>Create an active department inside that branch and note its code.</li>
      <li>Create an active designation and note its code.</li>
      <li>Use those exact codes in the CSV. Branch users need access to the selected branch.</li>
    </ol>
    {openDirectory && <div className="flex flex-wrap gap-2">{importDirectoryResources.map(resource =>
      <Button key={resource} type="button" variant="outline" size="sm" onClick={() => openDirectory(resource)}>
        {labels[resource]}<ArrowRight aria-hidden="true" />
      </Button>)}</div>}
  </div>
}

export function EmployeeImportDirectory({ company, openDirectory }: { company: string; openDirectory: (resource: ImportDirectoryResource) => void }) {
  const [directory, setDirectory] = useState<Directory | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    async function read() {
      // Skip requests from StrictMode's immediately cleaned-up development effect.
      await Promise.resolve()
      if (controller.signal.aborted) return
      const [branches, departments, designations] = await Promise.all(
        importDirectoryResources.map(resource => list(company, resource, 1, '', controller.signal, true)),
      )
      if (!controller.signal.aborted) setDirectory({ branches, departments, designations })
    }
    void read().catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [company])

  return <details className="space-y-3 text-sm" open={failed || !!directory && importDirectoryResources.some(resource => !directory[resource].results.length)}>
    <summary className="cursor-pointer font-medium text-primary">Branch, department and designation codes</summary>
    <EmployeeImportSetup openDirectory={openDirectory} />
    {failed ? <p role="alert" className="text-xs text-destructive">Directory codes could not be loaded. Open the directory to verify your codes and branch access.</p>
      : !directory ? <p role="status" className="text-xs text-muted-foreground">Checking active directory records…</p>
        : <div>
          <div className="mt-3 space-y-3 rounded-lg border border-border p-3">
            {importDirectoryResources.map(resource => <div key={resource} className="space-y-1">
              <p className="text-xs font-semibold">{labels[resource]}</p>
              {directory[resource].results.length ? <ul className="max-h-28 space-y-1 overflow-y-auto text-xs text-muted-foreground">
                {directory[resource].results.map(row => <li key={row.id}><code className="font-semibold text-foreground">{row.code}</code> — {row.name}</li>)}
              </ul> : <p className="text-xs text-destructive">No active records available. Create them or ask your administrator to grant access.</p>}
              {directory[resource].next && <p className="text-xs text-muted-foreground">Showing the first 25. Open the directory to see more.</p>}
            </div>)}
          </div>
        </div>}
  </details>
}
