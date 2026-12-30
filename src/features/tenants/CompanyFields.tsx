import { memo } from 'react'
import { TextField } from '@/shared/components/forms/TextField'
import { CompanyTimeZone } from './CompanyTimeZone'
import { fields } from './applicationFields'

const halfWidthFields = new Set(['city', 'state', 'postcode', 'country', 'timezone', 'date_format', 'code', 'industry'])

export const CompanyFields = memo(function CompanyFields({
  email,
  locked = false,
  names,
  onCodeChange,
  errors = {},
}: {
  email?: string
  locked?: boolean
  names?: readonly string[]
  onCodeChange?: (code: string) => void
  errors?: Record<string, string>
}) {
  return (
    <>
      {fields
        .filter(([name]) => !names || names.includes(name))
        .map(([name, label, length]) => (
          <div key={name} className={halfWidthFields.has(name) ? 'min-w-0' : 'min-w-0 sm:col-span-2'}>
            {name === 'timezone' ? (
              <CompanyTimeZone error={errors[name]} />
            ) : (
              <TextField
                id={name}
                onChange={name === 'code' ? (event) => onCodeChange?.(event.target.value) : undefined}
                name={name}
                error={errors[name]}
                label={label}
                placeholder={name === 'code' ? 'e.g. NORTH-01' : undefined}
                title={name === 'code' ? 'Use letters, digits, underscores or hyphens.' : undefined}
                maxLength={length}
                required
                pattern={name === 'code' ? '[A-Za-z0-9_\\-]+' : undefined}
                type={name.endsWith('email') ? 'email' : name === 'contact_phone' ? 'tel' : 'text'}
                readOnly={name === 'admin_email' && locked}
                defaultValue={name === 'admin_email' || name === 'contact_email' ? (email ?? '') : ''}
              />
            )}
          </div>
        ))}
      {(!names || names.includes('date_format')) && (
        <label className="grid min-w-0 gap-2 text-sm font-semibold text-foreground">
          Date format
          <select
            name="date_format"
            aria-invalid={!!errors.date_format}
            aria-describedby={errors.date_format ? 'date-error' : undefined}
            className="h-12 w-full rounded-lg border border-border bg-background px-3 text-base font-normal text-foreground shadow-xs"
          >
            {['YYYY-MM-DD', 'DD/MM/YYYY', 'MM/DD/YYYY'].map((format) => (
              <option key={format}>{format}</option>
            ))}
          </select>
          {errors.date_format && (
            <small className="text-xs font-medium text-destructive" id="date-error">
              {errors.date_format}
            </small>
          )}
        </label>
      )}
    </>
  )
})
