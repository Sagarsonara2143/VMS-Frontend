export const fields = [
  ['name', 'Company name', 200], ['legal_name', 'Legal name', 200],
  ['code', 'Company code', 64], ['industry', 'Industry', 100],
  ['address', 'Street address', 300], ['city', 'City', 100],
  ['state', 'State or region', 100], ['postcode', 'Postal code', 20], ['country', 'Country', 100],
  ['contact_name', 'Contact name', 150], ['contact_email', 'Contact email', 254],
  ['contact_phone', 'Contact phone', 32], ['timezone', 'Company time zone', 64],
  ['admin_email', 'Initial administrator email', 254],
] as const
