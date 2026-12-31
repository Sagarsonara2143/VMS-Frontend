import { useNavigation } from 'react-router-dom'
import { LegacyLinkBridge } from './LegacyLinkBridge'

/** Announces page downloads, because the current screen stays visible until the next one is ready. */
export function RootRoute() {
  const isLoading = useNavigation().state === 'loading'

  return (
    <>
      <div role="status" className="pointer-events-none fixed inset-x-0 top-0 z-50">
        {isLoading && (
          <>
            <div aria-hidden="true" className="h-1 bg-primary motion-safe:animate-pulse" />
            <span className="sr-only">Loading page…</span>
          </>
        )}
      </div>
      <LegacyLinkBridge />
    </>
  )
}
