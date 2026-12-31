import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Download, Upload } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { tenantNavigation } from '@/config/navigation/tenant.navigation'
import { FormDialog } from '@/shared/components/forms/FormDialog'
import { FileUploader } from '@/shared/components/forms/FileUploader'
import { Button } from '@/shared/components/ui/button'
import { DataTable } from '@/shared/components/data-display/DataTable'
import { ApiError, validationMessage } from '@/shared/services/api/client'
import { downloadEmployeeTemplate, employeeImportColumns, employeeImportMaxBytes, employeeImportMaxRows, importEmployees, importDirectoryResources, type ImportDirectoryResource, type ImportResult } from './employeeImport'
import { EmployeeImportDirectory, EmployeeImportSetup } from './EmployeeImportDirectory'

export function EmployeeImportSummary({ result, openDirectory }: { result: ImportResult; openDirectory?: (resource: ImportDirectoryResource) => void }) {
  const missingReferences = result.errors.some(row => importDirectoryResources.some(resource =>
    Object.hasOwn(row.errors, { branches: 'branch_code', departments: 'department_code', designations: 'designation_code' }[resource])))
  return <>
    <p role="status" className="text-sm font-medium">{result.created} created · {result.rejected} rejected · {result.total} total</p>
    {result.created === 0 && <p className="text-sm text-destructive">No employees were created. Correct the errors below, then choose Import corrected CSV.</p>}
    {missingReferences && <EmployeeImportSetup openDirectory={openDirectory} />}
    {result.errors.length > 0 && <DataTable label="Employee import errors" rows={result.errors} rowKey={row => String(row.row)}
      columns={[
        { label: 'CSV row', render: row => row.row },
        { label: 'Errors', render: row => <ul className="space-y-1">{Object.entries(row.errors).map(([field, messages]) =>
          <li key={field}><span className="font-medium">{field.replaceAll('_', ' ')}:</span> {messages.join(' ')}</li>)}</ul> },
      ]} />}
    <p className="text-sm text-muted-foreground">{result.rejected
      ? 'Correct the rejected rows and import only those rows in a new file.' : 'All employees in this file were created.'}</p>
  </>
}

export function EmployeeImportDialog({ company, close, imported }: { company: string; close: () => void; imported: () => void }) {
  const navigate = useNavigate()
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [fileError, setFileError] = useState('')
  const [result, setResult] = useState<ImportResult | null>(null)
  const request = useRef<AbortController | null>(null)
  const sending = useRef(false)
  useEffect(() => () => request.current?.abort(), [])

  function reset() {
    setResult(null)
    setFile(null)
    setFileError('')
    setError('')
  }

  function openDirectory(resource: ImportDirectoryResource) {
    close()
    navigate(tenantNavigation[0].path + '?section=' + resource)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending.current || result || fileError) return
    if (!file || !file.name.toLowerCase().endsWith('.csv') || file.size > employeeImportMaxBytes) {
      setFileError('Choose a UTF-8 CSV file no larger than 256 KiB.')
      return
    }
    const controller = new AbortController()
    request.current = controller
    sending.current = true
    setBusy(true)
    setError('')
    try {
      const csv = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer())
      controller.signal.throwIfAborted()
      const response = await importEmployees(company, csv, controller.signal)
      if (!controller.signal.aborted) { setResult(response); imported() }
    } catch (cause) {
      if (controller.signal.aborted) return
      if (cause instanceof ApiError && cause.status === 400) {
        setFileError(cause.errors.csv?.join(' ') || validationMessage(cause) || 'Check the CSV template and row limits.')
        return
      }
      if (cause instanceof TypeError) { setFileError('The file must use UTF-8 text encoding.'); return }
      setError(cause instanceof ApiError && [401, 403, 404].includes(cause.status)
          ? 'Import access is unavailable. Close this form and reload the company.'
          : cause instanceof ApiError && cause.status === 429
            ? 'Too many imports. Wait before trying again.'
            : 'The import result could not be confirmed. Refresh employees before retrying; existing codes will not be overwritten.')
    } finally {
      sending.current = false
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  return <FormDialog open onOpenChange={open => { if (!open) close() }} icon={Upload}
    title="Import employees" description="Create employees from CSV. Existing employees will not be updated."
    busy={busy} error={error} onSubmit={submit}
    submitLabel={result ? result.rejected ? 'Import corrected CSV' : 'Import another CSV' : 'Import employees'} busyLabel="Importing…"
    onPrimaryAction={result ? reset : undefined}
    submitDisabled={!result && (!file || !!fileError)}
    message={!result && !file && !fileError ? 'Select a CSV file to enable Import employees.' : undefined}
    cancelLabel={result ? 'Done' : 'Cancel'} className="sm:max-w-2xl">
    {result ? <EmployeeImportSummary result={result} openDirectory={openDirectory} /> : <>
      <EmployeeImportDirectory key={company} company={company} openDirectory={openDirectory} />
      <Button type="button" variant="outline" onClick={downloadEmployeeTemplate}><Download />Download CSV template</Button>
      <FileUploader id="employee-import-file" label="Employee CSV file" accept=".csv" maxBytes={employeeImportMaxBytes}
        files={file ? [file] : []} disabled={busy} error={fileError} onError={setFileError}
        description="Choose a CSV UTF-8 file. It will be imported only when you select Import employees."
        onFilesChange={files => { setFile(files[0] ?? null); setFileError(''); setError('') }} />
      <details className="text-sm">
        <summary className="cursor-pointer font-medium text-primary">Required CSV columns</summary>
        <code className="mt-2 block break-words rounded-md bg-muted p-3 text-xs">{employeeImportColumns.join(', ')}</code>
        <p className="mt-2 text-xs text-muted-foreground">Comma, semicolon and tab separators are supported. Column names may use capitals, spaces or hyphens.</p>
      </details>
      <div id="employee-import-help" className="space-y-2 text-sm text-muted-foreground">
        <p>Use active branch, department and designation codes from your directory. The department must belong to the branch.</p>
        <p>Use true or false for host and active flags. Employment status: active, leave or resigned (case-insensitive).</p>
        <p>Up to {employeeImportMaxRows} employees and 256 KiB per file. Save Excel spreadsheets as CSV UTF-8.</p>
        <p>Duplicate employee codes are rejected, including every occurrence of a repeated code within the file. Valid rows are created.</p>
      </div>
    </>}
  </FormDialog>
}
