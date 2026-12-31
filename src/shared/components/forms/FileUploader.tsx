import { useRef, useState } from 'react'
import { FileText, Paperclip, UploadCloud, X } from 'lucide-react'
import { Button } from '../ui/button'
import { Label } from '../ui/label'
import { cn } from '@/shared/utils/cn'
import { formatFileSize, validateFiles } from './fileUpload'

type Props = {
  id: string
  label: string
  files: readonly File[]
  onFilesChange: (files: File[]) => void
  accept?: string
  maxBytes: number
  maxFiles?: number
  disabled?: boolean
  error?: string
  description?: string
  onError?: (error: string) => void
}

export function FileUploader({ id, label, files, onFilesChange, accept = '', maxBytes, maxFiles = 1,
  disabled = false, error, description, onError }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [selectionError, setSelectionError] = useState('')
  const message = selectionError || error
  const describedBy = [description && id + '-help', message && id + '-error'].filter(Boolean).join(' ') || undefined

  function select(incoming: File[]) {
    if (disabled || !incoming.length) return
    const candidates = maxFiles === 1 ? incoming : [...files, ...incoming]
    const seen = new Set<string>()
    const next = maxFiles === 1 ? candidates : candidates.filter(file => {
      const key = JSON.stringify([file.name, file.size, file.lastModified])
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    const invalid = validateFiles(next, { accept, maxBytes, maxFiles })
    setSelectionError(invalid)
    onError?.(invalid)
    if (!invalid) onFilesChange(next)
  }

  function remove(index: number) {
    if (disabled) return
    setSelectionError('')
    onError?.('')
    onFilesChange(files.filter((_, position) => position !== index))
  }

  return <div className="grid min-w-0 gap-3" role="group" aria-labelledby={id + '-label'} aria-describedby={describedBy}>
    <Label id={id + '-label'} htmlFor={id} className="text-sm font-semibold">{label}</Label>
    <input ref={input} id={id} type="file" className="sr-only" tabIndex={-1} accept={accept || undefined}
      multiple={maxFiles > 1} disabled={disabled} aria-invalid={!!message} aria-describedby={describedBy}
      onChange={event => {
        const chosen = Array.from(event.currentTarget.files ?? [])
        if (chosen.length) select(chosen)
        event.currentTarget.value = ''
      }} />
    <div onDragOver={event => { event.preventDefault(); if (!disabled) setDragging(true) }}
      onDragLeave={event => { if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setDragging(false) }}
      onDrop={event => { event.preventDefault(); setDragging(false); select(Array.from(event.dataTransfer.files)) }}
      className={cn('flex min-w-0 flex-col items-center gap-3 rounded-xl border-2 border-dashed border-border bg-muted/30 px-4 py-6 text-center transition-colors',
        dragging && !disabled && 'border-primary bg-primary/5', message && 'border-destructive/60', disabled && 'opacity-60')}>
      <span className="grid size-11 place-items-center rounded-xl border border-border bg-card text-primary"><UploadCloud aria-hidden="true" className="size-5" /></span>
      <div className="space-y-1"><p className="text-sm font-medium">Drag and drop {maxFiles === 1 ? 'your file' : 'attachments'} here</p>
        <p className="text-xs text-muted-foreground">or browse files on your device</p></div>
      <Button type="button" variant="outline" disabled={disabled} onClick={() => input.current?.click()}>
        <Paperclip aria-hidden="true" />{maxFiles === 1 && files.length ? 'Replace file' : maxFiles === 1 ? 'Choose file' : 'Add attachments'}
      </Button>
      <p className="text-xs text-muted-foreground">{accept ? accept.split(',').join(' · ') + ' · ' : ''}Max {formatFileSize(maxBytes)} per file{maxFiles > 1 ? ' · Up to ' + maxFiles + ' files' : ''}</p>
    </div>
    {description && <p id={id + '-help'} className="text-xs text-muted-foreground">{description}</p>}
    {files.length > 0 && <ul className="grid min-w-0 gap-2" aria-label="Selected attachments">
      {files.map((file, index) => <li key={file.name + ':' + file.size + ':' + file.lastModified}
        className="flex min-w-0 items-center gap-3 rounded-lg border border-border bg-card p-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><FileText aria-hidden="true" className="size-5" /></span>
        <div className="min-w-0 flex-1"><p className="break-all text-sm font-medium">{file.name}</p>
          <p className="text-xs text-muted-foreground">{formatFileSize(file.size)} · Selected</p></div>
        <Button type="button" size="icon-sm" variant="ghost" disabled={disabled} aria-label={'Remove ' + file.name} onClick={() => remove(index)}><X aria-hidden="true" /></Button>
      </li>)}
    </ul>}
    <span className="sr-only" role="status">{files.length} {files.length === 1 ? 'file' : 'files'} selected</span>
    {message && <p id={id + '-error'} role="alert" className="text-xs font-medium text-destructive">{message}</p>}
  </div>
}
