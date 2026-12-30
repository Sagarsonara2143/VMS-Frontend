import { browserPost } from '../../shared/services/api/client.ts'

const path = 'tenants/registration/'

type Delivery = { accepted: true; expires_in: number; resend_after: number }

function isDelivery(value: unknown): value is Delivery {
  return !!value && typeof value === 'object' && 'accepted' in value && value.accepted === true &&
    'expires_in' in value && typeof value.expires_in === 'number' && Number.isSafeInteger(value.expires_in) &&
    value.expires_in > 0 && 'resend_after' in value && typeof value.resend_after === 'number' &&
    Number.isSafeInteger(value.resend_after) && value.resend_after >= 0
}

export function sendRegistrationCode(application: Record<string, string>) {
  return browserPost(path, isDelivery, application)
}

export function timeLeft(deadline: number, now: number) {
  const seconds = Math.max(0, Math.ceil((deadline - now) / 1000))
  return { seconds, label: Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0') }
}

export function verifyRegistration(application: Record<string, string>, code: string) {
  return browserPost(path + 'verify/', (value): value is { status: 'pending_payment'; payment_token: string } =>
    !!value && typeof value === 'object' && 'status' in value && value.status === 'pending_payment' &&
    'payment_token' in value && typeof value.payment_token === 'string' && value.payment_token.length > 0,
  { application, verification_code: code.trim() })
}

export function checkCompanyCode(code: string) {
  return browserPost(path + 'check-code/', (value): value is { available: true } =>
    !!value && typeof value === 'object' && 'available' in value && value.available === true,
  { code: code.trim() })
}

export function resumePayment(code: string, email: string) {
  return browserPost(path + 'resume/', (value): value is { accepted: true } =>
    !!value && typeof value === 'object' && 'accepted' in value && value.accepted === true,
  { code: code.trim(), admin_email: email.trim() })
}
