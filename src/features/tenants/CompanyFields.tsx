import { TextField } from '@/shared/components/forms/TextField'

import { CompanyTimeZone } from './CompanyTimeZone'
import { fields } from './applicationFields'

export function CompanyFields({ email, locked = false }: { email?: string; locked?: boolean }) {
  return <>
    {fields.map(([name, label, length]) => name === 'timezone'
      ? <CompanyTimeZone key={name} />
      : <TextField key={name} id={name} name={name}
      label={label} maxLength={length} required
      pattern={name === 'code' ? '[A-Za-z0-9_\\-]+' : undefined}
      type={name.endsWith('email') ? 'email' : name === 'contact_phone' ? 'tel' : 'text'}
      readOnly={name === 'admin_email' && locked}
      defaultValue={name === 'admin_email' || name === 'contact_email' ? email ?? '' : ''} />)}
    <label className="field">Date format<select name="date_format">
      {['YYYY-MM-DD', 'DD/MM/YYYY', 'MM/DD/YYYY'].map(format => <option key={format}>{format}</option>)}
    </select></label>
  </>
}
