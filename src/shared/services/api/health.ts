import { getJson } from './client.ts'

function isHealthy(value: unknown): value is { status: 'ok' } {
  return typeof value === 'object' && value !== null && 'status' in value && value.status === 'ok'
}

export async function checkHealth(signal: AbortSignal): Promise<void> {
  await getJson('/health/live/', isHealthy, signal)
  await getJson('/health/ready/', isHealthy, signal)
}
