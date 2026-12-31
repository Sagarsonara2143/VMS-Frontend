export const PLATFORM_HOME = '/platform/companies'
export const TENANT_HOME = '/workspace'

export function portalHome(isProvider: boolean): string {
  return isProvider ? PLATFORM_HOME : TENANT_HOME
}

export function postLoginDestination({ isProvider, canManageBilling }: { isProvider: boolean; canManageBilling: boolean }, requested: unknown): string {
  const fallback = portalHome(isProvider)
  if (typeof requested !== 'string' || !requested.startsWith('/') || requested.startsWith('//') || requested.includes('\\')) return fallback
  const base = 'https://vms.invalid'
  let target: URL
  try { target = new URL(requested, base) } catch { return fallback }
  if (target.origin !== base) return fallback
  const root = isProvider ? '/platform' : TENANT_HOME
  if (target.pathname !== root && !target.pathname.startsWith(root + '/')) return fallback
  if (isProvider && target.pathname.startsWith('/platform/plans') && !canManageBilling) return fallback
  return target.pathname + target.search + target.hash
}
