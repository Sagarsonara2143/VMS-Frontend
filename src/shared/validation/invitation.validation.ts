export const invitationLimits = { name: 200, code: 64, admin_email: 254 } as const
export const companyCodePattern = '[a-z0-9][a-z0-9_-]*'

export function validateInvitation(data: FormData) {
  const values = {
    name: String(data.get('name') ?? '').trim().replace(/\s+/g, ' '),
    code: String(data.get('code') ?? '').trim(),
    admin_email: String(data.get('admin_email') ?? '').trim().toLowerCase(),
  }
  const errors: Record<string, string> = {}
  if (values.name.length < 2) errors.name = 'Enter a company name with at least 2 characters.'
  else if (values.name.length > invitationLimits.name) errors.name = 'Company name must be 200 characters or fewer.'
  if (!new RegExp('^' + companyCodePattern + '$').test(values.code)) {
    errors.code = 'Use lowercase letters, numbers, hyphens or underscores, starting with a letter or number.'
  } else if (values.code.length > invitationLimits.code) errors.code = 'Company code must be 64 characters or fewer.'
  const email = document.createElement('input')
  email.type = 'email'
  email.required = true
  email.value = values.admin_email
  if (!email.checkValidity() || !values.admin_email.split('@')[1]?.includes('.') || values.admin_email.length > invitationLimits.admin_email) {
    errors.admin_email = 'Enter a valid email address.'
  }
  return { values, errors }
}
