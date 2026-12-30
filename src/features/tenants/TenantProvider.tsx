import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { TenantContext } from '@/features/tenants/context'
import { selectCompany, type Company } from '@/features/tenants/directory'

export function TenantProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<Company | null>(null)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const current = useRef<AbortController | null>(null)
  useEffect(() => () => current.current?.abort(), [])

  const choose = useCallback((id: string) => {
    current.current?.abort()
    setSelected(null)
    setError('')
    setPending(Boolean(id))
    if (!id) return
    const controller = new AbortController()
    current.current = controller
    selectCompany(id, controller.signal).then(
      company => { if (!controller.signal.aborted) setSelected(company) },
      () => {
        if (!controller.signal.aborted) setError('Company unavailable. Reload the company list.')
      },
    ).finally(() => { if (!controller.signal.aborted) setPending(false) })
  }, [])

  return <TenantContext.Provider value={{ selected, choose, pending, error }}>
    {children}
  </TenantContext.Provider>
}
