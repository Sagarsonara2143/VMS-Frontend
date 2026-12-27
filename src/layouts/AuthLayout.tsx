import type { ReactNode } from 'react'

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="auth-layout">
      <aside className="brand" aria-label="Visitor management">
        <div className="wordmark"><span aria-hidden="true">V</span> VMS</div>
        <div>
          <p className="eyebrow">Visitor management</p>
          <p className="tagline">Welcome every<br />visitor with care.</p>
        </div>
        <div className="entry" aria-hidden="true"><i /><i /><i /></div>
      </aside>
      <div className="auth-content">{children}</div>
    </main>
  )
}
