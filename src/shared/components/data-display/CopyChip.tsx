import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { cn } from '@/shared/utils/cn'

export function CopyChip({ value, label, className }: { value: string; label: string; className?: string }) {
  const [feedback, setFeedback] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    clearTimeout(timer.current)
    try {
      await navigator.clipboard.writeText(value)
      setFeedback(label + ' copied')
    } catch {
      setFeedback('Clipboard access unavailable.')
    }
    timer.current = setTimeout(() => setFeedback(''), 2000)
  }

  return <span className="inline-flex min-w-0 max-w-full flex-col items-start">
    <button type="button" onClick={() => { void copy() }} aria-label={'Copy ' + label} title={'Copy ' + label}
      className={cn('inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2 py-1 font-mono text-xs text-foreground transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-ring', className)}>
      <span className="truncate">{value}</span>
      {feedback.endsWith(' copied') ? <Check aria-hidden="true" className="size-3.5 shrink-0 text-success" />
        : <Copy aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />}
    </button>
    <span role="status" className={feedback === 'Clipboard access unavailable.' ? 'mt-1 text-xs text-destructive' : 'sr-only'}>{feedback}</span>
  </span>
}
