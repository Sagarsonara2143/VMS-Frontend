import { browserPost } from '../../shared/services/api/client.ts'

const path = 'tenants/registration/'

export function sendRegistrationCode(application: Record<string, string>) {
  return browserPost(path, (value): value is { accepted: true } =>
    !!value && typeof value === 'object' && 'accepted' in value && value.accepted === true, application)
}

export function verifyRegistration(application: Record<string, string>, code: string) {
  return browserPost(path + 'verify/', (value): value is { status: 'pending' } =>
    !!value && typeof value === 'object' && 'status' in value && value.status === 'pending',
  { application, verification_code: code.trim() })
}
