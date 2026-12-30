import type { LucideIcon } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '../ui/select'

type FilterSelectProps<T extends string> = {
  label: string
  icon?: LucideIcon
  options: Record<T, string>
  markerColors?: Partial<Record<T, string>>
  value: T
  onValueChange: (value: T) => void
  disabled?: boolean
  className?: string
}

// Radix reserves the empty string for clearing the selection.
const itemValue = (value: string) => 'filter:' + value

export function FilterSelect<T extends string>({
  label, icon: Icon, options, markerColors, value, onValueChange, disabled, className,
}: FilterSelectProps<T>) {
  const keys = Object.keys(options) as T[]
  return (
    <Select value={itemValue(value)} disabled={disabled} onValueChange={(selected) => {
      const key = keys.find((key) => itemValue(key) === selected)
      if (key !== undefined) onValueChange(key)
    }}>
      <SelectTrigger aria-label={label}
        className={cn('cursor-pointer border-border bg-card font-medium shadow-xs data-[size=default]:h-11', className)}>
        {Icon && <Icon aria-hidden="true" className="size-4 text-muted-foreground" />}
        <SelectValue>{options[value]}</SelectValue>
      </SelectTrigger>
      <SelectContent position="popper" align="end" sideOffset={2} collisionPadding={8}
        className="min-w-52 rounded-xl shadow-lg ring-border">
        <SelectGroup className="space-y-0.5 p-1.5">
          {keys.map((key) => (
            <SelectItem key={key} value={itemValue(key)} textValue={options[key]}
              className="min-h-10 cursor-pointer rounded-lg pl-3 text-sm focus:bg-muted data-[state=checked]:bg-primary/10 data-[state=checked]:font-semibold data-[state=checked]:text-primary">
              {markerColors?.[key] && (
                <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-full', markerColors[key])} />
              )}
              {options[key]}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
