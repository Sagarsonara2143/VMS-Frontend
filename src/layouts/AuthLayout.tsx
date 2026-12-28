import type { ReactNode } from 'react'

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="auth-layout">
      <aside className="brand" aria-label="Visitor management">
        <div className="wordmark"><img src="/vms.svg" width="40" height="40" alt="" />VMS
          <span>Visitor Management</span>
        </div>
        <p className="tagline">Every visit starts<br />with <em>a welcome.</em></p>
      </aside>
      <div className="auth-content">{children}</div>
    </main>
  )
}
