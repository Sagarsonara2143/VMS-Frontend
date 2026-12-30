import { FormSelect } from '@/shared/components/forms/FormSelect'
import { memo } from 'react'
import { TextField } from '@/shared/components/forms/TextField'
import { CompanyTimeZone } from './CompanyTimeZone'
import { fields, registrationPlaceholders } from './applicationFields'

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
                placeholder={registrationPlaceholders[name]}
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
          <FormSelect name="date_format" label="Date format" defaultValue="YYYY-MM-DD"
            error={errors.date_format} errorId="date-error"
            options={['YYYY-MM-DD', 'DD/MM/YYYY', 'MM/DD/YYYY'].map((format) => ({ value: format, label: format }))}
            className="border-border bg-background text-base shadow-xs data-[size=default]:h-12" />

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
