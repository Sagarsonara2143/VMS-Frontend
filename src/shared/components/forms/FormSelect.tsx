import { useState, type ComponentProps } from 'react'
import { cn } from '@/shared/utils/cn'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'

type FormSelectProps = ComponentProps<typeof Select> & {
  id?: string
  error?: string
  errorId?: string
  label: string
  options: readonly { value: string; label: string }[]
  className?: string
  placeholder?: string
}

export function FormSelect({ label, id, error, errorId, options, className, placeholder, value, defaultValue, onValueChange, ...props }: FormSelectProps) {
  const [selected, setSelected] = useState(defaultValue)
  const current = value ?? selected
  return (
    <Select {...props} value={current} onValueChange={(next) => { setSelected(next); onValueChange?.(next) }}>
      <SelectTrigger id={id} aria-label={label} aria-invalid={!!error} aria-describedby={error ? errorId : undefined}
        className={cn('w-full rounded-md border-border bg-background px-3 text-sm font-normal text-foreground shadow-xs data-[size=default]:h-11', className)}>
        <SelectValue placeholder={placeholder}>{options.find((option) => option.value === current)?.label}</SelectValue>
      </SelectTrigger>
      <SelectContent position="popper" className="rounded-md p-1">
        {!options.length && <p className="px-3 py-2 text-sm text-muted-foreground">{placeholder ?? 'No options'}</p>}
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value} className="min-h-10 cursor-pointer rounded-md px-3 pr-8">
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
