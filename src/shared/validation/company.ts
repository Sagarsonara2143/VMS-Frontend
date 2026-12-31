export const companyCodePattern = String.raw`[A-Za-z0-9_\-]+`

export function companyError(field: string, value: string) {
  if (field === 'code' && !new RegExp('^' + companyCodePattern + '$').test(value)) {
    return 'Use letters, digits, underscores or hyphens.'
  }
  if (field === 'name' && value.length < 2) return 'Enter a company name with at least 2 characters.'
  if (field === 'name' && Array.from(value).some(char => char.charCodeAt(0) < 32)) {
    return 'Company name contains unsupported characters.'
  }
}
