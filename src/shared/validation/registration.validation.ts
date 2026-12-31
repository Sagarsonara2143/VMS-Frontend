import { companyError } from './company.ts'

export function validateRegistrationStep(data: FormData, names: readonly string[], limits: Readonly<Record<string, number>>) {
  const errors: Record<string, string> = {}
  for (const name of names) {
    const value = String(data.get(name) ?? '').trim()
    const limit = limits[name] ?? (name === 'date_format' ? 10 : 6)
    const companyIssue = companyError(name, value)
    if (!value) errors[name] = 'This field is required.'
    else if (value.length > limit) errors[name] = 'Use at most ' + limit + ' characters.'
    else if (companyIssue) errors[name] = companyIssue
    else if (name.endsWith('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) errors[name] = 'Enter a valid email address.'
    else if (name === 'date_format' && !['YYYY-MM-DD', 'DD/MM/YYYY', 'MM/DD/YYYY'].includes(value)) errors[name] = 'Select a supported date format.'
    else if (name === 'verification_code' && !/^[0-9]{6}$/.test(value)) errors[name] = 'Enter the 6-digit verification code.'
  }
  return errors
}
