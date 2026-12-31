import { companyError } from './company.ts'
export const invitationLimits = { name: 200, code: 64, admin_email: 254 } as const
export { companyCodePattern } from './company.ts'

export function validateInvitation(data: FormData) {
  const values = {
    name: String(data.get('name') ?? '').trim(),
    code: String(data.get('code') ?? '').trim(),
    admin_email: String(data.get('admin_email') ?? '').trim().toLowerCase(),
  }
  const errors: Record<string, string> = {}
  for (const field of ['name', 'code'] as const) {
    const error = companyError(field, values[field])
    if (error) errors[field] = error
    else if (values[field].length > invitationLimits[field]) errors[field] = 'Use at most ' + invitationLimits[field] + ' characters.'
  }
  values.code = values.code.toLowerCase()
  values.name = values.name.replace(/\s+/g, ' ')
  const email = document.createElement('input')
  email.type = 'email'
  email.required = true
  email.value = values.admin_email
  if (!email.checkValidity() || !values.admin_email.split('@')[1]?.includes('.') || values.admin_email.length > invitationLimits.admin_email) {
    errors.admin_email = 'Enter a valid email address.'
  }
  return { values, errors }
}
