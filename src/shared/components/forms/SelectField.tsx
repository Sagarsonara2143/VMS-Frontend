import { useId, type ComponentProps } from 'react'
import { Label } from '@/shared/components/ui/label'
import { cn } from '@/shared/utils/cn'
import { FormSelect } from './FormSelect'

/** Labelled dropdown that matches TextField. */
export function SelectField({ label, id, className, ...props }: Omit<ComponentProps<typeof FormSelect>, 'error' | 'errorId'>) {
  const generatedId = useId()
  const fieldId = id ?? generatedId

  return (
    <div className="grid min-w-0 gap-2">
      <Label htmlFor={fieldId} className="text-sm font-semibold text-foreground">{label}</Label>
      <FormSelect {...props} id={fieldId} label={label}
        className={cn('border-border bg-background text-base shadow-xs data-[size=default]:h-12', className)} />
    </div>
  )
}
