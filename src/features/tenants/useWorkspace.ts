import { useEffect, useState } from 'react'
import { loadPermissions, type Permission } from '../roles/access'
import { loadDashboard, sections, type Dashboard } from './dashboard'

export function useWorkspace(companyId: string | undefined, requested: string | null) {
  const [grants, setGrants] = useState<Permission[]>([])
  const [data, setData] = useState<Dashboard | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!companyId) return
    const controller = new AbortController()
    const { signal } = controller
    async function read(id: string) {
      const rights = await loadPermissions(id, signal)
      if (signal.aborted) return
      const result = rights.includes('organization.manage') || rights.includes('organization.branch')
        ? await loadDashboard(id, signal) : null
      if (signal.aborted) return
      setGrants(rights)
      setData(result)
      setStatus('ready')
    }
    read(companyId).catch(() => { if (!signal.aborted) setStatus('error') })
    return () => controller.abort()
  }, [companyId, attempt])

  function refresh() {
    setData(null)
    setGrants([])
    setStatus('loading')
    setAttempt(n => n + 1)
  }
  const screen = requested === 'roles' && grants.includes('roles.view')
    ? 'roles' : (data && sections.find(section => section === requested)) || 'overview'
  return { screen, grants, data, status, refresh } as const
}
