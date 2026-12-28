export const fields = [
  ['name', 'Company name', 200], ['legal_name', 'Legal name', 200],
  ['code', 'Company code', 64], ['industry', 'Industry', 100],
  ['address', 'Street address', 300], ['city', 'City', 100],
  ['state', 'State or region', 100], ['postcode', 'Postal code', 20], ['country', 'Country', 100],
  ['contact_name', 'Contact name', 150], ['contact_email', 'Contact email', 254],
  ['contact_phone', 'Contact phone', 32], ['timezone', 'Company time zone', 64],
  ['admin_email', 'Initial administrator email', 254],
] as const

export const companySteps = [
  { label: 'Company', title: 'Register your company', hint: 'Start with your company’s name and industry.',
    names: ['name', 'legal_name', 'code', 'industry'] },
  { label: 'Location', title: 'Company location', hint: 'Confirm your address and local date and time settings.',
    names: ['address', 'city', 'state', 'postcode', 'country', 'timezone', 'date_format'] },
  { label: 'Contact', title: 'Contact details', hint: 'We’ll send a verification code to the initial administrator.',
    names: ['contact_name', 'contact_email', 'contact_phone', 'admin_email'] },
] as const
