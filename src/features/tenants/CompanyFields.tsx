import { memo } from 'react'
import { TextField } from '@/shared/components/forms/TextField'

import { CompanyTimeZone } from './CompanyTimeZone'
import { fields } from './applicationFields'

export const CompanyFields = memo(function CompanyFields({ email, locked = false, names, onCodeChange, errors = {} }: {
  email?: string
  locked?: boolean
  names?: readonly string[]
  onCodeChange?: (code: string) => void
  errors?: Record<string, string>
}) {
  return <>
    {fields.filter(([name]) => !names || names.includes(name)).map(([name, label, length]) => name === 'timezone'
      ? <CompanyTimeZone error={errors[name]} key={name} />
      : <TextField key={name} id={name} name={name}
      onChange={name === 'code' ? event => onCodeChange?.(event.target.value) : undefined}
      error={errors[name]} label={label} placeholder={name === 'code' ? 'e.g. NORTH-01' : undefined}
      title={name === 'code' ? 'Use letters, digits, underscores or hyphens.' : undefined}
      maxLength={length} required
      pattern={name === 'code' ? '[A-Za-z0-9_\\-]+' : undefined}
      type={name.endsWith('email') ? 'email' : name === 'contact_phone' ? 'tel' : 'text'}
      readOnly={name === 'admin_email' && locked}
      defaultValue={name === 'admin_email' || name === 'contact_email' ? email ?? '' : ''} />)}
    {(!names || names.includes('date_format')) && <label className="field">Date format<select name="date_format"
      aria-invalid={!!errors.date_format} aria-describedby={errors.date_format ? 'date-error' : undefined}>
      {['YYYY-MM-DD', 'DD/MM/YYYY', 'MM/DD/YYYY'].map(format => <option key={format}>{format}</option>)}
    </select>{errors.date_format && <small className="field-error" id="date-error">{errors.date_format}</small>}</label>}
  </>
})
