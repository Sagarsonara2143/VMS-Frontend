export const BRANCH_KIND_OPTIONS = [
  { value: 'plant', label: 'Plant' },
  { value: 'office', label: 'Office' },
  { value: 'warehouse', label: 'Warehouse' },
  { value: 'ho', label: 'Head office' },
] as const

export const EMPLOYMENT_STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'leave', label: 'Leave' },
  { value: 'resigned', label: 'Resigned' },
] as const

export const GATE_KIND_OPTIONS = [
  { value: 'main', label: 'Main' },
  { value: 'material', label: 'Material' },
  { value: 'contractor', label: 'Contractor' },
] as const

export const GATE_DIRECTION_OPTIONS = [
  { value: 'entry', label: 'Entry' },
  { value: 'exit', label: 'Exit' },
  { value: 'both', label: 'Both' },
] as const

export const IMPORT_EXISTING_CODE_MESSAGE = 'This employee code is already in use.'
export const IMPORT_REPEATED_CODE_MESSAGE = 'This code appears more than once in the file.'
