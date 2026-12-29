import { useState, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { cn } from '@/shared/utils/cn'

type TextFieldProps = ComponentPropsWithoutRef<'input'> & {
  id: string
  label: string
  labelAction?: ReactNode
  error?: string
}

export function TextField({ label, labelAction, error, id, type, className, ...props }: TextFieldProps) {
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  const isEmail = type === 'email'

  return (
    <div className="grid min-w-0 gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <Label htmlFor={id} className="text-sm font-semibold text-foreground">
          {label}
        </Label>
        {labelAction}
      </div>
      <div className="relative flex min-w-0 items-center">
        {isPassword && (
          <Lock
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground"
          />
        )}
        {isEmail && (
          <Mail
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground"
          />
        )}
        <Input
          id={id}
          {...props}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? id + '-error' : props['aria-describedby']}
          type={isPassword && visible ? 'text' : type}
          className={cn(
            'h-12 w-full rounded-lg border-border bg-background px-3.5 text-base font-normal text-foreground shadow-xs md:text-base',
            (isPassword || isEmail) && 'pl-10',
            isPassword && 'pr-12',
            className,
          )}
        />
        {isPassword && (
          <button
            type="button"
            disabled={props.disabled}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-controls={id}
            onClick={() => setVisible((prev) => !prev)}
            className="absolute right-1 grid size-10 place-items-center rounded-md text-muted-foreground transition-colors hover:text-primary disabled:opacity-50"
          >
            {visible ? (
              <EyeOff aria-hidden="true" className="size-4" />
            ) : (
              <Eye aria-hidden="true" className="size-4" />
            )}
          </button>
        )}
      </div>
      {error && (
        <small id={id + '-error'} className="text-xs font-medium text-destructive">
          {error}
        </small>
      )}
    </div>
  )
}
