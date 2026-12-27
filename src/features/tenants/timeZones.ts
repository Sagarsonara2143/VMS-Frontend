import { getJson } from '../../shared/services/api/client.ts'

export async function loadTimeZones(signal: AbortSignal) {
  const response = await getJson('tenants/time-zones/',
    (value): value is { timezones: string[] } => !!value && typeof value === 'object' &&
      'timezones' in value && Array.isArray(value.timezones) && value.timezones.length > 0 &&
      value.timezones.every(zone => typeof zone === 'string' && zone.length > 0),
    signal)
  return response.timezones
}

export function matchTimeZone(zones: string[], detected: string): string {
  if (zones.includes(detected)) return detected
  // Browsers and servers can use different IANA aliases for the same location.
  const canonical = (timeZone: string) => {
    try {
      return new Intl.DateTimeFormat('en', { timeZone }).resolvedOptions().timeZone
    } catch {
      return undefined
    }
  }
  const target = canonical(detected)
  return target ? zones.find(zone => canonical(zone) === target) ?? '' : ''
}

export function timeZoneLabel(zone: string): string {
  const parts = zone.replaceAll('_', ' ').split('/')
  const city = parts.pop()
  return parts.length ? city + ' (' + parts.join(', ') + ')' : zone
}
