import type { ComponentProps } from 'react'
import { Label } from '../ui/label'
import { cn } from '@/shared/utils/cn'

export function TextAreaField({ id, label, error, className, ...props }: ComponentProps<'textarea'> & { id: string; label: string; error?: string }) {
  return <div className="grid min-w-0 gap-2">
    <Label htmlFor={id} className="text-sm font-semibold text-foreground">{label}</Label>
    <textarea {...props} id={id} aria-invalid={!!error} aria-describedby={error ? id + '-error' : props['aria-describedby']}
      className={cn('block w-full resize-y rounded-md border border-input bg-background px-3 py-2.5 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 disabled:opacity-50', className)} />
    {error && <small id={id + '-error'} className="text-xs text-destructive">{error}</small>}
  </div>
}
